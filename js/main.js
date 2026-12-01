/* ============================================================
   Maxodus Portfolio — Pixel-art RPG (v7)
   Dunia RPG 2D procedural kaya + plakat kayu dengan logo asli
   aplikasi + musik & efek suara. Tanpa aset screenshot.
   ============================================================ */
(function () {
  'use strict';

  var projects = [
    { id: 'winmac', name: 'WIN MAC', lang: 'Rust', color: '#9bb4ff', mono: 'WM',
      site: 'https://maxodus126.github.io/WinMac/',
      desc: 'Dock ala macOS dan menu bar untuk Windows 11. Ditulis dari nol dengan Rust di atas Win32, tanpa Windhawk dan tanpa patch Explorer.',
      tags: ['Desktop', 'Rust', 'Windows'],
      facts: ['Dock macOS asli di Windows 11', 'Tanpa patch Explorer', 'Dibangun di atas Win32'] },
    { id: 'allsense', name: 'AllSense Control', lang: 'C#', color: '#ffd26a', mono: 'AS',
      site: 'https://maxodus126.github.io/AllSense-Control/',
      desc: 'Panel kendali daya laptop Windows: kecerahan, volume, power mode, dan hotkey global. Tanpa admin dan tanpa driver vendor.',
      tags: ['Utilitas', '.NET', 'Windows'],
      facts: ['Kecerahan & volume satu panel', 'Hotkey global', 'Tanpa admin, tanpa driver vendor'] },
    { id: '9router', name: '9Router Controller Pro', lang: 'Python', color: '#7ee06d', mono: '9R',
      site: 'https://maxodus126.github.io/9router-controller/',
      desc: 'GUI manager untuk 9router. Start dan stop sekali klik, status real-time, monitoring RAM, dan console langsung di jendela aplikasi.',
      tags: ['GUI', 'Python', 'Windows'],
      facts: ['Start/stop sekali klik', 'Monitoring RAM real-time', 'Console terintegrasi'] },
    { id: 'spotifast', name: 'Spotifast', lang: 'TypeScript', color: '#b6f27a', mono: 'SF',
      site: 'https://maxodus126.github.io/Spotifast/',
      desc: 'Marketplace Spotify untuk memasang theme, extension, dan snippet langsung dari dalam aplikasi Spotify.',
      tags: ['Spotify', 'Tool', 'Plugin'],
      facts: ['Pasang tema dari dalam Spotify', 'Extension & snippet', 'Tanpa keluar aplikasi'] },
    { id: 'taskbar', name: 'Taskbar Glass', lang: 'Rust', color: '#6fd8e8', mono: 'TG',
      site: 'https://maxodus126.github.io/Taskbar-Glass/',
      desc: 'Dock liquid-glass untuk Windows 10/11 dengan refraksi wallpaper live, bukan sekadar blur. Dilengkapi widget AI, musik, kalender, dan sistem.',
      tags: ['Dock', 'Rust', 'Windows'],
      facts: ['Refraksi wallpaper live', 'Widget AI, musik, kalender', 'Liquid glass asli'] },
    { id: 'lyra', name: 'Lyra', lang: 'Rust', color: '#c9a2ff', mono: 'LY',
      site: 'https://maxodus126.github.io/Lyra-Music/',
      desc: 'Pemutar musik offline-first untuk desktop Windows dan Android. Streaming YouTube, impor playlist, lirik, equalizer - tanpa iklan dan tanpa akun.',
      tags: ['Musik', 'Rust', 'Tauri'],
      facts: ['Offline-first', 'Streaming YouTube + lirik', 'Tanpa iklan, tanpa akun'] }
  ];

  function logoUrl(p) { return 'assets/img/orb-' + p.id + '.png'; }

  var loaderPct = document.getElementById('loader-pct');
  var loader = document.getElementById('loader');
  var fallback = document.getElementById('fallback');

  var loaderDone = false;
  function finishLoader() {
    if (loaderDone) return;
    loaderDone = true;
    loaderPct.textContent = '100%';
    loader.classList.add('done');
  }

  /* ============================================================
     UI wiring
     ============================================================ */
  var menuList = document.getElementById('menu-list');
  var storyPanel = document.getElementById('panel-story');
  var storyTitle = document.getElementById('story-title');
  var storyKicker = document.getElementById('story-kicker');
  var storyBody = document.getElementById('story-body');
  var storySite = document.getElementById('story-site');
  var menuPanel = document.getElementById('panel-menu');
  var worksGrid = document.getElementById('works-grid');

  function openPanel(p) { p.classList.add('open'); p.setAttribute('aria-hidden', 'false'); }
  function closePanel(p) { p.classList.remove('open'); p.setAttribute('aria-hidden', 'true'); }

  function showStory(proj) {
    storyKicker.textContent = proj.lang;
    storyTitle.textContent = proj.name;
    var facts = proj.facts.map(function (f) { return '<li>' + f + '</li>'; }).join('');
    var tags = proj.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('');
    storyBody.innerHTML =
      '<div class="story-hero" style="--c:' + proj.color + '">' +
        '<img src="' + logoUrl(proj) + '" alt="Logo ' + proj.name + '">' +
      '</div>' +
      '<p class="story-desc">' + proj.desc + '</p>' +
      '<div class="story-tags">' + tags + '</div>' +
      '<h3 class="story-h3">Sorotan</h3>' +
      '<ul class="story-list">' + facts + '</ul>';
    storySite.href = proj.site;
    storySite.textContent = 'Buka Website ' + proj.name;
    openPanel(storyPanel);
    closePanel(menuPanel);
  }

  function buildPlaque(p) {
    var card = document.createElement('article');
    card.className = 'work-card';
    card.style.setProperty('--c', p.color);
    card.innerHTML =
      '<div class="work-top">' +
        '<div class="work-logo"><img src="' + logoUrl(p) + '" alt="Logo ' + p.name + '" loading="lazy"></div>' +
        '<div class="work-meta"><strong>' + p.name + '</strong><span>' + p.lang + '</span></div>' +
      '</div>' +
      '<p class="work-desc">' + p.desc + '</p>' +
      '<div class="work-tags">' + p.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>' +
      '<button class="btn" type="button">Baca Chronicle</button>';
    card.querySelector('.btn').addEventListener('click', function () { showStory(p); });
    return card;
  }

  projects.forEach(function (p) { worksGrid.appendChild(buildPlaque(p)); });

  if (menuList) {
    projects.forEach(function (p, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'menu-item';
      btn.innerHTML =
        '<span class="idx">0' + (i + 1) + '</span>' +
        '<span class="orb" style="--c:' + p.color + '"></span>' +
        '<span class="nm">' + p.name + '</span>' +
        '<span class="lg">' + p.lang + '</span>';
      btn.addEventListener('click', function () { showStory(p); });
      menuList.appendChild(btn);
    });
  }

  var fallbackGrid = document.getElementById('fallback-grid');
  if (fallbackGrid) {
    projects.forEach(function (p) {
      var card = document.createElement('div');
      card.className = 'fallback-card';
      card.style.setProperty('--c', p.color);
      card.innerHTML =
        '<div class="fallback-logo"><img src="' + logoUrl(p) + '" alt="Logo ' + p.name + '"></div>' +
        '<strong>' + p.name + '</strong>' +
        '<p>' + p.desc + '</p>' +
        '<a href="' + p.site + '" target="_blank" rel="noopener">Buka Website</a>';
      fallbackGrid.appendChild(card);
    });
  }

  var btnMenu = document.getElementById('btn-menu');
  if (btnMenu) btnMenu.addEventListener('click', function () {
    var open = menuPanel.classList.contains('open');
    if (open) closePanel(menuPanel); else { openPanel(menuPanel); closePanel(storyPanel); }
    this.setAttribute('aria-expanded', String(!open));
  });
  var btnList = document.getElementById('btn-list');
  if (btnList) btnList.addEventListener('click', function () { openPanel(menuPanel); });
  var btnExplore = document.getElementById('btn-explore');
  if (btnExplore) btnExplore.addEventListener('click', function () {
    document.getElementById('works').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.querySelectorAll('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () { closePanel(document.getElementById(b.dataset.close)); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closePanel(menuPanel); closePanel(storyPanel); }
  });

  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    document.documentElement.classList.toggle('scrolled', y > window.innerHeight * 0.5);
  }, { passive: true });

  /* ============================================================
     Musik ambient + efek suara
     ============================================================ */
  var audio = { ctx: null, master: null, filter: null, running: false, timer: null, chord: 0, sfx: null };
  var CHORDS = [
    [110.00, 220.00, 261.63, 329.63],
    [87.31, 174.61, 220.00, 261.63],
    [130.81, 196.00, 261.63, 329.63],
    [98.00, 196.00, 246.94, 293.66]
  ];
  var CHORD_DUR = 9;
  var VOICE = 0.045;

  function ensureAudio() {
    if (audio.ctx) return true;
    if (!initAudio()) return false;
    var resume = function () {
      if (audio.ctx.state === 'suspended') audio.ctx.resume();
      window.removeEventListener('pointerdown', resume);
      window.removeEventListener('keydown', resume);
    };
    window.addEventListener('pointerdown', resume);
    window.addEventListener('keydown', resume);
    return true;
  }
  function thud() {
    if (!audio.ctx || !audio.sfx) return;
    var t0 = audio.ctx.currentTime;
    var osc = audio.ctx.createOscillator();
    var g = audio.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120, t0);
    osc.frequency.exponentialRampToValueAtTime(55, t0 + 0.08);
    g.gain.setValueAtTime(0.9, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
    osc.connect(g); g.connect(audio.sfx);
    osc.start(t0); osc.stop(t0 + 0.1);
  }
  function crackle() {
    if (!audio.ctx || !audio.sfx) return;
    var t0 = audio.ctx.currentTime;
    var n = audio.ctx.createBufferSource();
    var len = Math.floor(0.03 * audio.ctx.sampleRate);
    var buf = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    n.buffer = buf;
    var g = audio.ctx.createGain();
    g.gain.value = 0.35;
    n.connect(g); g.connect(audio.sfx);
    n.start(t0);
  }
  function initAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audio.ctx = new AC();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = 0.0001;
    audio.filter = audio.ctx.createBiquadFilter();
    audio.filter.type = 'lowpass';
    audio.filter.frequency.value = 900;
    audio.filter.Q.value = 0.7;
    audio.filter.connect(audio.master);
    audio.master.connect(audio.ctx.destination);
    audio.sfx = audio.ctx.createGain();
    audio.sfx.gain.value = 0.5;
    audio.sfx.connect(audio.ctx.destination);
    return true;
  }
  function scheduleChord(idx, t0) {
    var chord = CHORDS[idx % CHORDS.length];
    chord.forEach(function (f, v) {
      var osc = audio.ctx.createOscillator();
      var g = audio.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      osc.detune.value = (Math.random() - 0.5) * 8;
      osc.connect(g); g.connect(audio.filter);
      var a = t0 + v * 0.25;
      g.gain.setValueAtTime(0.0001, a);
      g.gain.linearRampToValueAtTime(VOICE, a + 1.6);
      g.gain.setValueAtTime(VOICE, a + CHORD_DUR);
      g.gain.linearRampToValueAtTime(0.0001, a + CHORD_DUR + 2.4);
      osc.start(a); osc.stop(a + CHORD_DUR + 2.6);
    });
  }
  function startMusic() {
    if (!audio.ctx && !initAudio()) { alert('Browser tidak mendukung Web Audio'); return; }
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    audio.running = true;
    audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
    audio.master.gain.setValueAtTime(audio.master.gain.value, audio.ctx.currentTime);
    audio.master.gain.linearRampToValueAtTime(0.9, audio.ctx.currentTime + 2.2);
    for (var i = 0; i < 3; i++) scheduleChord(audio.chord + i, audio.ctx.currentTime + i * CHORD_DUR + 0.4);
    audio.timer = setInterval(function () {
      audio.chord++;
      if (audio.running) scheduleChord(audio.chord, audio.ctx.currentTime + CHORD_DUR);
    }, CHORD_DUR * 1000);
  }
  function stopMusic() {
    audio.running = false;
    if (audio.timer) { clearInterval(audio.timer); audio.timer = null; }
    audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
    audio.master.gain.linearRampToValueAtTime(0.0001, audio.ctx.currentTime + 1.4);
  }
  var btnMusic = document.getElementById('btn-music');
  if (btnMusic) btnMusic.addEventListener('click', function () {
    var on = audio.running || !audio.ctx;
    if (audio.running) stopMusic(); else startMusic();
    btnMusic.classList.toggle('on', on);
    btnMusic.setAttribute('aria-pressed', String(on));
    btnMusic.textContent = on ? '♪' : '♫';
  });

  /* ============================================================
     Pixel RPG world
     ============================================================ */
  var rpg = document.getElementById('rpg');
  if (rpg && rpg.getContext) {
    try { startRpg(); } catch (err) { if (window.console) console.error('[portfolio] rpg failed', err); finishLoader(); }
  } else {
    finishLoader();
  }

  function startRpg() {
    var ctx = rpg.getContext('2d');
    var VW = rpg.width, VH = rpg.height;

    // PRNG deterministik
    var seed = 20261201;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

    // Palet
    var SKY = ['#0a1024', '#0e1530', '#121a3a', '#172043', '#1b274d', '#202e56', '#263561', '#2b3a68'];
    var MTOO = '#2a2050';
    var MID = '#241a3a';
    var FOREST = '#1c2f22';
    var GRASS_L = '#63ad52';
    var GRASS = '#47883f';
    var GRASS_D = '#305f2e';
    var DIRT = '#c9a26d';
    var DIRT_D = '#b98d5d';
    var C = {
      K: '#1a1205', S: '#f6c889', H: '#8b4a2b', B: '#3a4a8a',
      L: '#e8e0c8', W: '#eef2fb', A: '#ffd26a', R: '#7a4a2e'
    };

    // Frame hero (3 frame jalan)
    var FA = [
      '..........', '...KKKK...', '..KSSSSK..', '..KSSSSK..', '..KSSSSK..',
      '.KHBBBBSK.', 'KHHBBBBHK.', '.KHLBBLK..', '.KB.BK....', 'KK..KK....',
      'KK..KK....', '.K..K.....'
    ];
    var FB = [
      '..........', '...KKKK...', '..KSSSSK..', '..KSSSSK..', '..KSSSSK..',
      '.KHBBBBSK.', 'KHHBBBBHK.', '.KBLBBK...', '..KB.K....', '..KK..KK..',
      '..KK..KK..', '..K...K...'
    ];
    var FC = [
      '..........', '...KKKK...', '..KSSSSK..', '..KSSSSK..', '..KSSSSK..',
      '.KHBBBBSK.', 'KHHBBBBHK.', '.KBBLBK...', '.KB..K....', 'KK..KK....',
      'KK..KK....', '.K...K....'
    ];
    var FRAMES = [FA, FB, FC];

    // Objek dunia
    var stars = [];
    for (var i = 0; i < 70; i++) stars.push({ x: rnd() * VW, y: rnd() * 58, r: rnd() < 0.18 ? 2 : 1, ph: rnd() * 6.28 });

    var clouds = [];
    for (var c = 0; c < 7; c++) clouds.push({
      x: rnd() * VW, y: 14 + rnd() * 46, s: 0.8 + rnd() * 1.4,
      sp: 0.3 + rnd() * 0.7, alpha: 0.18 + rnd() * 0.2
    });

    var pines = [];   // siluet hutan
    for (var p = 0; p < 22; p++) pines.push({ x: p * 15 + rnd() * 6, h: 12 + rnd() * 18 });

    var flowers = [];
    var fcol = ['#e8e0c8', '#ffd26a', '#ff8a7a', '#c9a2ff'];
    for (var fl = 0; fl < 26; fl++) flowers.push({
      x: rnd() * VW, y: 142 + rnd() * 26,
      col: fcol[(rnd() * fcol.length) | 0]
    });

    var rocks = [];
    for (var r = 0; r < 10; r++) rocks.push({ x: rnd() * VW, y: 148 + rnd() * 24, w: 3 + (rnd() * 3 | 0) });

    var fireflies = [];
    for (var ff = 0; ff < 14; ff++) fireflies.push({
      x: 150 + rnd() * 20, y: 120 + rnd() * 20,
      a: rnd() * 6.28, r: 8 + rnd() * 14, sp: 0.5 + rnd() * 1.2, ph: rnd() * 6.28
    });

    var birds = [];
    for (var b = 0; b < 3; b++) birds.push({ x: rnd() * VW, y: 26 + rnd() * 26, sp: 8 + rnd() * 12, active: 0 });

    var embers = [];
    for (var e = 0; e < 30; e++) embers.push({ x: 0, y: 0, sp: 0, life: 0 });

    var smoke = [];
    for (var sm = 0; sm < 10; sm++) smoke.push({ x: 0, y: 0, sp: 0, life: 0, ph: rnd() * 6.28 });

    var shot = { active: false, x: 0, y: 0, dx: 0, dy: 0, life: 0 };

    // Hero
    var hero = { x: 60, dir: 1, phase: 0, mode: 'walk', idleT: 0, walkT: 0, blink: 0 };

    var px = 0, py = 0;
    window.addEventListener('pointermove', function (ev) {
      px = (ev.clientX / window.innerWidth) * 2 - 1;
      py = (ev.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });

    var lastStep = -1;
    var crackleTimer = 0;
    window.addEventListener('pointerdown', ensureAudio);
    window.addEventListener('keydown', ensureAudio);

    function skyband() {
      var h = VH / SKY.length;
      for (var i = 0; i < SKY.length; i++) {
        ctx.fillStyle = SKY[i];
        ctx.fillRect(0, i * h, VW, Math.ceil(h));
      }
    }
    function drawStars(t) {
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var tw = 0.3 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.6 + s.ph));
        ctx.fillStyle = 'rgba(222,228,255,' + tw + ')';
        ctx.fillRect(s.x | 0, s.y | 0, s.r, s.r);
      }
    }
    function drawMoon(t) {
      var mx = 250, my = 30;
      ctx.fillStyle = 'rgba(255,233,176,0.12)';
      ctx.beginPath(); ctx.arc(mx, my, 32, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#ffe9b0';
      ctx.beginPath(); ctx.arc(mx, my, 15, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#e8cf92';
      ctx.beginPath(); ctx.arc(mx - 5, my - 3, 4, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.arc(mx + 6, my + 5, 3, 0, 6.283); ctx.fill();
    }
    function drawCloud(cl, t) {
      var x = Math.round(cl.x), y = Math.round(cl.y), s = cl.s;
      ctx.fillStyle = 'rgba(120,140,190,' + cl.alpha + ')';
      ctx.fillRect(x, y + 3 * s, 16 * s, 3 * s);
      ctx.fillRect(x + 3 * s, y, 10 * s, 4 * s);
      ctx.fillRect(x + 9 * s, y + 2 * s, 7 * s, 4 * s);
    }
    function drawMountains(offset, color, amp, base) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, VH);
      for (var x = 0; x <= VW; x += 6) {
        var hgt = base - Math.abs(Math.sin((x + offset) * 0.02) * amp + Math.sin((x + offset) * 0.011) * amp * 0.5);
        ctx.lineTo(x, hgt);
      }
      ctx.lineTo(VW, VH);
      ctx.closePath();
      ctx.fill();
    }
    function drawPine(x, baseY, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, baseY - h * 0.25, 2, h * 0.25);
      var tiers = 4;
      for (var i = 0; i < tiers; i++) {
        var yy = baseY - h * (i / tiers);
        var ww = h * (0.9 - i * 0.22);
        ctx.fillRect(x - ww / 2, yy, ww, h / tiers + 2);
      }
    }
    function drawForest(offset) {
      for (var i = 0; i < pines.length; i++) {
        var pn = pines[i];
        var x = ((pn.x - offset) % (VW + 40));
        if (x < 0) x += VW + 40;
        drawPine(x, 138, pn.h, i % 3 === 0 ? FOREST : MID);
      }
    }
    function drawGround(t) {
      var gy = 138;
      ctx.fillStyle = GRASS_D;
      ctx.fillRect(0, gy + 3, VW, VH - gy);
      ctx.fillStyle = GRASS;
      ctx.fillRect(0, gy, VW, VH - gy);
      ctx.fillStyle = GRASS_L;
      ctx.fillRect(0, gy, VW, 3);
      // tekstur rumput
      ctx.fillStyle = '#74c15f';
      for (var i = 0; i < 48; i++) {
        ctx.fillRect((i * 37 + 13) % VW, gy + 3 + (i * 13) % 26, 2, 3);
      }
      // batu
      ctx.fillStyle = '#8a93a8';
      for (var r = 0; r < rocks.length; r++) {
        var ro = rocks[r];
        ctx.fillRect(ro.x, ro.y, ro.w, 2);
      }
      // bunga
      for (var f = 0; f < flowers.length; f++) {
        var fo = flowers[f];
        ctx.fillStyle = fo.col;
        ctx.fillRect(fo.x, fo.y, 2, 2);
      }
      // jalur tanah
      ctx.fillStyle = DIRT;
      ctx.fillRect(0, VH - 14, VW, 8);
      ctx.fillStyle = DIRT_D;
      for (var j = 0; j < 32; j++) ctx.fillRect((j * 23) % VW, VH - 14, 4, 2);
    }
    function drawShadow(x, y, w) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(x - w / 2, y, w, 2);
    }
    function drawFire(t) {
      var fx = 160, fy = 139;
      drawShadow(fx, fy + 2, 26);
      // kayu
      ctx.fillStyle = C.R;
      ctx.fillRect(fx - 11, fy, 22, 4);
      ctx.fillRect(fx - 9, fy - 2, 18, 3);
      // cahaya api ke tanah
      ctx.fillStyle = 'rgba(255,179,65,0.18)';
      ctx.beginPath();
      ctx.arc(fx, fy - 2, 26, 0, 6.283);
      ctx.fill();
      // api (3 lidah)
      var fl = 4 + Math.floor(Math.sin(t * 9) * 2);
      var flame = ['#ffb341', '#ff6b2e', '#ffd26a'];
      for (var i = 0; i < 3; i++) {
        var h = 7 + i * 4 + fl + Math.floor(Math.sin(t * 13 + i) * 2);
        ctx.fillStyle = flame[i];
        ctx.fillRect(fx - 4 + i * 3, fy - h, 3, h);
      }
      // bara api
      for (var e = 0; e < embers.length; e++) {
        var em = embers[e];
        if (em.life <= 0) {
          em.x = fx + (rnd() - 0.5) * 10;
          em.y = fy - 5;
          em.sp = 0.4 + rnd() * 0.7;
          em.life = 1;
        }
        em.y -= em.sp;
        em.x += Math.sin(t * 5 + e) * 0.35;
        em.life -= 0.02;
        ctx.fillStyle = 'rgba(255,190,90,' + Math.max(0, em.life) + ')';
        ctx.fillRect(em.x | 0, em.y | 0, 1, 1);
      }
      // asap
      for (var sm = 0; sm < smoke.length; sm++) {
        var so = smoke[sm];
        if (so.life <= 0) {
          so.x = fx + (rnd() - 0.5) * 6;
          so.y = fy - 18;
          so.sp = 0.2 + rnd() * 0.4;
          so.life = 1;
        }
        so.y -= so.sp;
        so.x += Math.sin(t * 2 + so.ph) * 0.2;
        so.life -= 0.02;
        ctx.fillStyle = 'rgba(150,150,170,' + Math.max(0, so.life) * 0.3 + ')';
        ctx.fillRect(so.x | 0, so.y | 0, 3, 3);
      }
    }
    function drawFireflies(t) {
      for (var i = 0; i < fireflies.length; i++) {
        var f = fireflies[i];
        var ang = t * f.sp + f.a;
        var x = f.x + Math.cos(ang) * f.r * 0.5;
        var y = f.y + Math.sin(ang * 1.3) * f.r * 0.4;
        var glow = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 3 + f.ph));
        ctx.fillStyle = 'rgba(200,255,140,' + glow + ')';
        ctx.fillRect(x | 0, y | 0, 2, 2);
      }
    }
    function drawSprite(frame, x, y, dir) {
      for (var r = 0; r < frame.length; r++) {
        var row = frame[r];
        for (var c = 0; c < row.length; c++) {
          var ch = row[c];
          if (ch === '.') continue;
          var col = C[ch];
          if (!col) continue;
          var dx = dir > 0 ? c : row.length - 1 - c;
          ctx.fillStyle = col;
          ctx.fillRect(x + dx, y + r, 1, 1);
        }
      }
    }
    function updateBirds(dt) {
      for (var i = 0; i < birds.length; i++) {
        var b = birds[i];
        if (!b.active) { b.active = 1 + ((rnd() * 10) | 0); b.x = -6; b.y = 26 + rnd() * 26; }
        b.active -= dt;
        b.x += b.sp * dt;
        ctx.fillStyle = '#2a2a3a';
        var flap = Math.sin(tNow * 14 + i) > 0 ? 1 : 0;
        ctx.fillRect(b.x | 0, b.y | 0, 4, 1);
        ctx.fillRect(b.x | 0, b.y | 0, 2, 1 - flap);
        ctx.fillRect((b.x + 2) | 0, b.y | 0, 2, 1 - flap);
        if (b.x > VW + 8) b.active = 0;
      }
    }
    function updateShootingStar(dt) {
      if (!shot.active) {
        shot.life -= dt;
        if (shot.life <= 0) {
          shot.active = true;
          shot.life = 1.2;
          shot.x = 60 + rnd() * 160;
          shot.y = 10 + rnd() * 30;
          shot.dx = -90 - rnd() * 40;
          shot.dy = 40 + rnd() * 20;
        }
        return;
      }
      shot.x += shot.dx * dt;
      shot.y += shot.dy * dt;
      shot.life -= dt;
      var fade = Math.max(0, Math.min(1, shot.life * 2));
      ctx.fillStyle = 'rgba(255,255,255,' + (0.7 * fade) + ')';
      for (var i = 0; i < 8; i++) {
        ctx.fillRect((shot.x - i * 2) | 0, (shot.y + i) | 0, 1, 1);
      }
      if (shot.life <= 0) { shot.active = false; shot.life = 6 + rnd() * 10; }
    }
    function drawHero(t) {
      drawShadow(hero.x + 5, 146, 12);
      // jeda sesekali
      if (hero.mode === 'walk') {
        hero.walkT += dtNow;
        if (hero.walkT > 5 + rnd() * 3) { hero.mode = 'idle'; hero.idleT = 0; hero.walkT = 0; }
        hero.phase += dtNow * 1.3;
      } else {
        hero.idleT += dtNow;
        hero.phase += dtNow * 0.4;
        if (hero.idleT > 1.4) { hero.mode = 'walk'; }
      }
      var target = hero.dir > 0 ? 292 : 28;
      if (hero.mode === 'walk') {
        hero.x += hero.dir * 18 * dtNow;
        if (hero.dir > 0 && hero.x >= target) hero.dir = -1;
        if (hero.dir < 0 && hero.x <= target) hero.dir = 1;
      }
      var step, bounce;
      if (hero.mode === 'walk') {
        step = Math.floor(hero.phase * 2.2) % 3;
        bounce = Math.abs(Math.sin(hero.phase * 2.2)) * 1.6;
      } else {
        step = 1;
        bounce = Math.sin(hero.phase * 2) * 0.6;
      }
      if (step !== lastStep && hero.phase > 0.5 && hero.mode === 'walk') { lastStep = step; thud(); }
      // kedip mata: ubah baris wajah jadi gelap sesaat
      var frame = FRAMES[step].slice();
      if (hero.mode === 'idle') {
        hero.blink += dtNow;
        if (Math.sin(hero.blink * 0.7) > 0.98) {
          frame[2] = '..KKKKKK..';
          frame[3] = '..KSSSSK..';
        }
      }
      drawSprite(frame, hero.x | 0, 131 - bounce, hero.dir);
    }
    function drawHint(t) {
      ctx.font = '5px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,210,106,' + (0.4 + 0.4 * Math.sin(t * 2)) + ')';
      ctx.fillText('KLIK PLAKAT KAYU UNTUK MEMBUKA', 160, 20);
    }

    var tNow = 0, dtNow = 0, last = 0;
    function frame(ts) {
      var t = ts / 1000;
      var dt = Math.min((ts - last) / 1000, 0.05);
      last = ts;
      tNow = t;
      dtNow = dt;

      var off = (px * 9) | 0;

      skyband();
      drawStars(t);
      drawMoon(t);
      clouds.forEach(function (cl) { cl.x += cl.sp * dt; if (cl.x > VW + 20) cl.x = -24; drawCloud(cl, t); });
      drawMountains(off * 1.4 - 140, MTOO, 42, 118);
      drawMountains(off * 2.6 - 180, MID, 26, 102);
      drawForest(off * 3.4);
      updateShootingStar(dt);
      updateBirds(dt);
      drawGround(t);
      drawFire(t);
      drawFireflies(t);
      // pohon frame kiri-kanan
      drawPine(8, 150, 40, MID);
      drawPine(20, 152, 30, FOREST);
      drawPine(VW - 12, 150, 44, MID);
      drawPine(VW - 26, 152, 32, FOREST);
      drawHero(t);
      drawHint(t);

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    finishLoader();
  }
})();
