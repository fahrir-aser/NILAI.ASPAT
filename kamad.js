/* kamad.js — Kartu "Kepala Madrasah" di menu Pengaturan.
   Nama & NIP Kamad diisi sekali per tingkatan (MA dan MTs sendiri-sendiri), lalu dipakai otomatis
   di Analisis dan Nilai Akhir. Nama guru tetap diketik manual di halaman masing-masing.
   Penyimpanan: server (Apps Script, butuh sesi Pengaturan) + salinan di perangkat (kamad_pattiro_v1).
   Pasang di index.html SETELAH pengaturan.js:  <script src="./kamad.js"></script> */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const KEY = "kamad_pattiro_v1", TING = ["MA", "MTs"];
  const NAMA = { MA: "MA. As'adiyah Pattiro", MTs: "MTs. As'adiyah Pattiro" };
  const bersih = v => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
  const url = () => typeof APPS_SCRIPT_URL !== "undefined" ? APPS_SCRIPT_URL : "";
  const baca = () => { try { const d = JSON.parse(localStorage.getItem(KEY) || "{}"); return d && typeof d === "object" ? d : {}; } catch (_) { return {}; } };
  const tulis = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (_) {} };

  const menu = document.querySelector("#pageKelas .pm-menu");
  const grup = [...document.querySelectorAll("#pageKelas .pm-grup")];
  if (!menu || !grup.length) return console.warn("kamad: menu Pengaturan tidak ditemukan");

  /* ---------- Tampilan ---------- */
  const css = document.createElement("style");
  css.textContent = `
  .pm-menu{grid-template-columns:repeat(3,minmax(0,1fr)) auto auto}
  .pm-k3{background:linear-gradient(135deg,#f59e0b,#ef4444)}
  .km-grup{animation:pm-muncul .22s ease-out}
  .km-panel{background:#fff;border:1px solid #e2e8f0;border-radius:20px;overflow:hidden;box-shadow:0 12px 28px -20px rgba(15,23,42,.45)}
  .km-panel>header{padding:13px 18px;background:linear-gradient(120deg,#f59e0b,#ef4444);color:#fff;font-weight:800;font-size:15px}
  .km-badan{padding:16px;display:grid;gap:14px}
  .km-info{margin:0;font-size:12.5px;line-height:1.5;color:#475569}
  .km-isi{display:grid;grid-template-columns:minmax(0,520px);gap:14px}
  .km-kartu[hidden]{display:none}
  .km-kartu{border:1px solid #fde68a;background:linear-gradient(180deg,#fffbeb,#fff);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px;min-width:0}
  .km-kartu h6{margin:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:14px;font-weight:800;color:#92400e}
  .km-aktif{font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:99px;background:#0d9488;color:#fff}
  .km-kartu .field{display:flex;flex-direction:column;gap:5px}
  .km-kartu label{font-size:12px;font-weight:700;color:#475569}
  .km-kartu input{width:100%;box-sizing:border-box;padding:11px 12px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:14px;outline:none;background:#fff}
  .km-kartu input:focus{border-color:#f59e0b;box-shadow:0 0 0 3px rgba(245,158,11,.2)}
  .km-simpan{padding:11px;border-radius:12px;border:1px solid #b45309;background:linear-gradient(120deg,#f59e0b,#ef4444);color:#fff;font-weight:800;font-size:13.5px;cursor:pointer;font-family:inherit}
  .km-simpan:disabled{opacity:.6;cursor:wait}
  .km-pesan{min-height:16px;font-size:12px;font-weight:700;color:#475569}
  .km-pesan.ok{color:#15803d}.km-pesan.gagal{color:#b91c1c}
  @media(max-width:1100px){.pm-menu{grid-template-columns:repeat(3,minmax(0,1fr))}.pm-kunci{min-height:48px}}
  @media(max-width:700px){.pm-menu{grid-template-columns:1fr}.km-isi{grid-template-columns:minmax(0,1fr)}}`;
  document.head.appendChild(css);

  const blok = t => `<div class="km-kartu" data-t="${t}">
      <h6>${NAMA[t]}</h6>
      <div class="field"><label for="kmNama${t}">Nama Kepala Madrasah</label><input type="text" id="kmNama${t}" placeholder="Contoh: Drs. Nama Lengkap, M.Pd." autocomplete="off" spellcheck="false"></div>
      <div class="field"><label for="kmNip${t}">NIP</label><input type="text" id="kmNip${t}" placeholder="Kosongkan bila tidak ada" autocomplete="off" inputmode="numeric" spellcheck="false"></div>
      <button type="button" class="km-simpan" data-t="${t}">Simpan ${t}</button>
      <div class="km-pesan" role="status"></div>
    </div>`;

  const panel = document.createElement("div");
  panel.className = "km-grup pm-sembunyi";
  panel.innerHTML = `<section class="km-panel"><header>Kepala Madrasah</header><div class="km-badan">
      <p class="km-info">Isi sekali di sini. Nama dan NIP Kepala Madrasah akan muncul otomatis di <b>Analisis</b> dan <b>Nilai Akhir</b>. Yang tampil di sini hanya Kamad untuk tingkatan yang sedang Anda pakai, jadi MA dan MTs tidak saling menimpa. Nama guru tetap diketik manual di halaman masing-masing.</p>
      <div class="km-isi">${TING.map(blok).join("")}</div></div></section>`;
  grup[grup.length - 1].after(panel);

  const ikon = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/></svg>';
  const panah = '<svg class="pm-panah" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>';
  const kartu = document.createElement("button");
  kartu.type = "button";
  kartu.className = "pm-kartu pm-k3";
  kartu.setAttribute("aria-expanded", "false");
  kartu.innerHTML = `<span class="pm-ikon">${ikon}</span><span><b>Kepala Madrasah</b><small>Nama &amp; NIP Kamad tingkatan ini</small></span>${panah}`;
  menu.insertBefore(kartu, menu.querySelector(".pm-sandi") || null);

  const lain = () => [...menu.querySelectorAll(".pm-kartu")].filter(b => b !== kartu);
  function tutupPanel() { panel.classList.add("pm-sembunyi"); kartu.classList.remove("on"); kartu.setAttribute("aria-expanded", "false"); }
  kartu.addEventListener("click", () => {
    const buka = panel.classList.contains("pm-sembunyi");
    if (!buka) return tutupPanel();
    lain().filter(b => b.classList.contains("on")).forEach(b => b.click());   // tutup kartu lain lewat logikanya sendiri
    grup.forEach(g => g.classList.add("pm-sembunyi"));
    panel.classList.remove("pm-sembunyi");
    kartu.classList.add("on");
    kartu.setAttribute("aria-expanded", "true");
    isiForm();
    panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  lain().forEach(b => b.addEventListener("click", tutupPanel));

  /* ---------- Isi form dari data tersimpan ---------- */
  function tingkatanAktif() { try { return getTingkatan(); } catch (_) { return ""; } }
  function isiForm() {
    const d = baca(), aktif = tingkatanAktif();
    TING.forEach(t => {
      const n = $("kmNama" + t), p = $("kmNip" + t);
      if (n && document.activeElement !== n) n.value = (d[t] && d[t].nama) || "";
      if (p && document.activeElement !== p) p.value = (d[t] && d[t].nip) || "";
      const k = panel.querySelector(`.km-kartu[data-t="${t}"]`);
      if (k) k.hidden = t !== aktif;
    });
  }
  document.addEventListener("change", e => { if (e.target && e.target.id === "globalTingkatan") isiForm(); });

  /* ---------- Simpan ke server lalu ke perangkat ---------- */
  panel.addEventListener("click", async e => {
    const b = e.target.closest(".km-simpan");
    if (!b) return;
    const t = b.dataset.t;
    if (t !== tingkatanAktif()) return;   // hanya boleh mengubah Kamad tingkatan yang sedang dipakai
    const pesan = b.parentElement.querySelector(".km-pesan");
    const nama = bersih($("kmNama" + t).value), nip = bersih($("kmNip" + t).value);
    const set = (teks, kelas) => { pesan.textContent = teks; pesan.className = "km-pesan " + (kelas || ""); };
    const SS = window.SandiServer, token = SS && SS.token();
    if (!token) { set("Sesi Pengaturan habis. Masukkan password lagi.", "gagal"); window.kunciPengaturanSekarang?.(); return window.switchPage?.("kelas"); }
    if (!url()) return set("Alamat server belum diatur.", "gagal");
    b.disabled = true; set("Menyimpan...");
    try {
      const r = await fetch(url(), { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ action: "save_kamad", tingkatan: t, nama, nip, token }) });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || "Server menolak.");
      const d = baca();
      d[t] = { nama, nip, at: j.at || new Date().toISOString() };
      tulis(d);
      set(nama ? "Tersimpan. Otomatis dipakai di Analisis & Nilai Akhir." : "Dikosongkan.", "ok");
    } catch (err) {
      if (/Sesi/i.test(err.message)) { window.kunciPengaturanSekarang?.(); window.switchPage?.("kelas"); }
      set("Gagal menyimpan: " + (err.message || "periksa internet."), "gagal");
    }
    b.disabled = false;
  });

  /* ---------- Tarik dari server (perangkat lain / guru lain ikut mendapat data terbaru) ---------- */
  async function tarik() {
    if (document.hidden || !url()) return;
    try {
      const j = await (await fetch(`${url()}?action=get_kamad&_t=${Date.now()}`, { cache: "no-store" })).json();
      if (!j || !j.ok || !j.kamad) return;
      const d = baca();
      let ubah = false;
      TING.forEach(t => {
        const s = j.kamad[t];
        if (!s) return;
        const c = d[t] || {};
        if (c.nama !== s.nama || c.nip !== s.nip || c.at !== s.at) { d[t] = { nama: s.nama || "", nip: s.nip || "", at: s.at || "" }; ubah = true; }
      });
      if (ubah) { tulis(d); isiForm(); }
    } catch (_) { /* offline: pakai salinan di perangkat */ }
  }
  setInterval(tarik, 10000);
  addEventListener("focus", tarik);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tarik(); });
  setTimeout(tarik, 1200);

  window.KamadMadrasah = { ambil: t => { const k = baca()[t || tingkatanAktif()] || {}; return { nama: k.nama || "", nip: k.nip || "" }; } };
})();
