/* kunci-nilai.js — Gembok nilai SAS & analisis. Dipakai index.html, input-nilai-sas.html, analisis.html. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const url = () => typeof APPS_SCRIPT_URL !== "undefined" ? APPS_SCRIPT_URL : (window.parent.URL_KUNCI || "");
  if (typeof APPS_SCRIPT_URL !== "undefined") window.URL_KUNCI = APPS_SCRIPT_URL;
  const SIMPANAN = "kunci_nilai_pattiro_v1";
  let data = [], tertunda = 0, tahanSampai = 0;
  try { data = JSON.parse(localStorage.getItem(SIMPANAN) || "[]"); } catch (_) {}

  const KN = window.KN = {
    JENIS: ["SAS", "SUMATIF 1", "SUMATIF 2", "SUMATIF 3", "SUMATIF 4", "SUMATIF AKHIR SEMESTER", "PILIHAN GANDA + ESAI", "REKAP"],
    ada: key => data.includes(key),
    awalan: a => data.filter(k => k.startsWith(a)),
    async post(body) {
      /* Kunci/buka langsung terlihat di layar (tanpa menunggu server); dikembalikan bila server menolak */
      const cepat = (body.action === "kunci" || body.action === "buka") && Array.isArray(body.keys);
      const sebelum = data;
      if (cepat) {
        tertunda++;
        pakai(body.action === "kunci" ? [...new Set([...data, ...body.keys])] : data.filter(k => !body.keys.includes(k)));
      }
      try {
        const r = await fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) });
        const j = await r.json();
        if (!j.ok) throw new Error(j.error || "Server menolak");
        if (j.kunci) pakai(j.kunci);
        return j;
      } catch (e) {
        if (cepat) pakai(sebelum);
        throw e;
      } finally {
        if (cepat) { tertunda--; tahanSampai = Date.now() + 2500; }
      }
    },
    ikon: tutup => `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="${tutup ? "M8 11V7a4 4 0 0 1 8 0v4" : "M8 11V7a4 4 0 0 1 7.8-1.2"}"/></svg>`
  };
  function pakai(baru) {
    const beda = JSON.stringify(baru) !== JSON.stringify(data);
    data = baru;
    localStorage.setItem(SIMPANAN, JSON.stringify(data));
    if (beda) window.dispatchEvent(new Event("kunci-berubah"));
  }
  async function muat() {
    if (document.hidden || !url() || (window.frameElement && !window.frameElement.offsetParent)) return;
    try {
      const j = await (await fetch(`${url()}?action=get_kunci&_t=${Date.now()}`, { cache: "no-store" })).json();
      if (tertunda > 0 || Date.now() < tahanSampai) return;          // ada perubahan lokal yang sedang dikirim
      if (j.ok && Array.isArray(j.kunci)) pakai(j.kunci);
    } catch (_) {}
  }
  setInterval(muat, 4000);
  addEventListener("focus", muat);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) muat(); });
  /* Halaman lain (Pengaturan / Input SAS / Analisis) berbagi data ini: begitu salah satu berubah, yang lain langsung ikut */
  addEventListener("storage", e => {
    if (e.key !== SIMPANAN) return;
    try {
      const baru = JSON.parse(e.newValue || "[]");
      if (JSON.stringify(baru) !== JSON.stringify(data)) { data = baru; window.dispatchEvent(new Event("kunci-berubah")); }
    } catch (_) {}
  });
  setTimeout(muat, 800);

  const PERINGATAN = "Setelah dikunci, nilai tidak dapat diubah lagi.\nJika ingin menginput atau memperbaiki nilai, silakan hubungi admin.\n\nKunci sekarang?";

  /* ---------- Halaman Input SAS & Analisis ---------- */
  const sas = Boolean($("btnSimpanNilai")), analisis = Boolean($("btnSimpanAnalisis"));
  if (!sas && !analisis) return;
  const periodeSas = () => `${frameState.tingkatan}__${frameState.tp}__${frameState.semester}`;
  const kunciAktif = () => sas
    ? `${periodeSas()}__${$("selKelasInput").value}__${$("selMapelInput").value}__SAS`
    : window.kunciAnalisis();
  window.analisisTerkunci = () => KN.ada(kunciAktif());

  const css = document.createElement("style");
  css.textContent = `.kn-pucat table:not(.tbl-input){opacity:.55;filter:grayscale(.7)}
  .kn-pucat .tbl-input th,.kn-pucat .tbl-input td:not(.col-ket){opacity:.55;filter:grayscale(.7)}
  #inputSasContainer #btnKunci{--c:#475569;--ik:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2'%3E%3Crect x='4' y='11' width='16' height='10' rx='2'/%3E%3Cpath d='M8 11V7a4 4 0 0 1 7.8-1.2'/%3E%3C/svg%3E")}
  #inputSasContainer #btnKunci.tertutup{--c:#b91c1c;--ik:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2'%3E%3Crect x='4' y='11' width='16' height='10' rx='2'/%3E%3Cpath d='M8 11V7a4 4 0 0 1 8 0v4'/%3E%3C/svg%3E")}`;
  css.textContent += `
  .app-btn:disabled,#btnSimpanNilai:disabled,#btnHapusNilaiAnalisis:disabled{opacity:.38!important;filter:grayscale(1)!important;cursor:not-allowed!important;pointer-events:none!important}
  .app-btn:disabled .app-ico{background:#e2e8f0!important;color:#94a3b8!important;box-shadow:none!important;transform:none!important}`;
  document.head.appendChild(css);

  /* Pengaman tambahan: klik Hapus Nilai ditolak bila terkunci (walau tombol dipaksa aktif) */
  if (analisis) {
    $("btnHapusNilaiAnalisis")?.addEventListener("click", e => {
      if (window.analisisTerkunci()) { e.stopImmediatePropagation(); e.preventDefault(); alert("Nilai terkunci. Hubungi admin untuk membukanya."); }
    }, true);
  }

  const simpanBtn = $(sas ? "btnSimpanNilai" : "btnSimpanAnalisis");
  const btn = sas ? document.createElement("button") : simpanBtn.cloneNode(true);
  btn.type = "button";
  btn.id = "btnKunci";
  simpanBtn.after(btn);
  let keadaan = null;

  function terapkan() {
    let key;
    try { key = kunciAktif(); } catch (_) { return; }
    const terkunci = KN.ada(key);
    const kkmKunci = sas && KN.awalan(`${periodeSas()}__${$("selKelasInput").value}__`).some(k => k.endsWith("__SAS"));
    const sasaran = sas
      ? document.querySelectorAll("#tbodyInput input:not(.remedial-cb), #inputKKM, #btnSimpanNilai")
      : document.querySelectorAll("input, textarea, #btnSimpanAnalisis, #btnHapusNilaiAnalisis");
    sasaran.forEach(el => {
      const mati = el.id === "inputKKM" ? kkmKunci : terkunci;
      if (mati && !el.disabled) { el.disabled = true; el.dataset.kn = "1"; }
      else if (!mati && el.dataset.kn) { el.disabled = false; delete el.dataset.kn; }
    });
    document.body.classList.toggle("kn-pucat", terkunci);
    if (keadaan === terkunci) return;
    keadaan = terkunci;
    const teks = terkunci ? "Terkunci" : "Kunci Nilai";
    btn.classList.toggle("tertutup", terkunci);
    if (sas) btn.textContent = teks;
    else {
      btn.dataset.tip = teks;
      btn.setAttribute("aria-label", teks);
      btn.style.setProperty("--c", terkunci ? "#b91c1c" : "#475569");
      const ico = btn.querySelector(".app-ico");
      if (ico) ico.innerHTML = KN.ikon(terkunci);
      const label = [...btn.childNodes].reverse().find(n => n !== ico && n.textContent.trim());
      if (label) label.textContent = teks;
    }
  }

  btn.addEventListener("click", async () => {
    const key = kunciAktif(), [tingkatan, tp, semester, kelas, mapel] = key.split("__");
    if (KN.ada(key)) return alert("Nilai ini sudah terkunci. Hubungi admin untuk membukanya.");
    if (!kelas || !mapel) return alert("Pilih kelas dan mapel dulu.");
    let isi;
    if (sas) {
      const entries = [...document.querySelectorAll("#tbodyInput tr")].map((tr, i) => {
        const v = tr.querySelector("input")?.value;
        return { nama: frameState.students[i], nilai: v === "" || v === undefined ? "" : Number(v) };
      }).filter(e => e.nama);
      if (!entries.some(e => e.nilai !== "")) return alert("Belum ada nilai yang bisa dikunci.");
      isi = { action: "save_nilai", periodeKey: periodeSas(), tingkatan, tp, semester, kelas, mapel, kkm: Number($("inputKKM").value || 70), entries };
    }
    if (!confirm(PERINGATAN)) return;
    btn.disabled = true;
    try {
      simpanBtn.click();
      if (!sas) {
        const item = JSON.parse(localStorage.getItem("db_nilai_pattiro_v4") || "{}").analisis?.[key];
        if (!item || !Object.values(item.skorSiswa || {}).flat().some(v => v !== "" && v !== null)) throw new Error("Belum ada nilai analisis yang bisa dikunci.");
        isi = { action: "save_analisis", analisisKey: key, analisisData: item };
      }
      await KN.post(isi);
      await KN.post({ action: "kunci", keys: [key] });
      alert("Nilai sudah disimpan dan dikunci.");
    } catch (e) {
      alert("Belum terkunci: " + e.message);
    }
    btn.disabled = false;
    keadaan = null;
    terapkan();
  });

  terapkan();
  setInterval(terapkan, 400);
  window.addEventListener("kunci-berubah", terapkan);
})();
