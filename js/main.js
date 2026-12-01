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

  btnQuest.addEventListener('click', function () {
    var open = $('panel-quest').classList.contains('open');
    if (open) closePanel($('panel-quest'));
    else { updateQuestUI(); openPanel($('panel-quest')); }
    btnQuest.setAttribute('aria-expanded', String(!open));
  });
  document.querySelectorAll('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () { closePanel($(b.dataset.close)); });
  });

  // ---- 3D scene ----
  var W = 40;
  if (!stage || !window.THREE) {
    fallback.hidden = false;
    loader.classList.add('done');
    return;
  }

  var renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  stage.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1f42);
  scene.fog = new THREE.Fog(0x1a1f42, 28, 70);

  var camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 8, 12);

  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  scene.add(new THREE.AmbientLight(0x8a7fb0, 0.9));
  var moon = new THREE.DirectionalLight(0xc6c9ff, 1.0);
  moon.position.set(8, 18, 6);
  scene.add(moon);
  var fill = new THREE.DirectionalLight(0xffa2c0, 0.35);
  fill.position.set(-8, 6, -8);
  scene.add(fill);

  var ground = new THREE.Mesh(new THREE.CircleGeometry(W, 48), new THREE.MeshToonMaterial({ color: 0x3a6f46 }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);
  var ground2 = new THREE.Mesh(new THREE.RingGeometry(W - 0.1, W + 4, 48), new THREE.MeshToonMaterial({ color: 0x2a5538 }));
  ground2.rotation.x = -Math.PI / 2;
  scene.add(ground2);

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
  var treeGeoTrunk = new THREE.CylinderGeometry(0.12, 0.2, 1.2, 6);
  var treeGeoCanopy = new THREE.ConeGeometry(0.9, 1.8, 7);
  var treeTrunkMat = new THREE.MeshToonMaterial({ color: 0x6d4a33 });
  var treeCanopyMats = [new THREE.MeshToonMaterial({ color: 0x2f6b46 }), new THREE.MeshToonMaterial({ color: 0x275a4a }), new THREE.MeshToonMaterial({ color: 0x34806a })];
  var seed = 20261201;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var treeObstacles = [];
  for (var i = 0; i < 42; i++) {
    var a = rnd() * Math.PI * 2;
    var r = 9 + rnd() * (W - 10);
    var x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x) < 7 && Math.abs(z) < 7) continue;
    treeObstacles.push({ x: x, z: z, r: 1.1 + rnd() * 0.5 });
    var tree = new THREE.Group();
    var trunk = new THREE.Mesh(treeGeoTrunk, treeTrunkMat);
    trunk.position.y = 0.6;
    tree.add(trunk);
    var canopy = new THREE.Mesh(treeGeoCanopy, treeCanopyMats[(rnd() * 3) | 0]);
    canopy.position.y = 1.9 + rnd() * 0.6;
    var s = 0.8 + rnd() * 0.9;
    canopy.scale.set(s, s + 0.3, s);
    tree.add(canopy);
    tree.position.set(x, 0, z);
    scene.add(tree);
  }

  // bintang + bulan
  var starPos = [];
  for (var s0 = 0; s0 < 400; s0++) {
    var sa = rnd() * Math.PI * 2, sr = 60 + rnd() * 60, sy = 10 + rnd() * 40;
    starPos.push(Math.cos(sa) * sr, sy, Math.sin(sa) * sr);
  }
  var starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff0dc, size: 0.35, transparent: true, opacity: 0.8 })));
  var moonMesh = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffe0b0 }));
  moonMesh.position.set(26, 20, -30);
  scene.add(moonMesh);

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

  // guide orb
  var guideOrb = new THREE.Group();
  var orb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 16), new THREE.MeshToonMaterial({ color: 0xffcf9a, emissive: 0xffb84d, emissiveIntensity: 0.6 }));
  guideOrb.add(orb);
  var orbGlow = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0.18 }));
  guideOrb.add(orbGlow);
  guideOrb.position.set(GUIDE_SPOT.x, 1.2, GUIDE_SPOT.z);
  scene.add(guideOrb);

  // ---- Rika ----
  function buildRika() {
    var g = new THREE.Group();
    var skin = new THREE.MeshToonMaterial({ color: 0xffe0c5 });
    var hairMat = new THREE.MeshToonMaterial({ color: 0x7e4a36 });
    var hairLight = new THREE.MeshToonMaterial({ color: 0xa5674a });
    var blouse = new THREE.MeshToonMaterial({ color: 0xf2f5fb });
    var skirtMat = new THREE.MeshToonMaterial({ color: 0xe0558f });
    var shoes = new THREE.MeshToonMaterial({ color: 0x4a3a66 });
    var eye = new THREE.MeshToonMaterial({ color: 0x2a3550 });

    var legGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.7, 8);
    var leftLeg = new THREE.Mesh(legGeo, skin); leftLeg.position.set(-0.22, 0.35, 0); leftLeg.name = 'leftLeg'; g.add(leftLeg);
    var rightLeg = new THREE.Mesh(legGeo, skin); rightLeg.position.set(0.22, 0.35, 0); rightLeg.name = 'rightLeg'; g.add(rightLeg);
    var shoeGeo = new THREE.SphereGeometry(0.17, 10, 8);
    var leftShoe = new THREE.Mesh(shoeGeo, shoes); leftShoe.position.set(-0.22, 0.04, 0.06); leftShoe.scale.set(1, 0.7, 1.4);
    var rightShoe = new THREE.Mesh(shoeGeo, shoes); rightShoe.position.set(0.22, 0.04, 0.06); rightShoe.scale.set(1, 0.7, 1.4);
    g.add(leftShoe); g.add(rightShoe);

    var skirt = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.55, 12), skirtMat);
    skirt.position.y = 0.82; skirt.name = 'skirt'; g.add(skirt);

    var body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.7, 12), blouse);
    body.position.y = 1.15; g.add(body);
    var collar = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshToonMaterial({ color: 0xe0558f }));
    collar.position.set(0, 1.36, 0.28); collar.scale.set(1, 0.5, 0.6); g.add(collar);

    var armGeo = new THREE.CylinderGeometry(0.11, 0.12, 0.5, 8);
    var leftArm = new THREE.Mesh(armGeo, blouse); leftArm.position.set(-0.44, 1.2, 0); leftArm.name = 'leftArm'; g.add(leftArm);
    var rightArm = new THREE.Mesh(armGeo, blouse); rightArm.position.set(0.44, 1.2, 0); rightArm.name = 'rightArm'; g.add(rightArm);

    var head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 16), skin);
    head.position.y = 1.85; head.name = 'head'; g.add(head);
    var backHair = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 16), hairMat);
    backHair.position.set(0, 1.95, -0.08); backHair.scale.set(1.02, 0.9, 1.05); g.add(backHair);
    var fringe = new THREE.Mesh(new THREE.SphereGeometry(0.52, 18, 12), hairMat);
    fringe.position.set(0, 2.06, 0.02); fringe.scale.set(1.05, 0.6, 1.0); g.add(fringe);
    var fringeLight = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), hairLight);
    fringeLight.position.set(0, 2.09, 0.06); fringeLight.scale.set(0.8, 0.4, 0.8); g.add(fringeLight);
    var ahoge = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 12), hairLight);
    ahoge.position.set(0.12, 2.55, 0); ahoge.rotation.z = 0.5; g.add(ahoge);

    var leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), eye); leftEye.position.set(-0.18, 1.86, 0.44); leftEye.name = 'leftEye'; g.add(leftEye);
    var rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), eye); rightEye.position.set(0.18, 1.86, 0.44); rightEye.name = 'rightEye'; g.add(rightEye);
    var blushMat = new THREE.MeshToonMaterial({ color: 0xff9a8a, transparent: true, opacity: 0.5 });
    var leftBlush = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), blushMat); leftBlush.position.set(-0.32, 1.72, 0.42); leftBlush.scale.set(1.3, 0.7, 0.6); g.add(leftBlush);
    var rightBlush = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), blushMat); rightBlush.position.set(0.32, 1.72, 0.42); rightBlush.scale.set(1.3, 0.7, 0.6); g.add(rightBlush);

    return { group: g, leftLeg: leftLeg, rightLeg: rightLeg, leftArm: leftArm, rightArm: rightArm, skirt: skirt, head: head, leftEye: leftEye, rightEye: rightEye, fringe: fringe };
  }

  var rika = buildRika();
  scene.add(rika.group);
  var playerPos = new THREE.Vector3(0, 0, 1.5);
  rika.group.position.copy(playerPos);

  // ---- Raycast jalan ----
  var walkTarget = null;
  var raycaster = new THREE.Raycaster();
  var pointerNDC = new THREE.Vector2();
  function onStagePointerDown(e) {
    if (state !== 'play') return;
    var rect = renderer.domElement.getBoundingClientRect();
    pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    var hits = raycaster.intersectObject(ground, false);
    if (hits.length) {
      var pt = hits[0].point;
      walkTarget = new THREE.Vector3(pt.x, 0, pt.z);
    }
  }
  renderer.domElement.addEventListener('pointerdown', onStagePointerDown);
  renderer.domElement.addEventListener('pointerdown', ensureAudio);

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
  function tryInteract() {
    if (nearGuide()) {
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
    if (nearGate()) {
      if (allDone()) { finale(); return; }
      crackle();
      showDialog([{ name: 'RUANG KENDALI', text: 'Gerbang ini masih terkunci.\nEnam mesin harus menyala dulu.', actions: [
        { label: 'OK', primary: true, cb: function () { hideDialog(); } }
      ] }]);
      return;
    }
    var p = nearActive();
    if (!p) return;
    crackle();
    var ai = activeIndex();
    if (done[p.id]) {
      showDialog([{ name: p.name + ' · ' + p.lang, text: p.scene, actions: [
        { label: 'BACA KISAH', primary: true, cb: function () { openStory(p); } },
        { label: 'TUTUP', cb: function () { hideDialog(); } }
      ] }]);
    } else {
      showDialog([
        { name: 'MAXODUS', text: 'Bab ' + (ai + 1) + ' — ' + p.name + '.\n' + (EXPLAIN[p.id] || p.scene), actions: null },
        { name: 'BAB ' + (ai + 1) + ' · ' + p.name, text: p.scene, actions: null },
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
    if (state !== 'play' || dlg.classList.contains('open') || finaleEl.classList.contains('open')) {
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
    if (state === 'play' && !dlg.classList.contains('open')) {
      if (nearGuide()) { show = true; txt = 'Tekan E — bicara dengan Maxodus'; }
      else if (nearGate()) { show = true; txt = allDone() ? 'Tekan E — masuki Ruang Kendali' : 'Gerbang terkunci'; }
      else if (nearActive()) { show = true; txt = 'Tekan E — periksa mesin'; }
    }
    if (show) { promptText.textContent = txt; promptEl.classList.add('visible'); promptEl.hidden = false; }
    else { promptEl.classList.remove('visible'); }
  }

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
    rika.group.position.set(playerPos.x, 0, playerPos.z);

    var swing = moving ? Math.sin(phase) * 0.9 : Math.sin(t * 2) * 0.12;
    rika.leftLeg.rotation.x = swing;
    rika.rightLeg.rotation.x = -swing;
    rika.leftArm.rotation.x = -swing * 1.2;
    rika.rightArm.rotation.x = swing * 1.2;
    var hop = moving ? Math.abs(Math.sin(phase)) * 0.12 : Math.sin(t * 2.2) * 0.04;
    rika.group.position.y = hop;
    rika.skirt.rotation.z = swing * 0.18;
    rika.skirt.position.y = 0.82 + hop;
    rika.fringe.position.y = 2.06 + hop;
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

    var targetCam = new THREE.Vector3(playerPos.x, 5.2, playerPos.z + 6.5);
    camera.position.lerp(targetCam, 1 - Math.exp(-3 * dt));
    camera.lookAt(playerPos.x, 1.6, playerPos.z);

    updateObjective();
    updatePrompt();
    updateCompass();
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(tick);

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

  try { beginIntro(); } catch (err) { if (window.console) console.error('[portfolio] intro failed', err); }

})();
