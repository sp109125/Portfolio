/* Prashanth Kathiresan · portfolio · realistic 3D
   Five real-scale sets, each with its own environment light, rendered in
   linear HDR and crossfaded as you scroll, then bloom and ACES tone mapping.

   set 0  factory      conceptual connected factory (Blender), machine shop HDRI, hotspots
   set 1  tombstone    machine shop HDRI, ground-projected, real shadows
   set 2  Baja car     dirt road HDRI, ground-projected, real shadows
   set 3  Pentaview    star globe in deep space, bloom
   set 4  sea          physical sky + ultra-realistic ocean (ocean.mjs, MIT),
                       scanned cliff and boulder (Poly Haven, CC0), sailboat, plane;
                       the sun sets as you scroll into the contact section.

   Units are metres. Section <section data-stage="n"> picks the set.     */

import * as THREE from 'three';
import { GLTFLoader, HDRLoader, MeshoptDecoder, GroundedSkybox, Sky, EffectComposer, ShaderPass, UnrealBloomPass, OutputPass, RoomEnvironment } from './vendor/three-addons.min.js';
import { createWaves, bakeOceanDetail, createOcean, createOceanGeometry, createPlanarReflection } from './vendor/ocean.mjs';

const canvas = document.getElementById('scene');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(window.innerWidth, window.innerHeight) < 600;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  if (!renderer.capabilities.isWebGL2) throw new Error('webgl2');
} catch (e) {
  document.documentElement.classList.add('no-webgl');
  throw e;
}
// phones: fewer pixels, no MSAA, no bloom, smaller reflections — keeps scrolling smooth and memory low on iOS Safari
renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.25 : 1.6));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const pmrem = new THREE.PMREMGenerator(renderer);
const hdr = new HDRLoader().setDataType(THREE.FloatType);
const texLoader = new THREE.TextureLoader();
// baked AO maps from Blender: glTF UVs, so no flip
const loadAO = url => texLoader.loadAsync(url).then(t => { t.flipY = false; t.anisotropy = 4; return t; });
const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const fallbackEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

// The .hdr files are 512x256 with values already capped at 6, so a mirror-like metal can't reflect a
// 10,000× hot spot into the bloom. Each file is fetched and filtered once, even when two sets share it.
const envs = new Map();
function loadEnv(url, set) {
  if (!envs.has(url)) envs.set(url, hdr.loadAsync(url).then(t => {
    t.mapping = THREE.EquirectangularReflectionMapping;
    const env = pmrem.fromEquirectangular(t).texture;
    t.dispose();
    return env;
  }));
  return envs.get(url).then(env => { set.scene.environment = env; });
}
function loadBackground(url) {
  return texLoader.loadAsync(url).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; return t; });
}

// A "set" is a scene + camera + per-frame update, rendered into its own HDR target
function makeSet({ fov = 35, near = 0.05, far = 2000, target = [0, 0, 0], dist = 5, height = 0, yaw = 0, pitch = 0.1, exposure = 1, minPitch = -0.05, maxPitch = 0.6 }) {
  const scene = new THREE.Scene();
  scene.environment = fallbackEnv;
  const camera = new THREE.PerspectiveCamera(fov, 1, near, far);
  return { scene, camera, target: new THREE.Vector3(...target), dist, height, yaw, pitch, minPitch, maxPitch, exposure, update: () => {}, loaded: false, load: () => Promise.resolve() };
}

// ---------- materials ----------
function brushedSteel(color = '#c9ced4', rough = 0.32, env = 0.8) {
  return new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: rough, anisotropy: 0.7, envMapIntensity: env });
}
const blackOxide = new THREE.MeshPhysicalMaterial({ color: '#1b1c1f', metalness: 0.9, roughness: 0.45 });

