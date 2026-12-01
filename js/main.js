/* ============================================================
   Maxodus — RPG Quest (v8)
   Petualangan side-scroller top-down: temukan 6 mesin
   (proyek), baca kisahnya, perbaiki, buka Ruang Kendali.
   ============================================================ */
(function () {
  'use strict';

  var projects = [
    { id: 'winmac', name: 'WIN MAC', lang: 'Rust', mono: 'WM',
      site: 'https://maxodus126.github.io/WinMac/',
      desc: 'Dock ala macOS dan menu bar untuk Windows 11. Ditulis dari nol dengan Rust di atas Win32, tanpa Windhawk dan tanpa patch Explorer.',
      tags: ['Desktop', 'Rust', 'Windows'],
      facts: ['Dock macOS asli di Windows 11', 'Tanpa patch Explorer', 'Dibangun di atas Win32'],
      scene: 'Sebuah dock elegan menunggu di panggung Windows 11.\nSemua dimulai dari sini.' },
    { id: 'allsense', name: 'AllSense Control', lang: 'C#', mono: 'AS',
      site: 'https://maxodus126.github.io/AllSense-Control/',
      desc: 'Panel kendali daya laptop Windows: kecerahan, volume, power mode, dan hotkey global. Tanpa admin dan tanpa driver vendor.',
      tags: ['Utilitas', '.NET', 'Windows'],
      facts: ['Kecerahan & volume satu panel', 'Hotkey global', 'Tanpa admin, tanpa driver vendor'],
      scene: 'Panel kendali daya — kecerahan, volume, mode.\nTanpa admin, tanpa driver vendor.' },
    { id: '9router', name: '9Router Controller Pro', lang: 'Python', mono: '9R',
      site: 'https://maxodus126.github.io/9router-controller/',
      desc: 'GUI manager untuk 9router. Start dan stop sekali klik, status real-time, monitoring RAM, dan console langsung di jendela aplikasi.',
      tags: ['GUI', 'Python', 'Windows'],
      facts: ['Start/stop sekali klik', 'Monitoring RAM real-time', 'Console terintegrasi'],
      scene: 'Sebuah konsol raksasa menggerakkan 9router.\nStart, stop, monitoring — semua sekali klik.' },
    { id: 'spotifast', name: 'Spotifast', lang: 'TypeScript', mono: 'SF',
      site: 'https://maxodus126.github.io/Spotifast/',
      desc: 'Marketplace Spotify untuk memasang theme, extension, dan snippet langsung dari dalam aplikasi Spotify.',
      tags: ['Spotify', 'Tool', 'Plugin'],
      facts: ['Pasang tema dari dalam Spotify', 'Extension & snippet', 'Tanpa keluar aplikasi'],
      scene: 'Marketplace kecil untuk mempercantik Spotify.\nTema, extension, dan snippet langsung dari aplikasi.' },
    { id: 'taskbar', name: 'Taskbar Glass', lang: 'Rust', mono: 'TG',
      site: 'https://maxodus126.github.io/Taskbar-Glass/',
      desc: 'Dock liquid-glass untuk Windows 10/11 dengan refraksi wallpaper live, bukan sekadar blur. Dilengkapi widget AI, musik, kalender, dan sistem.',
      tags: ['Dock', 'Rust', 'Windows'],
      facts: ['Refraksi wallpaper live', 'Widget AI, musik, kalender', 'Liquid glass asli'],
      scene: 'Kaca cair dengan refraksi wallpaper live.\nDock masa depan untuk Windows.' },
    { id: 'lyra', name: 'Lyra', lang: 'Rust', mono: 'LY',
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
      ? 'Semua mesin menyala. Ruang Kendali terbuka!'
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
    typeI = Math.min(typeFull.length, typeI + 3);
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
    var simple = {
      ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd'
    }[e.key];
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

  // Sentuh: D-pad
  var touchPad = $('touchpad');
  if (touchPad) {
    touchPad.querySelectorAll('button').forEach(function (b) {
      var k = b.dataset.k;
      var activate = function (v) { keys[k] = v; };
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); activate(true); });
      b.addEventListener('pointerup', function () { activate(false); });
      b.addEventListener('pointerleave', function () { activate(false); });
      b.addEventListener('pointercancel', function () { activate(false); });
    });
  }
  // Sentuh: klik kanvas untuk berjalan ke target / interaksi
  var walkTarget = null;
  canvas.addEventListener('pointerdown', function (e) {
    if (state !== 'play') return;
    var r = canvas.getBoundingClientRect();
    var sx = (e.clientX - r.left) / r.width * canvas.width;
    var sy = (e.clientY - r.top) / r.height * canvas.height;
    var wx = sx + camX, wy = sy + camY;
    // ketuk dekat objek interaktif → interaksi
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

  // ---- World ----
  var TS = 16, VW = 520, VH = 270;
  var ROWS = 20, COLS = 40;
  var GRASS_Y = 12, WALK_Y = 13;
  var GROUND_Y = GRASS_Y * TS;      // 192
  var SPAWN = { x: 48, y: 196 };
  var HEROW = 10, HEROH = 12;

  // Tilemap: 0 langit, 1 rumput, 2 tanah, 3 jurang, 4 tembok, 5 pohon
  var map = [];
  (function () {
    for (var y = 0; y < ROWS; y++) {
      var row = [];
      for (var x = 0; x < COLS; x++) {
        var t = 0;
        if (y === 0 || y === ROWS - 1 || x === 0 || x === COLS - 1) t = 4;
        else if (y === GRASS_Y) t = 1;
        else if (y === WALK_Y) t = 2;
        else if (y > WALK_Y) t = 3;
        row.push(t);
      }
      map.push(row);
    }
    var trees = [[3,5],[7,8],[11,4],[14,9],[18,6],[22,10],[26,5],[30,8],[34,4],[37,9]];
    trees.forEach(function (tr) { map[tr[1]][tr[0]] = 5; });
  })();

  function solid(tx, ty) {
    if (tx < 0 || tx >= COLS || ty < 0 || ty >= ROWS) return true;
    var t = map[ty][tx];
    return t === 4 || t === 5;
  }
  function tileAt(tx, ty) { return (tx < 0 || tx >= COLS || ty < 0 || ty >= ROWS) ? 4 : map[ty][tx]; }

  // Quest plaques (di atas rumput)
  var questStones = [
    { id: 'winmac', x: 64, y: GROUND_Y },
    { id: 'allsense', x: 150, y: GROUND_Y },
    { id: '9router', x: 236, y: GROUND_Y },
    { id: 'spotifast', x: 322, y: GROUND_Y },
    { id: 'taskbar', x: 408, y: GROUND_Y },
    { id: 'lyra', x: 494, y: GROUND_Y }
  ];
  var guide = { x: 24, y: GROUND_Y + 12 };
  var hero = { x: SPAWN.x, y: SPAWN.y, dir: 1, phase: 0, blink: 0 };
  var lastStep = -1;

  var seed = 20261201;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function hash2(a, b) {
    var h = (a * 374761393 + b * 668265263) | 0;
    h = (h ^ (h >> 13)) * 1274126177 | 0;
    return ((h ^ (h >> 16)) >>> 0) / 4294967295;
  }

  // sprite hero
  var C = { K: '#1a1205', S: '#f6c889', H: '#8b4a2b', B: '#3a4a8a', L: '#e8e0c8' };
  var FA = ['..........', '...KKKK...', '..KSSSSK..', '..KSSSSK..', '..KSSSSK..',
    '.KHBBBBSK.', 'KHHBBBBHK.', '.KHLBBLK..', '.KB.BK....', 'KK..KK....',
    'KK..KK....', '.K..K.....'];
  var FB = ['..........', '...KKKK...', '..KSSSSK..', '..KSSSSK..', '..KSSSSK..',
    '.KHBBBBSK.', 'KHHBBBBHK.', '.KBLBBK...', '..KB.K....', '..KK..KK..',
    '..KK..KK..', '..K...K...'];
  var FC = ['..........', '...KKKK...', '..KSSSSK..', '..KSSSSK..', '..KSSSSK..',
    '.KHBBBBSK.', 'KHHBBBBHK.', '.KBBLBK...', '.KB..K....', 'KK..KK....',
    'KK..KK....', '.K...K....'];
  var FRAMES = [FA, FB, FC];

  // image cache
  var imgs = {};
  function imgFor(p) {
    if (!imgs[p.id]) {
      imgs[p.id] = new Image();
      imgs[p.id].src = logoUrl(p);
    }
    return imgs[p.id];
  }

  // ---- Draw ----
  var g = canvas.getContext('2d');
  var camX = 0, camY = 0, tNow = 0, dtNow = 0, last = 0;

  var stars = [];
  (function () { for (var i = 0; i < 80; i++) stars.push([rnd() * VW, rnd() * VH * 0.5, rnd() < 0.2 ? 2 : 1, rnd() * 6.28]); })();
  var fireflies = [];
  (function () { for (var i = 0; i < 16; i++) fireflies.push({ x: rnd() * VW, y: rnd() * VH * 0.6, a: rnd() * 6.28, r: 8 + rnd() * 16, sp: 0.5 + rnd() * 1.2, ph: rnd() * 6.28 }); })();

  function drawSky(t) {
    var bands = ['#0a1024', '#0e1530', '#121a3a', '#172043', '#1b274d', '#202e56', '#263561', '#2b3a68'];
    var bh = VH / bands.length;
    for (var i = 0; i < bands.length; i++) { g.fillStyle = bands[i]; g.fillRect(0, i * bh, VW, Math.ceil(bh)); }
    for (var s = 0; s < stars.length; s++) {
      var st = stars[s];
      var tw = 0.3 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.6 + st[3]));
      g.fillStyle = 'rgba(222,228,255,' + tw + ')';
      g.fillRect((st[0] - camX * 0.15) | 0, st[1], st[2], st[2]);
    }
    g.fillStyle = '#ffe9b0';
    g.beginPath(); g.arc(430 - camX * 0.1, 34, 13, 0, 6.283); g.fill();
    g.fillStyle = '#e8cf92';
    g.beginPath(); g.arc(427, 31, 3, 0, 6.283); g.fill();
  }

  function drawTile(tx, ty) {
    var t = tileAt(tx, ty);
    var px = tx * TS - camX, py = ty * TS - camY;
    if (t === 0) return;
    if (t === 4) { g.fillStyle = '#0d1326'; g.fillRect(px, py, TS, TS); return; }
    if (t === 3) { g.fillStyle = '#0a1024'; g.fillRect(px, py, TS, TS); return; }
    if (t === 5) {
      g.fillStyle = '#0d1326'; g.fillRect(px, py, TS, TS);
      var h = hash2(tx, ty);
      g.fillStyle = '#7a4a2e'; g.fillRect(px + 6, py + 9, 4, 7);
      if (h < 0.5) {
        // pohon
        g.fillStyle = '#2a4a2e'; g.fillRect(px - 2, py + 1, 20, 8);
        g.fillStyle = '#3c6a3c'; g.fillRect(px + 2, py - 4, 12, 7);
        g.fillStyle = '#4c7a4c'; g.fillRect(px + 5, py - 6, 6, 4);
      } else {
        // pinus
        g.fillStyle = '#1c2f22';
        g.fillRect(px + 2, py + 2, 12, 8);
        g.fillRect(px + 4, py - 3, 8, 6);
        g.fillRect(px + 5, py - 6, 6, 5);
      }
      return;
    }
    if (t === 1) {
      g.fillStyle = '#47883f'; g.fillRect(px, py, TS, TS);
      g.fillStyle = '#63ad52'; g.fillRect(px, py, TS, 3);
      var fh = hash2(tx, ty);
      if (fh > 0.72) {
        var cols = ['#ffd26a', '#ff8a7a', '#c9a2ff', '#e8e0c8'];
        g.fillStyle = cols[(fh * 4) | 0];
        g.fillRect(px + 3 + ((fh * 5) | 0), py + 4 + ((fh * 7) | 0), 2, 2);
      }
    } else {
      g.fillStyle = '#c9a26d'; g.fillRect(px, py, TS, TS);
      g.fillStyle = '#b98d5d'; g.fillRect(px, py, TS, 2);
    }
  }

  function drawStone(s) {
    var px = s.x - camX, py = s.y - camY;
    if (px < -40 || px > VW + 40) return;
    var p = projects.filter(function (x) { return x.id === s.id; })[0];
    var isDone = !!done[s.id];
    g.fillStyle = '#333a52'; g.fillRect(px - 12, py + 6, 24, 6);
    g.fillStyle = '#262b40'; g.fillRect(px - 12, py + 10, 24, 3);
    g.fillStyle = '#575f7d'; g.fillRect(px - 8, py - 6, 16, 14);
    g.fillStyle = '#6d7699'; g.fillRect(px - 8, py - 6, 16, 4);
    g.fillStyle = isDone ? '#ffd26a' : '#a6732c';
    g.fillRect(px - 8, py - 14, 16, 10);
    g.fillStyle = isDone ? '#ffe9ae' : '#c9a26d';
    g.fillRect(px - 7, py - 13, 14, 3);
    var img = imgFor(p);
    if (img.complete && img.naturalWidth) g.drawImage(img, px - 5, py - 5, 10, 10);
    else { g.fillStyle = '#e8e0c8'; g.font = '5px "Press Start 2P", monospace'; g.textAlign = 'center'; g.fillText(p.mono, px, py + 2); }
    g.fillStyle = 'rgba(10,12,22,0.85)';
    g.fillRect(px - 18, py - 30, 36, 8);
    g.fillStyle = isDone ? '#7ee06d' : '#98a4b8';
    g.font = '4px "Press Start 2P", monospace';
    g.textAlign = 'center';
    g.fillText(p.name, px, py - 24);
    if (isDone) { g.fillStyle = '#7ee06d'; g.fillRect(px + 9, py - 16, 4, 4); }
  }

  function drawGuide() {
    var px = guide.x - camX, py = guide.y - camY;
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(px, py + 8, 10, 2);
    g.fillStyle = '#7a4a2e'; g.fillRect(px + 1, py + 2, 8, 6);
    g.fillStyle = '#f6c889'; g.fillRect(px + 2, py, 6, 3);
    g.fillStyle = '#8b4a2b'; g.fillRect(px + 2, py + 2, 2, 2); g.fillRect(px + 6, py + 2, 2, 2);
    g.fillStyle = '#3a4a8a'; g.fillRect(px + 1, py + 4, 8, 3);
  }

  function drawHero(t) {
    var hx = hero.x - camX, hy = hero.y - camY;
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(hx + 2, hy + 10, 8, 2);
    var moving = keys['w'] || keys['s'] || keys['a'] || keys['d'];
    var step, bounce, frame;
    if (moving) {
      step = Math.floor(hero.phase * 2.2) % 3;
      bounce = Math.abs(Math.sin(hero.phase * 2.2)) * 1.6;
      frame = FRAMES[step];
      if (step !== lastStep && hero.phase > 0.5) { lastStep = step; thud(); }
    } else {
      step = 1; bounce = Math.sin(hero.phase * 2) * 0.6;
      frame = FB.slice();
      hero.blink += t;
      if (Math.sin(hero.blink * 0.7) > 0.98) { frame[2] = '..KKKKKK..'; frame[3] = '..KSSSSK..'; }
    }
    for (var r = 0; r < frame.length; r++) {
      var row = frame[r];
      for (var c = 0; c < row.length; c++) {
        var ch = row[c];
        if (ch === '.') continue;
        var col = C[ch]; if (!col) continue;
        var dx = hero.dir > 0 ? c : row.length - 1 - c;
        g.fillStyle = col;
        g.fillRect(hx + dx, hy + r - bounce, 1, 1);
      }
    }
  }

  function drawFireflies(t) {
    for (var i = 0; i < fireflies.length; i++) {
      var f = fireflies[i];
      var ang = t * f.sp + f.a;
      var x = f.x + Math.cos(ang) * f.r * 0.5 - camX * 0.5;
      var y = f.y + Math.sin(ang * 1.3) * f.r * 0.4 - camY * 0.5;
      var glow = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 3 + f.ph));
      g.fillStyle = 'rgba(180,255,140,' + glow + ')';
      g.fillRect(x | 0, y | 0, 2, 2);
    }
  }

  function nearPrompt(px, py) {
    var dx = hero.x - px, dy = hero.y - py;
    return Math.sqrt(dx * dx + dy * dy) < 28;
  }

  function drawPrompt(t) {
    if (state !== 'play' && state !== 'intro') return;
    if (dlg.classList.contains('open') || finaleEl.classList.contains('open')) return;
    if (nearPrompt(guide.x, guide.y)) {
      g.fillStyle = 'rgba(255,210,106,' + (0.4 + 0.4 * Math.sin(t * 3)) + ')';
      g.font = '5px "Press Start 2P", monospace';
      g.textAlign = 'center';
      g.fillText('TEKAN E — BERBICARA DENGAN MAXODUS', guide.x - camX, guide.y - camY - 34);
    }
  }

  // ---- Interaction ----
  function tryInteract() {
    if (nearPrompt(guide.x, guide.y)) {
      crackle();
      showDialog([
        { name: 'MAXODUS', text: 'Salam, petualang.\nAku membangun enam mesin untuk Windows.', actions: null },
        { name: 'MAXODUS', text: 'Dunia ini menyimpan ketiap karya dalam MESIN stasiun.\nTelusuri, temukan semuanya, perbaiki masing-masing.', actions: null },
        { name: 'MAXODUS', text: 'Bila keenam mesin kembali menyala, Ruang Kendali terbuka.\nGunakan WASD / panah / D-pad untuk berjalan.', actions: [
          { label: 'MULAI', primary: true, cb: function () { state = 'play'; } },
          { label: 'LIHAT QUEST', cb: function () { updateQuestUI(); openPanel($('panel-quest')); } }
        ] }
      ]);
      return;
    }
    var found = null;
    for (var i = 0; i < questStones.length; i++) {
      var s = questStones[i];
      if (Math.abs(hero.x - s.x) < 22 && Math.abs(hero.y - s.y) < 22) { found = s; break; }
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
        { name: 'MESIN DITEMUKAN', text: 'Kamu menemukan mesin ' + p.name + '.\nPelajari kisahnya untuk menyalakannya.', actions: [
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
      'Semua mesin menyala. Laboratorium Maxodus pulih.\n\n' +
      'Terima kasih sudah berpetualang. Enam proyek ini hidup di GitHub — dan beberapa masih terus tumbuh.\n\n' +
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
      state = 'play'; hero.x = SPAWN.x; hero.y = SPAWN.y;
    });
    finaleActions.appendChild(gh); finaleActions.appendChild(again);
    finaleEl.classList.add('open'); finaleEl.setAttribute('aria-hidden', 'false');
  }

  // ---- Move (per-tick) ----
  function move(dt) {
    var dx = 0, dy = 0;
    if (keys['w']) dy -= 1;
    if (keys['s']) dy += 1;
    if (keys['a']) dx -= 1;
    if (keys['d']) dx += 1;
    // auto-walk ke target sentuh
    if (!dx && !dy && walkTarget && state === 'play') {
      var ax = walkTarget.x - hero.x, ay = walkTarget.y - hero.y;
      var d = Math.sqrt(ax * ax + ay * ay);
      if (d > 4) { dx = ax / d; dy = ay / d; } else { walkTarget = null; }
    }
    if (dx || dy) {
      var len = Math.sqrt(dx * dx + dy * dy);
      dx /= len; dy /= len;
      var speed = 70;
      var nx = hero.x + dx * speed * dt;
      var ny = hero.y + dy * speed * dt;
      var l = Math.floor((nx + 2) / TS), r = Math.floor((nx + HEROW - 2) / TS);
      var t = Math.floor((hero.y + 2) / TS), b = Math.floor((hero.y + HEROH - 2) / TS);
      var blockX = solid(l, t) || solid(l, b) || solid(r, t) || solid(r, b);
      if (!blockX) hero.x = nx;
      l = Math.floor((hero.x + 2) / TS); r = Math.floor((hero.x + HEROW - 2) / TS);
      t = Math.floor((ny + 2) / TS); b = Math.floor((ny + HEROH - 2) / TS);
      var blockY = solid(l, t) || solid(l, b) || solid(r, t) || solid(r, b);
      if (!blockY) hero.y = ny;
      if (dx > 0.01) hero.dir = 1; else if (dx < -0.01) hero.dir = -1;
      if (dy !== 0 && Math.abs(dy) > Math.abs(dx)) hero.dir = dy > 0 ? 1 : -1;
      hero.phase += dt * 6;
      lastStep = -1;
    } else {
      hero.phase += dt * 0.5;
    }
    // clamp dlm map
    hero.x = Math.max(16, Math.min(hero.x, COLS * TS - 26));
    hero.y = Math.max(16, Math.min(hero.y, ROWS * TS - 20));
  }

  // ---- Frame ----
  function frame(ts) {
    var t = ts / 1000;
    var dt = Math.min((ts - last) / 1000, 0.05);
    last = ts;
    tNow = t; dtNow = dt;

    if (state === 'play') move(dt);

    camX = Math.max(0, Math.min(hero.x - 250, COLS * TS - VW));
    camY = Math.max(0, Math.min(hero.y - 135, ROWS * TS - VH));

    drawSky(t);
    var tx0 = Math.max(0, Math.floor(camX / TS));
    var ty0 = Math.max(0, Math.floor(camY / TS));
    var tx1 = Math.min(COLS - 1, tx0 + Math.ceil(VW / TS) + 1);
    var ty1 = Math.min(ROWS - 1, ty0 + Math.ceil(VH / TS) + 1);
    for (var ty = ty0; ty <= ty1; ty++)
      for (var tx = tx0; tx <= tx1; tx++)
        drawTile(tx, ty);
    drawFireflies(t);
    questStones.forEach(drawStone);
    drawGuide();
    drawHero(t);
    drawPrompt(t);

    requestAnimationFrame(frame);
  }

  // ---- Boot ----
  function beginIntro() {
    state = 'intro';
    showDialog([
      { name: 'MAXODUS', text: 'Salam, petualang.\nAku membangun enam mesin untuk Windows.', actions: null },
      { name: 'MAXODUS', text: 'Dunia ini menyimpan tiap karya dalam MESIN stasiun.\nTelusuri, temukan semuanya, perbaiki masing-masing.', actions: null },
      { name: 'MAXODUS', text: 'Bila keenam mesin kembali menyala, Ruang Kendali terbuka.\nGunakan WASD / panah / D-pad untuk berjalan.', actions: [
        { label: 'MULAI', primary: true, cb: function () { state = 'play'; } },
        { label: 'LIHAT QUEST', cb: function () { updateQuestUI(); openPanel($('panel-quest')); } }
      ] }
    ]);
  }

  // ---- Init: fallback + quest UI ----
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

  // auto-finale ketika semua selesai
  var _originally = projects.length;
  var _finaleFired = false;
  (function watch() {
    if (!_finaleFired && completed === _originally && state !== 'boot') {
      _finaleFired = true;
      finale();
      return;
    }
    if (!_finaleFired) requestAnimationFrame(watch);
  })();

})();
