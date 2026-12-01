/* ============================================================
   Maxodus Portfolio — Game Style
   Three.js world + HTML UI overlay.
   ============================================================ */
(function () {
  'use strict';

  // Gate: pastikan script dijalankan sebelum konten terlihat
  document.documentElement.classList.add('js');

  // Loader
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
  const header = document.getElementById('header');
  const menuBtn = document.getElementById('btn-menu');
  const closeMenu = document.getElementById('btn-close-menu');
  const closeStory = document.getElementById('btn-close-story');
  const menuList = document.getElementById('menu-list');
  const storyName = document.getElementById('story-name');
  const storyBody = document.getElementById('story-body');
  const storySite = document.getElementById('story-site');

  // Stasiun data (6 proyek)
  const stations = [
    {
      id: 'winmac',
      name: 'WIN MAC',
      lang: 'Rust',
      desc: 'Dock ala macOS dengan refraksi wallpaper live, tanpa Windhawk.',
      site: 'https://maxodus126.github.io/WinMac/',
      img: 'assets/img/logo-taskbar-glass.png',
      tags: ['Desktop', 'Rust', 'Windows']
    },
    {
      id: 'allsense',
      name: 'AllSense Control',
      lang: 'C#',
      desc: 'Panel kendali daya laptop: kecerahan, volume, power mode, hotkey global.',
      site: 'https://maxodus126.github.io/AllSense-Control/',
      img: 'assets/img/logo-allsense.png',
      tags: ['Utilitas', '.NET', 'Windows']
    },
    {
      id: '9router',
      name: '9Router Controller Pro',
      lang: 'Python',
      desc: 'GUI manager 9router: start/stop sekali klik, monitoring RAM real-time.',
      site: 'https://maxodus126.github.io/9router-controller/',
      img: 'assets/img/logo-9router.png',
      tags: ['GUI', 'Python', 'Windows']
    },
    {
      id: 'spotifast',
      name: 'Spotifast',
      lang: 'TypeScript',
      desc: 'Marketplace Spotify: theme, extension, snippet langsung dari dalam aplikasi.',
      site: 'https://maxodus126.github.io/Spotifast/',
      img: 'assets/img/logo-spotifast.png',
      tags: ['Spotify', 'Tool', 'Plugin']
    },
    {
      id: 'taskbar',
      name: 'Taskbar Glass',
      lang: 'Rust',
      desc: 'Dock liquid-glass dengan widget AI, musik, kalender, dan sistem.',
      site: 'https://maxodus126.github.io/Taskbar-Glass/',
      img: 'assets/img/logo-taskbar-glass.png',
      tags: ['Dock', 'Rust', 'Windows']
    },
    {
      id: 'lyra',
      name: 'Lyra',
      lang: 'Rust',
      desc: 'Pemutar musik offline-first: streaming YouTube, lirik, equalizer, tanpa iklan.',
      site: 'https://maxodus126.github.io/Lyra-Music/',
      img: 'assets/img/logo-lyra.png',
      tags: ['Musik', 'Rust', 'Tauri']
    }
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
  scene.add(light);
  scene.add(ambient);

  // Camera controls
  camera.position.set(0, 1.5, 3);
  camera.lookAt(0, 0, 0);

  // Objects
  const stations3d = [];
  const label3d = [];

  // Load textures
  const textureLoader = new THREE.TextureLoader();
  const stationTextures = {
    winmac: textureLoader.load('/assets/img/winmac.png'),
    allsense: textureLoader.load('/assets/img/logo-allsense.png'),
    '9router': textureLoader.load('/assets/img/logo-9router.png'),
    spotifast: textureLoader.load('/assets/img/logo-spotifast.png'),
    taskbar: textureLoader.load('/assets/img/logo-taskbar-glass.png'),
    lyra: textureLoader.load('/assets/img/logo-lyra.png')
  };

  // Create 3D stations
  stations.forEach((s, i) => {
    const geometry = new THREE.BoxGeometry(0.3, 0.3, 0.3);
    const material = new THREE.MeshStandardMaterial({
      map: stationTextures[s.id],
      roughness: 0.6,
      metalness: 0.3,
      transparent: true,
      opacity: 0.85
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(
      (i - 2.5) * 0.8,
      0.15,
      (i - 2.5) * 0.6
    );
    mesh.userData = { id: s.id, name: s.name, site: s.site };
    scene.add(mesh);
    stations3d.push(mesh);

    // Create 3D label
    const labelGeom = new THREE.PlaneGeometry(0.3, 0.1);
    const labelMat = new THREE.MeshBasicMaterial({
      map: textureLoader.load('/assets/img/white.png'),
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    const label = new THREE.Mesh(labelGeom, labelMat);
    label.position.set(
      (i - 2.5) * 0.8,
      0.45,
      (i - 2.5) * 0.6
    );
    label.lookAt(0, 0, 0);
    scene.add(label);
    label3d.push(label);
  });

  // Floor
  const floorGeom = new THREE.PlaneGeometry(50, 50);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x111111,
    side: THREE.DoubleSide,
    roughness: 0.9
  });
  const floor = new THREE.Mesh(floorGeom, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  scene.add(floor);

  // Animation loop
  const clock = new THREE.Clock();
  function animate() {
    const delta = clock.getDelta();
    scene.rotation.y += delta * 0.0005;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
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
        <div class="meta">
          <div class="lg">${s.lang}</div>
          <div class="arrow">▸</div>
        </div>
      `;
      item.addEventListener('click', () => {
        showStory(s);
      });
      menuList.appendChild(item);
    });
  }

  // Show story panel
  function showStory(station) {
    document.getElementById('panel-story').classList.add('open');
    document.getElementById('panel-story').setAttribute('aria-hidden', 'false');
    storyName.textContent = station.name;
    storyBody.innerHTML = `
      <div class="story-lang">${station.lang}</div>
      <div class="story-desc">${station.desc}</div>
      <div class="story-tags">
        ${station.tags.map(t => `<span>${t}</span>`).join('')}
      </div>
      <div class="story-section">
        <h4>Preview</h4>
        <div class="story-shot">
          <img src="${station.img}" alt="${station.name} logo">
        </div>
      </div>
    `;
    storySite.href = station.site;
    closeMenu.click();
  }

  // Generate menu
  generateMenu();

  // 3D hover effect
  document.addEventListener('mousemove', (e) => {
    const mouse = new THREE.Vector2(
      (e.clientX / window.innerWidth) * 2 - 1,
      -(e.clientY / window.innerHeight) * 2 + 1
    );

    stations3d.forEach(mesh => {
      const pos = mesh.position;
      const dist = mouse.distanceTo(new THREE.Vector3(pos.x, pos.y, pos.z));
      const scale = 1 + (dist < 1.5 ? (1.5 - dist) * 0.4 : 0);
      mesh.scale.set(scale, scale, scale);
      mesh.material.opacity = scale;
    });

    label3d.forEach(label => {
      const pos = label.position;
      const dist = mouse.distanceTo(new THREE.Vector3(pos.x, pos.y, pos.z));
      const scale = 1 + (dist < 1.5 ? (1.5 - dist) * 0.3 : 0);
      label.scale.set(scale, scale, scale);
      label.material.opacity = scale;
    });
  });

  // Click detection
  let raycaster = new THREE.Raycaster();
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