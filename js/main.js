/* ============================================================
   Maxodus Portfolio — Pixel-art RPG (v6)
   Dunia RPG 2D procedural + plakat kayu per proyek + musik.
   Tanpa aset gambar: semua digenerate.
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

  function glyph(p) {
    return '<span class="mono-glyph" style="--c:' + p.color + '">' + p.mono + '</span>';
  }

  function showStory(proj) {
    storyKicker.textContent = proj.lang;
    storyTitle.textContent = proj.name;
    var facts = proj.facts.map(function (f) { return '<li>' + f + '</li>'; }).join('');
    var tags = proj.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('');
    storyBody.innerHTML =
      '<div class="story-hero" style="--c:' + proj.color + '">' + glyph(proj) + '</div>' +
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
        '<div class="work-logo">' + glyph(p) + '</div>' +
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
        '<div class="fallback-logo">' + glyph(p) + '</div>' +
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

  // Dunia memudar saat scroll
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    document.documentElement.classList.toggle('scrolled', y > window.innerHeight * 0.5);
  }, { passive: true });

  /* ============================================================
     Musik ambient procedural
     ============================================================ */
  var audio = { ctx: null, master: null, filter: null, running: false, timer: null, chord: 0, sfx: null };

  // AudioContext dibuat setelah interaksi pertama (autoplay policy)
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
  var CHORDS = [
    [110.00, 220.00, 261.63, 329.63],
    [87.31, 174.61, 220.00, 261.63],
    [130.81, 196.00, 261.63, 329.63],
    [98.00, 196.00, 246.94, 293.66]
  ];
  var CHORD_DUR = 9;
  var VOICE = 0.045;

  function scheduleChord(idx, t0) {
    var chord = CHORDS[idx % CHORDS.length];
    chord.forEach(function (f, v) {
      var osc = audio.ctx.createOscillator();
      var g = audio.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      osc.detune.value = (Math.random() - 0.5) * 8;
      osc.connect(g);
      g.connect(audio.filter);
      var a = t0 + v * 0.25;
      g.gain.setValueAtTime(0.0001, a);
      g.gain.linearRampToValueAtTime(VOICE, a + 1.6);
      g.gain.setValueAtTime(VOICE, a + CHORD_DUR);
      g.gain.linearRampToValueAtTime(0.0001, a + CHORD_DUR + 2.4);
      osc.start(a);
      osc.stop(a + CHORD_DUR + 2.6);
    });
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

    // Palet
    var sky = ['#10162e', '#131a35', '#182040', '#1c2747', '#1f2d50', '#24335a', '#293a64', '#2e416e'];
    var MTOO = '#221b3d';
    var MID = '#19142e';
    var GRASS_L = '#5aa04a';
    var GRASS = '#3d7d38';
    var GRASS_D = '#2b5a2b';

    // Bintang (posisi tetap, deterministik)
    var stars = [];
    var seed = 7;
    function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < 60; i++) stars.push({ x: rand() * VW, y: rand() * 60, r: rand() < 0.2 ? 2 : 1, ph: rand() * 6.28 });

    // Adventurer
    var C = {
      K: '#1a1205', S: '#f6c889', H: '#8b4a2b', B: '#2f3e6e',
      L: '#e8e0c8', O: '#c9a26d', W: '#eef2fb'
    };
    var FRAME_A = [
      '..........', '...KKKK...', '..KHHHSK.', '..KHSSSK.', '..KSSSK..',
      '.KBBBBSK.', 'KBBBBBBK.', '.KBLBBK..', '.KB.BK...', 'KK..KK...',
      'KK..KK...', '.K...K...'
    ];
    var FRAME_B = [
      '..........', '...KKKK...', '..KHHHSK.', '..KHSSSK.', '..KSSSK..',
      '.KBBBBSK.', 'KBBBBBBK.', '.KBBLBK..', '...KB.K..', '...KK..KK',
      '...KK..KK', '...K...K.'
    ];

    var hero = { x: 60, dir: 1, step: 0, phase: 0 };

    // Api unggun
    var embers = [];
    for (var e = 0; e < 24; e++) embers.push({ x: 0, y: 0, sp: 0, life: 0 });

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
      var h = VH / sky.length;
      for (var i = 0; i < sky.length; i++) {
        ctx.fillStyle = sky[i];
        ctx.fillRect(0, i * h, VW, Math.ceil(h));
      }
    }

    function drawMountains(offset, color, amp, base) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, VH);
      for (var x = 0; x <= VW; x += 8) {
        var h = base - Math.abs(Math.sin((x + offset) * 0.02) * amp + Math.sin((x + offset) * 0.011) * amp * 0.5);
        ctx.lineTo(x, h);
      }
      ctx.lineTo(VW, VH);
      ctx.closePath();
      ctx.fill();
    }

    function drawStars(t) {
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var tw = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.5 + s.ph));
        ctx.fillStyle = 'rgba(222,228,255,' + tw + ')';
        ctx.fillRect(s.x | 0, s.y | 0, s.r, s.r);
      }
    }

    function drawMoon(t) {
      var mx = 250, my = 34;
      ctx.fillStyle = 'rgba(255,233,176,0.14)';
      ctx.beginPath(); ctx.arc(mx, my, 30, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#ffe9b0';
      ctx.beginPath(); ctx.arc(mx, my, 16, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#e8cf92';
      ctx.beginPath(); ctx.arc(mx - 5, my - 3, 4, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.arc(mx + 6, my + 5, 3, 0, 6.283); ctx.fill();
    }

    function drawGround(t) {
      var gy = 138;
      ctx.fillStyle = GRASS_D;
      ctx.fillRect(0, gy + 4, VW, VH - gy);
      ctx.fillStyle = GRASS;
      ctx.fillRect(0, gy, VW, VH - gy);
      ctx.fillStyle = GRASS_L;
      ctx.fillRect(0, gy, VW, 3);
      // tuffts
      ctx.fillStyle = '#7ec266';
      for (var i = 0; i < 40; i++) {
        var tx = (i * 37 + 13) % VW;
        var ty = gy + 4 + (i * 13) % 26;
        ctx.fillRect(tx, ty, 2, 3);
      }
      // jalur tanah
      ctx.fillStyle = '#c9a26d';
      ctx.fillRect(0, VH - 16, VW, 8);
      ctx.fillStyle = '#b98d5d';
      for (var j = 0; j < 30; j++) ctx.fillRect((j * 23) % VW, VH - 16, 4, 2);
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

    function drawFire(t) {
      var fx = 160, fy = 140;
      // kayu
      ctx.fillStyle = '#6b4a2e';
      ctx.fillRect(fx - 10, fy, 20, 4);
      ctx.fillRect(fx - 8, fy - 2, 16, 3);
      // api
      var fl = 4 + Math.floor(Math.sin(t * 8) * 2);
      var flame = ['#ffb341', '#ff6b2e', '#ffd26a'];
      for (var i = 0; i < 3; i++) {
        var h = 6 + i * 4 + fl;
        ctx.fillStyle = flame[i];
        ctx.fillRect(fx - 4 + i * 3, fy - h, 3, h);
      }
      // embers
      for (var e = 0; e < embers.length; e++) {
        var em = embers[e];
        if (em.life <= 0) {
          em.x = fx + (rand() - 0.5) * 10;
          em.y = fy - 4;
          em.sp = 0.4 + rand() * 0.6;
          em.life = 1;
        }
        em.y -= em.sp;
        em.x += Math.sin(t * 5 + e) * 0.3;
        em.life -= 0.02;
        ctx.fillStyle = 'rgba(255,190,90,' + Math.max(0, em.life) + ')';
        ctx.fillRect(em.x | 0, em.y | 0, 1, 1);
      }
    }

    var last = 0;
    function frame(ts) {
      var t = ts / 1000;
      var dt = Math.min((ts - last) / 1000, 0.05);
      last = ts;

      var off = (px * 8) | 0;

      skyband();
      drawStars(t);
      drawMoon(t);
      drawMountains(off * 1.5 - 120, MTOO, 40, 120);
      drawMountains(off * 2.5 - 160, MID, 28, 104);
      drawGround(t);
      drawFire(t);

      // Adventurer jalan-jalan
      hero.phase += dt * 1.2;
      var target = hero.dir > 0 ? 290 : 30;
      hero.x += hero.dir * 18 * dt;
      if (hero.dir > 0 && hero.x >= target) hero.dir = -1;
      if (hero.dir < 0 && hero.x <= target) hero.dir = 1;
      var step = Math.floor(hero.phase * 2) % 2;
      if (step !== lastStep && hero.phase > 0.5) { lastStep = step; thud(); }
      crackleTimer -= dt;
      if (crackleTimer <= 0) {
        crackleTimer = 0.6 + Math.random() * 2.2;
        crackle();
      }
      var frameA = step === 0 ? FRAME_A : FRAME_B;
      var bounce = Math.abs(Math.sin(hero.phase * 2)) * 1.4;
      drawSprite(frameA, hero.x | 0, 132 - bounce, hero.dir);

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    finishLoader();
  }
})();
