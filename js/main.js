/* ============================================================
   Maxodus Portfolio — iOS look (v33)
   Dynamic-island header, menu mobile, dock magnification.
   ============================================================ */
(function () {
  'use strict';

  // Wait for DOM to be fully loaded
  document.addEventListener('DOMContentLoaded', function () {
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