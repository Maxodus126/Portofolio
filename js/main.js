/* ============================================================
   Maxodus — 3D Quest (v12) — Story flow / gated bab
   Perjalanan spiral 6 bab (pintu terkunci sampai bab selesai),
   beacon penunjuk, objective HUD, gerbang Ruang Kendali di pusat.
   ============================================================ */
(function () {
  'use strict';

  var projects = [
    { id: 'winmac', name: 'WIN MAC', lang: 'Rust', color: 0x9bb4ff,
      site: 'https://maxodus126.github.io/WinMac/',
      desc: 'Dock ala macOS dan menu bar untuk Windows 11. Ditulis dari nol dengan Rust di atas Win32, tanpa Windhawk dan tanpa patch Explorer.',
      tags: ['Desktop', 'Rust', 'Windows'],
      facts: ['Dock macOS asli di Windows 11', 'Tanpa patch Explorer', 'Dibangun di atas Win32'],
      scene: 'Sebuah dock elegan menunggu di panggung Windows 11.\nSemua dimulai dari sini.' },
    { id: 'allsense', name: 'AllSense Control', lang: 'C#', color: 0xffd26a,
      site: 'https://maxodus126.github.io/AllSense-Control/',
      desc: 'Panel kendali daya laptop Windows: kecerahan, volume, power mode, dan hotkey global. Tanpa admin dan tanpa driver vendor.',
      tags: ['Utilitas', '.NET', 'Windows'],
      facts: ['Kecerahan & volume satu panel', 'Hotkey global', 'Tanpa admin, tanpa driver vendor'],
      scene: 'Panel kendali daya — kecerahan, volume, mode.\nTanpa admin, tanpa driver vendor.' },
    { id: '9router', name: '9Router Controller Pro', lang: 'Python', color: 0x7ee06d,
      site: 'https://maxodus126.github.io/9router-controller/',
      desc: 'GUI manager untuk 9router. Start dan stop sekali klik, status real-time, monitoring RAM, dan console langsung di jendela aplikasi.',
      tags: ['GUI', 'Python', 'Windows'],
      facts: ['Start/stop sekali klik', 'Monitoring RAM real-time', 'Console terintegrasi'],
      scene: 'Sebuah konsol raksasa menggerakkan 9router.\nStart, stop, monitoring — semua sekali klik.' },
    { id: 'spotifast', name: 'Spotifast', lang: 'TypeScript', color: 0xb6f27a,
      site: 'https://maxodus126.github.io/Spotifast/',
      desc: 'Marketplace Spotify untuk memasang theme, extension, dan snippet langsung dari dalam aplikasi Spotify.',
      tags: ['Spotify', 'Tool', 'Plugin'],
      facts: ['Pasang tema dari dalam Spotify', 'Extension & snippet', 'Tanpa keluar aplikasi'],
      scene: 'Marketplace kecil untuk mempercantik Spotify.\nTema, extension, dan snippet langsung dari aplikasi.' },
    { id: 'taskbar', name: 'Taskbar Glass', lang: 'Rust', color: 0x6fd8e8,
      site: 'https://maxodus126.github.io/Taskbar-Glass/',
      desc: 'Dock liquid-glass untuk Windows 10/11 dengan refraksi wallpaper live, bukan sekadar blur. Dilengkapi widget AI, musik, kalender, dan sistem.',
      tags: ['Dock', 'Rust', 'Windows'],
      facts: ['Refraksi wallpaper live', 'Widget AI, musik, kalender', 'Liquid glass asli'],
      scene: 'Kaca cair dengan refraksi wallpaper live.\nDock masa depan untuk Windows.' },
    { id: 'lyra', name: 'Lyra', lang: 'Rust', color: 0xc9a2ff,
      site: 'https://maxodus126.github.io/Lyra-Music/',
      desc: 'Pemutar musik offline-first untuk desktop Windows dan Android. Streaming YouTube, impor playlist, lirik, equalizer — tanpa iklan dan tanpa akun.',
      tags: ['Musik', 'Rust', 'Tauri'],
      facts: ['Offline-first', 'Streaming YouTube + lirik', 'Tanpa iklan, tanpa akun'],
      scene: 'Seorang penyanyi menjelajahi offline-first.\nStreaming tanpa iklan, tanpa akun.' }
  ];

  function logoUrl(p) { return 'assets/img/orb-' + p.id + '.png'; }

  // Narasi Maxodus saat menemukan tiap mesin
  var EXPLAIN = {
    winmac: 'Mesin pertama — dock yang meniru macOS, mengambang di atas Windows 11.\nWajah paling pertama dunia ini. Murni Rust, tanpa sisipan Explorer.',
    allsense: 'Panel kendali daya: kecerahan, volume, dan power mode dalam satu tempat.\nTanpa admin, tanpa driver vendor — ringan dan bersih.',
    '9router': 'Sebuah konsol raksasa mengendalikan 9router.\nStart, stop, dan status real-time dalam satu jendela.',
    spotifast: 'Marketplace untuk mempercantik Spotify dari dalam.\nTema, extension, dan snippet tanpa harus keluar aplikasi.',
    taskbar: 'Kaca cair dengan refraksi wallpaper live, bukan sekadar blur.\nDock masa depan untuk Windows 10/11.',
    lyra: 'Pemutar musik offline-first — streaming tanpa iklan.\nSetia menemani walau tanpa sinyal.'
  };

  // ---- DOM ----
  function $(id) { return document.getElementById(id); }
  var loader = $('loader'), loaderPct = $('loader-pct');
  var stage = $('stage'), fallback = $('fallback');
  var questCount = $('quest-count'), btnQuest = $('btn-quest'), questList = $('quest-list'), questHint = $('quest-hint');
  var dlg = $('dlg'), dlgName = $('dlg-name'), dlgText = $('dlg-text'), dlgActions = $('dlg-actions');
  var finaleEl = $('finale'), finaleText = $('finale-text'), finaleActions = $('finale-actions');
  var storyPanel = $('panel-story'), storyTitle = $('story-title'), storyBody = $('story-body');
  var promptEl = $('prompt'), promptText = $('prompt-text');
  var objectiveEl = $('objective'), objectiveText = $('objective-text');
  var tutorialEl = $('tutorial'), btnHelp = $('btn-help'), btnTutClose = $('btn-tut-close'), compassEl = $('compass');
  var compassArrow = compassEl ? compassEl.querySelector('.c-arrow') : null;
  var projCard = $('proj-card'), projKicker = $('proj-kicker'), projName = $('proj-name'),
      projBlurb = $('proj-blurb'), projTags = $('proj-tags'),
      projStory = $('proj-story'), projSkip = $('proj-skip');
  var currentP = null;
  var actionBtn = $('action-btn');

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
  }

  // ---- Dialog ----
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
  function stepSfx() { tone(160, 90, 0.07, 'triangle', 0.1); }
  function jumpSfx() { tone(180, 540, 0.18, 'square', 0.07); }
  function landSfx() { tone(140, 58, 0.12, 'triangle', 0.13); }
  function chime() { [660, 880, 1100].forEach(function (f, i) { tone(f, f, 0.4, 'sine', 0.14, i * 0.09); }); }
  // burung ambient
  setInterval(function () {
    if (audio.running && Math.random() < 0.5) {
      tone(2200 + Math.random() * 600, 1900, 0.09, 'sine', 0.045);
      setTimeout(function () { tone(2400, 2000, 0.08, 'sine', 0.04); }, 120);
    }
  }, 7000);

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
    var simple = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd' }[e.key];
    if (simple || /^[wasd]$/.test(e.key)) keys[simple || e.key] = true;
    if (e.key === ' ') { keys['space'] = true; e.preventDefault(); }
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
      else { closePanel(storyPanel); closePanel($('panel-quest')); }
    }
  });
  window.addEventListener('keyup', function (e) {
    var simple = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd' }[e.key];
    if (simple || /^[wasd]$/.test(e.key)) keys[simple || e.key] = false;
    if (e.key === ' ') keys['space'] = false;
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

  // ---- Tutorial ----
  function showTutorial() {
    tutorialEl.classList.add('visible');
    tutorialEl.setAttribute('aria-hidden', 'false');
  }
  function hideTutorial() {
    tutorialEl.classList.remove('visible');
    tutorialEl.setAttribute('aria-hidden', 'true');
  }
  btnTutClose.addEventListener('click', hideTutorial);
  btnHelp.addEventListener('click', function () {
    if (tutorialEl.classList.contains('visible')) hideTutorial(); else showTutorial();
  });
  function startPlay() { state = 'play'; walkTarget = null; showTutorial(); }

  // ---- Kartu proyek ----
  function markDone(p) {
    if (!done[p.id]) { done[p.id] = true; saveProgress(); chime(); }
    updateQuestUI();
  }
  function showProjectCard(p) {
    currentP = p;
    var ai = activeIndex();
    projKicker.textContent = 'Bab ' + (ai + 1) + '/6 · ' + p.lang;
    projName.textContent = p.name;
    projBlurb.textContent = EXPLAIN[p.id] || p.scene;
    projTags.innerHTML = p.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('');
    projCard.classList.add('visible');
    projCard.setAttribute('aria-hidden', 'false');
  }
  function hideProjectCard() {
    projCard.classList.remove('visible');
    projCard.setAttribute('aria-hidden', 'true');
    currentP = null;
  }
  projStory.addEventListener('click', function () { if (currentP) { markDone(currentP); openStory(currentP); } });
  projSkip.addEventListener('click', function () { if (currentP) { markDone(currentP); hideProjectCard(); } });
  projCard.querySelector('.close').addEventListener('click', hideProjectCard);

  btnQuest.addEventListener('click', function () {
    var open = $('panel-quest').classList.contains('open');
    if (open) closePanel($('panel-quest'));
    else { updateQuestUI(); openPanel($('panel-quest')); }
    btnQuest.setAttribute('aria-expanded', String(!open));
  });

  var panelSite = $('panel-site'), siteList = $('site-list'), btnSite = $('btn-site');
  if (siteList) {
    projects.forEach(function (p) {
      var a = document.createElement('a');
      a.className = 'site-item';
      a.href = p.site; a.target = '_blank'; a.rel = 'noopener';
      a.innerHTML =
        '<span class="site-name">' + p.name + '</span>' +
        '<span class="site-lang">' + p.lang + '</span>' +
        '<span class="site-open">Buka ↗</span>';
      siteList.appendChild(a);
    });
  }
  if (btnSite) btnSite.addEventListener('click', function () {
    var open = panelSite.classList.contains('open');
    if (open) closePanel(panelSite);
    else { closePanel($('panel-quest')); closePanel(storyPanel); openPanel(panelSite); }
    btnSite.setAttribute('aria-expanded', String(!open));
  });
  document.querySelectorAll('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () { closePanel($(b.dataset.close)); });
  });

  // ---- 3D scene ----
  var W = 40;
  var statEl = $('stat');
  function setStat(msg) { if (statEl) statEl.textContent = msg; }
  loader.classList.add('done');
  loaderPct.textContent = '100%';

  var gotoFallback = function (why) {
    fallback.hidden = false;
    loader.classList.add('done');
    if (why) setStat(why);
    var fbNote = $('fb-note');
    if (fbNote) fbNote.textContent = 'World 3D belum bisa dimuat' + (why ? ' — ' + why : '') + '. Akses proyek di bawah:';
    try {
      if (typeof renderer !== 'undefined' && renderer && renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    } catch (e) {}
  };

  var btnRetry = $('fb-retry'), btnCopy = $('fb-copy');
  if (btnRetry) btnRetry.addEventListener('click', function () { location.reload(); });
  if (btnCopy && navigator.clipboard) {
    btnCopy.addEventListener('click', function () {
      var msg = 'Maxodus quest v19 — ' + (statEl ? statEl.textContent : '');
      navigator.clipboard.writeText(msg).then(function () { btnCopy.textContent = 'Tersalin ✓'; });
    });
  }

  window.addEventListener('error', function (e) {
    gotoFallback('Error: ' + (e && e.message ? e.message : 'unspecified'));
  });

  if (!stage) { gotoFallback('#stage tidak ada'); return; }
  if (!window.THREE) { gotoFallback('Three.js tidak termuat (cek js/vendor/three.min.js)'); return; }

  // probe WebGL
  var webglOk = false;
  try {
    var probe = document.createElement('canvas');
    webglOk = !!(probe.getContext('webgl') || probe.getContext('experimental-webgl'));
  } catch (e) { webglOk = false; }
  if (!webglOk) { gotoFallback('WebGL tidak didukung/aktif di browser'); return; }

  setStat('Memulai renderer (v18)…');

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    stage.appendChild(renderer.domElement);
  } catch (e) {
    setStat('Gagal buat renderer: ' + e.message);
    gotoFallback();
    return;
  }
  setStat('Renderer OK — membangun dunia…');

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8ecdf5);
  scene.fog = new THREE.Fog(0x8ecdf5, 55, 130);

  var camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 300);
  camera.position.set(0, 8, 13);

  var ptr = { down: false, sx: 0, sy: 0, camYaw: 0, camPitch: 0.28, moved: false };
  var playerHeight = 0, vy = 0;

  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  var sun = new THREE.DirectionalLight(0xffffff, 1.15);
  sun.position.set(24, 34, 16);
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xa9d8ff, 0x7fd060, 0.5));

  // baseplate khas Roblox: balok hijau + stud
  var base = new THREE.Mesh(new THREE.BoxGeometry(W * 2, 1, W * 2), new THREE.MeshLambertMaterial({ color: 0x9cc954 }));
  base.position.y = -0.5;
  scene.add(base);
  var edge = new THREE.Mesh(new THREE.BoxGeometry(W * 2, 1.2, W * 2), new THREE.MeshLambertMaterial({ color: 0x86ad40 }));
  edge.position.y = -1.05;
  scene.add(edge);
  var studs = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.28, 0.25, 10), new THREE.MeshLambertMaterial({ color: 0xd0ec87 }), 700);
  var mtx = new THREE.Matrix4();
  var sidx = 0;
  for (var gx = -W + 1; gx < W && sidx < 700; gx += 2) {
    for (var gz = -W + 1; gz < W && sidx < 700; gz += 2) {
      if (gx * gx + gz * gz > W * W) continue;
      mtx.makeTranslation(gx, 0.12, gz);
      studs.setMatrixAt(sidx++, mtx);
    }
  }
  studs.instanceMatrix.needsUpdate = true;
  scene.add(studs);

  // ---- Alur: posisi bab (spiral keluar lalu kembali ke pusat) ----
  var GUIDE_SPOT = { x: 0, z: -2.5 };
  var GATE_SPOT = { x: 0, z: 0 };
  var RELIC_SPOTS = [
    { x: -3.2, z: -5.2 },
    { x: -6.4, z: -2.8 },
    { x: -6.6, z: 2.6 },
    { x: -3.4, z: 5.4 },
    { x: 3.4, z: 5.4 },
    { x: 6.6, z: 2.6 }
  ];

  // pathway: guide → tiap bab → gerbang
  var waypoints = [new THREE.Vector3(GUIDE_SPOT.x, 0.06, GUIDE_SPOT.z)];
  RELIC_SPOTS.forEach(function (s) { waypoints.push(new THREE.Vector3(s.x, 0.06, s.z)); });
  waypoints.push(new THREE.Vector3(GATE_SPOT.x, 0.06, GATE_SPOT.z));
  var curve = new THREE.CatmullRomCurve3(waypoints);
  var pathMesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 300, 0.9, 6, false),
    new THREE.MeshToonMaterial({ color: 0xd9b378 })
  );
  pathMesh.scale.y = 0.08;
  pathMesh.position.y = -0.05;
  scene.add(pathMesh);

  // pohon
  var seed = 20261201;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

  var treeGeoTrunk = new THREE.CylinderGeometry(0.15, 0.22, 1.4, 6);
  var treeGeoCanopy = new THREE.BoxGeometry(1.6, 1.6, 1.6);
  var treeTrunkMat = new THREE.MeshLambertMaterial({ color: 0x7a4a2a });
  var treeCanopyMats = [new THREE.MeshLambertMaterial({ color: 0x6aa84f }), new THREE.MeshLambertMaterial({ color: 0x5c9440 }), new THREE.MeshLambertMaterial({ color: 0x4f8436 })];
  var treeObstacles = [];
  var treeCanopies = [];
  for (var i = 0; i < 46; i++) {
    var a = rnd() * Math.PI * 2;
    var r = 10 + rnd() * (W - 12);
    var x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x) < 8 && Math.abs(z) < 8) continue;
    treeObstacles.push({ x: x, z: z, r: 1.2 });
    var tree = new THREE.Group();
    var trunk = new THREE.Mesh(treeGeoTrunk, treeTrunkMat);
    trunk.position.y = 0.7;
    tree.add(trunk);
    var canopy = new THREE.Mesh(treeGeoCanopy, treeCanopyMats[(rnd() * 3) | 0]);
    canopy.position.y = 1.9 + rnd() * 0.5;
    var s = 0.8 + rnd() * 0.8;
    canopy.scale.set(s, s * 0.9, s);
    tree.add(canopy);
    tree.position.set(x, 0, z);
    scene.add(tree);
    treeCanopies.push({ m: canopy, ph: rnd() * 6.28, base: s });
  }

  // awan kotak
  var cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  for (var ci = 0; ci < 6; ci++) {
    var cg = new THREE.Group();
    var cw = 7 + rnd() * 6;
    var c1 = new THREE.Mesh(new THREE.BoxGeometry(cw, 1, 2.2), cloudMat);
    c1.position.y = 26; cg.add(c1);
    var c2 = new THREE.Mesh(new THREE.BoxGeometry(cw * 0.6, 1.5, 1.8), cloudMat);
    c2.position.set(cw * 0.2, 27, 0); cg.add(c2);
    cg.position.set(30 + rnd() * 60, 0, -30 - rnd() * 45);
    scene.add(cg);
  }

  // ---- Relics (6 bab) ----
  var relicMeshes = [];
  var relicLights = [];
  function activeIndex() {
    for (var i = 0; i < projects.length; i++) if (!done[projects[i].id]) return i;
    return -1;
  }

  RELIC_SPOTS.forEach(function (spot, idx) {
    var p = projects[idx];
    var group = new THREE.Group();

    // berkas
    var beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 1.3, 6, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: p.color, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })
    );
    beam.position.y = 3;
    group.add(beam);

    // kristal
    var crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.75),
      new THREE.MeshToonMaterial({ color: p.color, emissive: p.color, emissiveIntensity: 0.2 })
    );
    crystal.position.y = 1.6;
    group.add(crystal);

    // cincin
    var ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.1, 0.05, 8, 28),
      new THREE.MeshBasicMaterial({ color: p.color, transparent: true, opacity: 0.45 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.9;
    group.add(ring);

    // alas
    var base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.25, 16), new THREE.MeshToonMaterial({ color: 0x3e4a78 }));
    base.position.y = 0.12;
    group.add(base);

    // beacon penunjuk
    var beacon = new THREE.Mesh(
      new THREE.ConeGeometry(0.35, 1.8, 12),
      new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.6, depthWrite: false })
    );
    beacon.position.y = 4.4;
    beacon.visible = false;
    group.add(beacon);

    group.position.set(spot.x, 0, spot.z);
    scene.add(group);

    relicMeshes.push({ group: group, crystal: crystal, ring: ring, beam: beam, beacon: beacon, def: { p: p, idx: idx } });

    var pl = new THREE.PointLight(p.color, 0.6, 10);
    pl.position.set(spot.x, 2.2, spot.z);
    scene.add(pl);
    relicLights.push(pl);
  });

  // nama-tag
  function makeLabel(text) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 64;
    var g2 = c.getContext('2d');
    g2.font = '700 30px "Baloo 2", sans-serif';
    g2.textAlign = 'center'; g2.textBaseline = 'middle';
    g2.strokeStyle = 'rgba(0,0,0,0.75)'; g2.lineWidth = 8; g2.lineJoin = 'round';
    g2.strokeText(text, 128, 32);
    g2.fillStyle = '#ffffff'; g2.fillText(text, 128, 32);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    sp.scale.set(4.4, 1.1, 1);
    return sp;
  }
  relicMeshes.forEach(function (rm) {
    var tag = makeLabel(rm.def.p.name);
    tag.position.y = 5.1;
    rm.group.add(tag);
  });

  // ---- Gerbang Ruang Kendali (pusat) ----
  var gateGroup = new THREE.Group();
  var gateRing = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.09, 10, 40), new THREE.MeshBasicMaterial({ color: 0xffd26a, transparent: true, opacity: 0.6 }));
  gateRing.rotation.x = Math.PI / 2;
  gateRing.position.y = 0.15;
  gateGroup.add(gateRing);
  var gatePillar = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 0.5, 16), new THREE.MeshToonMaterial({ color: 0x4a5480 }));
  gatePillar.position.y = 0.3;
  gateGroup.add(gatePillar);
  var gateCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.3),
    new THREE.MeshToonMaterial({ color: 0xffd26a, emissive: 0xffb84d, emissiveIntensity: 0.12 })
  );
  gateCrystal.position.y = 2.1;
  gateGroup.add(gateCrystal);
  var gateGlow = new THREE.Mesh(new THREE.SphereGeometry(2.2, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffd26a, transparent: true, opacity: 0.06, depthWrite: false }));
  gateGlow.position.y = 2.1;
  gateGroup.add(gateGlow);
  gateGroup.position.set(GATE_SPOT.x, 0, GATE_SPOT.z);
  scene.add(gateGroup);
  var gateLight = new THREE.PointLight(0xffb84d, 0.5, 12);
  gateLight.position.set(GATE_SPOT.x, 2.5, GATE_SPOT.z);
  scene.add(gateLight);
  gateGroup.children.forEach(function (ch) {
    if (ch.isMesh) tapTargets.push({ o: ch, kind: 'gate' });
  });

  // guide orb
  var guideOrb = new THREE.Group();
  var orb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 16), new THREE.MeshToonMaterial({ color: 0xffcf9a, emissive: 0xffb84d, emissiveIntensity: 0.6 }));
  guideOrb.add(orb);
  var orbGlow = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0.18 }));
  guideOrb.add(orbGlow);
  guideOrb.position.set(GUIDE_SPOT.x, 1.2, GUIDE_SPOT.z);
  scene.add(guideOrb);

  // ---- Hit-test ketuk (mobile/desktop) ----
  var tapTargets = [];
  relicMeshes.forEach(function (rm) {
    rm.group.children.forEach(function (ch) {
      if (ch.isMesh || ch.isSprite) tapTargets.push({ o: ch, kind: 'relic', idx: rm.def.idx });
    });
  });
  guideOrb.children.forEach(function (ch) { tapTargets.push({ o: ch, kind: 'guide' }); });
  function findTap(obj) {
    while (obj) {
      for (var i = 0; i < tapTargets.length; i++) if (tapTargets[i].o === obj) return tapTargets[i];
      obj = obj.parent;
    }
    return null;
  }

  // ---- Rika ----
  function buildRika() {
    var g = new THREE.Group();
    var skin = new THREE.MeshLambertMaterial({ color: 0xf5c28e });
    var dark = new THREE.MeshLambertMaterial({ color: 0x2b1d14 });
    var shirt = new THREE.MeshLambertMaterial({ color: 0xffd23f });
    var pants = new THREE.MeshLambertMaterial({ color: 0x2458d6 });
    var shoe = new THREE.MeshLambertMaterial({ color: 0x202a3a });
    var eyeMat = new THREE.MeshLambertMaterial({ color: 0x1c1c1c });

    function makeLimb(w, h, color) {
      var grp = new THREE.Group();
      var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), color);
      m.position.y = -h / 2;
      grp.add(m);
      return grp;
    }

    var leftLeg = makeLimb(0.24, 0.62, pants); leftLeg.position.set(-0.17, 0.45, 0);
    var rightLeg = makeLimb(0.24, 0.62, pants); rightLeg.position.set(0.17, 0.45, 0);
    var ls = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.34), shoe); ls.position.set(0, -0.4, 0.04); leftLeg.add(ls);
    var rs = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.34), shoe); rs.position.set(0, -0.4, 0.04); rightLeg.add(rs);
    g.add(leftLeg); g.add(rightLeg);

    var body = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.64, 0.3), shirt);
    body.position.y = 1.15;
    g.add(body);

    var leftArm = makeLimb(0.18, 0.6, shirt); leftArm.position.set(-0.37, 1.4, 0);
    var rightArm = makeLimb(0.18, 0.6, shirt); rightArm.position.set(0.37, 1.4, 0);
    var lh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), skin); lh.position.set(0, -0.34, 0); leftArm.add(lh);
    var rh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), skin); rh.position.set(0, -0.34, 0); rightArm.add(rh);
    g.add(leftArm); g.add(rightArm);

    var head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.5), skin);
    head.position.y = 1.76; g.add(head);
    var hair = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.54), dark);
    hair.position.set(0, 2.03, 0); g.add(hair);
    var fringe = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.24, 0.2), dark);
    fringe.position.set(0, 1.9, 0.24); g.add(fringe);
    var leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.02), eyeMat); leftEye.position.set(-0.13, 1.76, 0.26); leftEye.name = 'leftEye'; g.add(leftEye);
    var rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.02), eyeMat); rightEye.position.set(0.13, 1.76, 0.26); rightEye.name = 'rightEye'; g.add(rightEye);
    var smile = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.02), new THREE.MeshLambertMaterial({ color: 0x8a3a2a }));
    smile.position.set(0, 1.6, 0.27); g.add(smile);

    return {
      group: g, leftLeg: leftLeg, rightLeg: rightLeg, leftArm: leftArm, rightArm: rightArm,
      skirt: { position: { y: 1.15 }, rotation: { z: 0 } },
      head: head, body: body, leftEye: leftEye, rightEye: rightEye, fringe: fringe
    };
  }

  var rika = buildRika();
  scene.add(rika.group);
  var playerPos = new THREE.Vector3(0, 0, 1.5);
  rika.group.position.copy(playerPos);

  // ring target aktif di tanah
  var activeRing = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 1.15, 40),
    new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
  );
  activeRing.rotation.x = -Math.PI / 2;
  activeRing.position.y = 0.06;
  activeRing.visible = false;
  scene.add(activeRing);

  // bayangan semua mesh
  scene.traverse(function (o) {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
  });
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 60;

  // ---- Raycast jalan + orbit ----
  var walkTarget = null;
  var raycaster = new THREE.Raycaster();
  var pointerNDC = new THREE.Vector2();
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function onStagePointerDown(e) {
    if (state !== 'play') return;
    ptr.down = true;
    ptr.sx = e.clientX; ptr.sy = e.clientY; ptr.moved = false;
    var rect = renderer.domElement.getBoundingClientRect();
    pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    var thits = raycaster.intersectObjects(tapTargets, true);
    if (thits.length) {
      var tap = findTap(thits[0].object);
      if (tap) {
        if (tap.kind === 'guide') { doInteract('guide', null); walkTarget = null; return; }
        if (tap.idx === activeIndex()) { doInteract('relic', projects[tap.idx]); walkTarget = null; return; }
      }
    }
    var hits = raycaster.intersectObject(base, false);
    if (hits.length) {
      var pt = hits[0].point;
      walkTarget = new THREE.Vector3(pt.x, 0, pt.z);
    }
  }
  window.addEventListener('pointermove', function (e) {
    if (!ptr.down) return;
    var dx = e.clientX - ptr.sx, dy = e.clientY - ptr.sy;
    ptr.sx = e.clientX; ptr.sy = e.clientY;
    if (ptr.moved || Math.abs(dx) + Math.abs(dy) > 6) ptr.moved = true;
    if (ptr.moved && state === 'play') {
      ptr.camYaw -= dx * 0.006;
      ptr.camPitch = clamp(ptr.camPitch - dy * 0.005, 0.12, 1.25);
    }
  });
  window.addEventListener('pointerup', function () {
    if (ptr.moved) walkTarget = null;
    ptr.down = false;
  });
  renderer.domElement.addEventListener('pointerdown', onStagePointerDown);
  renderer.domElement.addEventListener('pointerdown', ensureAudio);
  renderer.domElement.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // ---- Jarak ----
  function dist2(x1, z1, x2, z2) { return Math.sqrt((x1 - x2) * (x1 - x2) + (z1 - z2) * (z1 - z2)); }
  function nearGuide() { return dist2(playerPos.x, playerPos.z, GUIDE_SPOT.x, GUIDE_SPOT.z) < 2.6; }
  function nearActive() {
    var ai = activeIndex();
    if (ai < 0) return null;
    var s = RELIC_SPOTS[ai];
    if (dist2(playerPos.x, playerPos.z, s.x, s.z) < 2.6) return projects[ai];
    return null;
  }
  function nearGate() { return dist2(playerPos.x, playerPos.z, GATE_SPOT.x, GATE_SPOT.z) < 2.6; }
  function allDone() { return activeIndex() < 0; }

  // ---- Interaksi ----
  function doInteract(kind, p) {
    if (kind === 'guide' || nearGuide()) {
      crackle();
      showDialog([
        { name: 'MAXODUS', text: 'Ah, kau akhirnya bangun, Rika.\nKau "Tech Gremlin" terbaik di alam semesta ini — bilan kunamakan begitu.', actions: null },
        { name: 'RIKA', text: '…Gremlin? Bukannya itu makhluk iseng yang suka merusak mesin?', actions: null },
        { name: 'MAXODUS', text: 'Enam mesin mati. Ikuti jalan cahaya ini — tiap mesin satu bab.\nSelelesai satu, bab berikutnya terbuka.', actions: null },
        { name: 'MAXODUS', text: 'Saat keenam mesin menyala, gerbang Ruang Kendali di pusat akan terbuka.\nGunakan WASD / panah / D-pad.', actions: [
          { label: 'MULAI', primary: true, cb: startPlay },
          { label: 'LIHAT QUEST', cb: function () { updateQuestUI(); openPanel($('panel-quest')); } }
        ] }
      ]);
      return;
    }
    if (kind === 'gate' || nearGate()) {
      if (allDone()) { finale(); return; }
      crackle();
      showDialog([{ name: 'RUANG KENDALI', text: 'Gerbang ini masih terkunci.\nEnam mesin harus menyala dulu.', actions: [
        { label: 'OK', primary: true, cb: function () { hideDialog(); } }
      ] }]);
      return;
    }
    if (!p) p = nearActive();
    if (!p) return;
    crackle();
    showProjectCard(p);
  }

  function tryInteract() { doInteract(null, null); }

  // ---- Finale ----
  function finale() {
    state = 'finale';
    hideDialog();
    closePanel(storyPanel); closePanel($('panel-quest'));
    finaleText.textContent =
      'Enam mesin menyala, dan gerbang Ruang Kendali terbuka.\n\n' +
      'Maxodus tersenyum padamu.\n"Kerja bagus, Rika. Kau memang satu-satunya yang bisa."\n\n' +
      'Laboratorium pulih. Enam proyek ini hidup di GitHub, dan beberapa masih terus tumbuh.\n\n' +
      '© 2026 Maxodus · Dibangun dengan Three.js + Web Audio.';
    finaleActions.innerHTML = '';
    var gh = document.createElement('a');
    gh.className = 'btn primary'; gh.href = 'https://github.com/Maxodus126'; gh.target = '_blank'; gh.rel = 'noopener';
    gh.textContent = 'KUNJUNGI GITHUB';
    var again = document.createElement('button');
    again.type = 'button'; again.className = 'btn ghost'; again.textContent = 'MAINKAN LAGI';
    again.addEventListener('click', function () {
      done = {}; saveProgress(); updateQuestUI();
      finaleEl.classList.remove('open'); finaleEl.setAttribute('aria-hidden', 'true');
      state = 'play'; walkTarget = null;
      playerPos.set(0, 0, 1.5);
      rika.group.position.copy(playerPos);
    });
    finaleActions.appendChild(gh); finaleActions.appendChild(again);
    finaleEl.classList.add('open'); finaleEl.setAttribute('aria-hidden', 'false');
  }

  // ---- Loop ----
  var clock = new THREE.Clock();
  var moveSpeed = 5;
  var phase = 0;
  var heading = 0;
  var blinkTimer = 0;
  var lastStepNow = 0;

  function updateObjective() {
    var ai = activeIndex();
    if (ai >= 0) {
      objectiveText.textContent = 'Bab ' + (ai + 1) + '/6 · ' + projects[ai].name;
      objectiveEl.classList.remove('obj-done');
    } else {
      objectiveText.textContent = 'Ruang Kendali terbuka — kembali ke pusat';
      objectiveEl.classList.add('obj-done');
    }
  }
  function updateCompass() {
    if (!compassEl) return;
    if (state !== 'play' || dlg.classList.contains('open') || projCard.classList.contains('visible') || finaleEl.classList.contains('open')) {
      compassEl.classList.remove('visible');
      return;
    }
    var ai = activeIndex();
    var tx, tz;
    if (ai >= 0) { tx = RELIC_SPOTS[ai].x; tz = RELIC_SPOTS[ai].z; }
    else { tx = GATE_SPOT.x; tz = GATE_SPOT.z; }
    camera.updateMatrixWorld();
    var v = new THREE.Vector3(tx, 1, tz).project(camera);
    var w = window.innerWidth, h = window.innerHeight;
    var cx = w / 2, cy = h * 0.58;
    var sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
    var dx = sx - cx, dy = sy - cy;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 70) { compassEl.classList.remove('visible'); return; }
    var radius = Math.min(w, h) * 0.34;
    var ux = dx / dist, uy = dy / dist;
    var ang = Math.atan2(dy, dx) * (180 / Math.PI);
    compassEl.style.left = (cx + ux * radius) + 'px';
    compassEl.style.top = (cy + uy * radius) + 'px';
    compassEl.style.transform = 'translate(-50%,-50%) rotate(' + (ang + 90) + 'deg)';
    compassEl.classList.add('visible');
  }

  function updatePrompt() {
    var show = false, txt = '';
    if (state === 'play' && !dlg.classList.contains('open') && !projCard.classList.contains('visible')) {
      if (nearGuide()) { show = true; txt = 'Tekan E — bicara dengan Maxodus'; }
      else if (nearGate()) { show = true; txt = allDone() ? 'Tekan E — masuki Ruang Kendali' : 'Gerbang terkunci'; }
      else if (nearActive()) { show = true; txt = 'Tekan E — periksa mesin'; }
    }
    if (show) {
      promptText.textContent = txt; promptEl.classList.add('visible'); promptEl.hidden = false;
      var act = nearGuide() ? 'BICARA' : (nearGate() ? (allDone() ? 'MASUKI' : 'GERBANG') : 'PERIKSA');
      actionBtn.textContent = act;
      actionBtn.classList.add('visible'); actionBtn.hidden = false;
    } else {
      promptEl.classList.remove('visible');
      actionBtn.classList.remove('visible');
    }
  }
  if (actionBtn) actionBtn.addEventListener('click', function () {
    if (state === 'play') tryInteract();
  });

  function tick() {
    var dt = Math.min(clock.getDelta(), 0.05);
    var t = clock.elapsedTime;

    var dx = 0, dz = 0;
    if (keys['w']) dz -= 1;
    if (keys['s']) dz += 1;
    if (keys['a']) dx -= 1;
    if (keys['d']) dx += 1;
    if (!dx && !dz && walkTarget) {
      var vx = walkTarget.x - playerPos.x, vz = walkTarget.z - playerPos.z;
      var d = Math.sqrt(vx * vx + vz * vz);
      if (d > 0.3) { dx = vx / d; dz = vz / d; } else { walkTarget = null; }
    }
    var moving = (dx !== 0 || dz !== 0);
    if (moving) {
      var len = Math.sqrt(dx * dx + dz * dz);
      dx /= len; dz /= len;
      var nx = playerPos.x + dx * moveSpeed * dt;
      var nz = playerPos.z + dz * moveSpeed * dt;
      var r = Math.sqrt(nx * nx + nz * nz);
      if (r > W) { nx *= W / r; nz *= W / r; }
      var blocked = false;
      for (var ti = 0; ti < treeObstacles.length; ti++) {
        var tr = treeObstacles[ti];
        if (Math.sqrt((nx - tr.x) * (nx - tr.x) + (nz - tr.z) * (nz - tr.z)) < tr.r) { blocked = true; break; }
      }
      if (!blocked) playerPos.set(nx, 0, nz);
      phase += dt * 9;
      heading = Math.atan2(dx, dz);
      rika.group.rotation.y = heading;
    } else {
      phase = 0;
    }

    // lompat (Space)
    if (keys['space'] && playerHeight <= 0.001 && state === 'play') { vy = 6.2; jumpSfx(); }
    var wasAir = playerHeight > 0.001 || vy > 0;
    if (playerHeight > 0 || vy > 0) {
      vy -= 16 * dt;
      playerHeight += vy * dt;
      if (playerHeight < 0) { playerHeight = 0; vy = 0; }
    }
    if (wasAir && playerHeight <= 0.001) landSfx();

    rika.group.position.set(playerPos.x, 0, playerPos.z);

    var swing = moving ? Math.sin(phase) * 0.9 : Math.sin(t * 2) * 0.12;
    rika.leftLeg.rotation.x = swing;
    rika.rightLeg.rotation.x = -swing;
    rika.leftArm.rotation.x = -swing * 1.2;
    rika.rightArm.rotation.x = swing * 1.2;
    var hop = moving ? Math.abs(Math.sin(phase)) * 0.12 : Math.sin(t * 2.2) * 0.04;
    rika.group.position.y = playerHeight + hop;
    rika.skirt.rotation.z = swing * 0.12;
    rika.skirt.position.y = 1.15 + hop;
    rika.fringe.position.y = 1.9 + hop * 0.4;

    // langkah + nafas
    if (moving && playerHeight <= 0.001) {
      var stepNow = Math.floor(phase / Math.PI);
      if (stepNow !== lastStepNow) { lastStepNow = stepNow; stepSfx(); }
    }
    var breathe = moving ? 1 + hop * 0.6 : 1 + Math.sin(t * 3) * 0.03;
    rika.body.scale.set(1, breathe, 1);

    // ayunan pohon
    for (var tc = 0; tc < treeCanopies.length; tc++) {
      var cn = treeCanopies[tc];
      cn.m.rotation.z = Math.sin(t * 0.7 + cn.ph) * 0.03;
      cn.m.rotation.x = Math.sin(t * 0.5 + cn.ph) * 0.015;
    }

    blinkTimer += dt;
    var blink = Math.sin(blinkTimer * 0.7) > 0.99;
    rika.leftEye.scale.y = blink ? 0.1 : 1;
    rika.rightEye.scale.y = blink ? 0.1 : 1;

    guideOrb.position.y = 1.2 + Math.sin(t * 2) * 0.15;

    var ai = activeIndex();
    relicMeshes.forEach(function (rm, i) {
      var isDone = !!done[rm.def.p.id];
      var isActive = i === ai && !isDone;
      var isFuture = i > ai;
      rm.crystal.position.y = 1.6 + Math.sin(t * 1.6 + i) * 0.12;
      rm.crystal.rotation.y = t * 0.8;
      rm.ring.rotation.z = t * 0.6;
      rm.ring.material.opacity = isFuture ? 0.18 : (isActive ? 0.85 : 0.5);
      rm.beam.material.opacity = isFuture ? 0.03 : (isActive ? 0.2 : 0.1);
      rm.crystal.material.emissiveIntensity = isFuture ? 0.06 : (isDone ? 0.8 : 0.4);
      rm.beacon.visible = isActive;
      rm.beacon.rotation.y = t * 2;
      relicLights[i].intensity = isFuture ? 0.2 : (isDone ? 1.8 : 1.4);
      if (isActive) rm.beacon.scale.set(1, 1 + Math.sin(t * 4) * 0.2, 1);
    });

    var gateOpen = allDone();
    gateCrystal.rotation.y = t * 0.5;
    gateRing.rotation.z = t * (gateOpen ? 1.4 : 0.3);
    gateCrystal.material.emissiveIntensity = gateOpen ? 0.9 : 0.12;
    gateGlow.material.opacity = gateOpen ? 0.14 : 0.05;
    gateLight.intensity = gateOpen ? 2.2 : 0.5;

    var camDist = 8.4;
    var camX = Math.sin(ptr.camYaw) * camDist;
    var camZ = Math.cos(ptr.camYaw) * camDist;
    var camH = 3.2 + ptr.camPitch * 3.4;
    var targetCam = new THREE.Vector3(playerPos.x + camX, camH, playerPos.z + camZ);
    camera.position.lerp(targetCam, 1 - Math.exp(-4 * dt));
    camera.lookAt(playerPos.x, 1.25 + playerHeight, playerPos.z);

    var aiN = activeIndex();
    if (aiN >= 0 && state === 'play' && !dlg.classList.contains('open') && !projCard.classList.contains('visible')) {
      var spt = RELIC_SPOTS[aiN];
      activeRing.position.x = spt.x; activeRing.position.z = spt.z;
      var pulse = 1 + Math.sin(t * 3) * 0.12;
      activeRing.scale.set(pulse, pulse, 1);
      activeRing.visible = true;
    } else {
      activeRing.visible = false;
    }

    updateObjective();
    updatePrompt();
    updateCompass();
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(tick);
  setStat('3D OK · three@0.149');

  // ---- Boot ----
  function beginIntro() {
    state = 'intro';
    showDialog([
      { name: 'MAXODUS', text: 'Ah, kau akhirnya bangun, Rika.\nKau "Tech Gremlin" terbaik di alam semesta ini — bilan kunamakan begitu.', actions: null },
      { name: 'RIKA', text: '…Gremlin? Bukannya itu makhluk iseng yang suka merusak mesin?', actions: null },
      { name: 'MAXODUS', text: 'Enam mesin mati. Ikuti jalan cahaya ini — tiap mesin satu bab.\nSelelesai satu, bab berikutnya terbuka.', actions: null },
      { name: 'MAXODUS', text: 'Saat keenam mesin menyala, gerbang Ruang Kendali di pusat akan terbuka.\nGunakan WASD / panah / D-pad.', actions: [
        { label: 'MULAI', primary: true, cb: function () { state = 'play'; walkTarget = null; } },
        { label: 'LIHAT QUEST', cb: function () { updateQuestUI(); openPanel($('panel-quest')); } }
      ] }
    ]);
  }

  // ---- Init ----
  updateQuestUI();
  loaderPct.textContent = '100%';
  loader.classList.add('done');

  try { beginIntro(); } catch (err) { if (window.console) console.error('[portfolio] intro failed', err); }

})();
