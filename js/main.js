/* ============================================================
   Maxodus — Pixel Quest (v21) — Canvas2D murni, tanpa WebGL.
   Jelajah kiri-kanan, perbaiki 6 mesin (papan kayu), buka
   gerbang di ujung.
   ============================================================ */
(function () {
  'use strict';

  var projects = [
    { id: 'winmac', name: 'WIN MAC', lang: 'Rust',
      site: 'https://maxodus126.github.io/WinMac/',
      desc: 'Dock ala macOS dan menu bar untuk Windows 11. Ditulis dari nol dengan Rust di atas Win32.',
      tags: ['Desktop', 'Rust', 'Windows'],
      facts: ['Dock macOS asli di Windows 11', 'Tanpa patch Explorer', 'Dibangun di atas Win32'],
      scene: 'Dock elegan menunggu di panggung Windows 11.\nSemua dimulai dari sini.' },
    { id: 'allsense', name: 'AllSense Control', lang: 'C#',
      site: 'https://maxodus126.github.io/AllSense-Control/',
      desc: 'Panel kendali daya laptop Windows: kecerahan, volume, mode, hotkey global. Tanpa admin & driver vendor.',
      tags: ['Utilitas', '.NET', 'Windows'],
      facts: ['Kecerahan & volume satu panel', 'Hotkey global', 'Tanpa admin, tanpa driver vendor'],
      scene: 'Panel kendali daya — kecerahan, volume, mode.\nTanpa admin, tanpa driver vendor.' },
    { id: '9router', name: '9Router Controller Pro', lang: 'Python',
      site: 'https://maxodus126.github.io/9router-controller/',
      desc: 'GUI manager 9router: start/stop sekali klik, status real-time, monitoring RAM, console terintegrasi.',
      tags: ['GUI', 'Python', 'Windows'],
      facts: ['Start/stop sekali klik', 'Monitoring RAM real-time', 'Console terintegrasi'],
      scene: 'Konsol raksasa menggerakkan 9router.\nStart, stop, monitoring — semua sekali klik.' },
    { id: 'spotifast', name: 'Spotifast', lang: 'TypeScript',
      site: 'https://maxodus126.github.io/Spotifast/',
      desc: 'Marketplace Spotify untuk memasang theme, extension, dan snippet langsung dari dalam aplikasi Spotify.',
      tags: ['Spotify', 'Tool', 'Plugin'],
      facts: ['Pasang tema dari dalam Spotify', 'Extension & snippet', 'Tanpa keluar aplikasi'],
      scene: 'Marketplace kecil untuk mempercantik Spotify.\nTema, extension, dan snippet langsung dari aplikasi.' },
    { id: 'taskbar', name: 'Taskbar Glass', lang: 'Rust',
      site: 'https://maxodus126.github.io/Taskbar-Glass/',
      desc: 'Dock liquid-glass untuk Windows 10/11 dengan refraksi wallpaper live, bukan sekadar blur.',
      tags: ['Dock', 'Rust', 'Windows'],
      facts: ['Refraksi wallpaper live', 'Widget AI, musik, kalender', 'Liquid glass asli'],
      scene: 'Kaca cair dengan refraksi wallpaper live.\nDock masa depan untuk Windows.' },
    { id: 'lyra', name: 'Lyra', lang: 'Rust',
      site: 'https://maxodus126.github.io/Lyra-Music/',
      desc: 'Pemutar musik offline-first untuk desktop Windows dan Android: streaming, playlist, lirik, equalizer — tanpa iklan.',
      tags: ['Musik', 'Rust', 'Tauri'],
      facts: ['Offline-first', 'Streaming YouTube + lirik', 'Tanpa iklan, tanpa akun'],
      scene: 'Seorang penyanyi menjelajahi offline-first.\nStreaming tanpa iklan, tanpa akun.' }
  ];

  function logoUrl(p) { return 'assets/img/orb-' + p.id + '.png'; }

  var EXPLAIN = {
    winmac: 'Mesin pertama — dock ala macOS yang mengambang di atas Windows 11. Murni Rust, tanpa sisipan Explorer.',
    allsense: 'Panel kendali daya: kecerahan, volume, dan mode dalam satu tempat. Tanpa admin, tanpa driver vendor.',
    '9router': 'Konsol raksasa yang mengendalikan 9router: start/stop dan status real-time.',
    spotifast: 'Marketplace untuk mempercantik Spotify dari dalam: tema, extension, dan snippet.',
    taskbar: 'Kaca cair dengan refraksi wallpaper live, bukan sekadar blur. Dock masa depan.',
    lyra: 'Pemutar musik offline-first — streaming tanpa iklan, setia menemani walau tanpa sinyal.'
  };

  // ---- DOM ----
  function $(id) { return document.getElementById(id); }
  var loader = $('loader'), loaderPct = $('loader-pct');
  var canvas = $('game'), ctx = canvas && canvas.getContext('2d');
  var scanEl = $('scan');
  var questCount = $('quest-count'), btnHelp = $('btn-help'), btnMusic = $('btn-music');
  var objectiveEl = $('objective'), objectiveText = $('objective-text');
  var tutorialEl = $('tutorial'), btnTutClose = $('btn-tut-close');
  var projCard = $('proj-card'), projKicker = $('proj-kicker'), projName = $('proj-name'),
      projBlurb = $('proj-blurb'), projTags = $('proj-tags'),
      projStory = $('proj-story'), projSkip = $('proj-skip'), projX = $('proj-x');
  var actionBtn = $('action-btn');
  var dlg = $('dlg'), dlgName = $('dlg-name'), dlgText = $('dlg-text'), dlgActions = $('dlg-actions');
  var finaleEl = $('finale'), finaleText = $('finale-text'), finaleActions = $('finale-actions');
  var statEl = $('stat'), fallback = $('fallback');
  var currentP = null;

  // ---- State ----
  var STORAGE_KEY = 'maxodus-quest-v1';
  var done = {};
  try { done = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch (e) { done = {}; }
  var state = 'play';
  var completed = 0;

  function setStat(m) { if (statEl) statEl.textContent = m; }
  function saveProgress() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(done)); } catch (e) {} }
  function activeIndex() { for (var i = 0; i < projects.length; i++) if (!done[projects[i].id]) return i; return -1; }
  function allDone() { return activeIndex() < 0; }

  loader.classList.add('done');
  loaderPct.textContent = '100%';

  var gotoFallback = function (why) {
    fallback.hidden = false;
    loader.classList.add('done');
    if (why) setStat(why);
    var fbNote = $('fb-note');
    if (fbNote) fbNote.textContent = 'Game tidak dapat dimuat' + (why ? ' — ' + why : '') + '. Akses proyek di bawah:';
  };
  window.addEventListener('error', function (e) { gotoFallback('Error: ' + (e && e.message ? e.message : 'unspecified')); });
  var btnRetry = $('fb-retry'), btnCopy = $('fb-copy');
  if (btnRetry) btnRetry.addEventListener('click', function () { location.reload(); });
  if (btnCopy && navigator.clipboard) {
    btnCopy.addEventListener('click', function () {
      var msg = 'Maxodus pixel v21 — ' + (statEl ? statEl.textContent : '');
      navigator.clipboard.writeText(msg).then(function () { btnCopy.textContent = 'Tersalin ✓'; });
    });
  }

  if (!canvas || !ctx) { gotoFallback('Canvas tidak didukung'); return; }

  // ---- UI ----
  function updateQuestUI() {
    completed = projects.filter(function (p) { return done[p.id]; }).length;
    questCount.textContent = completed + '/6';
    questCount.classList.toggle('done', completed === 6);
    updateObjective();
  }
  function updateObjective() {
    if (!objectiveText) return;
    var ai = activeIndex();
    objectiveText.textContent = ai >= 0 ? ('Mesin ' + (ai + 1) + '/6 · ' + projects[ai].name) : 'Buka gerbang di ujung';
  }
  function openPanel(el) { el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); }
  function closePanel(el) { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); }

  function markDone(p) {
    if (!done[p.id]) { done[p.id] = true; saveProgress(); chime(); }
    updateQuestUI();
  }

  function showProjectCard(p) {
    currentP = p;
    var ai = activeIndex();
    projKicker.textContent = 'Mesin ' + (ai + 1) + '/6 · ' + p.lang;
    projName.textContent = p.name;
    projBlurb.textContent = EXPLAIN[p.id] || p.scene;
    projTags.innerHTML = p.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('');
    projCard.classList.add('visible');
    projCard.setAttribute('aria-hidden', 'false');
  }
  function hideProjectCard() { projCard.classList.remove('visible'); projCard.setAttribute('aria-hidden', 'true'); currentP = null; }
  projStory.addEventListener('click', function () { if (currentP) { markDone(currentP); openStory(currentP); } });
  projSkip.addEventListener('click', function () { if (currentP) { markDone(currentP); hideProjectCard(); } });
  projX.addEventListener('click', hideProjectCard);

  function openStory(p) {
    hideProjectCard();
    var body = document.createElement('div');
    body.className = 'story';
    body.innerHTML =
      '<div class="story-hero"><img src="' + logoUrl(p) + '" alt="Logo ' + p.name + '"></div>' +
      '<p class="story-desc">' + p.desc + '</p>' +
      '<div class="story-tags">' + p.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>' +
      '<h3 class="story-h3">Sorotan</h3>' +
      '<ul class="story-list">' + p.facts.map(function (f) { return '<li>' + f + '</li>'; }).join('') + '</ul>' +
      '<a class="btn primary story-site" href="' + p.site + '" target="_blank" rel="noopener">Buka Website</a>';
    storyBody.replaceChildren(body);
    openPanel(storyPanel);
    markDone(p);
  }
  // panel story: embed di HTML dinamis
  var storyPanel = document.createElement('aside');
  storyPanel.className = 'panel panel-center';
  storyPanel.id = 'panel-story';
  storyPanel.style.cssText = 'position:fixed;left:50%;top:64px;width:min(480px,calc(100vw - 24px));z-index:40;background:#141827;border:4px solid #2b3147;box-shadow:8px 8px 0 #000;transform:translateX(-50%) scale(.96);opacity:0;pointer-events:none;transition:.2s';
  storyPanel.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;padding:16px 18px;border-bottom:3px solid #262b3f"><h2 style="font-family:var(--pixel);font-size:13px;color:var(--amber)" id="story-title">Proyek</h2><button class="close" data-close-story style="width:36px;height:36px;background:#191d2e;border:2px solid #2b3147;color:var(--muted);font-size:13px">✕</button></div><div id="story-body" style="padding:18px 20px;max-height:56vh;overflow-y:auto"></div>';
  document.body.appendChild(storyPanel);
  var storyTitle = $('story-title'), storyBody = $('story-body');
  storyPanel.querySelector('[data-close-story]').addEventListener('click', function () { closePanel(storyPanel); });

  // ---- Dialog ----
  var dlgQueue = [], dlgBusy = false, typeTimer = null, typeFull = '', typeI = 0;
  function typeTick() {
    typeI = Math.min(typeFull.length, typeI + 2);
    dlgText.textContent = typeFull.slice(0, typeI);
    if (typeI < typeFull.length) typeTimer = setTimeout(typeTick, 16);
    else dlgBusy = false;
  }
  function showDialog(screens) { dlgQueue = screens.slice(); openPanel(dlg); nextScreen(); }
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
  function hideDialog() { closePanel(dlg); clearTimeout(typeTimer); dlgQueue = []; dlgBusy = false; }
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
  function tone(f0, f1, dur, type, vol, delay) {
    if (!audio.ctx || !audio.sfx) return;
    var t0 = audio.ctx.currentTime + (delay || 0);
    var o = audio.ctx.createOscillator();
    var gg = audio.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, t0);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    gg.gain.setValueAtTime(0.0001, t0);
    gg.gain.linearRampToValueAtTime(vol || 0.2, t0 + 0.015);
    gg.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(gg); gg.connect(audio.sfx);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function stepSfx() { tone(160, 90, 0.07, 'triangle', 0.08); }
  function crackle() { tone(80, 60, 0.06, 'sine', 0.12); }
  function chime() { [660, 880, 1100].forEach(function (f, i) { tone(f, f, 0.4, 'sine', 0.14, i * 0.09); }); }
  setInterval(function () {
    if (audio.running && Math.random() < 0.4) tone(2200 + Math.random() * 600, 1900, 0.09, 'sine', 0.04);
  }, 7000);
  function initAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audio.ctx = new AC();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = 0.0001;
    audio.filter = audio.ctx.createBiquadFilter();
    audio.filter.type = 'lowpass'; audio.filter.frequency.value = 900; audio.filter.Q.value = 0.7;
    audio.filter.connect(audio.master); audio.master.connect(audio.ctx.destination);
    audio.sfx = audio.ctx.createGain(); audio.sfx.gain.value = 0.5;
    audio.sfx.connect(audio.ctx.destination);
    return true;
  }
  function scheduleChord(idx, t0) {
    var chord = CHORDS[idx % CHORDS.length];
    chord.forEach(function (f, v) {
      var osc = audio.ctx.createOscillator();
      var g = audio.ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = f; osc.detune.value = (Math.random() - 0.5) * 8;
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
    audio.timer = setInterval(function () { audio.chord++; if (audio.running) scheduleChord(audio.chord, audio.ctx.currentTime + CHORD_DUR); }, CHORD_DUR * 1000);
  }
  function stopMusic() {
    audio.running = false;
    if (audio.timer) { clearInterval(audio.timer); audio.timer = null; }
    audio.master.gain.cancelScheduledValues(audio.ctx.currentTime);
    audio.master.gain.linearRampToValueAtTime(0.0001, audio.ctx.currentTime + 1.4);
  }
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
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === ' ') e.preventDefault();
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') keys.right = true;
    if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') keys.left = true;
    var k = e.key.toLowerCase();
    if (k === 'e' || k === 'enter') {
      if (dlg.classList.contains('open')) dlgAdvance();
      else if (projCard.classList.contains('visible')) hideProjectCard();
      else if (state === 'play') tryInteract();
      else if (state === 'intro') dlgAdvance();
    }
    if (e.key === 'Escape') {
      if (dlg.classList.contains('open')) hideDialog();
      else if (projCard.classList.contains('visible')) hideProjectCard();
      else closePanel(storyPanel);
    }
  });
  window.addEventListener('keyup', function (e) {
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') keys.right = false;
    if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') keys.left = false;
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
    var wx = sx + camX;
    var near = nearestPlank();
    if (near && Math.abs(wx - near.x) < 60) { tryInteract(); return; }
    walkTarget = wx;
  });
  if (actionBtn) actionBtn.addEventListener('click', function () { if (state === 'play') tryInteract(); });

  btnHelp.addEventListener('click', function () { showTutorial(); });
  btnTutClose.addEventListener('click', hideTutorial);
  function showTutorial() { tutorialEl.classList.add('visible'); tutorialEl.setAttribute('aria-hidden', 'false'); }
  function hideTutorial() { tutorialEl.classList.remove('visible'); tutorialEl.setAttribute('aria-hidden', 'true'); }
  function startPlay() { state = 'play'; walkTarget = null; showTutorial(); }

  // ---- World ----
  var VW = 640, VH = 360;
  var GROUND_Y = 300;
  var WORLD_W = 1120;
  var HERO_W = 12, HERO_H = 14;
  var hero = { x: 90, dir: 1, phase: 0 };
  var camX = 0;

  var planks = [
    { p: projects[0], x: 220 },
    { p: projects[1], x: 340 },
    { p: projects[2], x: 460 },
    { p: projects[3], x: 580 },
    { p: projects[4], x: 700 },
    { p: projects[5], x: 820 }
  ];
  var GATE_X = 980;

  var seed = 20261201;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function hash2(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >> 13)) * 1274126177 | 0; return ((h ^ (h >> 16)) >>> 0) / 4294967295; }

  // sprite hero
  var C = { K: '#1a1205', S: '#f6c889', H: '#8b4a2b', B: '#3a4a8a', P: '#c98ab8', L: '#e8e0c8' };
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

  var imgs = {};
  function imgFor(p) { if (!imgs[p.id]) { imgs[p.id] = new Image(); imgs[p.id].src = logoUrl(p); } return imgs[p.id]; }

  var clouds = [];
  for (var i = 0; i < 6; i++) clouds.push({ x: rnd() * WORLD_W, y: 40 + rnd() * 50, s: 0.8 + rnd() * 1.2, sp: 4 + rnd() * 6 });
  var stars = [];
  for (var j = 0; j < 70; j++) stars.push([rnd() * VW, rnd() * 130, rnd() < 0.2 ? 2 : 1, rnd() * 6.28]);
  var trees = [];
  for (var t = 0; t < 26; t++) trees.push({ x: rnd() * WORLD_W, h: 26 + rnd() * 22, k: rnd() < 0.5 ? 0 : 1 });
  var flowers = [];
  for (var fl = 0; fl < 60; fl++) flowers.push({ x: rnd() * WORLD_W, y: GROUND_Y + 6 + rnd() * 40, c: ['#ffd26a', '#ff8a7a', '#c9a2ff', '#e8e0c8'][(rnd() * 4) | 0] });
  var fireflies = [];
  for (var ff = 0; ff < 16; ff++) fireflies.push({ x: rnd() * WORLD_W, y: GROUND_Y - 60 + rnd() * 60, a: rnd() * 6.28, r: 6 + rnd() * 12, sp: 0.5 + rnd() * 1, ph: rnd() * 6.28 });

  function nearestPlank() {
    var ai = activeIndex();
    if (ai < 0) return null;
    return planks[ai];
  }

  // ---- Draw ----
  function drawBackdrop(t) {
    var sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#0a1024'); sky.addColorStop(0.6, '#1a1440'); sky.addColorStop(1, '#33205a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, VW, GROUND_Y);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var tw = 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 1.4 + s[3]));
      ctx.fillStyle = 'rgba(222,228,255,' + tw + ')';
      ctx.fillRect(s[0] | 0, s[1] | 0, s[2], s[2]);
    }
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath(); ctx.arc(560 - camX * 0.04, 40, 16, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#e8cf92';
    ctx.beginPath(); ctx.arc(556, 36, 4, 0, 6.283); ctx.fill();
    // gunung parallax
    ctx.fillStyle = '#241a3a';
    ctx.fillRect(0, GROUND_Y - 90, VW, 90);
    ctx.fillStyle = '#2a2050';
    for (var mx = 0; mx < VW; mx += 40) {
      var wx = mx + camX * 0.2;
      var hgt = 40 + Math.abs(Math.sin(wx * 0.01)) * 30;
      ctx.fillRect(mx, GROUND_Y - 70 - hgt, 40, hgt);
    }
    clouds.forEach(function (c) {
      c.x += c.sp * 0.016;
      if (c.x - camX * 0.1 > VW + 80) c.x = camX * 0.1 - 80;
      var x = c.x - camX * 0.1;
      ctx.fillStyle = 'rgba(140,150,200,0.18)';
      ctx.fillRect(x, c.y, 44 * c.s, 8 * c.s);
      ctx.fillRect(x + 8 * c.s, c.y - 6 * c.s, 28 * c.s, 8 * c.s);
    });
  }
  function drawGround() {
    ctx.fillStyle = '#305f2e';
    ctx.fillRect(0, GROUND_Y, VW, VH - GROUND_Y);
    ctx.fillStyle = '#47883f';
    ctx.fillRect(0, GROUND_Y, VW, 4);
    ctx.fillStyle = '#63ad52';
    for (var i = 0; i < 40; i++) ctx.fillRect((i * 31 + 7) % VW, GROUND_Y + 4, 3, 3);
    flowers.forEach(function (f) {
      var x = f.x - camX;
      if (x < -10 || x > VW + 10) return;
      ctx.fillStyle = f.c;
      ctx.fillRect(x | 0, f.y | 0, 3, 3);
      ctx.fillStyle = '#ffefc0';
      ctx.fillRect((x + 1) | 0, (f.y + 1) | 0, 1, 1);
    });
  }
  function drawTrees() {
    trees.forEach(function (tr) {
      var x = tr.x - camX;
      if (x < -70 || x > VW + 70) return;
      ctx.fillStyle = '#7a4a2e';
      ctx.fillRect(x | 0, GROUND_Y - tr.h + 10, 6, tr.h - 6);
      if (tr.k === 0) {
        ctx.fillStyle = '#1c2f22';
        ctx.fillRect((x - 8) | 0, GROUND_Y - tr.h, 22, 12);
        ctx.fillRect((x - 4) | 0, GROUND_Y - tr.h - 10, 14, 12);
        ctx.fillRect((x - 1) | 0, GROUND_Y - tr.h - 16, 8, 8);
      } else {
        ctx.fillStyle = '#2a4a2e';
        ctx.fillRect((x - 9) | 0, GROUND_Y - tr.h + 4, 24, 10);
        ctx.fillRect((x - 5) | 0, GROUND_Y - tr.h - 6, 16, 10);
        ctx.fillRect((x - 2) | 0, GROUND_Y - tr.h - 12, 10, 8);
      }
    });
  }
  function drawPlank(pk, t) {
    var x = pk.x - camX;
    if (x < -80 || x > VW + 80) return;
    var isDone = !!done[pk.p.id];
    var isActive = pk.p.id === (activeIndex() >= 0 ? projects[activeIndex()].id : null);
    var groundY = GROUND_Y;
    // bayangan
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x - 14, groundY - 2, 28, 4);
    // tiang
    ctx.fillStyle = '#6b4a2e';
    ctx.fillRect(x - 3, groundY - 70, 6, 70);
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(x - 3, groundY - 70, 2, 70);
    // papan
    ctx.fillStyle = '#b98d5d';
    ctx.fillRect(x - 40, groundY - 116, 80, 48);
    ctx.fillStyle = '#d9b381';
    ctx.fillRect(x - 36, groundY - 112, 72, 4);
    ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 3;
    ctx.strokeRect(x - 40, groundY - 116, 80, 48);
    // logo
    var img = imgFor(pk.p);
    if (img.complete && img.naturalWidth) ctx.drawImage(img, x - 12, groundY - 108, 24, 24);
    else {
      ctx.fillStyle = '#3a2512';
      ctx.font = '10px monospace'; ctx.textAlign = 'center';
      ctx.fillText(pk.p.id.slice(0, 2).toUpperCase(), x, groundY - 90);
    }
    // nama (kecilkan jika panjang)
    ctx.fillStyle = '#241708';
    ctx.font = (pk.p.name.length > 9 ? '7px' : '9px') + ' "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(pk.p.name, x, groundY - 78);
    // penanda selesai / aktif
    if (isDone) {
      ctx.fillStyle = '#7ee06d';
      ctx.fillRect(x + 26, groundY - 112, 8, 8);
    } else if (isActive) {
      var bob = Math.sin(t * 3) * 3;
      ctx.fillStyle = '#ffd26a';
      ctx.fillRect(x - 2, groundY - 132 + bob, 4, 10);
      ctx.fillRect(x - 5, groundY - 134 + bob, 10, 4);
    }
  }
  function drawGate(t) {
    var x = GATE_X - camX;
    var open = allDone();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x - 26, GROUND_Y - 2, 52, 4);
    ctx.fillStyle = '#3e4a78';
    ctx.fillRect(x - 22, GROUND_Y - 96, 10, 96);
    ctx.fillRect(x + 12, GROUND_Y - 96, 10, 96);
    ctx.fillRect(x - 22, GROUND_Y - 100, 44, 9);
    ctx.fillStyle = 'rgba(255,210,106,' + (open ? 0.7 : 0.18) + ')';
    ctx.fillRect(x - 10, GROUND_Y - 88, 20, 88);
    ctx.fillStyle = open ? '#ffd26a' : '#2b3555';
    ctx.fillRect(x - 6, GROUND_Y - 78, 12, 68);
    ctx.fillStyle = '#ffd26a';
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(open ? 'TERBUKA' : 'TERKUNCI', x, GROUND_Y - 112);
  }
  function drawSprite(frame, x, y, dir) {
    for (var r = 0; r < frame.length; r++) {
      var row = frame[r];
      for (var c = 0; c < row.length; c++) {
        var ch = row[c];
        if (ch === '.') continue;
        var col = C[ch]; if (!col) continue;
        var dx = dir > 0 ? c : row.length - 1 - c;
        ctx.fillStyle = col;
        ctx.fillRect(x + dx, y + r, 1, 1);
      }
    }
  }
  function drawHero(t) {
    var x = hero.x - camX;
    var moving = keys.left || keys.right || keys.a || keys.d || (walkTarget !== null && Math.abs(walkTarget - hero.x) > 3);
    var frame, bounce;
    if (moving) {
      var step = Math.floor(hero.phase * 2.2) % 3;
      frame = FRAMES[step];
      bounce = Math.abs(Math.sin(hero.phase * 2.2)) * 2;
    } else {
      frame = FB;
      bounce = Math.sin(t * 2) * 1;
    }
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x + 2, GROUND_Y + 1, 9, 2);
    drawSprite(frame, x | 0, GROUND_Y - 14 - bounce, hero.dir);
  }
  function drawGuide(t) {
    var x = 60 - camX;
    var bob = Math.sin(t * 2) * 3;
    ctx.fillStyle = 'rgba(255,210,106,' + (0.15 + 0.06 * Math.sin(t * 3)) + ')';
    ctx.beginPath(); ctx.arc(x, GROUND_Y - 44 + bob, 24, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#ffcf9a';
    ctx.fillRect(x - 8, GROUND_Y - 48 + bob, 16, 16);
    ctx.fillStyle = '#3a2a1c';
    ctx.fillRect(x - 5, GROUND_Y - 44 + bob, 3, 3);
    ctx.fillRect(x + 2, GROUND_Y - 44 + bob, 3, 3);
    ctx.fillStyle = '#8b4a2b';
    ctx.fillRect(x - 4, GROUND_Y - 40 + bob, 8, 2);
  }
  function drawHint(t) {
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,210,106,' + (0.5 + 0.4 * Math.sin(t * 2)) + ')';
    ctx.fillText('A / D = JALAN · E = PERIKSA', 320, 22);
  }
  function updateActionBtn() {
    if (!actionBtn) return;
    var show = false, label = 'E';
    var ai = activeIndex();
    if (state === 'play' && !projCard.classList.contains('visible') && !dlg.classList.contains('open')) {
      if (ai >= 0 && Math.abs(hero.x - planks[ai].x) < 60) { show = true; label = 'PERIKSA'; }
      else if (allDone() && Math.abs(hero.x - GATE_X) < 60) { show = true; label = 'BUKA'; }
      else if (Math.abs(hero.x - 60) < 60) { show = true; label = 'BICARA'; }
    }
    if (show) { actionBtn.textContent = label; actionBtn.classList.add('visible'); actionBtn.hidden = false; }
    else { actionBtn.classList.remove('visible'); }
  }

  // ---- Interaction ----
  function tryInteract() {
    var ai = activeIndex();
    if (ai >= 0) {
      var pk = planks[ai];
      if (Math.abs(hero.x - pk.x) < 60) { crackle(); showProjectCard(pk.p); return; }
    } else if (Math.abs(hero.x - GATE_X) < 60) {
      finale();
      return;
    }
    if (Math.abs(hero.x - 60) < 60) {
      crackle();
      showDialog([
        { name: 'MAXODUS', text: 'Ah, kau akhirnya bangun, Rika.\nKau "Tech Gremlin" terbaik di alam semesta ini.', actions: null },
        { name: 'MAXODUS', text: 'Enam mesin mati. Temukan papan kayunya, pelajari kisahnya, nyalakan kembali.', actions: null },
        { name: 'MAXODUS', text: 'Setelah enam mesin menyala, gerbang di ujung akan terbuka.\nA / D untuk berjalan, E untuk memeriksa.', actions: [
          { label: 'MULAI', primary: true, cb: startPlay },
          { label: 'LIHAT SOLID', cb: function () { updateQuestUI(); } }
        ] }
      ]);
    }
  }

  // ---- Finale ----
  function finale() {
    state = 'finale';
    hideDialog(); hideProjectCard(); closePanel(storyPanel);
    finaleText.textContent =
      'Enam mesin menyala — langit terang kembali.\n\n' +
      'Maxodus tersenyum.\n"Kerja bagus, Rika. Kau satu-satunya yang bisa."\n\n' +
      'Enam proyek ini hidup di GitHub, dan beberapa masih terus tumbuh.\n\n' +
      '© 2026 Maxodus · Pixel Quest';
    finaleActions.innerHTML = '';
    var gh = document.createElement('a');
    gh.className = 'btn primary'; gh.href = 'https://github.com/Maxodus126'; gh.target = '_blank'; gh.rel = 'noopener';
    gh.textContent = 'KUNJUNGI GITHUB';
    var again = document.createElement('button');
    again.type = 'button'; again.className = 'btn ghost'; again.textContent = 'MAINKAN LAGI';
    again.addEventListener('click', function () {
      done = {}; saveProgress(); updateQuestUI();
      finaleEl.classList.remove('open'); finaleEl.setAttribute('aria-hidden', 'true');
      state = 'play'; hero.x = 90; walkTarget = null;
    });
    finaleActions.appendChild(gh); finaleActions.appendChild(again);
    finaleEl.classList.add('open'); finaleEl.setAttribute('aria-hidden', 'false');
  }

  // ---- Loop ----
  var last = 0, tNow = 0, stepTimer = 0;
  function frame(ts) {
    var t = ts / 1000;
    var dt = Math.min((ts - last) / 1000, 0.05);
    last = ts; tNow = t;

    if (state === 'play') {
      var dir = 0;
      if (keys.left || keys.a) dir -= 1;
      if (keys.right || keys.d) dir += 1;
      if (dir === 0 && walkTarget !== null) {
        var d = walkTarget - hero.x;
        if (Math.abs(d) > 3) dir = d > 0 ? 1 : -1; else walkTarget = null;
      }
      if (dir !== 0) {
        hero.x += dir * 3.2;
        hero.x = Math.max(30, Math.min(hero.x, WORLD_W - 30));
        hero.dir = dir > 0 ? 1 : -1;
        hero.phase += dt * 7;
        stepTimer += dt;
        if (stepTimer > 0.25) { stepTimer = 0; stepSfx(); }
      }
    }
    camX = Math.max(0, Math.min(hero.x - 300, WORLD_W - VW));

    drawBackdrop(t);
    drawGround();
    drawTrees();
    planks.forEach(function (pk) { drawPlank(pk, t); });
    drawGate(t);
    fireflies.forEach(function (f) {
      var ang = t * f.sp + f.a;
      var x = f.x + Math.cos(ang) * f.r * 0.5 - camX;
      var y = f.y + Math.sin(ang * 1.3) * f.r * 0.4;
      var glow = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 3 + f.ph));
      ctx.fillStyle = 'rgba(180,255,140,' + glow + ')';
      ctx.fillRect((x) | 0, y | 0, 2, 2);
    });
    drawHero(t);
    drawGuide(t);
    drawHint(t);
    updateActionBtn();

    requestAnimationFrame(frame);
  }

  // ---- Boot ----
  updateQuestUI();
  setStat('Pixel quest OK · v21');
  showTutorial();
  requestAnimationFrame(frame);

})();
