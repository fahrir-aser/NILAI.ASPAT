/* realtime-sync.js — Sinkron otomatis antarperangkat (near real-time).
   Cara kerja: tiap beberapa detik tanya server "versi data" (sangat ringan).
   Bila versi berubah (ada perangkat lain menyimpan), data tahun aktif ditarik
   dan layar diperbarui. Logika lama TIDAK diubah; file ini hanya menambah.
   Pasang di index.html SETELAH kunci-kelas.js:
       <script src="./realtime-sync.js"></script>                                  */
(function () {
  "use strict";

  const CFG = {
    INTERVAL_MS: 5000,              // seberapa sering cek versi (ms). 3000–8000 disarankan
    TUNDA_SAAT_MENGETIK_MS: 120000, // pembaruan ditunda maks. 2 menit bila ada ketikan belum disimpan
    SALIN_STRUKTUR_TAHUN_BARU: true // bila periode baru kosong, salin kelas+mapel+KKM dari tahun lalu (tanpa siswa)
  };

  let versiTerakhir = null;
  let sedangSinkron = false;
  let timerCek = null;
  let ketikTerakhir = 0;            // waktu terakhir mengetik di iframe input nilai (belum disimpan)

  const badge = (t, err) => { try { if (typeof setSyncBadge === "function") setSyncBadge(t, !!err); } catch (_) {} };

  /* ---------- Pantau pengiriman ke server (agar penghapusan tidak salah menimpa data yang belum terkirim) ---------- */
  let sedangKirim = 0, gagalKirim = false;
  (function pantauFetch() {
    const asli = window.fetch;
    if (typeof asli !== "function" || asli.__rt) return;
    const bungkus = function (url, opt) {
      const post = opt && String(opt.method || "").toUpperCase() === "POST" && typeof APPS_SCRIPT_URL !== "undefined" && String(url).indexOf(APPS_SCRIPT_URL) === 0;
      if (!post) return asli.apply(this, arguments);
      sedangKirim++;
      return asli.apply(this, arguments).then(r => {
        sedangKirim--;
        r.clone().json().then(j => { gagalKirim = !(j && j.ok); }).catch(() => { gagalKirim = true; });
        return r;
      }, err => { sedangKirim--; gagalKirim = true; throw err; });
    };
    bungkus.__rt = true;
    window.fetch = bungkus;
  })();

  const terisi = v => v !== "" && v !== null && v !== undefined && !Number.isNaN(Number(v));

  /* Server adalah acuan: nilai yang di perangkat ini terisi tetapi di server sudah tidak ada
     (dihapus di perangkat lain) ikut dikosongkan. Dilewati bila masih ada kiriman tertunda/gagal. */
  function terapkanPenghapusan(remote) {
    if (sedangKirim > 0 || gagalKirim) return;
    Object.keys(remote.periodes || {}).forEach(pKey => {
      const rp = remote.periodes[pKey], lp = appDB.periodes && appDB.periodes[pKey];
      if (!rp || !lp || !lp.nilai) return;
      const kelasServer = new Set(rp.kelasOrder || []);
      Object.keys(lp.nilai).forEach(kls => {
        if (!kelasServer.has(kls)) return;                       // kelas belum ada di server: mungkin belum terkirim
        Object.keys(lp.nilai[kls] || {}).forEach(siswa => {
          const lm = lp.nilai[kls][siswa] || {};
          const rm = (rp.nilai && rp.nilai[kls] && rp.nilai[kls][siswa]) || {};
          Object.keys(lm).forEach(mapel => {
            if (terisi(lm[mapel]) && !terisi(rm[mapel])) lm[mapel] = "";
          });
        });
      });
    });
  }

  /* ---------- Deteksi ketikan belum disimpan (agar layar tidak menimpa input) ---------- */
  function pasangPendeteksiKetik() {
    const frame = document.getElementById("inputNilaiFrame");
    if (!frame) return;
    const pasang = () => {
      try {
        const doc = frame.contentDocument;
        if (!doc || doc.__rtTerpasang) return;
        doc.__rtTerpasang = true;
        doc.addEventListener("input", e => {
          const t = e.target;
          if (t && /^(INPUT|TEXTAREA)$/.test(t.tagName) && t.type !== "checkbox") ketikTerakhir = Date.now();
        }, true);
      } catch (_) { /* beda origin: pakai cadangan activeElement */ }
    };
    frame.addEventListener("load", pasang);
    pasang();
  }

  window.addEventListener("message", e => {
    const m = e && e.data;
    if (!m || typeof m !== "object") return;
    if (m.type === "INPUT_NILAI_SAVE") {          // nilai baru disimpan -> aman memperbarui layar
      ketikTerakhir = 0;
      setTimeout(cekVersi, 2500);
    }
  });

  function perluDitunda() {
    if (Date.now() - ketikTerakhir < CFG.TUNDA_SAAT_MENGETIK_MS && ketikTerakhir > 0) return true;
    const a = document.activeElement;
    if (a && a.tagName === "IFRAME" && a.id === "inputNilaiFrame") {
      try { if (!a.contentDocument) return true; } catch (_) { return true; }
    }
    if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !a.readOnly && a.type !== "checkbox" && a.type !== "radio" && a.type !== "button") return true;
    return false;
  }

  /* ---------- Sinkron data (versi cepat; hanya tahun pelajaran aktif) ---------- */
  async function sinkronCepat(opsi) {
    opsi = opsi || {};
    if (typeof APPS_SCRIPT_URL === "undefined" || !APPS_SCRIPT_URL || sedangSinkron) return;
    sedangSinkron = true;
    if (opsi.tampilBadge) badge("Menyinkronkan...");
    try {
      const tp = typeof getTP === "function" ? getTP() : "";
      const res = await fetch(`${APPS_SCRIPT_URL}?action=sync_all&tp=${encodeURIComponent(tp)}&_t=${Date.now()}`, { cache: "no-store" });
      const json = await res.json();
      if (!json || !json.ok || !json.data) { badge("Gagal sinkron", true); return; }
      const remote = json.data;
      const adaData = remote.periodes && Object.keys(remote.periodes).length > 0;
      if (adaData) {
        appDB.periodes = mergePeriodesData(appDB.periodes, remote.periodes, true);
        if (remote.analisis && typeof remote.analisis === "object") appDB.analisis = mergeAnalisisData(appDB.analisis, remote.analisis);
        if (remote.onlineLog && typeof remote.onlineLog === "object") {
          try {
            const cur = JSON.parse(localStorage.getItem("log_mapel_online_pattiro_v1") || "{}");
            localStorage.setItem("log_mapel_online_pattiro_v1", JSON.stringify({ ...cur, ...remote.onlineLog }));
          } catch (_) {}
        }
        if (remote.lastSaved) appDB.lastSaved = remote.lastSaved;
        if (Array.isArray(remote.media)) {
          const logo = remote.media.find(m => m.kategori === "LOGO_KOP");
          if (logo && !(appDB.logoKop && appDB.logoKop.disabled)) {
            appDB.logoKop = {
              dataUrl: (appDB.logoKop && appDB.logoKop.dataUrl) || "",
              name: logo.name || (appDB.logoKop && appDB.logoKop.name) || "logoaser.jpg",
              driveUrl: logo.url || "",
              previewUrl: logo.previewUrl || "",
              disabled: false
            };
          }
        }
        terapkanPenghapusan(remote);
        localStorage.setItem(DB_KEY, JSON.stringify(appDB));
        if (typeof updateStorageBadge === "function") updateStorageBadge();
        if (typeof refreshAllViews === "function") refreshAllViews();
        badge(`Sheet Sinkron • ${appDB.lastSaved || "OK"}`);
      } else {
        badge("Sheet Siap (Kosong)");
      }
      if (typeof json.version === "number") versiTerakhir = json.version;
      if (CFG.SALIN_STRUKTUR_TAHUN_BARU) salinStrukturTahunLalu();
    } catch (_) {
      badge("Gagal terhubung ke Sheet", true);
    } finally {
      sedangSinkron = false;
    }
  }

  /* ---------- Cek versi ringan ---------- */
  async function cekVersi() {
    if (document.hidden || sedangSinkron) return;
    if (typeof APPS_SCRIPT_URL === "undefined" || !APPS_SCRIPT_URL) return;
    try {
      const res = await fetch(`${APPS_SCRIPT_URL}?action=get_version&_t=${Date.now()}`, { cache: "no-store" });
      const json = await res.json();
      if (!json || !json.ok || typeof json.version !== "number") return;
      if (versiTerakhir !== null && json.version === versiTerakhir) return;   // tidak ada perubahan
      if (versiTerakhir !== null && perluDitunda()) {
        badge("Ada pembaruan baru — menunggu Anda selesai mengetik");
        return;                                                              // versi tidak dicatat -> dicoba lagi 5 dtk lagi
      }
      await sinkronCepat({});
    } catch (_) { /* offline: diam saja, coba lagi nanti */ }
  }

  function mulai() {
    clearInterval(timerCek);
    timerCek = setInterval(cekVersi, CFG.INTERVAL_MS);
    cekVersi();
  }

  document.addEventListener("visibilitychange", () => { if (!document.hidden) cekVersi(); });
  window.addEventListener("online", cekVersi);
  window.addEventListener("focus", cekVersi);

  /* Tombol "Sinkronkan Sheet" & pemanggilan lama memakai versi cepat */
  window.sinkronkanSekarang = function () { return sinkronCepat({ tampilBadge: true }); };

  /* Bila Tahun Pelajaran diganti (mis. membuka tahun lama yang sudah diarsipkan), tarik datanya */
  const inputTP = document.getElementById("globalTP");
  if (inputTP) {
    let t = null;
    inputTP.addEventListener("change", () => { clearTimeout(t); t = setTimeout(() => sinkronCepat({ tampilBadge: true }), 700); });
  }

  /* ---------- Tahun baru otomatis: salin struktur kelas dari tahun lalu bila periode masih kosong ---------- */
  function salinStrukturTahunLalu() {
    try {
      const tingkatan = getTingkatan(), tp = getTP(), sem = getSemester();
      const mulaiTh = parseInt(String(tp).split("/")[0], 10);
      if (isNaN(mulaiTh)) return;
      const cur = appDB.periodes && appDB.periodes[getPeriodeKey(tingkatan, tp, sem)];
      if (cur && Array.isArray(cur.kelasOrder) && cur.kelasOrder.length) return;     // sudah ada isi -> jangan disentuh
      const prevTp = `${mulaiTh - 1}/${mulaiTh}`;
      const src = appDB.periodes[getPeriodeKey(tingkatan, prevTp, sem)] || appDB.periodes[getPeriodeKey(tingkatan, prevTp, "GENAP")] || appDB.periodes[getPeriodeKey(tingkatan, prevTp, "GANJIL")];
      if (!src || !Array.isArray(src.kelasOrder) || !src.kelasOrder.length) return;
      const baru = ensurePeriodeData(tingkatan, tp, sem);
      baru.kelasOrder = [...src.kelasOrder];
      src.kelasOrder.forEach(k => {
        const c = (src.kelasConfig && src.kelasConfig[k]) || {};
        baru.kelasConfig[k] = { kkm: Number(c.kkm ?? 70), subjects: Array.isArray(c.subjects) ? [...c.subjects] : [], students: [] };
        const t = (src.ttdPerKelas && src.ttdPerKelas[k]) || {};
        baru.ttdPerKelas[k] = { tanggalBulan: "", waliKelas: "", kepalaMadrasah: t.kepalaMadrasah || "" };
      });
      saveAppDB(true);
      if (typeof refreshAllViews === "function") refreshAllViews();
      badge("Tahun baru: struktur kelas & mapel disalin. Isi siswa lewat menu Kelas & Siswa.");
    } catch (_) {}
  }

  window.RealtimeSync = { sekarang: () => sinkronCepat({ tampilBadge: true }), cekVersi, versi: () => versiTerakhir, config: CFG };

  pasangPendeteksiKetik();
  setTimeout(mulai, 1500);
})();
