/* ============================================================
   Maxodus Portfolio — Game Style 3D
   ============================================================ */
(function () {
  'use strict';

  const loader = document.getElementById('loader');
  const loaderDots = document.getElementById('loader-dots');
  let loaderInterval = setInterval(() => {
    loaderDots.textContent = '...' + (parseInt(loaderDots.textContent) || 0) + ' ';
  }, 1500);
  loader.addEventListener('transitionend', () => {
    loader.classList.add('done');
    clearInterval(loaderInterval);
  });

  // UI Elements
  const menuBtn = document.getElementById('menu-btn');
  const closeMenu = document.getElementById('btn-close-menu');
  const closeStory = document.getElementById('btn-close-story');
  const menuList = document.getElementById('menu-list');
  const storyTitle = document.getElementById('story-title');
  const storyBody = document.getElementById('story-body');
  const storySite = document.getElementById('story-site');

  // Stations data
  const stations = [
    { id: 'winmac', name: 'WIN MAC', lang: 'Rust', desc: 'Dock ala macOS dengan refraksi wallpaper live, tanpa Windhawk.', site: 'https://maxodus126.github.io/WinMac/', img: '/assets/img/winmac.png', tags: ['Desktop', 'Rust', 'Windows'] },
    { id: 'allsense', name: 'AllSense Control', lang: 'C#', desc: 'Panel kendali daya laptop: kecerahan, volume, power mode, hotkey global.', site: 'https://maxodus126.github.io/AllSense-Control/', img: '/assets/img/logo-allsense.png', tags: ['Utilitas', '.NET', 'Windows'] },
    { id: '9router', name: '9Router Controller Pro', lang: 'Python', desc: 'GUI manager 9router: start/stop sekali klik, monitoring RAM real-time.', site: 'https://maxodus126.github.io/9router-controller/', img: '/assets/img/logo-9router.png', tags: ['GUI', 'Python', 'Windows'] },
    { id: 'spotifast', name: 'Spotifast', lang: 'TypeScript', desc: 'Marketplace Spotify: theme, extension, snippet langsung dari dalam aplikasi.', site: 'https://maxodus126.github.io/Spotifast/', img: '/assets/img/logo-spotifast.png', tags: ['Spotify', 'Tool', 'Plugin'] },
    { id: 'taskbar', name: 'Taskbar Glass', lang: 'Rust', desc: 'Dock liquid-glass dengan widget AI, musik, kalender, dan sistem.', site: 'https://maxodus126.github.io/Taskbar-Glass/', img: '/assets/img/logo-taskbar-glass.png', tags: ['Dock', 'Rust', 'Windows'] },
    { id: 'lyra', name: 'Lyra', lang: 'Rust', desc: 'Pemutar musik offline-first: streaming YouTube, lirik, equalizer, tanpa iklan.', site: 'https://maxodus126.github.io/Lyra-Music/', img: '/assets/img/logo-lyra.png', tags: ['Musik', 'Rust', 'Tauri'] }
  ];

  // Three.js setup
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x050508, 1);
  document.getElementById('world').appendChild(renderer.domElement);

  const light = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
  const ambient = new THREE.AmbientLight(0x111111, 0.4);
  scene.add(light, ambient);

  // Floor
  const floorGeom = new THREE.PlaneGeometry(40, 40);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x111111, side: THREE.DoubleSide, roughness: 0.9 });
  const floor = new THREE.Mesh(floorGeom, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  scene.add(floor);

  const textureLoader = new THREE.TextureLoader();
  const stations3d = [];

  stations.forEach((s, i) => {
    const geom = new THREE.BoxGeometry(0.28, 0.28, 0.28);
    const mat = new THREE.MeshStandardMaterial({
      map: textureLoader.load(s.img),
      roughness: 0.5,
      metalness: 0.3,
      transparent: true,
      opacity: 0.9,
      envMap: textureLoader.load('/assets/img/environment.jpg') // Add environment map for better lighting
    });
    const mesh = new THREE.Mesh(geom, mat);
    const angle = (i / stations.length) * Math.PI * 2;
    const radius = 1.8;
    mesh.position.set(Math.cos(angle) * radius, 0.25, Math.sin(angle) * radius);
    mesh.lookAt(0, 0, 0);
    mesh.userData = s;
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
    stations3d.forEach(m => {
      m.position.y = 0.25 + Math.sin(t * 0.8 + m.userData.offset) * 0.1;
      m.rotation.y = t * 0.2;
      m.rotation.x = Math.sin(t * 0.7 + m.userData.offset) * 0.1;

      // Glow effect based on distance
      const mouseDist = Math.abs(m.userData.offset * 0.5 - 0); // Simplified distance calculation
      m.userData.glow = Math.max(0, 1 - mouseDist * 0.5);
    });

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  const clock = new THREE.Clock();
  animate();

  // UI Event Listeners
  menuBtn.addEventListener('click', () => {
    document.getElementById('panel-menu').classList.add('open');
    document.getElementById('panel-menu').setAttribute('aria-hidden', 'false');
  });

  closeMenu.addEventListener('click', () => {
    document.getElementById('panel-menu').classList.remove('open');
    document.getElementById('panel-menu').setAttribute('aria-hidden', 'true');
  });

  closeStory.addEventListener('click', () => {
    document.getElementById('panel-story').classList.remove('open');
    document.getElementById('panel-story').setAttribute('aria-hidden', 'true');
  });

  // Generate menu items
  function generateMenu() {
    menuList.innerHTML = '';
    stations.forEach((s, i) => {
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
  document.addEventListener('mousemove', () => {
    const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
    const mouseY = -(event.clientY / window.innerHeight) * 2 + 1;

    stations3d.forEach(mesh => {
      const dist = Math.abs(mouseX - mesh.position.x) + Math.abs(mouseY - mesh.position.y);
      const glow = 1 - Math.min(1, dist * 0.5);
      mesh.userData.glow = Math.max(0, glow);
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