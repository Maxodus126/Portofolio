/* ============================================================
   Maxodus Portfolio — Game Style 3D
   ============================================================ */
(function () {
  'use strict';

  // DOM Elements
  const loader = document.getElementById('loader');
  const loaderDots = document.getElementById('loader-dots');
  const worldEl = document.getElementById('world');
  const ui = document.getElementById('ui');
  const header = document.getElementById('header');
  const menuBtn = document.getElementById('menu-btn');
  const closeMenu = document.getElementById('btn-close-menu');
  const closeStory = document.getElementById('btn-close-story');
  const menuList = document.getElementById('menu-list');
  const storyTitle = document.getElementById('story-title');
  const storyBody = document.getElementById('story-body');
  const storySite = document.getElementById('story-site');

  // Loader animation
  const loaderInterval = setInterval(() => {
    loaderDots.textContent = '...' + (parseInt(loaderDots.textContent) || 0) + ' ';
  }, 1500);
  loader.addEventListener('transitionend', () => {
    loader.classList.add('done');
    clearInterval(loaderInterval);
  });

  // Three.js Setup
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x050508, 1);
  worldEl.appendChild(renderer.domElement);

  // Camera controls
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  camera.position.set(0, 1.8, 4);
  camera.lookAt(0, 0, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.enablePan = false;

  // Lights
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(5, 10, 5);
  scene.add(hemiLight, dirLight);
  scene.add(new THREE.AmbientLight(0x111111, 0.4));

  // Floor
  const floorGeom = new THREE.PlaneGeometry(50, 50);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x111111,
    side: THREE.DoubleSide,
    roughness: 0.9,
    metalness: 0.1
  });
  const floor = new THREE.Mesh(floorGeom, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  scene.add(floor);

  // 3D Stations
  const textureLoader = new THREE.TextureLoader();
  const stations = [
    { id: 'winmac', name: 'WIN MAC', lang: 'Rust', desc: 'Dock ala macOS dengan refraksi wallpaper live, tanpa Windhawk.', site: 'https://maxodus126.github.io/WinMac/', img: '/assets/img/winmac.png', tags: ['Desktop', 'Rust', 'Windows'] },
    { id: 'allsense', name: 'AllSense Control', lang: 'C#', desc: 'Panel kendali daya laptop: kecerahan, volume, power mode, hotkey global.', site: 'https://maxodus126.github.io/AllSense-Control/', img: '/assets/img/logo-allsense.png', tags: ['Utilitas', '.NET', 'Windows'] },
    { id: '9router', name: '9Router Controller Pro', lang: 'Python', desc: 'GUI manager 9router: start/stop sekali klik, monitoring RAM real-time.', site: 'https://maxodus126.github.io/9router-controller/', img: '/assets/img/logo-9router.png', tags: ['GUI', 'Python', 'Windows'] },
    { id: 'spotifast', name: 'Spotifast', lang: 'TypeScript', desc: 'Marketplace Spotify: theme, extension, snippet langsung dari dalam aplikasi.', site: 'https://maxodus126.github.io/Spotifast/', img: '/assets/img/logo-spotifast.png', tags: ['Spotify', 'Tool', 'Plugin'] },
    { id: 'taskbar', name: 'Taskbar Glass', lang: 'Rust', desc: 'Dock liquid-glass dengan widget AI, musik, kalender, dan sistem.', site: 'https://maxodus126.github.io/Taskbar-Glass/', img: '/assets/img/logo-taskbar-glass.png', tags: ['Dock', 'Rust', 'Windows'] },
    { id: 'lyra', name: 'Lyra', lang: 'Rust', desc: 'Pemutar musik offline-first: streaming YouTube, lirik, equalizer, tanpa iklan.', site: 'https://maxodus126.github.io/Lyra-Music/', img: '/assets/img/logo-lyra.png', tags: ['Musik', 'Rust', 'Tauri'] }
  ];

  const stations3d = [];
  const stationTextures = {
    winmac: textureLoader.load('/assets/img/winmac.png'),
    allsense: textureLoader.load('/assets/img/logo-allsense.png'),
    '9router': textureLoader.load('/assets/img/logo-9router.png'),
    spotifast: textureLoader.load('/assets/img/logo-spotifast.png'),
    taskbar: textureLoader.load('/assets/img/logo-taskbar-glass.png'),
    lyra: textureLoader.load('/assets/img/logo-lyra.png')
  ];

  stations.forEach((s, i) => {
    const geom = new THREE.BoxGeometry(0.3, 0.3, 0.3);
    const mat = new THREE.MeshStandardMaterial({
      map: stationTextures[s.id],
      roughness: 0.6,
      metalness: 0.3,
      transparent: true,
      opacity: 0.85,
      envMap: textureLoader.load('/assets/img/environment.jpg')
    });
    const mesh = new THREE.Mesh(geom, mat);

    // Position in circular pattern
    const angle = (i / stations.length) * Math.PI * 2;
    const radius = 1.8;
    mesh.position.set(Math.cos(angle) * radius, 0.25, Math.sin(angle) * radius);
    mesh.lookAt(0, 0, 0);
    mesh.userData = { ...s, id: s.id, element: mesh };
    scene.add(mesh);
    stations3d.push(mesh);

    // Add glow effect
    mesh.userData.glow = 0;
  });

  // Animation loop
  const clock = new THREE.Clock();
  function animate() {
    const t = clock.getElapsedTime();
    const delta = clock.getDelta();

    // Rotate scene slowly
    scene.rotation.y = t * 0.0005;

    // Animate stations
    stations3d.forEach(mesh => {
      mesh.position.y = 0.25 + Math.sin(t * 0.8 + mesh.userData.offset) * 0.1;
      mesh.rotation.y = t * 0.2;
      mesh.rotation.x = Math.sin(t * 0.7 + mesh.userData.offset) * 0.1;

      // Glow effect based on mouse position
      const mouseX = (event?.clientX || 0) / window.innerWidth * 2 - 1;
      const mouseY = (event?.clientY || 0) / window.innerHeight * 2 - 1;
      const dist = Math.abs(mouseX - mesh.position.x) + Math.abs(mouseY - mesh.position.y);
      const glow = 1 - Math.min(1, dist * 0.5);
      mesh.userData.glow = Math.max(0, glow);
    });

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  const clock = new THREE.Clock();
  animate();

  // UI Elements
  const menuBtn = document.getElementById('menu-btn');
  const closeMenu = document.getElementById('btn-close-menu');
  const closeStory = document.getElementById('btn-close-story');
  const menuList = document.getElementById('menu-list');
  const storyTitle = document.getElementById('story-title');
  const storyBody = document.getElementById('story-body');
  const storySite = document.getElementById('story-site');

  // Stations data
  const stationsData = [
    { id: 'winmac', name: 'WIN MAC', lang: 'Rust', desc: 'Dock ala macOS dengan refraksi wallpaper live, tanpa Windhawk.', site: 'https://maxodus126.github.io/WinMac/', img: '/assets/img/winmac.png', tags: ['Desktop', 'Rust', 'Windows'] },
    { id: 'allsense', name: 'AllSense Control', lang: 'C#', desc: 'Panel kendali daya laptop: kecerahan, volume, power mode, hotkey global.', site: 'https://maxodus126.github.io/AllSense-Control/', img: '/assets/img/logo-allsense.png', tags: ['Utilitas', '.NET', 'Windows'] },
    { id: '9router', name: '9Router Controller Pro', lang: 'Python', desc: 'GUI manager 9router: start/stop sekali klik, monitoring RAM real-time.', site: 'https://maxodus126.github.io/9router-controller/', img: '/assets/img/logo-9router.png', tags: ['GUI', 'Python', 'Windows'] },
    { id: 'spotifast', name: 'Spotifast', lang: 'TypeScript', desc: 'Marketplace Spotify: theme, extension, snippet langsung dari dalam aplikasi.', site: 'https://maxodus126.github.io/Spotifast/', img: '/assets/img/logo-spotifast.png', tags: ['Spotify', 'Tool', 'Plugin'] },
    { id: 'taskbar', name: 'Taskbar Glass', lang: 'Rust', desc: 'Dock liquid-glass dengan widget AI, musik, kalender, dan sistem.', site: 'https://maxodus126.github.io/Taskbar-Glass/', img: '/assets/img/logo-taskbar-glass.png', tags: ['Dock', 'Rust', 'Windows'] },
    { id: 'lyra', name: 'Lyra', lang: 'Rust', desc: 'Pemutar musik offline-first: streaming YouTube, lirik, equalizer, tanpa iklan.', site: 'https://maxodus126.github.io/Lyra-Music/', img: '/assets/img/logo-lyra.png', tags: ['Musik', 'Rust', 'Tauri'] }
  ];

  // Generate menu
  function generateMenu() {
    menuList.innerHTML = '';
    stationsData.forEach((s, i) => {
      const item = document.createElement('div');
      item.className = 'menu-item';
      item.innerHTML = `
        <div class="idx">#${i + 1}</div>
        <div class="dot"></div>
        <div class="nm">${s.name}</div>
        <div class="meta"><div class="lg">${s.lang}</div><div class="arrow">▸</div></div>
      `;
      item.addEventListener('click', () => showStory(s));
      menuList.appendChild(item);
    });
  }

  // Show story panel
  function showStory(s) {
    document.getElementById('panel-story').classList.add('open');
    document.getElementById('panel-story').setAttribute('aria-hidden', 'false');
    storyTitle.textContent = s.name;
    storyBody.innerHTML = `
      <div class="story-lang">${s.lang}</div>
      <div class="story-desc">${s.desc}</div>
      <div class="story-tags">${s.tags.map(t => `<span>${t}</span>`).join('')}</div>
      <div class="story-section"><h4>Preview</h4><div class="story-shot"><img src="${s.img}" alt="${s.name} logo"></div></div>
    `;
    storySite.href = s.site;
    closeMenu.click();
  }

  // Generate menu
  generateMenu();

  // 3D hover effect
  document.addEventListener('mousemove', (e) => {
    const mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    const mouseY = -(e.clientY / window.innerHeight) * 2 + 1;

    stations3d.forEach(mesh => {
      const dist = Math.abs(mouseX - mesh.position.x) + Math.abs(mouseY - mesh.position.y);
      const glow = 1 - Math.min(1, dist * 0.5);
      mesh.userData.glow = Math.max(0, glow);

      // Animate glow intensity
      mesh.material.emissiveIntensity = glow * 0.5;
    });
  });

  // Click detection
  const raycaster = new THREE.Raycaster();
  document.addEventListener('click', (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    raycaster.setFromElement(rect);
    raycaster.setMouse(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    const intersects = raycaster.intersectObjects(stations3d, true);
    if (intersects.length > 0) {
      const station = intersects[0].object.userData;
      showStory(station);
    }
  });

  // Responsive
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Loader complete
  loader.addEventListener('transitionend', () => {
    loader.classList.add('done');
  });

})();