// =====================================================================
// SET 0 · Conceptual connected factory (Blender model, assets/models/connected-factory.glb)
//         CNC cell, fixture, machine gateway, ERP rack, analytics desk and quality bench,
//         joined by cyan data lines. Six HTML hotspot buttons follow the objects on screen.
// =====================================================================
const S0 = makeSet({ fov: 22, target: [0.15, 0.55, -0.15], dist: 19.5, yaw: 0.785, pitch: 0.55, exposure: 1.15, minPitch: 0.3, maxPitch: 0.85 });
S0.shift = 0.16; S0.lift = 0.2; S0.narrowScale = 1.9;   // phones: pull back so the whole cell fits the narrow frame
{
  const { scene } = S0;
  scene.background = new THREE.Color('#0d0e20');
  scene.environmentIntensity = 0.9;
  const key = new THREE.DirectionalLight('#fff1e0', 3); key.position.set(-4, 9, 5); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 0.5, far: 25 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  const rim = new THREE.DirectionalLight('#7cc8ff', 0.5); rim.position.set(6, 3, -6);
  scene.add(key, rim);

  const CYAN = new THREE.Color('#38BDF8'), AMBER = new THREE.Color('#F59E0B');
  // What each hotspot means and where it leads. No invented values.
  const HOT = {
    cnc: { node: 'cnc_cell', tone: 'amber', kicker: 'Manufacturing & CI', title: 'CNC machining cell', body: 'Standard setup work and CIMCO prove-out took setup from 18% to 7% of job hours.', href: '#kaizen-story', link: 'Read the setup kaizen' },
    fixture: { node: 'fixture', tone: 'amber', kicker: 'Engineering', title: 'Pallet and tombstone fixture', body: 'Redesigned fixturing took setup from 25 to 3 minutes, and is now standard on five machines.', href: '#p-fixturing', link: 'See the project' },
    gateway: { node: 'gateway', tone: 'cyan', kicker: 'Data & Automation', title: 'Machine gateway', body: 'C# collectors read the FANUC controls and Python reads the Haas machines: utilization and lights-out hours on seven CNCs.', href: 'kpi-dashboard.html#monitoring', link: 'See the machine monitoring' },
    erp: { node: 'erp_node', tone: 'cyan', kicker: 'Data & Automation', title: 'ERP data node', body: 'Epicor BAQs and native SQL on E2 feed one monthly snapshot across two plants.', href: 'kpi-dashboard.html#pipeline', link: 'See the data pipeline' },
    analytics: { node: 'analytics', tone: 'cyan', kicker: 'Intelligence', title: 'Analytics station', body: 'One Power BI model with 111 KPIs across 10 departments for the monthly review.', href: 'kpi-dashboard.html', link: 'Open the KPI case study' },
    quality: { node: 'quality_station', tone: 'cyan', kicker: 'Quality & Projects', title: 'Quality station', body: 'ISO 9001:2015 in 8 months, then 706 files mapped to a process and clause across two sites.', href: 'qms-restructure.html', link: 'Open the QMS case study' },
  };
  const NODE_TO_KEY = Object.fromEntries(Object.entries(HOT).map(([k, v]) => [v.node, k]));

  function factoryMaterial(src, ao) {
    const std = o => new THREE.MeshStandardMaterial({ aoMap: ao, ...o });
    switch (src.name) {
      case 'paint_dark': return std({ color: '#2b333c', metalness: 0.35, roughness: 0.5 });
      case 'paint_light': return std({ color: '#76818e', metalness: 0.3, roughness: 0.45 });
      case 'steel_brushed': return std({ color: '#b8bfc7', metalness: 1, roughness: 0.32 });
      case 'rubber': return std({ color: '#121417', metalness: 0, roughness: 0.9 });
      case 'platform': return std({ color: '#161b26', metalness: 0.25, roughness: 0.62 });
      case 'glass': return new THREE.MeshPhysicalMaterial({ color: '#a9c3d6', metalness: 0, roughness: 0.06, transparent: true, opacity: 0.22, depthWrite: false });
      case 'emissive_cyan': return new THREE.MeshStandardMaterial({ color: '#0a2230', emissive: CYAN, emissiveIntensity: 1.3, roughness: 0.4 });
      case 'emissive_amber': return new THREE.MeshStandardMaterial({ color: '#2a1a05', emissive: AMBER, emissiveIntensity: 1.2, roughness: 0.4 });
      default: { const m = src.clone(); if (ao && 'aoMap' in m) m.aoMap = ao; return m; }
    }
  }

  const objects = {}, anchors = {}, pulses = [];
  let root = null;
  S0.load = () => Promise.all([
    loadEnv('assets/hdr/machine-shop.hdr', S0),
    gltf.loadAsync('assets/models/connected-factory.glb'),
    loadAO('assets/models/connected-factory-ao.webp').catch(() => null),
  ]).then(([, g, ao]) => {
    root = g.scene;
    root.children.forEach(top => {
      const cache = new Map(), entry = { mats: [] };
      objects[top.name] = entry;
      top.traverse(o => {
        if (!o.isMesh) return;
        const src = o.material;
        if (!cache.has(src)) {
          const m = factoryMaterial(src, ao);
          m.userData.base = m.emissive ? m.emissive.clone() : null;
          m.userData.baseI = m.emissiveIntensity ?? 0;
          if (src.name === 'emissive_cyan') pulses.push(m);
          cache.set(src, m); entry.mats.push(m);
        }
        o.material = cache.get(src);
        const glow = src.name === 'glass' || src.name.startsWith('emissive_');
        o.castShadow = !glow; o.receiveShadow = true;
      });
    });
    Object.keys(HOT).forEach(k => { const n = root.getObjectByName('hotspot_' + k); if (n) anchors[k] = n; });
    // the fixture and gateway sit close from this view; lift the fixture marker so the 44 px targets don't overlap
    if (anchors.fixture) anchors.fixture.position.y += 0.35;
    scene.add(root);
    hud.init();
  });

  let t0 = 0;
  S0.update = (dt) => {
    t0 += reduce ? 0 : dt;
    pulses.forEach((m, i) => { m.emissiveIntensity = m.userData.baseI * (0.85 + 0.15 * Math.sin(t0 * 0.9 + i)); });
  };

  // ---------- Hotspots: real buttons placed over the canvas, plus a non-modal panel ----------
  const hud = {
    wrap: document.getElementById('hotspots'), panel: document.getElementById('hotspot-panel'),
    buttons: [], active: null, shown: false, heroIn: true, ready: false,
    init() {
      if (!this.wrap) return;
      this.buttons = Array.from(this.wrap.querySelectorAll('[data-hotspot]'));
      this.buttons.forEach(b => {
        const h = HOT[b.dataset.hotspot];
        if (!h || !anchors[b.dataset.hotspot]) { b.hidden = true; return; }
        b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'hotspot-panel');
        b.addEventListener('click', e => this.select(b.dataset.hotspot, e.detail === 0));
      });
      document.getElementById('hp-close')?.addEventListener('click', () => this.close(true));
      document.addEventListener('keydown', e => {
        if (e.key !== 'Escape' || !this.active) return;
        this.close(this.panel.contains(document.activeElement) || this.buttons.includes(document.activeElement));
      });
      const hero = document.getElementById('top');
      new IntersectionObserver(([e]) => { this.heroIn = e.intersectionRatio > 0.45; }, { threshold: [0, 0.45, 1] }).observe(hero);
      this.ready = true;
    },
    highlight(k, on) {
      const h = HOT[k], obj = h && objects[h.node]; if (!obj) return;
      obj.mats.forEach(m => {
        if (!m.emissive || m.name.startsWith('emissive_')) return;
        if (on) { m.emissive.copy(h.tone === 'amber' ? AMBER : CYAN); m.emissiveIntensity = 0.16; }
        else { m.emissive.copy(m.userData.base); m.emissiveIntensity = m.userData.baseI; }
      });
    },
    select(k, fromKeyboard) {
      if (this.active === k) { this.close(true); return; }
      if (this.active) this.highlight(this.active, false);
      this.active = k; this.highlight(k, true);
      const h = HOT[k], p = this.panel;
      this.buttons.forEach(b => b.setAttribute('aria-expanded', String(b.dataset.hotspot === k)));
      p.dataset.tone = h.tone;
      p.querySelector('#hp-kicker').textContent = h.kicker;
      p.querySelector('#hp-title').textContent = h.title;
      p.querySelector('#hp-body').textContent = h.body;
      const a = p.querySelector('#hp-link'); a.href = h.href; a.textContent = h.link;
      p.hidden = false;
      if (fromKeyboard) p.querySelector('#hp-title').focus();
    },
    close(restore) {
      if (!this.active) return;
      const was = this.active;
      this.highlight(was, false); this.active = null;
      this.buttons.forEach(b => b.setAttribute('aria-expanded', 'false'));
      this.panel.hidden = true;
      if (restore) this.buttons.find(b => b.dataset.hotspot === was)?.focus();
    },
    // called every frame after rendering
    place(camera, visible) {
      if (!this.ready) return;
      const show = visible && this.heroIn && !narrow;
      if (show !== this.shown) {
        this.shown = show; this.wrap.hidden = !show;
        if (!show) this.close(false);
      }
      if (!show) return;
      const w = canvas.clientWidth, h = canvas.clientHeight, v = new THREE.Vector3();
      this.buttons.forEach(b => {
        const a = anchors[b.dataset.hotspot]; if (!a) return;
        a.getWorldPosition(v).project(camera);
        const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
        b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        b.dataset.hidden = String(x < 24 || x > innerWidth - 24 || y < 70 || y > innerHeight - 24);
      });
    },
    // clicking the 3D object itself opens the same panel
    pick(e, camera) {
      if (!this.shown || !root) return;
      const r = canvas.getBoundingClientRect(), ndc = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      const ray = new THREE.Raycaster(); ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObject(root, true)[0]; if (!hit) return;
      let o = hit.object; while (o && o.parent !== root) o = o.parent;
      const k = o && NODE_TO_KEY[o.name]; if (k) this.select(k, false);
    },
  };
  S0.hud = hud;
}

