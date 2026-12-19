// Energy Center: indicative 3D massing model, laid out from the founders' hand sketch.
// Units are loose "site units"; nothing here is to scale or an architectural design.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/CSS2DRenderer.js';

const host = document.getElementById('viewer');
const fallback = document.getElementById('viewer-fallback');

function supportsWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) {
    return false;
  }
}

if (!host) {
  // Nothing to do on this page.
} else if (!supportsWebGL()) {
  fallback.textContent = 'Your browser cannot show the 3D model. Try a recent version of Chrome, Safari or Edge.';
} else {
  init();
}

function init() {
  fallback.remove();
  const C = {
    grass: 0x34321f,
    verge: 0x7d8045,
    road: 0x2e2a20,
    plaza: 0x5c5232,
    stripe: 0xcfc6ad,
    building: 0xe6e0d2,
    glass: 0x8aa0a8,
    trim: 0x16140f,
    arena: 0xc2703d,
    water: 0x6f9fb0,
    wall: 0xcfc6ad,
    court: 0x1e2b4f,
  };

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1d1b15);
  scene.fog = new THREE.Fog(0x1d1b15, 240, 520);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  const labelRenderer = new CSS2DRenderer();
  labelRenderer.domElement.style.position = 'absolute';
  labelRenderer.domElement.style.inset = '0';
  labelRenderer.domElement.style.pointerEvents = 'none';
  host.appendChild(labelRenderer.domElement);

  const camera = new THREE.PerspectiveCamera(38, 1, 1, 1200);
  const HOME = new THREE.Vector3(100, 105, 150);
  camera.position.copy(HOME);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0, -4);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI * 0.46;
  controls.minDistance = 60;
  controls.maxDistance = 420;
  controls.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !/[?&]still\b/.test(location.search);
  controls.autoRotateSpeed = 0.5;

  // ---- Light ----
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x3a3520, 1.0));
  const sun = new THREE.DirectionalLight(0xffd9a0, 2.6);
  sun.position.set(-90, 160, 80);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -140, right: 140, top: 120, bottom: -120, near: 10, far: 420 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.02, ...extra });

  // Flat rectangle on the ground, given as x1..x2, z1..z2.
  function flat(x1, x2, z1, z2, color, y = 0.05) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, z2 - z1), mat(color));
    m.rotation.x = -Math.PI / 2;
    m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    m.receiveShadow = true;
    scene.add(m);
    return m;
  }

  // Box building with a darker roof cap and window band.
  function block(x1, x2, z1, z2, h, color = C.building, opts = {}) {
    const g = new THREE.Group();
    const w = x2 - x1, d = z2 - z1;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, opts.material || {}));
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.8, d + 0.8), mat(opts.cap || 0xd6cfbf));
    cap.position.y = h + 0.4;
    cap.castShadow = true;
    g.add(cap);
    if (opts.windows !== false) {
      const floors = Math.max(1, Math.floor(h / 4));
      for (let i = 0; i < floors; i++) {
        const y = 2.2 + i * 4;
        if (y > h - 1) break;
        const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 1.3, d + 0.12), mat(C.glass, { roughness: 0.25, metalness: 0.3 }));
        band.position.y = y;
        g.add(band);
      }
    }
    g.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    scene.add(g);
    return g;
  }

  function parking(x1, x2, z1, z2, along = 'x') {
    flat(x1, x2, z1, z2, C.road, 0.08);
    const m = mat(C.stripe);
    if (along === 'x') {
      const mid = (z1 + z2) / 2;
      for (let x = x1 + 2; x < x2 - 1; x += 3) {
        [[z1 + 1, mid - 2.5], [mid + 2.5, z2 - 1]].forEach(([a, b]) => {
          if (b - a < 2) return;
          const s = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.05, b - a), m);
          s.position.set(x, 0.13, (a + b) / 2);
          scene.add(s);
        });
      }
    } else {
      const mid = (x1 + x2) / 2;
      for (let z = z1 + 2; z < z2 - 1; z += 3) {
        [[x1 + 1, mid - 2.5], [mid + 2.5, x2 - 1]].forEach(([a, b]) => {
          if (b - a < 2) return;
          const s = new THREE.Mesh(new THREE.BoxGeometry(b - a, 0.05, 0.25), m);
          s.position.set((a + b) / 2, 0.13, z);
          scene.add(s);
        });
      }
    }
  }

  function tree(x, z, s = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * s, 0.35 * s, 3 * s, 6), mat(0x6b5236));
    trunk.position.y = 1.5 * s;
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2 * s, 0), mat(0x6b6e36, { flatShading: true }));
    crown.position.y = 4.2 * s;
    crown.castShadow = true;
    trunk.castShadow = true;
    g.add(trunk, crown);
    g.position.set(x, 0, z);
    scene.add(g);
  }

  function hedge(x1, x2, z1, z2) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, 1.2, z2 - z1), mat(C.verge));
    m.position.set((x1 + x2) / 2, 0.6, (z1 + z2) / 2);
    m.castShadow = true;
    scene.add(m);
  }

  function label(text, x, y, z, key = false) {
    const el = document.createElement('div');
    el.className = 'label3d' + (key ? ' key' : '');
    el.textContent = text;
    const o = new CSS2DObject(el);
    o.position.set(x, y, z);
    scene.add(o);
  }

  // ---- Ground and site ----
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat(C.grass));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  flat(-98, 98, -70, 66, 0x4a4a2c, 0.02); // site pad

  // Boundary wall with a gap at the entrance
  const wallM = mat(C.wall);
  [[-98, 98, -70, -69], [-98, -97, -70, 66], [97, 98, -70, 66], [-98, -16, 65, 66], [8, 98, 65, 66]].forEach(([x1, x2, z1, z2]) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, 2.2, z2 - z1), wallM);
    w.position.set((x1 + x2) / 2, 1.1, (z1 + z2) / 2);
    w.castShadow = true;
    scene.add(w);
  });

  // ---- Roads ----
  flat(-97, 97, 0, 7, C.road, 0.07); // main east-west road
  flat(-16, -4, -68, 0, C.road, 0.07); // north-south road
  flat(-40, 16, -33, -21, C.road, 0.07); // cross road at the roundabout
  flat(-14, 2, 7, 66, C.road, 0.07); // entrance drive
  // Lane markings
  for (let x = -92; x < 94; x += 6) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.3), mat(C.stripe));
    s.position.set(x, 0.12, 3.5);
    scene.add(s);
  }

  // Roundabout and art piece
  const island = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 0.6, 40), mat(C.verge));
  island.position.set(-10, 0.3, -27);
  island.receiveShadow = true;
  scene.add(island);
  const art = new THREE.Mesh(new THREE.TorusKnotGeometry(1.8, 0.45, 90, 10), mat(C.arena, { roughness: 0.4, metalness: 0.3 }));
  art.position.set(-10, 4.2, -27);
  art.castShadow = true;
  scene.add(art);

  // Hedges at the road corners (the hatched areas in the sketch)
  hedge(-30, -17, -20.5, -19);
  hedge(-18.5, -17, -66, -34);
  hedge(-3, -1.5, -66, -34);
  hedge(-3, 14, -20.5, -19);
  hedge(-3, -1.5, -19, -2);
  hedge(-18.5, -17, -19, -2);

  // ---- Academy side (north-west) ----
  const pool = new THREE.Mesh(new THREE.BoxGeometry(11, 0.4, 24), mat(C.water, { roughness: 0.15, metalness: 0.2 }));
  pool.position.set(-84, 0.25, -50);
  scene.add(pool);
  flat(-92, -76, -64, -36, 0xcfc6ad, 0.06); // pool deck
  pool.position.y = 0.3;
  block(-74, -32, -66, -46, 12); // athletes' housing
  block(-88, -73, -28, -11, 6); // office
  block(-72, -40, -28, -11, 10, C.building, { cap: 0xcfc6ad }); // academy gym
  parking(-90, -40, -9, -1.5, 'x');

  // ---- Parking north of the cross road ----
  parking(-1, 15, -66, -35, 'z');

  // ---- Art centre (north-east) ----
  block(18, 30, -58, -6, 8, C.glass, { material: { roughness: 0.2, metalness: 0.35 }, windows: false }); // lobby, glazed
  block(30, 52, -58, -6, 10); // gallery
  block(52, 79, -58, -39, 15); // music studio, upstairs
  block(52, 79, -39, -6, 12); // production set
  flat(81, 95, -66, -4, C.verge, 0.06); // garden
  [[-60], [-50], [-40], [-30], [-20], [-10]].forEach(([z], i) => tree(i % 2 ? 85 : 91, z, 1));

  // ---- Arena (south, by the entrance) ----
  flat(-50, 34, 9, 60, C.plaza, 0.06); // apron around the arena
  const rr = (w, d, r) => {
    const s = new THREE.Shape();
    const x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r);
    s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d);
    s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };
  const arena = new THREE.Group();
  const walls = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(70, 44, 10), { depth: 14, bevelEnabled: false }), mat(C.building));
  walls.rotation.x = -Math.PI / 2;
  walls.castShadow = true;
  walls.receiveShadow = true;
  const glassBand = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(70.3, 44.3, 10.1), { depth: 2.4, bevelEnabled: false }), mat(C.glass, { roughness: 0.25, metalness: 0.3 }));
  glassBand.rotation.x = -Math.PI / 2;
  glassBand.position.y = 3;
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(66, 40, 9), { depth: 4, bevelEnabled: true, bevelThickness: 2, bevelSize: 2, bevelSegments: 4 }), mat(C.arena, { roughness: 0.6 }));
  roof.rotation.x = -Math.PI / 2;
  roof.position.y = 13;
  roof.castShadow = true;
  arena.add(walls, glassBand, roof);
  arena.position.set(-8, 0, 31.5);
  scene.add(arena);
  // Canopy over the main doors
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(18, 0.6, 5), mat(C.trim));
  canopy.position.set(-8, 6, 56);
  canopy.castShadow = true;
  scene.add(canopy);

  parking(-91, -52, 9, 62, 'x'); // private parking (west)
  parking(36, 92, 9, 62, 'x'); // public parking (east)

  // Gate posts at the entrance
  [-16.5, 4.5].forEach((x) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(2, 5, 2), mat(C.trim));
    p.position.set(x, 2.5, 65.5);
    p.castShadow = true;
    scene.add(p);
  });

  // Street trees
  for (let x = -90; x <= 90; x += 15) {
    if (x > -22 && x < 10) continue;
    tree(x, 69, 0.9);
  }

  // ---- Labels ----
  label('Arena', -8, 22, 31.5, true);
  label('Main entrance', -6, 6, 66);
  label('Private parking', -71, 3, 35);
  label('Parking', 64, 3, 35);
  label("Athletes' housing", -53, 15, -56);
  label('Pool', -84, 3, -50);
  label('Academy gym', -56, 13, -19.5);
  label('Office', -80.5, 9, -19.5);
  label('Parking', 7, 3, -50);
  label('Roundabout · art piece', -10, 9, -27);
  label('Lobby', 24, 11, -32);
  label('Gallery', 41, 13, -32);
  label('Music studio (upstairs)', 65.5, 18, -48.5);
  label('Production set', 65.5, 15, -22.5);
  label('Garden', 88, 8, -36);

  // ---- UI ----
  const btnLabels = document.getElementById('btn-labels');
  const btnSpin = document.getElementById('btn-spin');
  const btnReset = document.getElementById('btn-reset');
  btnSpin.setAttribute('aria-pressed', String(controls.autoRotate));
  btnLabels.addEventListener('click', () => {
    const off = host.classList.toggle('labels-off');
    btnLabels.setAttribute('aria-pressed', String(!off));
  });
  btnSpin.addEventListener('click', () => {
    controls.autoRotate = !controls.autoRotate;
    btnSpin.setAttribute('aria-pressed', String(controls.autoRotate));
  });
  btnReset.addEventListener('click', () => {
    camera.position.copy(HOME);
    controls.target.set(0, 0, -4);
    controls.update();
  });
  controls.addEventListener('start', () => {
    if (controls.autoRotate) {
      controls.autoRotate = false;
      btnSpin.setAttribute('aria-pressed', 'false');
    }
  });

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = w + 'px';
    renderer.domElement.style.height = h + 'px';
    labelRenderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();

  // Only render while the viewer is on screen.
  let visible = true;
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }).observe(host);

  renderer.setAnimationLoop(() => {
    if (!visible) return;
    art.rotation.y += 0.01;
    controls.update();
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
  });
  window.__energyCenterReady = true;
}
