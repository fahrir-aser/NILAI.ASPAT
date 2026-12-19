/* Efek visual saja: sorot mengikuti kursor dan riak klik. */
document.addEventListener("pointermove", e => {
  const b = e.target.closest(".sidebar-nav button");
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty("--x", e.clientX - r.left + "px");
  b.style.setProperty("--y", e.clientY - r.top + "px");
});
document.addEventListener("pointerdown", e => {
  const b = e.target.closest(".sidebar-nav button, .btn-masuk");
  if (!b) return;
  const r = b.getBoundingClientRect(), s = document.createElement("span");
  if (getComputedStyle(b).position === "static") b.style.position = "relative";
  b.style.overflow = "hidden";
  s.className = "riak";
  s.style.left = e.clientX - r.left + "px";
  s.style.top = e.clientY - r.top + "px";
  b.appendChild(s);
  setTimeout(() => s.remove(), 600);
});
/* Ikon khusus untuk tombol Keluar */
addEventListener("load", () => {
  document.querySelectorAll(".sidebar-nav button").forEach(b => {
    const i = b.querySelector(".ms-menu-icon");
    if (i && /keluar/i.test(b.textContent)) i.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>';
  });
});
/* Penanda menu (tanpa mengubah teks tombol) dan info bilah atas */
addEventListener("load", () => {
  const tombol = [...document.querySelectorAll(".sidebar-nav button")];
  tombol.forEach(b => {
    const m = b.textContent.toLowerCase().match(/beranda|kelas|input|analisis|akhir|keluar/);
    if (m) b.dataset.menu = m[0];
  });
  const atas = document.querySelector(".topbar");
  if (!atas || !tombol.length) return;
  const info = document.createElement("div");
  info.className = "info-atas";
  const nama = document.createElement("b"), waktu = document.createElement("span");
  info.append(nama, waktu);
  atas.appendChild(info);
  const segarkan = () => {
    const a = document.querySelector(".sidebar-nav button.active") || tombol[0];
    nama.textContent = a.textContent.trim();
    info.style.setProperty("--w", getComputedStyle(a).getPropertyValue("--w"));
    waktu.textContent = new Date().toLocaleString("id-ID", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  };
  const amati = new MutationObserver(segarkan);
  tombol.forEach(b => amati.observe(b, { attributes: true, attributeFilter: ["class"] }));
  segarkan();
  setInterval(segarkan, 30000);
});
/* Menu pilihan modern untuk select di Kelas & Siswa (select asli tetap dipakai) */
(() => {
  let menu = null, jenisTerakhir = "mouse";
  document.addEventListener("pointerdown", e => { jenisTerakhir = e.pointerType; }, true);
  const tutup = () => { if (menu) menu.remove(); menu = null; };
  document.addEventListener("pointerdown", e => {
    if (menu && menu.contains(e.target)) return;
    tutup();
    const sel = e.target.closest("#pageKelas select");
    if (!sel || sel.disabled || e.pointerType !== "mouse") return;
    e.preventDefault();
    sel.focus();
    menu = document.createElement("div");
    menu.className = "menu-pilih";
    const r = sel.getBoundingClientRect();
    Object.assign(menu.style, { left: r.left + "px", top: r.bottom + 6 + "px", width: r.width + "px" });
    [...sel.options].forEach(o => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = o.textContent;
      if (o.selected) b.className = "dipilih";
      b.onclick = () => {
        const ganti = sel.value !== o.value;
        sel.value = o.value;
        tutup();
        if (ganti) sel.dispatchEvent(new Event("change", { bubbles: true }));
      };
      menu.appendChild(b);
    });
    document.body.appendChild(menu);
  });
  document.addEventListener("mousedown", e => {
    /* Hanya untuk mouse. Di HP/sentuh JANGAN dicegah, kalau tidak dropdown bawaan tidak muncul */
    if (jenisTerakhir === "mouse" && e.target.closest("#pageKelas select")) e.preventDefault();
  });
  addEventListener("scroll", e => { if (menu && !menu.contains(e.target)) tutup(); }, true);
  addEventListener("keydown", e => { if (e.key === "Escape") tutup(); });
})();