// =====================================================================
// SET 1 · Tombstone fixture on a horizontal machining center pallet
// =====================================================================
const S1 = makeSet({ fov: 38, target: [0, 0.62, 0], dist: 2.3, yaw: -0.55, pitch: 0.12, exposure: 0.85 });
S1.shift = 0.24;
{
  const { scene } = S1;
  scene.background = new THREE.Color('#2b2a28');
  const castIron = new THREE.MeshPhysicalMaterial({ color: '#3d5566', metalness: 0.15, roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  const alu = new THREE.MeshPhysicalMaterial({ color: '#e8eaec', metalness: 0.85, roughness: 0.34, anisotropy: 0.6, envMapIntensity: 1.6 });
  const base = new THREE.Group(); scene.add(base);
  const pallet = new THREE.Mesh(new THREE.BoxGeometry(0.63, 0.06, 0.63), brushedSteel('#8d9399', 0.42)); pallet.position.y = 0.33; base.add(pallet);
  for (let i = -2; i <= 2; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.004, 0.63), blackOxide); s.position.set(i * 0.11, 0.361, 0); base.add(s); }
  const rotary = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.3, 64), castIron); rotary.position.y = 0.15; base.add(rotary);
  const tomb = new THREE.Group(); tomb.position.y = 0.36; base.add(tomb);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.62, 0.26), castIron); body.position.y = 0.31; tomb.add(body);
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.42), castIron); foot.position.y = 0.025; tomb.add(foot);
  const partG = new THREE.BoxGeometry(0.075, 0.09, 0.045);
  const pocketG = new THREE.CylinderGeometry(0.018, 0.018, 0.006, 32);
  const clampG = new THREE.BoxGeometry(0.03, 0.016, 0.05);
  const boltG = new THREE.CylinderGeometry(0.006, 0.006, 0.05, 12);
  for (let f = 0; f < 4; f++) {
    const face = new THREE.Group(); face.rotation.y = f * Math.PI / 2; tomb.add(face);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
      const y = 0.13 + r * 0.135, x = c ? 0.055 : -0.055;
      const p = new THREE.Mesh(partG, alu); p.position.set(x, y, 0.1525); face.add(p);
      const pk = new THREE.Mesh(pocketG, blackOxide); pk.rotation.x = Math.PI / 2; pk.position.set(x, y, 0.1755); face.add(pk);
      const cl = new THREE.Mesh(clampG, blackOxide); cl.position.set(x, y + 0.055, 0.165); face.add(cl);
      const b = new THREE.Mesh(boltG, blackOxide); b.position.set(x, y + 0.055, 0.17); b.rotation.x = Math.PI / 2; face.add(b);
    }
  }
  base.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const spindle = new THREE.Group();
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.5, 48), new THREE.MeshPhysicalMaterial({ color: '#4a4f56', metalness: 0.4, roughness: 0.45, clearcoat: 0.4 })); head.rotation.x = Math.PI / 2; head.position.z = 0.45; spindle.add(head);
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.12, 48), brushedSteel('#9ea4aa', 0.3)); nose.rotation.x = Math.PI / 2; nose.position.z = 0.15; spindle.add(nose);
  const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.1, 32), brushedSteel('#c8ccd0', 0.2)); holder.rotation.x = Math.PI / 2; holder.position.z = 0.05; spindle.add(holder);
  const tool = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 16), new THREE.MeshPhysicalMaterial({ color: '#c9a64a', metalness: 1, roughness: 0.25 })); tool.rotation.x = Math.PI / 2; tool.position.z = -0.03; spindle.add(tool);
  spindle.traverse(o => { if (o.isMesh) o.castShadow = true; });
  spindle.position.set(0.055, 0.36 + 0.13 + 2 * 0.135, 0.42);
  scene.add(spindle);
  const sun = new THREE.DirectionalLight('#fff4e6', 1.6); sun.position.set(1.5, 4, 1.2); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2, near: 0.5, far: 8 }); sun.shadow.radius = 4; sun.shadow.bias = -0.0003;
  scene.add(sun);
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.ShadowMaterial({ opacity: 0.45 }));
  catcher.rotation.x = -Math.PI / 2; catcher.position.y = 0.002; catcher.receiveShadow = true; scene.add(catcher);

  let idx = 0, from = 0, k = 1, timer = 0;
  S1.update = (dt) => {
    timer += reduce ? 0 : dt;
    if (timer > 3) { timer = 0; from = idx; idx += Math.PI / 2; k = 0; }
    k = Math.min(1, k + dt * 1.2);
    const e = k < 0.5 ? 4 * k ** 3 : 1 - Math.pow(-2 * k + 2, 3) / 2;
    tomb.rotation.y = from + (idx - from) * e;
    const cut = k >= 1 ? Math.sin(Math.min(1, timer / 2.4) * Math.PI) : 0;
    spindle.position.z = 0.42 - cut * 0.24;
    tool.rotation.y += dt * 40 * cut;
  };
  S1.load = () => Promise.all([
    loadEnv('assets/hdr/machine-shop.hdr', S1),
    loadBackground('assets/hdr/machine-shop-bg.jpg').then(bg => {
      const sky = new GroundedSkybox(bg, 1.7, 22, 96); sky.position.y = 1.7 - 0.001; scene.add(sky);
      scene.background = null;
    }),
  ]);
}

