/* ============================================================
   Maxodus Portfolio — iOS look (v33)
   Dynamic-island header, menu mobile, dock magnification.
   ============================================================ */
(function () {
  'use strict';

  // ---- i18n ID/EN ----
  var I18N = {
    id: {
      navWork: 'Aplikasi', navAbout: 'Tentang', navContact: 'Kontak',
      heroStatus: 'Rilis & terbuka', heroSub: 'Aplikasi desktop Windows dan Android, dibuat dari nol.',
      heroCta: 'Lihat aplikasi',
      wRelLabel: 'Aplikasi rilis', wRelFoot: 'Windows & Android',
      wLangLabel: 'Bahasa', wLangFoot: 'Native, tanpa framework berat',
      wCodeLabel: 'Kode', wCodeMid: 'Open source',
      secWork: 'Aplikasi', secWorkSub: 'Ketuk ikon untuk membuka situs proyek.',
      secAbout: 'Tentang', secAboutSub: 'Saya menulis perangkat lunak yang benar-benar berjalan di desktop dan perangkat seluler, dekat dengan sistem operasi.',
      aboutIntro: 'Tiap proyek dikerjakan dari nol: dari desain antarmuka hingga integrasi sistem, tanpa bergantung pada bloatware. Hasilnya aplikasi yang ringan, terbuka, dan langsung berfungsi. Semua kode sumber tersedia di GitHub.',
      tRust: 'Dock, player, overlay', tCsharp: 'Panel kendali daya',
      tKotlin: 'Android, Material 3', tTs: 'Plugin & marketplace',
      tWin32: 'Dari nol, tanpa wrapper', tTauri: 'Desktop ringan',
      secContact: 'Lihat kode sumbernya',
      secContactSub: 'Semua proyek tersedia di GitHub. Jelajahi repositori, baca dokumentasi, atau coba sendiri.',
      secContactCta: 'Kunjungi GitHub',
      sheetOpen: 'Buka situs proyek', sheetClose: 'Tutup',
      entryTitle: 'Selamat datang',
      entrySub: 'Selamat datang di universum Maxodus.',
      entryStart: 'MULAI',
      entrySkip: 'Lewati'
    },
    en: {
      navWork: 'Apps', navAbout: 'About', navContact: 'Contact',
      heroStatus: 'Released & open source', heroSub: 'Windows and Android desktop apps, built from scratch.',
      heroCta: 'View apps',
      wRelLabel: 'Released apps', wRelFoot: 'Windows & Android',
      wLangLabel: 'Languages', wLangFoot: 'Native, no heavy frameworks',
      wCodeLabel: 'Code', wCodeMid: 'Open source',
      secWork: 'Apps', secWorkSub: 'Tap an icon to open the project site.',
      secAbout: 'About', secAboutSub: 'I build software that truly runs on desktop and mobile, close to the operating system.',
      aboutIntro: 'Every project is built from scratch: from interface design to system integration, without relying on bloatware. The result is lightweight, open, and ready-to-use software. All source code is available on GitHub.',
      tRust: 'Dock, player, overlay', tCsharp: 'Power control panel',
      tKotlin: 'Android, Material 3', tTs: 'Plugin & marketplace',
      tWin32: 'From scratch, no wrapper', tTauri: 'Lightweight desktop',
      secContact: 'See the source code',
      secContactSub: 'All projects are available on GitHub. Explore the repos, read the docs, or try them yourself.',
      secContactCta: 'Visit GitHub',
      sheetOpen: 'Open project site', sheetClose: 'Close',
      entryTitle: 'Welcome',
      entrySub: 'Welcome to the Maxodus universe.',
      entryStart: 'START',
      entrySkip: 'Skip'
    }
  };
  var LS_KEY = 'maxodus-lang';
  var lang = 'id';
  try {
    var saved = localStorage.getItem(LS_KEY);
    if (saved === 'en' || saved === 'id') lang = saved;
    else lang = (navigator.language || 'id').slice(0, 2).toLowerCase() === 'en' ? 'en' : 'id';
  } catch (e) {}

  // ---- Loading screen ----
  var loadStatus = document.getElementById('loadingStatus');
  var loadBar = document.querySelector('.loading-bar span');
  var loadingEl = document.getElementById('loading');
  var loadSteps = [
    'Memuat aset',
    'Siapkan renderer',
    'Siapkan antarmuka',
    'Masuk ke dunia'
  ];
  var loadIdx = 0;
  function tickLoading() {
    if (!loadingEl || loadIdx >= loadSteps.length * 5) {
      if (loadingEl) loadingEl.classList.add('hidden');
      return;
    }
    loadIdx++;
    var pct = Math.round((loadIdx / (loadSteps.length * 5)) * 100);
    if (loadBar) loadBar.style.width = pct + '%';
    if (loadStatus && loadIdx % 5 === 0) loadStatus.textContent = loadSteps[Math.floor((loadIdx - 1) / 5)] + '...';
    setTimeout(tickLoading, 250);
  }
  if (loadingEl) tickLoading();

  function applyLang(l) {
    lang = l;
    document.documentElement.setAttribute('lang', l === 'en' ? 'en' : 'id');
    var dict = I18N[l];
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (dict[k]) el.textContent = dict[k];
    });
    var toggle = document.getElementById('lang-toggle');
    if (toggle) toggle.textContent = l === 'en' ? 'ID' : 'EN';
    try { localStorage.setItem(LS_KEY, l); } catch (e) {}
  }

  // Wait for DOM to be fully loaded
  document.addEventListener('DOMContentLoaded', function () {
    applyLang(lang);

    // Entry screen
    var entry = document.getElementById('entry');
    var entryStart = document.getElementById('entryStart');
    var entrySkip = document.getElementById('entrySkip');
    function enterSite() {
      if (entry) { entry.classList.add('hidden'); entry.setAttribute('aria-hidden', 'true'); }
    }
    if (entryStart) entryStart.addEventListener('click', enterSite);
    if (entrySkip) entrySkip.addEventListener('click', enterSite);

    var langToggle = document.getElementById('lang-toggle');
    if (langToggle) {
      langToggle.addEventListener('click', function () {
        applyLang(lang === 'en' ? 'id' : 'en');
      });
    }
    // Menu mobile
    var toggle = document.getElementById('menu-toggle');
    var nav = document.getElementById('site-nav');
    if (toggle && nav) {
      function openMenu(open) {
        nav.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
      }
      toggle.addEventListener('click', function () { openMenu(!nav.classList.contains('open')); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && nav.classList.contains('open')) openMenu(false);
      });
      document.addEventListener('click', function (e) {
        if (nav.classList.contains('open') && !nav.contains(e.target) && e.target !== toggle) openMenu(false);
      });
    }

    // Dynamic island: melebar saat halaman digulir
    var island = document.querySelector('.island');
    if (island) {
      var ticking = false;
      window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          island.classList.toggle('wide', window.scrollY > 24);
          ticking = false;
        });
      }, { passive: true });
    }

    // Bottom sheet: buka saat ikon app diketik
    var sheet = document.getElementById('sheet');
    var sheetBackdrop = document.getElementById('sheet-backdrop');
    var sheetTitle = document.getElementById('sheet-title');
    var sheetDesc = document.querySelector('.sheet-desc');
    var sheetBtn = document.querySelector('.sheet-btn');
    var sheetClose = document.querySelector('.sheet-close');

    function openSheet(app) {
      sheetTitle.textContent = app.querySelector('.app-name').textContent;
      sheetDesc.textContent = app.getAttribute('data-desc');
      sheetBtn.href = app.getAttribute('href');
      sheet.removeAttribute('hidden');
      sheetBackdrop.removeAttribute('hidden');
      // requestAnimationFrame agar transisi dari hidden (display) bisa jalan
      requestAnimationFrame(function () {
        sheet.classList.add('open');
        sheetBackdrop.classList.add('open');
      });
    }
    function closeSheet() {
      sheet.classList.remove('open');
      sheetBackdrop.classList.remove('open');
      setTimeout(function () { sheet.setAttribute('hidden', ''); sheetBackdrop.setAttribute('hidden', ''); }, 500);
    }

    document.querySelectorAll('.app').forEach(function (app) {
      app.addEventListener('click', function (e) {
        e.preventDefault();
        openSheet(app);
      });
    });
    sheetClose.addEventListener('click', closeSheet);
    sheetBackdrop.addEventListener('click', closeSheet);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !sheet.hasAttribute('hidden')) closeSheet();
    });

    // Dock magnification
    var dock = document.getElementById('dock');
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (dock && fine && !calm) {
      var apps = Array.from(dock.querySelectorAll('.dock-app'));
      dock.addEventListener('pointermove', function (e) {
        apps.forEach(function (app) {
          var a = app.getBoundingClientRect();
          var d = Math.abs(e.clientX - (a.left + a.width / 2));
          var t = Math.max(0, 1 - d / 110);
          app.style.transform = 'translateY(' + (-14 * t) + 'px) scale(' + (1 + .34 * t) + ')';
        });
      });
      dock.addEventListener('pointerleave', function () {
        apps.forEach(function (app) { app.style.transform = ''; });
      });
    }
  });
})();