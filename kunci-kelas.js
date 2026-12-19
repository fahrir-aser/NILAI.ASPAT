/* kunci-kelas.js — Password halaman Pengaturan (Kelas, Siswa, Mapel & Kunci), diperiksa di server. */
(function () {
  "use strict";
  /* Password diperiksa di server (Apps Script). Sesi disimpan 1 jam di perangkat ini. */
  const SESI = "sesi_pengaturan_pattiro_v1", ADA = "sandi_pengaturan_ada_pattiro_v1", DURASI_MS = 60 * 60 * 1000;
  let modalAktif = false;
  const sesi = () => {
    try { const s = JSON.parse(localStorage.getItem(SESI) || "null"); return s && Date.now() < s.sampai ? s : null; } catch (_) { return null; }
  };
  const terbuka = () => !!sesi();

  async function server(body) {
    let j;
    try {
      j = await (await fetch(APPS_SCRIPT_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) })).json();
    } catch (_) { throw new Error("Tidak bisa menghubungi server. Periksa internet."); }
    if (!j.ok) throw new Error(j.error || "Server menolak.");
    return j;
  }
  const status = async () => (await server({ action: "status_sandi" })).status;
  const pakaiSesi = r => {
    localStorage.setItem(SESI, JSON.stringify({ token: r.token, sampai: Date.now() + DURASI_MS }));
    localStorage.setItem(ADA, "1");
  };
  window.kunciPengaturanSekarang = () => {
    const s = sesi();
    localStorage.removeItem(SESI);
    if (s) server({ action: "keluar_sandi", jenis: "pengaturan", token: s.token }).catch(() => {});
  };

  /* ---------- Tampilan dialog ---------- */
  const css = document.createElement("style");
  css.textContent = `
  .kk-latar{position:fixed;inset:0;z-index:99999;background:rgba(7,19,24,.62);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px}
  .kk-kotak{width:100%;max-width:370px;background:#fff;border-radius:18px;padding:24px 22px 20px;box-shadow:0 24px 60px -12px rgba(0,0,0,.45);border-top:5px solid #0d9488;font-family:inherit}
  .kk-ikon{width:46px;height:46px;border-radius:14px;background:#ecfdf5;color:#0f766e;display:flex;align-items:center;justify-content:center;margin:0 auto 10px}
  .kk-kotak h3{margin:0 0 4px;text-align:center;font-size:17px;color:#0f172a}
  .kk-kotak p{margin:0 0 14px;text-align:center;font-size:12.5px;color:#475569;line-height:1.45}
  .kk-kotak input{width:100%;box-sizing:border-box;padding:11px 12px;border:1.5px solid #cbd5e1;border-radius:10px;font-size:15px;outline:none}
  .kk-kotak input:focus{border-color:#0d9488;box-shadow:0 0 0 3px rgba(13,148,136,.18)}
  .kk-pesan{min-height:18px;margin:8px 0 2px;font-size:12.5px;font-weight:600;color:#b91c1c;text-align:center}
  .kk-tombol{display:flex;gap:8px;margin-top:8px}
  .kk-tombol button{flex:1;padding:10px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-weight:700;font-size:13.5px;cursor:pointer}
  .kk-tombol button.kk-ok{background:linear-gradient(120deg,#0d9488,#14b8a6);color:#fff;border-color:#0f766e}
  .kk-tombol button:disabled{opacity:.6;cursor:wait}
  @keyframes kk-goyang{0%,100%{transform:translateX(0)}25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
  .kk-goyang{animation:kk-goyang .3s}`;
  document.head.appendChild(css);

  const IKON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

  /* mode: "masuk" | "buat" | "ganti". Mengembalikan {token, sampai} atau null bila dibatalkan */
  function modal({ mode }) {
    if (modalAktif) return Promise.resolve(null);
    modalAktif = true;
    return new Promise(selesai => {
      const kolom = (id, teks) => '<input type="password" id="' + id + '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + teks + '" style="margin-bottom:8px" />';
      const judul = { masuk: "Pengaturan Terkunci", buat: "Buat Password Admin", ganti: "Ganti Password Admin" }[mode];
      const latar = document.createElement("div");
      latar.className = "kk-latar";
      latar.innerHTML = '<div class="kk-kotak" role="dialog" aria-modal="true"><div class="kk-ikon">' + IKON + '</div><h3>' + judul + '</h3>' +
        '<p>' + (mode === "masuk" ? "Khusus admin. Masukkan password." : "Password minimal 6 karakter.") + '</p>' +
        (mode === "ganti" ? kolom("kkLama", "Password lama") : "") +
        kolom("kkIsi", mode === "masuk" ? "Password" : "Password baru") +
        (mode === "masuk" ? "" : kolom("kkUlang", "Ulangi password baru")) +
        '<div class="kk-pesan" role="alert"></div><div class="kk-tombol"><button type="button" class="kk-batal">Batal</button><button type="button" class="kk-ok">' + (mode === "masuk" ? "Buka" : "Simpan") + '</button></div></div>';
      document.body.appendChild(latar);
      const q = x => latar.querySelector(x), ok = q(".kk-ok"), pesan = q(".kk-pesan");
      const tutup = hasil => { document.removeEventListener("keydown", esc, true); latar.remove(); modalAktif = false; selesai(hasil); };
      const esc = e => { if (e.key === "Escape") { e.preventDefault(); tutup(null); } };
      document.addEventListener("keydown", esc, true);
      async function kirim() {
        if (ok.disabled) return;
        const isi = q("#kkIsi").value;
        if (!isi.trim()) return void (pesan.textContent = "Password belum diisi.");
        if (mode !== "masuk" && isi !== q("#kkUlang").value) return void (pesan.textContent = "Ulangan password tidak sama.");
        ok.disabled = true; pesan.textContent = "Memeriksa...";
        try {
          tutup(await server(mode === "masuk"
            ? { action: "login_sandi", jenis: "pengaturan", password: isi }
            : { action: "atur_sandi", jenis: "pengaturan", sandiBaru: isi, sandiLama: q("#kkLama")?.value || "" }));
        } catch (e) { pesan.textContent = e.message; ok.disabled = false; }
      }
      ok.addEventListener("click", kirim);
      q(".kk-batal").addEventListener("click", () => tutup(null));
      latar.addEventListener("keydown", e => { if (e.key === "Enter") kirim(); });
      q("input").focus();
    });
  }

  async function mintaPassword() {
    if (terbuka()) return true;
    if (modalAktif) return false;
    try {
      /* Server adalah acuan: bila password belum pernah dibuat di server Pattiro, tampilkan "Buat Password Admin".
         Tanda di perangkat hanya dipakai bila server tidak bisa dihubungi. */
      let ada;
      try { ada = !!(await status()).pengaturan; if (ada) localStorage.setItem(ADA, "1"); else localStorage.removeItem(ADA); }
      catch (_) { ada = localStorage.getItem(ADA) === "1"; }
      const r = await modal({ mode: ada ? "masuk" : "buat" });
      if (r) pakaiSesi(r);
      return !!r;
    } catch (e) { alert(e.message); return false; }
  }

  window.SandiServer = { token: () => sesi()?.token || "", status, modal, perbaruiPengaturan: pakaiSesi };

  /* ---------- Penjaga fungsi ---------- */
  const TAB = { kelas: "tabKelas", analisis: "tabAnalisis", rekap: "tabRekap" };
  const HALAMAN = { kelas: "pageKelas", analisis: "pageAnalisis", rekap: "pageRekap" };
  function pulihTabAktif() {            // kembalikan sorotan menu ke halaman yang sedang tampil
    const aktif = Object.keys(HALAMAN).find(k => !document.getElementById(HALAMAN[k])?.classList.contains("hidden")) || "analisis";
    Object.keys(TAB).forEach(k => document.getElementById(TAB[k])?.classList.toggle("active", k === aktif));
  }

  /* Fungsi yang mengubah data kelas / siswa */
  const FUNGSI_UBAH = [
    "tambahKelasPeriode", "editKelasPeriode", "hapusKelasPeriode",
    "tambahSiswa", "editSiswa", "hapusSiswa", "hapusSemuaSiswaKelasIni",
    "konfirmasiSimpanPasteSiswa", "salinSiswaDariPeriodeLain",
    "simpanUrutanKelas", "simpanUrutanSiswa"
  ];

  function pasang() {
    /* Keluar dari aplikasi = sesi Pengaturan ikut ditutup */
    document.addEventListener("click", e => {
      const b = e.target.closest(".sidebar-nav button");
      if (b && /keluar/i.test(b.textContent)) window.kunciPengaturanSekarang();
    }, true);
    const asli = window.switchPage;
    if (typeof asli !== "function") return console.warn("kunci-kelas: switchPage tidak ditemukan");

    window.switchPage = function (halaman) {
      if (halaman !== "kelas") return asli.apply(this, arguments);   // keluar dari Kelas = kunci lagi
      if (terbuka()) return asli.apply(this, arguments);
      const args = arguments, self = this;
      mintaPassword().then(ok => { if (ok) asli.apply(self, args); else pulihTabAktif(); });
    };

    FUNGSI_UBAH.forEach(nama => {
      const f = window[nama];
      if (typeof f !== "function") return;
      window[nama] = function () {
        if (terbuka()) return f.apply(this, arguments);
        const args = arguments, self = this;
        mintaPassword().then(ok => { if (ok) f.apply(self, args); });
      };
    });

    /* Tempel (paste) daftar siswa dari Excel */
    const tempel = window.onPasteSiswaExcel;
    if (typeof tempel === "function") {
      window.onPasteSiswaExcel = function (e) {
        if (terbuka()) return tempel.apply(this, arguments);
        if (e && e.preventDefault) e.preventDefault();
        mintaPassword();
      };
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pasang);
  else pasang();
})();