// =====================================================================
// SET 2 · Baja SAE car 51 on a dirt road
// =====================================================================
const S2 = makeSet({ fov: 32, target: [0, 0.74, 0], dist: 5.4, yaw: 0.75, pitch: 0.08, exposure: 0.9 });
S2.shift = 0.22;
{
  const { scene } = S2;
  scene.background = new THREE.Color('#8a6a4a');
  const car = new THREE.Group(); scene.add(car);
  const powder = new THREE.MeshPhysicalMaterial({ color: '#1f5bd1', metalness: 0.2, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.2 });
  const gold = new THREE.MeshPhysicalMaterial({ color: '#d7a63e', metalness: 1, roughness: 0.45 });
  const silver = new THREE.MeshPhysicalMaterial({ color: '#b4b8bd', metalness: 0, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.4 }); // painted A-arms
  const red = new THREE.MeshPhysicalMaterial({ color: '#c3221a', roughness: 0.35, clearcoat: 0.8 });
  const panel = new THREE.MeshPhysicalMaterial({ color: '#0f0f10', roughness: 0.6, clearcoat: 0.4 });
  const tube = (a, b, r = 0.0127, mat = powder) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 14), mat);
    mesh.position.copy(A).add(B).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    car.add(mesh); return mesh;
  };
  // The frame itself is the team's 2019 SolidWorks chassis (assets/models/baja-chassis.glb), loaded in S2.load.
  // In car space: nose toward +z, main roll hoop at z ≈ −0.40, lower rails at y ≈ 0.28. Everything below mounts to real tubes.
  const floorPan = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.006, 1.25), panel); floorPan.position.set(0, 0.29, 0.27); car.add(floorPan);
  const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.4), panel); seatBase.position.set(0, 0.34, -0.12); car.add(seatBase);
  const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.05), panel); seatBack.position.set(0, 0.66, -0.31); seatBack.rotation.x = -0.18; car.add(seatBack);
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.85), new THREE.MeshPhysicalMaterial({ color: '#d7dade', metalness: 0.9, roughness: 0.35, side: THREE.DoubleSide }));
  fw.position.set(0, 0.78, -0.43); car.add(fw);
  const wheelS = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.014, 12, 40), panel); wheelS.position.set(0, 0.86, 0.22); wheelS.rotation.x = 1.2; car.add(wheelS);
  tube([0, 0.86, 0.22], [0, 0.6, 0.66], 0.01, silver);
  const finMat = new THREE.MeshPhysicalMaterial({ color: '#8a8e93', metalness: 0.7, roughness: 0.45 });
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.22), new THREE.MeshPhysicalMaterial({ color: '#6e7277', metalness: 0.6, roughness: 0.5 })); block.position.set(0.02, 0.7, -0.7); car.add(block);
  for (let i = 0; i < 7; i++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.008, 0.18), finMat); fin.position.set(0.02, 0.85 + i * 0.02, -0.7); car.add(fin); }
  const filter = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.09, 32), panel); filter.rotation.z = Math.PI / 2; filter.position.set(0.2, 0.78, -0.7); car.add(filter);
  const cvt = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 40), red); cvt.rotation.z = Math.PI / 2; cvt.position.set(-0.2, 0.68, -0.74); car.add(cvt);
  const plate = document.createElement('canvas'); plate.width = 512; plate.height = 384;
  const p = plate.getContext('2d'); p.fillStyle = '#0d0d0d'; p.fillRect(0, 0, 512, 384);
  p.fillStyle = '#e8e8e8'; p.font = '700 300px Arial, Helvetica, sans-serif'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText('51', 256, 205);
  const tex = new THREE.CanvasTexture(plate); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const num = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.225), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.45, clearcoat: 0.6 }));
  num.position.set(0, 0.62, 0.975); num.rotation.x = -0.2; car.add(num);

  // The wheels are Blender models (assets/models/baja-tyre.glb, baja-rim.glb), filled in by S2.load: a 23x8-12 knobby
  // with alternating long and short chevron lugs on a 12" aluminium wheel with four windows, 4/110 studs and lug nuts.
  // The wheel's centre disc sits on the +x face, so left wheels are mirrored to put it outboard.
  function tyre(side) { const g = new THREE.Group(); g.scale.x = side; return g; }
  function coil(len, r = 0.035, turns = 7) {
    const pts = []; for (let i = 0; i <= turns * 24; i++) { const t = i / (turns * 24); pts.push(new THREE.Vector3(Math.cos(t * turns * Math.PI * 2) * r, t * len, Math.sin(t * turns * Math.PI * 2) * r)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 24, 0.006, 8);
  }
  const corners = [];
  // [hub x, hub z, lower-arm pivot on the frame, upper-arm pivot, shock top]; lower arms have a second leg 0.2 m inboard along z
  [[-0.66, 0.72, [-0.17, 0.3, 0.8], [-0.17, 0.55, 0.72], [-0.17, 0.98, 0.7]], [0.66, 0.72, [0.17, 0.3, 0.8], [0.17, 0.55, 0.72], [0.17, 0.98, 0.7]],
   [-0.64, -0.78, [-0.09, 0.29, -0.78], [-0.11, 0.53, -0.78], [-0.37, 0.72, -0.7]], [0.64, -0.78, [0.09, 0.29, -0.78], [0.11, 0.53, -0.78], [0.37, 0.72, -0.7]]].forEach(([x, z, lo, up, st]) => {
    const sd = Math.sign(x), w = tyre(sd); w.position.set(x, 0.29, z); car.add(w);
    corners.push({ x, z, sd, w });
    // arms end at the knuckle's ball-joint holes, 0.08 m inboard of the wheel centre and ±0.1 m from the axle
    const kx = x - sd * 0.08, lowIn = [kx, 0.2, z];
    tube(lo, lowIn, 0.011, silver); tube([lo[0], lo[1], lo[2] + (z > 0 ? -0.2 : 0.2)], lowIn, 0.011, silver);
    tube(up, [kx, 0.39, z], 0.011, silver);
    const top = new THREE.Vector3(...st), bot = new THREE.Vector3(x * 0.72, 0.36, z);
    const len = top.distanceTo(bot);
    const shock = new THREE.Group();
    const bodyS = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len * 0.6, 20), gold); bodyS.position.y = len * 0.7; shock.add(bodyS);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, len, 12), silver); rod.position.y = len / 2; shock.add(rod);
    const spring = new THREE.Mesh(coil(len * 0.75), red); spring.position.y = len * 0.12; shock.add(spring);
    shock.position.copy(bot); shock.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(bot).normalize());
    car.add(shock);
  });
  car.traverse(o => { if (o.isMesh || o.isInstancedMesh) { o.castShadow = true; o.receiveShadow = true; } });

  const sun = new THREE.DirectionalLight('#ffe2bf', 2.6);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 0.5, far: 30 }); sun.shadow.radius = 3; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.01;
  // the low sun in aarfontein_dirt_road sits at u≈0.6, about 11° up
  const az = 0.1 * Math.PI * 2, el = THREE.MathUtils.degToRad(11);
  sun.position.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).multiplyScalar(12);
  scene.add(sun, sun.target);
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.6 }));
  catcher.rotation.x = -Math.PI / 2; catcher.position.y = 0.002; catcher.receiveShadow = true; scene.add(catcher);
  S2.update = (dt, t) => { car.position.y = reduce ? 0 : Math.sin(t * 2.2) * 0.003; };
  // ambient occlusion baked in Blender (Cycles, 0.12 m reach) onto each model's own UVs; glTF UVs are not flipped
  S2.load = () => Promise.all([
    loadEnv('assets/hdr/dirt-road.hdr', S2),
    Promise.all([gltf.loadAsync('assets/models/baja-chassis.glb'), loadAO('assets/models/baja-chassis-ao.webp')]).then(([g, ao]) => {
      const frame = g.scene;
      // the frame plus 122 TIG weld beads at the tube joints, found from the CAD tube axes and baked into the same AO
      const framePowder = powder.clone(); framePowder.aoMap = ao; framePowder.aoMapIntensity = 1;
      // SolidWorks axes: x along the car (nose at −x), y up from the lower rails; turn it nose-forward and lift to ride height
      frame.rotation.y = Math.PI / 2; frame.position.set(0, 0.28, -0.33);
      frame.traverse(o => { if (o.isMesh) { o.material = framePowder; o.castShadow = true; o.receiveShadow = true; } });
      car.add(frame);
    }),
    // the team's own upright (left_rear_knuckle.SLDPRT, the knuckle from the published paper) and brake disc at every wheel.
    // In the files the axle runs along z with the hub flange at z = 0; turn that flange outboard.
    Promise.all([gltf.loadAsync('assets/models/baja-knuckle.glb'), gltf.loadAsync('assets/models/baja-disc.glb'),
      loadAO('assets/models/baja-knuckle-ao.webp'), loadAO('assets/models/baja-disc-ao.webp')]).then(([k, d, kAO, dAO]) => {
      // plain (isotropic) metals: the Blender UVs are packed islands with no common grain direction, so brushed anisotropy would streak at random
      const alu7075 = new THREE.MeshPhysicalMaterial({ color: '#c9ccd0', metalness: 0.9, roughness: 0.35, aoMap: kAO });
      const discSteel = new THREE.MeshPhysicalMaterial({ color: '#a9adb2', metalness: 1, roughness: 0.3, aoMap: dAO });
      for (const { x, z, sd } of corners) {
        const knuckle = k.scene.clone(), disc = d.scene.clone();
        knuckle.traverse(o => { if (o.isMesh) { o.material = alu7075; o.castShadow = true; } });
        disc.traverse(o => { if (o.isMesh) { o.material = discSteel; o.castShadow = true; } });
        knuckle.rotation.y = disc.rotation.y = -sd * Math.PI / 2;
        knuckle.position.set(x - sd * 0.03, 0.29, z);
        disc.position.set(x - sd * 0.012, 0.29, z);
        car.add(knuckle, disc);
      }
    }),
    Promise.all([gltf.loadAsync('assets/models/baja-tyre.glb'), gltf.loadAsync('assets/models/baja-rim.glb'),
      loadAO('assets/models/baja-tyre-ao.webp'), loadAO('assets/models/baja-rim-ao.webp')]).then(([t, r, tAO, rAO]) => {
      const tyreRubber = new THREE.MeshStandardMaterial({ color: '#161616', roughness: 0.9, metalness: 0, aoMap: tAO });
      const rimAlu = new THREE.MeshPhysicalMaterial({ color: '#c3c6ca', metalness: 0.9, roughness: 0.32, aoMap: rAO });
      for (const { w } of corners) {
        const ty = t.scene.clone(), ri = r.scene.clone();
        ty.traverse(o => { if (o.isMesh) { o.material = tyreRubber; o.castShadow = o.receiveShadow = true; } });
        ri.traverse(o => { if (o.isMesh) { o.material = rimAlu; o.castShadow = o.receiveShadow = true; } });
        w.add(ty, ri);
      }
    }),
    loadBackground('assets/hdr/dirt-road-bg.jpg').then(bg => {
      const sky = new GroundedSkybox(bg, 1.6, 40, 96); sky.position.y = 1.6 - 0.001; scene.add(sky);
      scene.background = null;
    }),
  ]);
}

