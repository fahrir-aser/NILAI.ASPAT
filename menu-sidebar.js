/* menu-sidebar.js — Bersih tanpa bercak bayangan di kanan, header rapi & tombol hamburger di header */
(function () {
  const STYLE_ID = "menu-sidebar-asadiyah-style";
  const COMPACT_KEY = "sidebar_compact_mode_pattiro_v1";
  const SESSION_KEY = "sesi_penilaian_pattiro_v1";
  const NAMA_MADRASAH = {
    MA: "MA. As'adiyah Pattiro",
    MTs: "MTs. As'adiyah Pattiro"
  };

  const ICONS = {
    hamburger: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
    beranda: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
    kelas: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    input: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    analisis: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    rekap: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="20"/></svg>`,
    download: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    default: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/></svg>`
  };

  const cssCode = `
    :root {
      --ms-sidebar-w: 256px;
      --ms-sidebar-mini: 78px;
      --ms-sidebar-bg: #132229;
      --ms-active-grad: linear-gradient(120deg, #0d9488 0%, #14b8a6 75%, #2dd4bf 100%);
    }
    body:not(.ms-compact) .sidebar {
      width: var(--ms-sidebar-w) !important;
      background: linear-gradient(180deg, #162730 0%, var(--ms-sidebar-bg) 100%) !important;
      border-right: 1px solid rgba(94, 234, 212, 0.22) !important;
      box-shadow: 6px 0 22px rgba(7, 13, 18, 0.25) !important;
    }
    body:not(.ms-compact) {
      padding-left: var(--ms-sidebar-w) !important;
    }
    .sidebar-brand {
      background: linear-gradient(180deg, #ffffff 0%, #f4fbf9 100%) !important;
      padding: 10px 10px !important;
      gap: 7px !important;
      border-bottom: 3px solid #15803d !important;
      overflow: hidden !important;
      width: 100% !important;
    }
    .sidebar-brand-logo {
      width: 36px !important;
      height: 36px !important;
      flex-shrink: 0 !important;
    }
    .sidebar-brand-text {
      min-width: 0 !important;
      flex: 1 1 auto !important;
      overflow: hidden !important;
    }
    .sidebar-app-name {
      font-size: clamp(12px, 0.95vw, 13.5px) !important;
      font-weight: 800 !important;
      color: #0f172a !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      line-height: 1.2 !important;
    }
    .sidebar-school-name {
      font-size: clamp(9.2px, 0.78vw, 10.2px) !important;
      font-weight: 700 !important;
      color: #334155 !important;
      letter-spacing: -0.2px !important;
      margin-top: 2px !important;
      white-space: nowrap !important;
      overflow: visible !important;
      text-overflow: clip !important;
      line-height: 1.2 !important;
    }
    .ms-hamburger-btn {
      width: 30px !important;
      height: 30px !important;
      min-height: 30px !important;
      padding: 0 !important;
      border-radius: 8px !important;
      border: 1px solid rgba(13, 148, 136, 0.35) !important;
      background: #ecfdf5 !important;
      color: #0f766e !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      flex-shrink: 0 !important;
      box-shadow: 0 2px 5px rgba(15, 23, 42, 0.08) !important;
    }
    .ms-hamburger-btn:hover {
      background: #0d9488 !important;
      color: #ffffff !important;
      border-color: #0f766e !important;
    }
    .sidebar-section-label {
      color: #94a3b8 !important;
      font-size: 10.5px !important;
      letter-spacing: 0.9px !important;
      padding: 14px 16px 6px !important;
      white-space: nowrap !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
    }
    .sidebar-nav {
      gap: 6px !important;
      padding: 4px 10px 18px !important;
    }
    .sidebar-nav button {
      position: relative !important;
      width: 100% !important;
      display: flex !important;
      align-items: center !important;
      gap: 10px !important;
      margin: 0 !important;
      padding: 10px 14px !important;
      border-radius: 12px !important;
      background: rgba(255, 255, 255, 0.03) !important;
      color: #dbe6ec !important;
      border: 1px solid rgba(148, 163, 184, 0.18) !important;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.06) !important;
      font-size: 13px !important;
      font-weight: 600 !important;
      min-height: 40px !important;
      white-space: nowrap !important;
      transition: transform 0.2s ease, background 0.2s ease, border-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease !important;
    }
    .ms-menu-icon {
      width: 20px;
      height: 20px;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #2dd4bf;
    }
    .ms-menu-text {
      min-width: 0;
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sidebar-nav button:not(.active):hover {
      transform: translateX(3px) translateY(-1px) !important;
      background: linear-gradient(90deg, rgba(20, 184, 166, 0.16) 0%, rgba(13, 148, 136, 0.08) 100%) !important;
      border-color: rgba(94, 234, 212, 0.52) !important;
      color: #ffffff !important;
      box-shadow: 0 6px 14px -4px rgba(13, 148, 136, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.15) !important;
    }
    .sidebar-nav button.active {
      width: 100% !important;
      margin: 0 !important;
      padding: 10px 14px !important;
      background: var(--ms-active-grad) !important;
      border: 1px solid rgba(167, 243, 208, 0.78) !important;
      border-radius: 14px !important;
      color: #ffffff !important;
      transform: translateX(2px) !important;
      box-shadow: 0 8px 18px -4px rgba(20, 184, 166, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.35) !important;
    }
    .sidebar-nav button.active::before,
    .sidebar-nav button.active::after {
      content: none !important;
      display: none !important;
    }
    .sidebar-nav button.active .ms-menu-icon {
      color: #ffffff !important;
    }
    body.ms-compact .sidebar {
      width: var(--ms-sidebar-mini) !important;
      max-width: var(--ms-sidebar-mini) !important;
    }
    body.ms-compact {
      padding-left: var(--ms-sidebar-mini) !important;
    }
    body.ms-compact .sidebar-brand {
      justify-content: center !important;
      padding: 10px 6px !important;
    }
    body.ms-compact .sidebar-brand-logo,
    body.ms-compact .sidebar-brand-text,
    body.ms-compact .sidebar-section-label,
    body.ms-compact .ms-menu-text {
      display: none !important;
    }
    body.ms-compact .sidebar-nav {
      padding: 4px 8px 18px !important;
    }
    body.ms-compact .sidebar-nav button {
      justify-content: center !important;
      padding: 10px !important;
      gap: 0 !important;
    }
    @media (max-width: 899px) {
      body:not(.ms-compact) {
        padding-left: 0 !important;
      }
      body.ms-compact {
        padding-left: 0 !important;
      }
    }
  `;

  function ambilTingkatanAktif() {
    try {
      const params = new URLSearchParams(window.location.search);
      const qTingkatan = (params.get("tingkatan") || "").trim();
      if (qTingkatan === "MTs" || qTingkatan === "MA") return qTingkatan;
    } catch (_) {}

    const globalEl = document.getElementById("globalTingkatan");
    if (globalEl && (globalEl.value === "MTs" || globalEl.value === "MA")) {
      return globalEl.value;
    }

    try {
      const sesi = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      if (sesi && (sesi.tingkatan === "MTs" || sesi.tingkatan === "MA")) {
        return sesi.tingkatan;
      }
    } catch (_) {}

    return "MA";
  }

  function sinkronkanNamaMadrasah() {
    const tingkatan = ambilTingkatanAktif();
    const namaSekolah = NAMA_MADRASAH[tingkatan] || NAMA_MADRASAH.MA;
    const appEl = document.querySelector(".sidebar-app-name");
    if (appEl && appEl.textContent.trim() !== "NILAI ASPAT") {
      appEl.textContent = "NILAI ASPAT";
    }
    const sideEl = document.getElementById("sidebarSekolah");
    if (sideEl) {
      sideEl.textContent = namaSekolah;
      sideEl.title = namaSekolah;
    }
    const toolEl = document.getElementById("toolbarSekolah");
    if (toolEl) {
      toolEl.textContent = namaSekolah;
    }
  }

  function pilihIkon(teks) {
    const t = String(teks || "").toLowerCase();
    if (t.includes("beranda")) return ICONS.beranda;
    if (t.includes("akhir")) return ICONS.rekap;
    if (t.includes("kelas") || t.includes("siswa")) return ICONS.kelas;
    if (t.includes("input") || t.includes("nilai")) return ICONS.input;
    if (t.includes("analisis")) return ICONS.analisis;
    if (t.includes("rekap") && !t.includes("download")) return ICONS.rekap;
    if (t.includes("download")) return ICONS.download;
    return ICONS.default;
  }

  function injectStyle() {
    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement("style");
      el.id = STYLE_ID;
      document.head.appendChild(el);
    }
    el.textContent = cssCode;
  }

  function decorateNavButtons() {
    const buttons = Array.from(document.querySelectorAll(".sidebar-nav button"));
    buttons.forEach((btn) => {
      if (btn.dataset.msDecorated === "1") return;
      const label = (btn.textContent || "").trim();
      if (!label) return;
      btn.dataset.msDecorated = "1";
      btn.setAttribute("title", label);
      btn.innerHTML = `
        <span class="ms-menu-icon" aria-hidden="true">${pilihIkon(label)}</span>
        <span class="ms-menu-text">${label}</span>
      `;
    });
  }

  function applyCompact(compact) {
    document.body.classList.toggle("ms-compact", Boolean(compact));
    const btn = document.getElementById("msHamburgerBtn");
    if (btn) {
      btn.title = compact ? "Tampilkan nama menu & header" : "Kecilkan jadi ikon saja";
      btn.setAttribute("aria-label", compact ? "Tampilkan nama menu & header" : "Kecilkan jadi ikon saja");
    }
    try {
      localStorage.setItem(COMPACT_KEY, compact ? "1" : "0");
    } catch (_) {}
  }

  function ensureHamburgerInBrand() {
    const brand = document.querySelector(".sidebar-brand");
    if (!brand || document.getElementById("msHamburgerBtn")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "msHamburgerBtn";
    btn.className = "ms-hamburger-btn";
    btn.innerHTML = ICONS.hamburger;
    btn.title = "Kecilkan jadi ikon saja";
    btn.setAttribute("aria-label", "Kecilkan jadi ikon saja");
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const next = !document.body.classList.contains("ms-compact");
      applyCompact(next);
    });
    const closeBtn = brand.querySelector(".sidebar-close-btn");
    if (closeBtn) {
      brand.insertBefore(btn, closeBtn);
    } else {
      brand.appendChild(btn);
    }
  }

  function syncActiveFromPage() {
    const buttons = Array.from(document.querySelectorAll(".sidebar-nav button"));
    if (!buttons.length) return;
    const activeBtn = buttons.find((b) => b.classList.contains("active")) || buttons[0];
    buttons.forEach((b) => b.classList.toggle("active", b === activeBtn));
  }

  function init() {
    injectStyle();
    sinkronkanNamaMadrasah();
    decorateNavButtons();
    ensureHamburgerInBrand();
    syncActiveFromPage();

    let saved = false;
    try {
      saved = localStorage.getItem(COMPACT_KEY) === "1";
    } catch (_) {}
    applyCompact(saved);

    document.querySelectorAll(".sidebar-nav button").forEach((btn) => {
      if (btn.dataset.msClickBound === "1") return;
      btn.dataset.msClickBound = "1";
      btn.addEventListener("click", () => {
        document.querySelectorAll(".sidebar-nav button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });

    window.MenuSidebarController = {
      setActiveByText(text) {
        const clean = String(text || "").trim().toLowerCase();
        const target = Array.from(document.querySelectorAll(".sidebar-nav button")).find((b) =>
          (b.textContent || "").trim().toLowerCase().includes(clean)
        );
        if (target) {
          document.querySelectorAll(".sidebar-nav button").forEach((b) => b.classList.remove("active"));
          target.classList.add("active");
        }
      },
      setCompact(flag) {
        applyCompact(Boolean(flag));
      },
      setSchoolName(tingkatan) {
        const sideEl = document.getElementById("sidebarSekolah");
        const toolEl = document.getElementById("toolbarSekolah");
        const teks = NAMA_MADRASAH[tingkatan] || tingkatan || NAMA_MADRASAH.MA;
        if (sideEl) {
          sideEl.textContent = teks;
          sideEl.title = teks;
        }
        if (toolEl) {
          toolEl.textContent = teks;
        }
      },
      refresh: init
    };
  }

  sinkronkanNamaMadrasah();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
