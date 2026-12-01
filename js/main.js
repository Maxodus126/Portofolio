/* ============================================================
   Maxodus — RPG Quest Anime (v10) — Rika, the Tech Gremlin
   Protagonis wanita bergaya anime (mata besar, poni berlapis,
   side-lock, skirt, rambut & rok berayun). Alur quest tetap.
   ============================================================ */
(function () {
  'use strict';

  var projects = [
    { id: 'winmac', name: 'WIN MAC', lang: 'Rust', color: '#9bb4ff',
      site: 'https://maxodus126.github.io/WinMac/',
      desc: 'Dock ala macOS dan menu bar untuk Windows 11. Ditulis dari nol dengan Rust di atas Win32, tanpa Windhawk dan tanpa patch Explorer.',
      tags: ['Desktop', 'Rust', 'Windows'],
      facts: ['Dock macOS asli di Windows 11', 'Tanpa patch Explorer', 'Dibangun di atas Win32'],
      scene: 'Sebuah dock elegan menunggu di panggung Windows 11.\nSemua dimulai dari sini.' },
    { id: 'allsense', name: 'AllSense Control', lang: 'C#', color: '#ffd26a',
      site: 'https://maxodus126.github.io/AllSense-Control/',
      desc: 'Panel kendali daya laptop Windows: kecerahan, volume, power mode, dan hotkey global. Tanpa admin dan tanpa driver vendor.',
      tags: ['Utilitas', '.NET', 'Windows'],
      facts: ['Kecerahan & volume satu panel', 'Hotkey global', 'Tanpa admin, tanpa driver vendor'],
      scene: 'Panel kendali daya — kecerahan, volume, mode.\nTanpa admin, tanpa driver vendor.' },
    { id: '9router', name: '9Router Controller Pro', lang: 'Python', color: '#7ee06d',
      site: 'https://maxodus126.github.io/9router-controller/',
      desc: 'GUI manager untuk 9router. Start dan stop sekali klik, status real-time, monitoring RAM, dan console langsung di jendela aplikasi.',
      tags: ['GUI', 'Python', 'Windows'],
      facts: ['Start/stop sekali klik', 'Monitoring RAM real-time', 'Console terintegrasi'],
      scene: 'Sebuah konsol raksasa menggerakkan 9router.\nStart, stop, monitoring — semua sekali klik.' },
    { id: 'spotifast', name: 'Spotifast', lang: 'TypeScript', color: '#b6f27a',
      site: 'https://maxodus126.github.io/Spotifast/',
      desc: 'Marketplace Spotify untuk memasang theme, extension, dan snippet langsung dari dalam aplikasi Spotify.',
      tags: ['Spotify', 'Tool', 'Plugin'],
      facts: ['Pasang tema dari dalam Spotify', 'Extension & snippet', 'Tanpa keluar aplikasi'],
      scene: 'Marketplace kecil untuk mempercantik Spotify.\nTema, extension, dan snippet langsung dari aplikasi.' },
    { id: 'taskbar', name: 'Taskbar Glass', lang: 'Rust', color: '#6fd8e8',
      site: 'https://maxodus126.github.io/Taskbar-Glass/',
      desc: 'Dock liquid-glass untuk Windows 10/11 dengan refraksi wallpaper live, bukan sekadar blur. Dilengkapi widget AI, musik, kalender, dan sistem.',
      tags: ['Dock', 'Rust', 'Windows'],
      facts: ['Refraksi wallpaper live', 'Widget AI, musik, kalender', 'Liquid glass asli'],
      scene: 'Kaca cair dengan refraksi wallpaper live.\nDock masa depan untuk Windows.' },
    { id: 'lyra', name: 'Lyra', lang: 'Rust', color: '#c9a2ff',
      site: 'https://maxodus126.github.io/Lyra-Music/',
      desc: 'Pemutar musik offline-first untuk desktop Windows dan Android. Streaming YouTube, impor playlist, lirik, equalizer — tanpa iklan dan tanpa akun.',
      tags: ['Musik', 'Rust', 'Tauri'],
      facts: ['Offline-first', 'Streaming YouTube + lirik', 'Tanpa iklan, tanpa akun'],
      scene: 'Seorang penyanyi menjelajahi offline-first.\nStreaming tanpa iklan, tanpa akun.' }
  ];

  function logoUrl(p) { return 'assets/img/orb-' + p.id + '.png'; }

  // ---- DOM ----
  function $(id) { return document.getElementById(id); }
  var loader = $('loader'), loaderPct = $('loader-pct');
  var canvas = $('rpg'), fallback = $('fallback');
  var questCount = $('quest-count'), btnQuest = $('btn-quest'), questList = $('quest-list'), questHint = $('quest-hint');
  var dlg = $('dlg'), dlgName = $('dlg-name'), dlgText = $('dlg-text'), dlgActions = $('dlg-actions');
  var finaleEl = $('finale'), finaleText = $('finale-text'), finaleActions = $('finale-actions');
  var storyPanel = $('panel-story'), storyTitle = $('story-title'), storyBody = $('story-body');

  // ---- State ----
  var STORAGE_KEY = 'maxodus-quest-v1';
  var done = {};
  try { done = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch (e) { done = {}; }

  var state = 'boot';
  var completed = 0;

  // ---- UI ----
  function saveProgress() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(done)); } catch (e) {} }

  function updateQuestUI() {
    completed = projects.filter(function (p) { return done[p.id]; }).length;
    questCount.textContent = completed + '/6';
    questCount.classList.toggle('done', completed === 6);
    questHint.textContent = completed === 6
      ? 'Enam mesin menyala. Ruang Kendali terbuka!'
      : 'Perbaiki semua mesin untuk membuka Ruang Kendali.';
    questList.innerHTML = '';
    projects.forEach(function (p) {
      var isDone = !!done[p.id];
      var el = document.createElement('div');
      el.className = 'quest-item' + (isDone ? ' done' : '');
      el.innerHTML =
        '<span class="q-mark">' + (isDone ? '&#10003;' : '&#9679;') + '</span>' +
        '<span><div class="q-name">' + p.name + '</div><div class="q-lang">' + p.lang + '</div></span>';
      if (isDone) el.style.cursor = 'pointer';
      el.addEventListener('click', function () { if (isDone) openStory(p); });
      questList.appendChild(el);
    });
  }

  function openPanel(el) { el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); }
  function closePanel(el) { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); }

  function openStory(p) {
    hideDialog();
    storyTitle.textContent = p.name;
    storyBody.innerHTML =
      '<div class="story-hero"><img src="' + logoUrl(p) + '" alt="Logo ' + p.name + '"></div>' +
      '<p class="story-desc">' + p.desc + '</p>' +
      '<div class="story-tags">' + p.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>' +
      '<h3 class="story-h3">Sorotan</h3>' +
      '<ul class="story-list">' + p.facts.map(function (f) { return '<li>' + f + '</li>'; }).join('') + '</ul>' +
      '<a class="btn primary story-site" href="' + p.site + '" target="_blank" rel="noopener">Buka Website</a>';
    openPanel(storyPanel);
    if (!done[p.id]) { done[p.id] = true; saveProgress(); }
    updateQuestUI();
    if (completed === 6 && state !== 'finale') finale();
  }

  // ---- Dialog / typewriter ----
  var dlgQueue = [], dlgBusy = false, typeTimer = null, typeFull = '', typeI = 0;

  function typeTick() {
    typeI = Math.min(typeFull.length, typeI + 2);
    dlgText.textContent = typeFull.slice(0, typeI);
    if (typeI < typeFull.length) typeTimer = setTimeout(typeTick, 16);
    else dlgBusy = false;
  }
  function showDialog(screens) {
    dlgQueue = screens.slice();
    openPanel(dlg);
    nextScreen();
  }
  function nextScreen() {
    clearTimeout(typeTimer);
    if (!dlgQueue.length) { hideDialog(); return; }
    var s = dlgQueue.shift();
    dlgName.textContent = s.name;
    dlgActions.innerHTML = '';
    if (s.actions && s.actions.length) {
      s.actions.forEach(function (a) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'btn ' + (a.primary ? 'primary' : 'ghost');
        b.textContent = a.label;
        b.addEventListener('click', function () { if (a.cb) a.cb(); else hideDialog(); });
        dlgActions.appendChild(b);
      });
    } else {
      var skip = document.createElement('button');
      skip.type = 'button'; skip.className = 'btn ghost'; skip.textContent = 'LANJUT';
      skip.addEventListener('click', hideDialog);
      dlgActions.appendChild(skip);
    }
    typeFull = s.text; typeI = 0; dlgBusy = true;
    typeTick();
  }
  function hideDialog() {
    closePanel(dlg);
    clearTimeout(typeTimer);
    dlgQueue = []; dlgBusy = false;
  }
  function dlgAdvance() {
    if (!dlg.classList.contains('open')) return;
    if (dlgBusy) { clearTimeout(typeTimer); typeI = typeFull.length; dlgText.textContent = typeFull; dlgBusy = false; return; }
    var cur = dlgQueue[0];
    if (!(cur && cur.actions && cur.actions.length)) nextScreen();
  }

  // ---- Audio ----
  var audio = { ctx: null, master: null, filter: null, running: false, timer: null, chord: 0, sfx: null };
  var CHORDS = [
    [110.00, 220.00, 261.63, 329.63],
    [87.31, 174.61, 220.00, 261.63],
    [130.81, 196.00, 261.63, 329.63],
    [98.00, 196.00, 246.94, 293.66]
  ];
  var CHORD_DUR = 9, VOICE = 0.045;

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
      osc.type = 'sine'; osc.frequency.value = f;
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
    if (!audio.ctx && !initAudio()) return;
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
  var btnMusic = $('btn-music');
  btnMusic.addEventListener('click', function () {
    var on = audio.running || !audio.ctx;
    if (audio.running) stopMusic(); else startMusic();
    btnMusic.classList.toggle('on', on);
    btnMusic.setAttribute('aria-pressed', String(on));
    btnMusic.textContent = on ? '♪' : '♫';
  });

  // ---- Input ----
  var keys = {};
  window.addEventListener('keydown', function (e) {
    ensureAudio();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].indexOf(e.key) !== -1) e.preventDefault();
    var simple = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd' }[e.key];
    if (simple || /^[wasd]$/.test(e.key)) keys[simple || e.key] = true;
    var k = e.key.toLowerCase();
    if (k === 'e' || k === 'enter' || k === ' ') {
      if (dlg.classList.contains('open')) dlgAdvance();
      else if (state === 'play') tryInteract();
      else if (state === 'intro') dlgAdvance();
    }
    if (e.key === 'Escape') {
      if (dlg.classList.contains('open')) hideDialog();
      else { closePanel(storyPanel); closePanel($('panel-quest')); }
    }
  });
  window.addEventListener('keyup', function (e) {
    var simple = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd' }[e.key];
    if (simple || /^[wasd]$/.test(e.key)) keys[simple || e.key] = false;
  });
  window.addEventListener('pointerdown', ensureAudio);

  var touchPad = $('touchpad');
  if (touchPad) {
    touchPad.querySelectorAll('button').forEach(function (b) {
      var k = b.dataset.k;
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); keys[k] = true; });
      b.addEventListener('pointerup', function () { keys[k] = false; });
      b.addEventListener('pointerleave', function () { keys[k] = false; });
      b.addEventListener('pointercancel', function () { keys[k] = false; });
    });
  }

  var walkTarget = null;
  canvas.addEventListener('pointerdown', function (e) {
    if (state !== 'play') return;
    var r = canvas.getBoundingClientRect();
    var sx = (e.clientX - r.left) / r.width * canvas.width;
    var sy = (e.clientY - r.top) / r.height * canvas.height;
    var wx = sx + camX, wy = sy + camY;
    if (nearPrompt(guide.x, guide.y)) { tryInteract(); return; }
    for (var i = 0; i < questStones.length; i++) {
      var s = questStones[i];
      if (Math.abs(wx - s.x) < 26 && Math.abs(wy - s.y) < 26) { tryInteract(); return; }
    }
    walkTarget = { x: wx, y: wy };
  });

  // ---- Quest toggle ----
  btnQuest.addEventListener('click', function () {
    var open = $('panel-quest').classList.contains('open');
    if (open) closePanel($('panel-quest'));
    else { updateQuestUI(); openPanel($('panel-quest')); }
    btnQuest.setAttribute('aria-expanded', String(!open));
  });
  document.querySelectorAll('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () { closePanel($(b.dataset.close)); });
  });

  // ---- World (collision grid) ----
  var TS = 16, VW = 520, VH = 270;
  var ROWS = 20, COLS = 40;
  var SPAWN = { x: 48, y: 196 };
  var HEROW = 12, HEROH = 14;

  var map = [];
  (function () {
    for (var y = 0; y < ROWS; y++) {
      var row = [];
      for (var x = 0; x < COLS; x++) {
        var t = 0;
        if (y === 0 || y === ROWS - 1 || x === 0 || x === COLS - 1) t = 4;
        else if (y === 12 || y === 13) t = 1;
        else if (y > 13) t = 3;
        row.push(t);
      }
      map.push(row);
    }
    var trees = [[3,5],[7,9],[11,4],[14,10],[18,6],[22,11],[26,5],[30,9],[34,4],[37,10]];
    trees.forEach(function (tr) { map[tr[1]][tr[0]] = 5; });
  })();

  function solid(tx, ty) {
    if (tx < 0 || tx >= COLS || ty < 0 || ty >= ROWS) return true;
    var t = map[ty][tx];
    return t === 4 || t === 5;
  }
  function tileAt(tx, ty) { return (tx < 0 || tx >= COLS || ty < 0 || ty >= ROWS) ? 4 : map[ty][tx]; }

  var treeList = [];
  (function () {
    for (var y = 0; y < ROWS; y++)
      for (var x = 0; x < COLS; x++)
        if (map[y][x] === 5) treeList.push({ x: x * TS + 8, y: y * TS });
  })();

  var questStones = [
    { id: 'winmac', x: 64, y: 186 },
    { id: 'allsense', x: 150, y: 186 },
    { id: '9router', x: 236, y: 186 },
    { id: 'spotifast', x: 322, y: 186 },
    { id: 'taskbar', x: 408, y: 186 },
    { id: 'lyra', x: 494, y: 186 }
  ];
  var guide = { x: 24, y: 190 };
  var hero = { x: SPAWN.x, y: SPAWN.y, dir: 1, phase: 0, blink: 0 };
  var lastStep = -1;

  var seed = 20261201;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function hash2(a, b) {
    var h = (a * 374761393 + b * 668265263) | 0;
    h = (h ^ (h >> 13)) * 1274126177 | 0;
    return ((h ^ (h >> 16)) >>> 0) / 4294967295;
  }

  var imgs = {};
  function imgFor(p) {
    if (!imgs[p.id]) {
      imgs[p.id] = new Image();
      imgs[p.id].src = logoUrl(p);
    }
    return imgs[p.id];
  }

  // ---- Canvas helpers ----
  var g = canvas.getContext('2d');
  var camX = 0, camY = 0, tNow = 0, dtNow = 0, last = 0;

  function roundedRect(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function egg(x, y, rx, ry, fill) {
    g.fillStyle = fill;
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.283); g.fill();
  }

  // ---- Dekorasi ----
  var stars = [];
  (function () { for (var i = 0; i < 60; i++) stars.push([rnd() * VW, rnd() * 90, rnd() < 0.2 ? 1.8 : 1, rnd() * 6.28]); })();
  var clouds = [];
  (function () {
    for (var i = 0; i < 5; i++) clouds.push({ x: rnd() * VW, y: 18 + rnd() * 60, s: 0.7 + rnd() * 0.9, sp: 2 + rnd() * 3 });
  })();
  var fireflies = [];
  (function () {
    for (var i = 0; i < 18; i++) fireflies.push({ x: rnd() * VW, y: 160 + rnd() * 80, a: rnd() * 6.28, r: 10 + rnd() * 18, sp: 0.5 + rnd() * 1.2, ph: rnd() * 6.28 });
  })();
  var flowers = [];
  (function () {
    for (var i = 0; i < 60; i++) flowers.push({ x: rnd() * VW, y: 190 + rnd() * 60, c: ['#ff9db0', '#ffd26a', '#c9a2ff', '#fff'][(rnd() * 4) | 0], s: rnd() < 0.3 ? 3 : 2 });
  })();
  var sparkles = [];
  (function () { for (var i = 0; i < 8; i++) sparkles.push({ a: rnd() * 6.28, r: 10 + rnd() * 14, sp: 0.6 + rnd() * 1.2, ph: rnd() * 6.28 }); })();

  // ---- Draw ----
  function drawSky(t) {
    var gr = g.createLinearGradient(0, 0, 0, 150);
    gr.addColorStop(0, '#1a1f42');
    gr.addColorStop(0.45, '#4a2f5e');
    gr.addColorStop(0.75, '#a14a6e');
    gr.addColorStop(1, '#e37a7a');
    g.fillStyle = gr;
    g.fillRect(0, 0, VW, 150);

    for (var i = 0; i < stars.length; i++) {
      var st = stars[i];
      var tw = 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.4 + st[3]));
      g.fillStyle = 'rgba(255,240,220,' + tw + ')';
      g.beginPath(); g.arc((st[0] - camX * 0.1) % VW, st[1], st[2], 0, 6.283); g.fill();
    }
    var sunX = 420 - camX * 0.06;
    var sun = g.createRadialGradient(sunX, 108, 4, sunX, 108, 46);
    sun.addColorStop(0, 'rgba(255,240,200,0.95)');
    sun.addColorStop(0.5, 'rgba(255,190,140,0.55)');
    sun.addColorStop(1, 'rgba(255,170,130,0)');
    g.fillStyle = sun;
    g.fillRect(sunX - 50, 58, 100, 100);
    egg(sunX, 110, 22, 14, '#ffe0b0');

    g.fillStyle = 'rgba(255,200,190,0.18)';
    clouds.forEach(function (c) {
      c.x += c.sp * dtNow;
      if (c.x > VW + 60) c.x = -60;
      var x = c.x - camX * 0.12;
      var y = c.y;
      egg(x, y, 22 * c.s, 8 * c.s, 'rgba(255,210,200,0.30)');
      egg(x - 14 * c.s, y + 4 * c.s, 12 * c.s, 6 * c.s, 'rgba(255,210,200,0.25)');
      egg(x + 15 * c.s, y + 3 * c.s, 13 * c.s, 6 * c.s, 'rgba(255,210,200,0.25)');
    });

    drawMountains(0.25, 120, '#3c2c52', 40);
    drawMountains(0.45, 140, '#4a3560', 34);
  }

  function drawMountains(par, base, color, amp) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, 150);
    for (var x = 0; x <= VW; x += 8) {
      var wx = x + camX * par;
      var y = base + Math.abs(Math.sin(wx * 0.012)) * amp + Math.sin(wx * 0.03) * amp * 0.4;
      g.lineTo(x, y);
    }
    g.lineTo(VW, 150);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(160,120,170,0.10)';
    g.fillRect(0, 130, VW, 30);
  }

  function drawMeadow() {
    var gr = g.createLinearGradient(0, 160, 0, VH);
    gr.addColorStop(0, '#4d8a58');
    gr.addColorStop(0.55, '#3a6f46');
    gr.addColorStop(1, '#2a5538');
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(0, 150);
    for (var x = 0; x <= VW; x += 8) {
      var wy = x + camX;
      var y = 150 + 18 * (0.5 + 0.5 * Math.sin(wy * 0.02)) + 6 * Math.sin(wy * 0.05);
      g.lineTo(x, y);
    }
    g.lineTo(VW, VH);
    g.lineTo(0, VH);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(160,220,150,0.5)';
    g.lineWidth = 3;
    g.beginPath();
    for (var x2 = 0; x2 <= VW; x2 += 8) {
      var wy2 = x2 + camX;
      var y2 = 150 + 18 * (0.5 + 0.5 * Math.sin(wy2 * 0.02)) + 6 * Math.sin(wy2 * 0.05);
      if (x2 === 0) g.moveTo(x2, y2); else g.lineTo(x2, y2);
    }
    g.stroke();
  }

  function drawPath() {
    var pts = [[-20, 214], [60, 208], [150, 212], [236, 206], [322, 212], [408, 207], [494, 211], [560, 210]];
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(120,90,50,0.5)';
    g.lineWidth = 20;
    g.beginPath();
    g.moveTo(pts[0][0] - camX, pts[0][1] - camY);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0] - camX, pts[i][1] - camY);
    g.stroke();
    var gr = g.createLinearGradient(0, 0, 0, 20);
    gr.addColorStop(0, '#d9b378');
    gr.addColorStop(1, '#c1985f');
    g.strokeStyle = gr;
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(pts[0][0] - camX, pts[0][1] - camY);
    for (var j = 1; j < pts.length; j++) g.lineTo(pts[j][0] - camX, pts[j][1] - camY);
    g.stroke();
  }

  function drawFlowers() {
    flowers.forEach(function (f) {
      var x = (f.x - camX) % VW; if (x < 0) x += VW;
      var y = f.y - camY;
      if (y < 150) return;
      g.fillStyle = f.c;
      g.beginPath(); g.arc(x, y, f.s, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(255,255,200,0.9)';
      g.beginPath(); g.arc(x, y, f.s * 0.4, 0, 6.283); g.fill();
    });
  }

  function drawTree(tr) {
    var x = tr.x - camX, y = tr.y - camY;
    if (x < -80 || x > VW + 80) return;
    var h = hash2(tr.x | 0, tr.y | 0);
    egg(x, y + 12, 18, 5, 'rgba(0,0,0,0.22)');
    g.fillStyle = '#6d4a33';
    roundedRect(x - 4, y - 14, 8, 18, 3); g.fill();
    g.fillStyle = '#7d5a40';
    roundedRect(x - 4, y - 14, 3, 18, 2); g.fill();
    var canopy = h > 0.5 ? ['#2f6b46', '#3c8357', '#4a9565'] : ['#275a4a', '#34705c', '#44826c'];
    g.fillStyle = canopy[2];
    g.beginPath(); g.arc(x, y - 26, 16, 0, 6.283); g.fill();
    g.fillStyle = canopy[1];
    g.beginPath(); g.arc(x - 10, y - 18, 11, 0, 6.283); g.fill();
    g.beginPath(); g.arc(x + 11, y - 20, 11, 0, 6.283); g.fill();
    g.fillStyle = canopy[0];
    g.beginPath(); g.arc(x - 2, y - 36, 12, 0, 6.283); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.beginPath(); g.arc(x - 4, y - 40, 6, 0, 6.283); g.fill();
  }

  function drawRelic(s, t) {
    var x = s.x - camX, y = s.y - camY;
    if (x < -60 || x > VW + 60) return;
    var p = projects.filter(function (q) { return q.id === s.id; })[0];
    var isDone = !!done[s.id];
    var col = p.color;
    var floatY = Math.sin(t * 1.6 + s.x) * 3;

    var beam = g.createLinearGradient(0, y - 70, 0, y + 10);
    beam.addColorStop(0, 'rgba(255,255,255,0)');
    beam.addColorStop(0.6, 'rgba(255,255,230,' + (isDone ? 0.22 : 0.10) + ')');
    beam.addColorStop(1, 'rgba(255,255,230,' + (isDone ? 0.4 : 0.18) + ')');
    g.fillStyle = beam;
    g.beginPath();
    g.moveTo(x - 16, y - 70); g.lineTo(x + 16, y - 70);
    g.lineTo(x + 26, y + 8); g.lineTo(x - 26, y + 8);
    g.closePath(); g.fill();

    egg(x, y + 8 + floatY * 0.3, 22, 6, 'rgba(20,26,50,0.55)');
    egg(x, y + 6 + floatY * 0.3, 20, 5, 'rgba(60,70,110,0.9)');
    egg(x, y + 6 + floatY * 0.3, 20, 3, 'rgba(90,105,150,0.9)');

    var cy = y - 6 + floatY;
    var glow = g.createRadialGradient(x, cy, 2, x, cy, 30);
    glow.addColorStop(0, 'rgba(255,255,255,' + (isDone ? 0.55 : 0.3) + ')');
    glow.addColorStop(0.5, col + '55');
    glow.addColorStop(1, col + '00');
    g.fillStyle = glow;
    g.fillRect(x - 30, cy - 30, 60, 60);

    g.fillStyle = col;
    g.beginPath();
    g.moveTo(x, cy - 24);
    g.lineTo(x + 13, cy - 6);
    g.lineTo(x, cy + 14);
    g.lineTo(x - 13, cy - 6);
    g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.45)';
    g.beginPath();
    g.moveTo(x, cy - 24);
    g.lineTo(x + 13, cy - 6);
    g.lineTo(x, cy - 6);
    g.closePath(); g.fill();

    var img = imgFor(p);
    if (img.complete && img.naturalWidth) {
      g.save();
      g.globalAlpha = 0.95;
      g.drawImage(img, x - 8, cy - 8, 16, 16);
      g.restore();
    }

    var labelW = p.name.length * 6.5 + 18;
    g.fillStyle = 'rgba(16,20,40,0.9)';
    roundedRect(x - labelW / 2, cy - 46, labelW, 17, 9); g.fill();
    g.fillStyle = isDone ? '#7ee0a0' : '#ffd9a0';
    g.font = '700 9px "Nunito", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(p.name, x, cy - 37);

    if (isDone) {
      g.fillStyle = '#7ee0a0';
      g.font = '800 12px "Baloo 2", sans-serif';
      g.fillText('✓', x + 4, cy - 32);
      var sp = Math.abs(Math.sin(t * 3 + s.x));
      egg(x + 14, cy - 18, 3 * sp + 0.5, 3 * sp + 0.5, 'rgba(255,255,255,0.8)');
    }
  }

  function drawGuide() {
    var x = guide.x - camX, y = guide.y - camY;
    var bob = Math.sin(tNow * 2) * 2;
    var glow = g.createRadialGradient(x, y + bob, 2, x, y + bob, 26);
    glow.addColorStop(0, 'rgba(255,220,170,0.5)');
    glow.addColorStop(1, 'rgba(255,220,170,0)');
    g.fillStyle = glow;
    g.fillRect(x - 26, y + bob - 26, 52, 52);
    egg(x, y + bob, 9, 11, '#ffe3b3');
    egg(x, y + bob, 7, 9, '#ffcf9a');
    g.fillStyle = '#3a2a1c';
    g.beginPath(); g.arc(x - 3, y + bob - 2, 1.4, 0, 6.283); g.fill();
    g.beginPath(); g.arc(x + 3, y + bob - 2, 1.4, 0, 6.283); g.fill();
    egg(x - 5, y + bob + 2, 2, 1.2, 'rgba(255,150,140,0.4)');
    egg(x + 5, y + bob + 2, 2, 1.2, 'rgba(255,150,140,0.4)');
    g.strokeStyle = '#6b4a30'; g.lineWidth = 1.2; g.lineCap = 'round';
    g.beginPath(); g.arc(x, y + bob + 2, 3, 0.3, Math.PI - 0.3); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath(); g.arc(x + 10, y + bob - 8, 1.4, 0, 6.283); g.fill();
    g.beginPath(); g.arc(x - 9, y + bob - 10, 1, 0, 6.283); g.fill();
  }

  // ---- Rika: protagonis wanita anime ----
  var RIKA = {
    hair: '#7e4a36', hairDark: '#63382a', hairLight: '#a5674a',
    skin: '#ffe2c9', skinShade: '#f0c7a6',
    eye: '#7fb7d9', pupil: '#2a3550',
    blush: 'rgba(255,120,120,0.35)',
    blouse: '#f4f6fb', blouseShade: '#dfe4f0',
    collar: '#e0558f', skirt: '#e0558f', skirtDark: '#c54877',
    socks: '#efe9e1', shoes: '#4a3a66'
  };

  function drawEye(cx, cy) {
    // bulu mata atas
    g.fillStyle = '#2e2333';
    g.beginPath();
    g.moveTo(cx - 3, cy - 1);
    g.quadraticCurveTo(cx, cy - 4, cx + 3, cy - 1);
    g.quadraticCurveTo(cx + 2.6, cy + 2.5, cx, cy + 2.8);
    g.quadraticCurveTo(cx - 2.6, cy + 2.5, cx - 3, cy - 1);
    g.closePath(); g.fill();
    // iris
    var iris = g.createRadialGradient(cx, cy, 0.2, cx, cy, 2.2);
    iris.addColorStop(0, '#cfe8ff');
    iris.addColorStop(0.5, RIKA.eye);
    iris.addColorStop(1, RIKA.pupil);
    g.fillStyle = iris;
    g.beginPath(); g.arc(cx, cy, 1.9, 0, 6.283); g.fill();
    // pupil
    g.fillStyle = RIKA.pupil;
    g.beginPath(); g.ellipse(cx, cy + 0.4, 0.8, 1.1, 0, 0, 6.283); g.fill();
    // sorot
    g.fillStyle = '#fff';
    g.beginPath(); g.arc(cx - 0.7, cy - 0.7, 0.6, 0, 6.283); g.fill();
    g.beginPath(); g.arc(cx + 1.1, cy + 0.9, 0.35, 0, 6.283); g.fill();
    // bulu mata bawah tipis
    g.strokeStyle = 'rgba(46,35,51,0.5)'; g.lineWidth = 0.7;
    g.beginPath(); g.moveTo(cx - 2.4, cy + 2.4); g.quadraticCurveTo(cx, cy + 3.2, cx + 2.4, cy + 2.4); g.stroke();
  }

  function drawHero(t) {
    var hx = hero.x - camX, hy = hero.y - camY;
    var fx = hx + 6, fy = hy + 12;
    var moving = keys['w'] || keys['s'] || keys['a'] || keys['d'] || (walkTarget && state === 'play');
    var ph = moving ? t * 14 : t * 2;
    var bob = moving ? Math.abs(Math.sin(ph)) * 1.8 : Math.sin(ph) * 0.7;
    var y = fy - bob;
    var leg = Math.sin(ph);
    var arm = moving ? -leg : Math.sin(t * 2) * 0.5;
    var hairSway = moving ? Math.sin(t * 7) * 1.6 : Math.sin(t * 2) * 0.7;

    // bayangan
    egg(fx, fy + 1, 11, 3, 'rgba(0,0,0,0.25)');

    // kaki (kaus kaki + sepatu)
    g.fillStyle = RIKA.socks;
    roundedRect(fx - 5 + arm * 0.5, y - 6, 3.6, 5, 1.6); g.fill();
    roundedRect(fx + 1.4 - arm * 0.5, y - 6, 3.6, 5, 1.6); g.fill();
    g.fillStyle = RIKA.shoes;
    roundedRect(fx - 5.6 + arm * 0.5, y - 2.2, 4.8, 2.6, 1.4); g.fill();
    roundedRect(fx + 0.8 - arm * 0.5, y - 2.2, 4.8, 2.6, 1.4); g.fill();

    // rok (A-line) melayang
    var skirtSway = leg * 1.4;
    g.fillStyle = RIKA.skirt;
    g.beginPath();
    g.moveTo(fx - 6, y - 13.5);
    g.lineTo(fx - 8.5 + skirtSway * 0.6, y - 5);
    g.quadraticCurveTo(fx, y - 3.5, fx + 8.5 + skirtSway * 0.6, y - 5);
    g.lineTo(fx + 6, y - 13.5);
    g.closePath(); g.fill();
    // lipatan rok
    g.strokeStyle = RIKA.skirtDark; g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(fx - 3, y - 13); g.lineTo(fx - 4.5 + skirtSway * 0.6, y - 5.5);
    g.moveTo(fx + 3, y - 13); g.lineTo(fx + 4.5 + skirtSway * 0.6, y - 5.5);
    g.stroke();

    // lengan (blus) + tangan
    g.fillStyle = RIKA.blouse;
    roundedRect(fx - 8.5, y - 19 + arm * 1.4, 3.6, 8, 1.6); g.fill();
    roundedRect(fx + 4.9, y - 19 - arm * 1.4, 3.6, 8, 1.6); g.fill();
    egg(fx - 7, y - 11 + arm * 1.4, 1.9, 2, RIKA.skin);
    egg(fx + 7, y - 11 - arm * 1.4, 1.9, 2, RIKA.skin);

    // badan
    g.fillStyle = RIKA.blouse;
    roundedRect(fx - 6.2, y - 21.5, 12.4, 9, 4.6); g.fill();
    g.fillStyle = RIKA.blouseShade;
    roundedRect(fx + 1, y - 21.5, 5.2, 9, 4); g.fill();
    // kerah sailor
    g.fillStyle = RIKA.collar;
    g.beginPath();
    g.moveTo(fx - 4.5, y - 21);
    g.lineTo(fx - 2, y - 18.5); g.lineTo(fx, y - 20.5);
    g.lineTo(fx + 2, y - 18.5); g.lineTo(fx + 4.5, y - 21);
    g.closePath(); g.fill();
    egg(fx, y - 20.6, 1.8, 1.1, RIKA.collar);

    // leher
    g.fillStyle = RIKA.skin;
    g.fillRect(fx - 1.8, y - 27, 3.6, 6);

    // rambut belakang
    g.fillStyle = RIKA.hairDark;
    g.beginPath();
    g.arc(fx, y - 33, 8, 0, 6.283);
    g.fill();

    // wajah
    g.fillStyle = RIKA.skin;
    g.beginPath(); g.ellipse(fx, y - 33, 5.6, 6.2, 0, 0, 6.283); g.fill();
    // rahang sedikit mengerucut
    g.fillStyle = RIKA.skin;
    g.beginPath();
    g.moveTo(fx - 5.2, y - 30);
    g.quadraticCurveTo(fx, y - 25.5, fx + 5.2, y - 30);
    g.quadraticCurveTo(fx + 4.6, y - 34.5, fx, y - 36);
    g.quadraticCurveTo(fx - 4.6, y - 34.5, fx - 5.2, y - 30);
    g.closePath(); g.fill();

    // poni berlapis
    g.fillStyle = RIKA.hair;
    g.beginPath();
    g.arc(fx, y - 34, 6.4, Math.PI, 0);
    g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(fx - 6.2, y - 33.5);
    g.quadraticCurveTo(fx - 4.6, y - 29, fx - 2.4, y - 31);
    g.quadraticCurveTo(fx - 1, y - 28, fx + 0.4, y - 30.6);
    g.quadraticCurveTo(fx + 2, y - 27.8, fx + 3.4, y - 30.4);
    g.quadraticCurveTo(fx + 5, y - 29, fx + 6.2, y - 33.5);
    g.closePath(); g.fill();
    // untaian terang
    g.fillStyle = RIKA.hairLight;
    g.beginPath();
    g.moveTo(fx - 3.6, y - 36);
    g.quadraticCurveTo(fx - 2.6, y - 32.5, fx - 1.6, y - 34);
    g.quadraticCurveTo(fx - 2.6, y - 37, fx - 3.6, y - 36);
    g.closePath(); g.fill();

    // side-lock
    g.fillStyle = RIKA.hair;
    g.beginPath();
    g.moveTo(fx - 5.4, y - 33);
    g.quadraticCurveTo(fx - 7.4, y - 26, fx - 6, y - 21);
    g.quadraticCurveTo(fx - 4.6, y - 27, fx - 3.4, y - 31);
    g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(fx + 5.4, y - 33);
    g.quadraticCurveTo(fx + 7.4, y - 26, fx + 6, y - 21);
    g.quadraticCurveTo(fx + 4.6, y - 27, fx + 3.4, y - 31);
    g.closePath(); g.fill();

    // ahoge
    g.strokeStyle = RIKA.hairLight; g.lineWidth = 1.4; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(fx + 1, y - 39.5);
    g.quadraticCurveTo(fx + 7, y - 45, fx + 3.4, y - 41);
    g.stroke();

    // alis
    g.strokeStyle = RIKA.hairDark; g.lineWidth = 0.9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(fx - 4.2, y - 35.6); g.lineTo(fx - 1.4, y - 35.2); g.stroke();
    g.beginPath(); g.moveTo(fx + 1.4, y - 35.2); g.lineTo(fx + 4.2, y - 35.6); g.stroke();

    // mata (berkedip)
    var blink = Math.sin(hero.blink * 0.7) > 0.985;
    if (!blink) {
      drawEye(fx - 2.5, y - 32.6);
      drawEye(fx + 2.5, y - 32.6);
    } else {
      g.strokeStyle = '#2e2333'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(fx - 4.2, y - 32.4); g.lineTo(fx - 0.8, y - 32.4); g.stroke();
      g.beginPath(); g.moveTo(fx + 0.8, y - 32.4); g.lineTo(fx + 4.2, y - 32.4); g.stroke();
    }

    // pipi
    egg(fx - 4.6, y - 29.6, 1.9, 1.2, RIKA.blush);
    egg(fx + 4.6, y - 29.6, 1.9, 1.2, RIKA.blush);

    // mulut
    g.fillStyle = '#b05a48';
    g.beginPath(); g.ellipse(fx, y - 28.2, 1.3, 0.9, 0, 0, 6.283); g.fill();

    // partikel ajaib
    sparkles.forEach(function (sp, i) {
      var ang = t * sp.sp + sp.a;
      var x = fx + Math.cos(ang) * sp.r * 0.4;
      var yy = y - 28 + Math.sin(ang * 1.3) * sp.r * 0.3;
      var a = 0.3 + 0.4 * (0.5 + 0.5 * Math.sin(t * 3 + sp.ph + i));
      g.fillStyle = 'rgba(255,220,180,' + a + ')';
      g.beginPath(); g.arc(x, yy, 1, 0, 6.283); g.fill();
    });
  }

  function drawFireflies(t) {
    for (var i = 0; i < fireflies.length; i++) {
      var f = fireflies[i];
      var ang = t * f.sp + f.a;
      var x = (f.x + Math.cos(ang) * f.r * 0.5 - camX * 0.4) % VW; if (x < 0) x += VW;
      var y = f.y + Math.sin(ang * 1.3) * f.r * 0.4 - camY * 0.4;
      var glow = 0.2 + 0.5 * (0.5 + 0.5 * Math.sin(t * 3 + f.ph));
      g.fillStyle = 'rgba(190,255,160,' + glow + ')';
      g.beginPath(); g.arc(x, y, 2, 0, 6.283); g.fill();
      g.fillStyle = 'rgba(190,255,160,' + glow * 0.3 + ')';
      g.beginPath(); g.arc(x, y, 5, 0, 6.283); g.fill();
    }
  }

  function nearPrompt(px, py) {
    var dx = hero.x - px, dy = hero.y - py;
    return Math.sqrt(dx * dx + dy * dy) < 30;
  }

  function drawPrompt(t) {
    if (state !== 'play' && state !== 'intro') return;
    if (dlg.classList.contains('open') || finaleEl.classList.contains('open')) return;
    if (nearPrompt(guide.x, guide.y)) {
      var x = guide.x - camX, y = guide.y - camY - 40;
      var w = 210;
      g.fillStyle = 'rgba(16,20,40,0.9)';
      roundedRect(x - w / 2, y - 12, w, 24, 12); g.fill();
      g.fillStyle = '#ffd9a0';
      g.font = '700 11px "Nunito", sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('Tekan E — bicara dengan Maxodus', x, y);
    }
  }

  // ---- Interaction ----
  function tryInteract() {
    if (nearPrompt(guide.x, guide.y)) {
      crackle();
      showDialog([
        { name: 'MAXODUS', text: 'Ah, kau akhirnya bangun, Rika.\nKau "Tech Gremlin" terbaik di alam semesta ini — bilan kunamakan begitu.', actions: null },
        { name: 'RIKA', text: '…Gremlin? Bukannya itu makhluk iseng yang suka merusak mesin?', actions: null },
        { name: 'MAXODUS', text: 'Justru itu. Enam mesin karya-ku mati, dan kau satu-satunya yang bisa memperbaikinya.\nTemukan, pelajari kisahnya, lalu nyalakan kembali.', actions: null },
        { name: 'MAXODUS', text: 'Bila keenam mesin menyala, Ruang Kendali terbuka.\nGunakan WASD / panah / D-pad untuk berjalan.', actions: [
          { label: 'MULAI', primary: true, cb: function () { state = 'play'; } },
          { label: 'LIHAT QUEST', cb: function () { updateQuestUI(); openPanel($('panel-quest')); } }
        ] }
      ]);
      return;
    }
    var found = null;
    for (var i = 0; i < questStones.length; i++) {
      var s = questStones[i];
      if (Math.abs(hero.x - s.x) < 24 && Math.abs(hero.y - s.y) < 24) { found = s; break; }
    }
    if (!found) return;
    crackle();
    var p = projects.filter(function (x) { return x.id === found.id; })[0];
    if (done[p.id]) {
      showDialog([{ name: p.name + ' · ' + p.lang, text: p.scene, actions: [
        { label: 'BACA KISAH', primary: true, cb: function () { openStory(p); } },
        { label: 'TUTUP', cb: function () { hideDialog(); } }
      ] }]);
    } else {
      showDialog([
        { name: p.name + ' · ' + p.lang, text: p.scene, actions: null },
        { name: 'RIKA', text: 'Mesin ' + p.name + ' mulai berdengung lagi.\nAku perlu membaca kisahnya untuk menyalakan intinya.', actions: [
          { label: 'BACA KISAH', primary: true, cb: function () { openStory(p); } },
          { label: 'NANTI SAJA', cb: function () { hideDialog(); } }
        ] }
      ]);
    }
  }

  // ---- Finale ----
  function finale() {
    state = 'finale';
    hideDialog();
    closePanel(storyPanel); closePanel($('panel-quest'));
    finaleText.textContent =
      'Enam mesin menyala, dan langit terang kembali.\n\n' +
      'Maxodus tersenyum padamu.\n"Kerja bagus, Rika. Kau memang satu-satunya yang bisa."\n\n' +
      'Laboratorium pulih. Enam proyek ini hidup di GitHub, dan beberapa masih terus tumbuh.\n\n' +
      '© 2026 Maxodus · Dibangun dengan Canvas2D + Web Audio.';
    finaleActions.innerHTML = '';
    var gh = document.createElement('a');
    gh.className = 'btn primary'; gh.href = 'https://github.com/Maxodus126'; gh.target = '_blank'; gh.rel = 'noopener';
    gh.textContent = 'KUNJUNGI GITHUB';
    var again = document.createElement('button');
    again.type = 'button'; again.className = 'btn ghost'; again.textContent = 'MAINKAN LAGI';
    again.addEventListener('click', function () {
      done = {}; saveProgress(); updateQuestUI();
      finaleEl.classList.remove('open'); finaleEl.setAttribute('aria-hidden', 'true');
      state = 'play'; hero.x = SPAWN.x; hero.y = SPAWN.y; walkTarget = null;
    });
    finaleActions.appendChild(gh); finaleActions.appendChild(again);
    finaleEl.classList.add('open'); finaleEl.setAttribute('aria-hidden', 'false');
  }

  // ---- Move ----
  function move(dt) {
    var dx = 0, dy = 0;
    if (keys['w']) dy -= 1;
    if (keys['s']) dy += 1;
    if (keys['a']) dx -= 1;
    if (keys['d']) dx += 1;
    if (!dx && !dy && walkTarget && state === 'play') {
      var ax = walkTarget.x - hero.x, ay = walkTarget.y - hero.y;
      var d = Math.sqrt(ax * ax + ay * ay);
      if (d > 4) { dx = ax / d; dy = ay / d; } else { walkTarget = null; }
    }
    if (dx || dy) {
      var len = Math.sqrt(dx * dx + dy * dy);
      dx /= len; dy /= len;
      var speed = 75;
      var nx = hero.x + dx * speed * dt;
      var ny = hero.y + dy * speed * dt;
      var l = Math.floor((nx + 2) / TS), r = Math.floor((nx + HEROW - 2) / TS);
      var t = Math.floor((hero.y + 2) / TS), b = Math.floor((hero.y + HEROH - 2) / TS);
      if (!(solid(l, t) || solid(l, b) || solid(r, t) || solid(r, b))) hero.x = nx;
      l = Math.floor((hero.x + 2) / TS); r = Math.floor((hero.x + HEROW - 2) / TS);
      t = Math.floor((ny + 2) / TS); b = Math.floor((ny + HEROH - 2) / TS);
      if (!(solid(l, t) || solid(l, b) || solid(r, t) || solid(r, b))) hero.y = ny;
      if (dx > 0.01) hero.dir = 1; else if (dx < -0.01) hero.dir = -1;
      if (dy !== 0 && Math.abs(dy) > Math.abs(dx)) hero.dir = dy > 0 ? 1 : -1;
      hero.phase += dt * 6;
    } else {
      hero.phase += dt * 0.5;
    }
    hero.x = Math.max(20, Math.min(hero.x, COLS * TS - 32));
    hero.y = Math.max(20, Math.min(hero.y, ROWS * TS - 24));
  }

  // ---- Frame ----
  function frame(ts) {
    var t = ts / 1000;
    var dt = Math.min((ts - last) / 1000, 0.05);
    last = ts;
    tNow = t; dtNow = dt;

    if (state === 'play') {
      move(dt);
      hero.blink += dt;
    }

    camX = Math.max(0, Math.min(hero.x - 250, COLS * TS - VW));
    camY = Math.max(0, Math.min(hero.y - 135, ROWS * TS - VH));

    drawSky(t);
    drawMeadow();
    drawPath();
    drawFlowers();
    treeList.forEach(drawTree);
    questStones.forEach(function (s) { drawRelic(s, t); });
    drawGuide();
    drawHero(t);
    drawFireflies(t);
    drawPrompt(t);

    requestAnimationFrame(frame);
  }

  // ---- Boot ----
  function beginIntro() {
    state = 'intro';
    showDialog([
      { name: 'MAXODUS', text: 'Ah, kau akhirnya bangun, Rika.\nKau "Tech Gremlin" terbaik di alam semesta ini — bilan kunamakan begitu.', actions: null },
      { name: 'RIKA', text: '…Gremlin? Bukannya itu makhluk iseng yang suka merusak mesin?', actions: null },
      { name: 'MAXODUS', text: 'Justru itu. Enam mesin karya-ku mati, dan kau satu-satunya yang bisa memperbaikinya.\nTemukan, pelajari kisahnya, lalu nyalakan kembali.', actions: null },
      { name: 'MAXODUS', text: 'Bila keenam mesin menyala, Ruang Kendali terbuka.\nGunakan WASD / panah / D-pad untuk berjalan.', actions: [
        { label: 'MULAI', primary: true, cb: function () { state = 'play'; } },
        { label: 'LIHAT QUEST', cb: function () { updateQuestUI(); openPanel($('panel-quest')); } }
      ] }
    ]);
  }

  // ---- Init ----
  var fallbackGrid = $('fallback-grid');
  if (fallbackGrid) {
    projects.forEach(function (p) {
      var card = document.createElement('div');
      card.className = 'fallback-card';
      card.innerHTML =
        '<div class="fallback-logo"><img src="' + logoUrl(p) + '" alt="Logo ' + p.name + '"></div>' +
        '<strong>' + p.name + '</strong>' +
        '<p>' + p.desc + '</p>' +
        '<a href="' + p.site + '" target="_blank" rel="noopener">Buka Website</a>';
      fallbackGrid.appendChild(card);
    });
  }

  updateQuestUI();
  loaderPct.textContent = '100%';
  loader.classList.add('done');

  if (canvas && canvas.getContext) {
    try {
      requestAnimationFrame(frame);
      beginIntro();
    } catch (err) {
      if (window.console) console.error('[portfolio] failed', err);
      fallback.hidden = false;
    }
  } else {
    fallback.hidden = false;
  }

  var _finaleFired = false;
  (function watch() {
    if (!_finaleFired && completed === projects.length && state !== 'boot') {
      _finaleFired = true;
      finale();
      return;
    }
    if (!_finaleFired) requestAnimationFrame(watch);
  })();

})();