// =====================================================================
// SET 3 · Pentaview: 1,189 chapters as stars, cross-references as light
// =====================================================================
const S3 = makeSet({ fov: 35, dist: 9.5, pitch: 0.15 });
{
  const { scene } = S3;
  scene.background = new THREE.Color('#07040f');
  const globe = new THREE.Group(); globe.rotation.z = 0.35; scene.add(globe);
  const R = 2.6, N = 1189, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), pts = [];
  const rnd = mulberry(7);
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
    const v = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(R); pts.push(v); v.toArray(pos, i * 3);
    const hot = rnd() < 0.22;
    new THREE.Color(hot ? '#ffc36a' : '#fff1d6').multiplyScalar(hot ? 3.2 : 1.6 + rnd()).toArray(col, i * 3);   // HDR: bloom catches the bright ones
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 64;
  const c = dot.getContext('2d'), gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 64, 64);
  const sprite = new THREE.CanvasTexture(dot);
  globe.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.11, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  const lineMat = new THREE.LineBasicMaterial({ color: new THREE.Color('#ffb54a').multiplyScalar(0.9), transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let k = 0; k < 220; k++) {
    const a = pts[Math.floor(rnd() * N)], b = pts[Math.floor(rnd() * N)];
    if (a.distanceTo(b) < 1) continue;
    const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(R * (1.12 + rnd() * 0.4));
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(40)), lineMat));
  }
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 64, 48), new THREE.MeshBasicMaterial({ color: '#05030b', transparent: true, opacity: 0.6 })));
  const M = 4000, sp = new Float32Array(M * 3);
  for (let i = 0; i < M; i++) new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().multiplyScalar(60 + rnd() * 40).toArray(sp, i * 3);
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(fg, new THREE.PointsMaterial({ size: 0.22, map: sprite, color: new THREE.Color('#cfd8ff').multiplyScalar(1.2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  S3.update = (dt) => { globe.rotation.y += reduce ? 0 : dt * 0.08; };
}

// =====================================================================
// SET 4 · Sea at sunset → night: sky, ocean, cliff, sailboat, plane
// =====================================================================
const S4 = makeSet({ fov: 34, near: 0.5, far: 15000, target: [0, 7, -40], dist: 70, yaw: -0.25, pitch: 0.06, exposure: 0.75, minPitch: 0.02, maxPitch: 0.25 });
let sunsetT = 0; // 0 sunset, 1 night
{
  const { scene } = S4;
  const sky = new Sky(); sky.scale.setScalar(10000);
  const su = sky.material.uniforms;
  su.turbidity.value = 4; su.rayleigh.value = 2.0; su.mieCoefficient.value = 0.004; su.mieDirectionalG.value = 0.86;
  scene.add(sky);
  const skyScene = new THREE.Scene(); const skyClone = new THREE.Mesh(sky.geometry, sky.material); skyClone.scale.setScalar(10000); skyScene.add(skyClone);
  const cubeRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cubeCam = new THREE.CubeCamera(1, 20000, cubeRT);
  const sunDir = new THREE.Vector3();
  const sunLight = new THREE.DirectionalLight('#ffb27a', 2.2); scene.add(sunLight, sunLight.target);
  sunLight.castShadow = true; sunLight.shadow.mapSize.set(1024, 1024);
  Object.assign(sunLight.shadow.camera, { left: -80, right: 80, top: 60, bottom: -20, near: 1, far: 600 });
  sunLight.target.position.set(0, 0, -70);

  const waves = createWaves({ direction: 1.0 });
  waves.setSeaState(0.55);
  let ocean = null, reflection = null, envRT = null;
  const baseSun = new THREE.Vector3(3.6, 1.9, 0.95), baseAmb = new THREE.Vector3(0.2, 0.15, 0.24);
  // the haze samples the same sky cube, so the water meets the sky with no line
  const HAZE = 'uniform samplerCube uHazeCube;\nvec3 oceanHaze(vec3 d){ return textureLod(uHazeCube, normalize(vec3(d.x, max(d.y, 0.035), d.z)), 3.0).rgb; }';
  const hazeUniforms = { uHazeCube: { value: cubeRT.texture } };

  function setSun(elevDeg, azDeg = 128) {
    sunDir.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - elevDeg), THREE.MathUtils.degToRad(azDeg));
    su.sunPosition.value.copy(sunDir);
    sunLight.position.copy(sunDir).multiplyScalar(300).add(sunLight.target.position);
    const day = THREE.MathUtils.clamp((elevDeg + 4) / 10, 0, 1);
    sunLight.intensity = 2.4 * day;
    if (ocean) {
      ocean.uniforms.uSunDir.value.copy(sunDir);
      ocean.uniforms.uSunColor.value.copy(baseSun).multiplyScalar(day);
      ocean.uniforms.uAmbient.value.copy(baseAmb).multiplyScalar(0.12 + 0.88 * day);
    }
  }
  let lastKey = -1;
  function refreshSky(force) {
    // The sky cube (what the water reflects) follows the sun in 16 steps; the lighting
    // environment is built once and dimmed, because rebuilding it per step stalls the frame.
    const key = Math.round(sunsetT * 16);
    if (!force && key === lastKey) return;
    lastKey = key;
    cubeCam.update(renderer, skyScene);
    if (!envRT) { envRT = pmrem.fromCubemap(cubeRT.texture); scene.environment = envRT.texture; }
    scene.environmentIntensity = 1 - 0.85 * sunsetT;
  }

  // beach catamaran (about 5 m, like the one in the sailing photo), sail in its blue, green and yellow
  const boat = new THREE.Group(); scene.add(boat);
  {
    function hullGeo(L, B, D) {
      const st = 28, sec = 12, pos = [], idx = [];
      for (let i = 0; i <= st; i++) {
        const t = i / st, z = -L / 2 + t * L;
        const half = B * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08)), 0.55);
        const sheer = 0.55 + 0.12 * Math.pow(t, 2.5);
        for (let j = 0; j <= sec; j++) {
          const ang = (j / sec) * Math.PI;
          pos.push(-Math.cos(ang) * half, sheer - Math.sin(ang) * D * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.1))), z);
        }
      }
      for (let i = 0; i < st; i++) for (let j = 0; j < sec; j++) { const p = i * (sec + 1) + j, q = p + sec + 1; idx.push(p, q, p + 1, q, q + 1, p + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      return g;
    }
    const gel = new THREE.MeshPhysicalMaterial({ color: '#f3f3f1', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, side: THREE.DoubleSide });
    const hg = hullGeo(5.0, 0.24, 0.55);
    const hullL = new THREE.Mesh(hg, gel); hullL.position.x = -1.15;
    const hullR = new THREE.Mesh(hg, gel); hullR.position.x = 1.15;
    const tramp = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.3), new THREE.MeshStandardMaterial({ color: '#1f6e74', roughness: 0.8, side: THREE.DoubleSide }));
    tramp.rotation.x = -Math.PI / 2; tramp.position.set(0, 0.6, -0.4);
    const black = new THREE.MeshPhysicalMaterial({ color: '#16171a', metalness: 0.5, roughness: 0.4 });
    const beamF = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 12), black); beamF.rotation.z = Math.PI / 2; beamF.position.set(0, 0.62, 0.75);
    const beamR = beamF.clone(); beamR.position.z = -1.55;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 8.2, 14), black); mast.position.set(0, 4.7, 0.75);
    // sail cloth: blue luff, green, yellow leech, clear window low in the middle
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512;
    const g2 = cv.getContext('2d');
    const grad = g2.createLinearGradient(0, 0, 256, 0);
    grad.addColorStop(0, '#2e7fd4'); grad.addColorStop(0.5, '#2e7fd4'); grad.addColorStop(0.56, '#7cc440'); grad.addColorStop(0.76, '#7cc440'); grad.addColorStop(0.8, '#f2d633'); grad.addColorStop(1, '#f2d633');
    g2.fillStyle = grad; g2.fillRect(0, 0, 256, 512);
    g2.fillStyle = 'rgba(235,240,245,.85)'; g2.fillRect(70, 300, 70, 110);
    g2.strokeStyle = 'rgba(0,0,0,.18)'; g2.lineWidth = 2; for (let y = 40; y < 512; y += 70) { g2.beginPath(); g2.moveTo(0, y); g2.lineTo(256, y + 20); g2.stroke(); }
    const sailTex = new THREE.CanvasTexture(cv); sailTex.colorSpace = THREE.SRGBColorSpace; sailTex.anisotropy = 4;
    function sail(tack, head, clew, camber, map) {
      const grid = new THREE.PlaneGeometry(1, 1, 18, 30), P = grid.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const u = P.getX(i) + 0.5, v = P.getY(i) + 0.5, uu = u * (1 - v);
        const y = tack[1] + (head[1] - tack[1]) * v + (clew[1] - tack[1]) * uu;
        const z = tack[0] + (head[0] - tack[0]) * v + (clew[0] - tack[0]) * uu;
        P.setXYZ(i, Math.sin(Math.PI * u) * camber * (1 - v * 0.6), y, z);
      }
      grid.computeVertexNormals();
      return new THREE.Mesh(grid, new THREE.MeshPhysicalMaterial({ map, color: '#ffffff', roughness: 0.75, sheen: 0.4, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide }));
    }
    const main = sail([0.7, 0.85], [0.7, 8.7], [-1.75, 0.9], 0.35, sailTex);
    const jib = sail([2.4, 0.75], [0.78, 6.6], [0.5, 0.8], 0.25, sailTex);
    boat.add(hullL, hullR, tramp, beamF, beamR, mast, main, jib);
    boat.traverse(o => { if (o.isMesh) { o.castShadow = true; o.layers.enable(1); } });
  }
  // a high-wing four-seater on a wide circuit, nav lights on
  const plane = new THREE.Group(); scene.add(plane);
  {
    const white = new THREE.MeshPhysicalMaterial({ color: '#f2f2f0', roughness: 0.35, clearcoat: 0.7 });
    const prof = [[0, -3.8], [0.35, -3.4], [0.55, -1.5], [0.6, 0.6], [0.55, 1.6], [0.42, 2.6], [0.1, 3.4], [0, 3.6]].map(([r, y]) => new THREE.Vector2(r, y));
    const fus = new THREE.Mesh(new THREE.LatheGeometry(prof, 20), white); fus.rotation.x = Math.PI / 2;
    const wing = new THREE.Mesh(new THREE.BoxGeometry(11, 0.12, 1.5), white); wing.position.set(0, 0.62, 1.0);
    const hs = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.08, 0.9), white); hs.position.set(0, 0.25, -3.3);
    const vs = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 1.1), white); vs.position.set(0, 0.95, -3.3);
    const lamp = (c, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
    const navR = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), lamp('#ff2a1a', 30)); navR.position.set(-5.5, 0.62, 1.0);
    const navG = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), lamp('#1aff6a', 30)); navG.position.set(5.5, 0.62, 1.0);
    const strobe = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), lamp('#ffffff', 60)); strobe.position.set(0, 1.7, -3.6);
    plane.add(fus, wing, hs, vs, navR, navG, strobe);
    plane.userData.strobe = strobe;
  }
  const rocks = new THREE.Group(); scene.add(rocks);

  S4.load = async () => {
    setSun(3.5);
    refreshSky(true);
    ocean = createOcean(THREE, {
      waves, detailTexture: bakeOceanDetail(THREE, renderer), skyCube: cubeRT.texture, sunDirection: sunDir,
      hazeGLSL: HAZE, hazeUniforms, sunColor: baseSun.clone(), ambient: baseAmb.clone(),
      geometry: small ? createOceanGeometry(THREE, { rings: 150, segments: 256 }) : undefined,
    });
    scene.add(ocean.mesh);
    reflection = createPlanarReflection(THREE, renderer, { layer: 1, resolutionScale: small ? 0.25 : 0.5 });
    ocean.setReflection(reflection);
    S4.resize(innerWidth, innerHeight);
    setSun(3.5);
    const [cliff, boulder] = await Promise.all([gltf.loadAsync('assets/models/cliff.glb'), gltf.loadAsync('assets/models/boulder.glb')]);
    const c1 = cliff.scene; c1.scale.setScalar(2.4); c1.position.set(-28, -2.2, -95); c1.rotation.y = 0.35; rocks.add(c1);
    const c2 = cliff.scene.clone(); c2.scale.setScalar(1.6); c2.position.set(30, -2.0, -130); c2.rotation.y = -0.6; rocks.add(c2);
    [[-6, -60, 4.5, 0.3], [10, -72, 3.2, 1.7], [-40, -70, 5, 2.2], [3, -58, 2.2, 0.9]].forEach(([x, z, s, r]) => {
      const b = boulder.scene.clone(); b.scale.setScalar(s); b.position.set(x, -1.2, z); b.rotation.y = r; rocks.add(b);
    });
    rocks.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.layers.enable(1); } });
  };
  S4.resize = (w, h) => { if (reflection) reflection.setSize(w * renderer.getPixelRatio(), h * renderer.getPixelRatio()); };
  S4.update = (dt, t, cam) => {
    if (!ocean) return;
    setSun(THREE.MathUtils.lerp(5, -5, sunsetT));
    S4.exposure = THREE.MathUtils.lerp(0.75, 1.5, sunsetT);
    refreshSky(false);
    waves.update(reduce ? 0 : dt);
    // a broad reach back and forth across the bay; heeled so the windward hull flies
    const a = reduce ? 0.6 : t * 0.03 + 0.6;
    const bx = Math.sin(a) * 7 - 1, bz = -24 + Math.cos(a * 0.7) * 3;
    const heading = Math.atan2(Math.cos(a) * 7, -Math.sin(a * 0.7) * 2.1);
    const h0 = waves.height(bx, bz), hf = waves.height(bx + Math.sin(heading) * 2.5, bz + Math.cos(heading) * 2.5);
    boat.position.set(bx, h0 - 0.35, bz);
    boat.rotation.set(-Math.atan2(hf - h0, 2.5) * 0.8, heading, (Math.cos(a) > 0 ? 1 : -1) * 0.2, 'YXZ');
    const pa = reduce ? 1 : t * 0.05 + 1;
    plane.position.set(Math.cos(pa) * 110 + 20, 34 + Math.sin(t * 0.3) * 1.5, -230 + Math.sin(pa) * 60);
    plane.rotation.set(0, Math.atan2(-Math.sin(pa) * 110, Math.cos(pa) * 60), 0.28, 'YXZ');
    plane.userData.strobe.visible = (t % 1.2) < 0.08;
    ocean.update({ time: t, camera: cam });
    reflection.render(scene, cam);
  };
}

const SETS = [S0, S1, S2, S3, S4];
const stageToSet = s => Math.min(4, s);

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// =====================================================================
// Render targets, crossfade, bloom, tone mapping
// =====================================================================
// MSAA on half-float targets needs EXT_color_buffer_float; without it (or in software GL) skip MSAA rather than band the skies
const msaa = renderer.extensions.has('EXT_color_buffer_float') && !/SwiftShader|llvmpipe/i.test(renderer.getContext().getParameter(renderer.getContext().getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? 0x1F01) || '');
const rtOpts = { type: THREE.HalfFloatType, samples: msaa && !small && !/nomsaa/.test(location.search) ? 4 : 0, depthBuffer: true };
const rtA = new THREE.WebGLRenderTarget(1, 1, rtOpts), rtB = new THREE.WebGLRenderTarget(1, 1, rtOpts);
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }));
const mix = new ShaderPass({
  uniforms: { tA: { value: null }, tB: { value: null }, uMix: { value: 0 }, eA: { value: 1 }, eB: { value: 1 }, uTime: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `uniform sampler2D tA, tB; uniform float uMix, eA, eB, uTime; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime) * 43758.5453); }
    void main(){
      vec3 c = mix(texture2D(tA, vUv).rgb * eA, texture2D(tB, vUv).rgb * eB, uMix);
      vec2 q = vUv - .5; c *= 1. - dot(q, q) * .55;      // lens vignette
      c += (h(vUv * 911.) - .5) * .01;                  // very light film grain
      gl_FragColor = vec4(max(c, 0.), 1.);
    }`,
});
composer.addPass(mix);
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.3, 0.5, 1.6);
if (!small && !/nobloom/.test(location.search)) composer.addPass(bloom);
composer.addPass(new OutputPass());

// =====================================================================
// Scroll, pointer, drag-to-orbit, layout
// =====================================================================
const sections = Array.from(document.querySelectorAll('[data-stage]'));
let stageF = 0, stageTarget = 0, narrow = false;
function smooth(t) { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }
function measure() {
  const mid = innerHeight * 0.5;
  for (let i = 0; i < sections.length; i++) {
    const r = sections[i].getBoundingClientRect();
    if (r.top <= mid && r.bottom > mid) {
      const s = +sections[i].dataset.stage, next = sections[i + 1] ? +sections[i + 1].dataset.stage : s;
      stageTarget = s + (next - s) * (next !== s ? smooth(((mid - r.top) / r.height - 0.55) / 0.45) : 0);
      return;
    }
  }
  stageTarget = sections[0].getBoundingClientRect().top > mid ? 0 : 5;
}
const pointer = new THREE.Vector2(), tilt = new THREE.Vector2();
window.addEventListener('pointermove', e => pointer.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), { passive: true });
let dragging = false, lastX = 0, lastY = 0, orbitVel = 0;
window.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' || e.button !== 0) return;
  if (e.target.closest('a, button, input, .fretboard, .card, .shot, .result, .hobby, .copy')) return;
  dragging = true; lastX = e.clientX; lastY = e.clientY; document.body.style.cursor = 'grabbing';
});
window.addEventListener('pointermove', e => {
  if (!dragging) return;
  const set = SETS[stageToSet(Math.round(stageF))];
  const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
  orbitVel = -dx * 0.005;
  set.yaw += orbitVel;
  set.pitch = THREE.MathUtils.clamp(set.pitch + dy * 0.003, set.minPitch, set.maxPitch);
});
window.addEventListener('pointerup', () => { dragging = false; document.body.style.cursor = ''; });
// a click (not a drag) on a factory object opens its hotspot panel
let downX = 0, downY = 0;
window.addEventListener('pointerdown', e => { downX = e.clientX; downY = e.clientY; }, true);
window.addEventListener('click', e => {
  if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
  if (e.target.closest('a, button, input, summary, .copy, .hotspot-panel, .topbar, .results, .featured')) return;
  S0.hud.pick(e, S0.camera);
});

let lastW = 0, lastH = 0;
function resize() {
  const w = innerWidth;
  // Mobile browsers fire resize when the address bar slides in or out. Rebuilding every
  // render target mid-scroll causes a hitch, so ignore height-only changes there and
  // render at the taller of the two heights (the canvas is 100lvh tall in CSS).
  if (w === lastW && w < 900) { lastH = Math.max(lastH, innerHeight); measure(); return; }
  const h = Math.max(innerHeight, w === lastW ? lastH : 0);
  lastW = w; lastH = h;
  narrow = w < 900;
  renderer.setSize(w, h, false);
  const pr = renderer.getPixelRatio();
  rtA.setSize(w * pr, h * pr); rtB.setSize(w * pr, h * pr);
  composer.setPixelRatio(pr); composer.setSize(w, h);
  SETS.forEach(s => {
    s.camera.aspect = w / h;
    // subject sits right of the text on desktop, above it on phones
    if (narrow) s.camera.setViewOffset(w, h, 0, h * (s.lift ?? 0.16), w, h);
    else s.camera.setViewOffset(w, h, -w * (s.shift ?? 0.2), 0, w, h);
    s.camera.updateProjectionMatrix();
    if (s.resize) s.resize(w, h);
  });
  measure();
}
window.addEventListener('resize', resize);
window.addEventListener('scroll', measure, { passive: true });
resize();
stageF = stageTarget;

function placeCamera(set, dt, active) {
  if (active) {
    if (!dragging) { orbitVel *= 0.92; set.yaw += orbitVel; }
    tilt.x += (pointer.x - tilt.x) * Math.min(1, dt * 2.5);
    tilt.y += (pointer.y - tilt.y) * Math.min(1, dt * 2.5);
  }
  const yaw = set.yaw + tilt.x * 0.12, pitch = THREE.MathUtils.clamp(set.pitch + tilt.y * 0.05, set.minPitch, set.maxPitch);
  const c = set.camera, d = set.dist * (narrow ? (set.narrowScale ?? 1.25) : 1);
  c.position.set(set.target.x + Math.sin(yaw) * Math.cos(pitch) * d, set.target.y + Math.sin(pitch) * d + set.height, set.target.z + Math.cos(yaw) * Math.cos(pitch) * d);
  c.lookAt(set.target);
  c.updateMatrixWorld();
}

// lazy-load: the current set first, the others when the visitor is about two screens away
const loading = new Set();
function ensure(i) {
  const s = SETS[i];
  if (!s || s.loaded || loading.has(i)) return;
  loading.add(i);
  s.load().then(() => prewarm(s)).catch(err => { console.warn('set', i, err); }).then(() => {
    s.loaded = true;
    document.documentElement.classList.add('scene-ready');   // fades the canvas in over the still image
  });
}
const warmRT = new THREE.WebGLRenderTarget(64, 64, { type: THREE.HalfFloatType });
function prewarm(s) {
  const done = () => { placeCamera(s, 0, false); renderer.setRenderTarget(warmRT); renderer.render(s.scene, s.camera); renderer.setRenderTarget(null); };
  return (renderer.compileAsync ? renderer.compileAsync(s.scene, s.camera) : Promise.resolve()).then(done, done);
}
ensure(stageToSet(Math.round(stageF)));
let nearTimer = 0, nearY = scrollY;
function loadNear() {
  nearTimer = 0;
  const moved = Math.abs(scrollY - nearY); nearY = scrollY;
  if (moved > innerHeight) { queueNear(); return; }          // flying past on a nav jump: wait until it settles
  for (const el of sections) {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * 3 && r.bottom > -innerHeight) ensure(stageToSet(+el.dataset.stage));
  }
}
function queueNear() { if (!nearTimer) nearTimer = setTimeout(loadNear, 200); }
window.addEventListener('scroll', queueNear, { passive: true });

// =====================================================================
// Loop
// =====================================================================
const timer = new THREE.Timer();
let running = true;
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { timer.update(); requestAnimationFrame(loop); } });

function renderSet(i, rt, dt, t, active) {
  const s = SETS[i];
  placeCamera(s, dt, active);
  s.update(dt, t, s.camera);
  renderer.setRenderTarget(rt);
  renderer.render(s.scene, s.camera);
  return s.exposure;
}

const maxPR = renderer.getPixelRatio(), minPR = Math.min(maxPR, 0.85);
let frameAvg = 16, sinceScale = 0;
function adapt(rawDt) {
  frameAvg += (rawDt * 1000 - frameAvg) * 0.05;
  sinceScale += rawDt;
  if (sinceScale < 2) return;                       // re-scale at most every 2 s (resizing targets has a cost)
  const pr = renderer.getPixelRatio();
  let next = pr;
  if (frameAvg > 24 && pr > minPR) next = Math.max(minPR, pr - 0.2);
  else if (frameAvg < 13 && pr < maxPR) next = Math.min(maxPR, pr + 0.1);
  if (next !== pr) { renderer.setPixelRatio(next); lastW = 0; resize(); sinceScale = 0; }
}
function loop() {
  if (!running) return;
  timer.update();
  const rawDt = timer.getDelta(), dt = Math.min(0.05, rawDt), t = timer.getElapsed();
  if (!document.hidden && rawDt < 0.5) adapt(rawDt);
  stageF += (stageTarget - stageF) * (reduce ? 1 : Math.min(1, dt * 5));
  sunsetT = THREE.MathUtils.clamp(stageF - 4, 0, 1);
  const f = Math.min(stageF, 4);
  const a = Math.floor(f), b = Math.min(4, a + 1), k = smooth((f - a - 0.15) / 0.7);
  if (Math.abs(stageTarget - stageF) < 0.6) { ensure(a); if (k > 0) ensure(b); }   // not the sets a nav jump only passes
  mix.uniforms.eA.value = renderSet(a, rtA, dt, t, k < 0.5);
  mix.uniforms.tA.value = rtA.texture;
  if (k > 0.001 && b !== a) { mix.uniforms.eB.value = renderSet(b, rtB, dt, t, k >= 0.5); mix.uniforms.tB.value = rtB.texture; }
  else mix.uniforms.tB.value = rtA.texture;
  mix.uniforms.uMix.value = b !== a ? k : 0;
  mix.uniforms.uTime.value = t % 10;
  renderer.setRenderTarget(null);
  composer.render(dt);
  S0.hud.place(S0.camera, S0.loaded && stageF < 0.35);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
