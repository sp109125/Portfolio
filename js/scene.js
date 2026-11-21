/* Prashanth Kathiresan · portfolio · 3D scene
   One Three.js scene behind the page. Each <section data-stage="n"> has a
   model; scrolling moves the camera from one to the next and the sky
   colour drifts through a day. Every model is built from code (no files).

   0 gear that machines itself in   1 tombstone fixture that indexes
   2 Baja car                       3 Pentaview star globe
   4 island: trail, sailboat, plane 5 night sky                          */

import * as THREE from 'three';

const canvas = document.getElementById('scene');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  document.documentElement.classList.add('no-webgl');
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
const STEP = 34;                       // vertical distance between stages

// ---- Sky colours through the day (one per stage) ----
const SKY = ['#17163a', '#0f2d4a', '#5a2416', '#1c1236', '#3d1d3f', '#0b1430'].map(c => new THREE.Color(c));
scene.background = SKY[0].clone();
scene.fog = new THREE.Fog(SKY[0].clone(), 18, 46);

// ---- Lights ----
scene.add(new THREE.HemisphereLight('#d6e2ff', '#3a2a20', 1.4));
const sunLight = new THREE.DirectionalLight('#ffdcae', 2.6);
sunLight.position.set(6, 9, 8);
scene.add(sunLight);
const rim = new THREE.PointLight('#7fb2ff', 40, 30);
scene.add(rim);

// ---- Shared materials ----
const M = {
  steel:  new THREE.MeshStandardMaterial({ color: '#b8c4d0', metalness: 0.75, roughness: 0.32 }),
  dark:   new THREE.MeshStandardMaterial({ color: '#2a3038', metalness: 0.6, roughness: 0.45 }),
  alu:    new THREE.MeshStandardMaterial({ color: '#e6c98a', metalness: 0.8, roughness: 0.28 }),
  rubber: new THREE.MeshStandardMaterial({ color: '#16161a', roughness: 0.9 }),
  blue:   new THREE.MeshStandardMaterial({ color: '#2f6fd6', metalness: 0.4, roughness: 0.4 }),
  red:    new THREE.MeshStandardMaterial({ color: '#d8432f', roughness: 0.5 }),
  gold:   new THREE.MeshStandardMaterial({ color: '#d4a23c', metalness: 0.85, roughness: 0.3 }),
  white:  new THREE.MeshStandardMaterial({ color: '#f1ece2', roughness: 0.7 }),
  sun:    new THREE.MeshBasicMaterial({ color: '#ffc857' }),
};
const flat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true });

const stages = [];
function stage(i, build) {
  const g = new THREE.Group();
  g.userData.base = new THREE.Vector3(0, -i * STEP, 0);
  build(g);
  scene.add(g);
  stages[i] = g;
  return g;
}

// ===================================================================
// 0 · Gear: edges draw in like a toolpath, then it turns
// ===================================================================
let gear, gearEdges, gearEdgeCount = 0;
stage(0, g => {
  const teeth = 22, rO = 2.3, rR = 1.95;
  const s = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2, w = (Math.PI * 2) / teeth;
    const pts = [[a, rR], [a + w * 0.18, rO], [a + w * 0.5, rO], [a + w * 0.68, rR]];
    pts.forEach(([ang, r], k) => {
      const x = Math.cos(ang) * r, y = Math.sin(ang) * r;
      if (i === 0 && k === 0) s.moveTo(x, y); else s.lineTo(x, y);
    });
  }
  s.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.42, 0, Math.PI * 2, true); s.holes.push(hole);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, h = new THREE.Path();
    h.absarc(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0.32, 0, Math.PI * 2, true); s.holes.push(h);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 2, curveSegments: 24 });
  geo.center();
  gear = new THREE.Mesh(geo, M.steel);
  g.add(gear);

  const eg = new THREE.EdgesGeometry(geo, 25);
  gearEdgeCount = eg.attributes.position.count;
  eg.setDrawRange(0, reduce ? gearEdgeCount : 0);
  gearEdges = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: '#ffc857', transparent: true, opacity: 0.9 }));
  gearEdges.scale.setScalar(1.002);
  gear.add(gearEdges);

  // a hub shaft through the middle
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 2.2, 32), M.dark);
  shaft.rotation.x = Math.PI / 2;
  g.add(shaft);
  g.rotation.set(-0.35, 0.55, 0);
});

// ===================================================================
// 1 · Tombstone fixture on a pallet, indexing 90° like an HMC
// ===================================================================
let tomb, spindle;
stage(1, g => {
  const pallet = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.3, 4.2), M.dark);
  pallet.position.y = -2.4; g.add(pallet);
  tomb = new THREE.Group(); g.add(tomb);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 4.2, 1.6), new THREE.MeshStandardMaterial({ color: '#56606c', metalness: 0.7, roughness: 0.38 }));
  tomb.add(body);
  const part = new THREE.CylinderGeometry(0.28, 0.28, 0.36, 24);
  const clamp = new THREE.BoxGeometry(0.16, 0.5, 0.12);
  for (let f = 0; f < 4; f++) {
    const face = new THREE.Group(); face.rotation.y = f * Math.PI / 2; tomb.add(face);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      const p = new THREE.Mesh(part, M.alu);
      p.rotation.x = Math.PI / 2;
      p.position.set(c ? 0.38 : -0.38, 1.25 - r * 1.25, 0.98);
      face.add(p);
      const k = new THREE.Mesh(clamp, M.gold);
      k.position.set(c ? 0.72 : -0.72, 1.25 - r * 1.25, 0.86);
      face.add(k);
    }
  }
  // spindle + tool, which plunges in after each index
  spindle = new THREE.Group();
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.4, 32), M.steel);
  head.rotation.x = Math.PI / 2; spindle.add(head);
  const tool = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.0, 16), M.sun);
  tool.rotation.x = Math.PI / 2; tool.position.z = -1.1; spindle.add(tool);
  spindle.position.set(0.38, 1.25, 3.4);
  g.add(spindle);
  g.rotation.set(0.25, -0.6, 0);
});

// ===================================================================
// 2 · Baja car: blue roll cage, gold arms, red shocks
// ===================================================================
let wheels = [], car;
stage(2, g => {
  car = new THREE.Group(); g.add(car);
  const tube = (a, b, r = 0.06, mat = M.blue) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 10), mat);
    m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    car.add(m); return m;
  };
  // frame nodes (x left/right, y up, z forward)
  const W = 0.55, Wf = 0.32;
  const n = {
    rbl: [-W, 0.35, -1.0], rbr: [W, 0.35, -1.0], rtl: [-W, 1.9, -0.7], rtr: [W, 1.9, -0.7],
    mbl: [-W, 0.35, 0.2], mbr: [W, 0.35, 0.2], mtl: [-W, 1.9, 0.2], mtr: [W, 1.9, 0.2],
    fbl: [-Wf, 0.4, 1.5], fbr: [Wf, 0.4, 1.5], ftl: [-Wf, 1.0, 1.4], ftr: [Wf, 1.0, 1.4],
  };
  [['rbl','rbr'],['rtl','rtr'],['mbl','mbr'],['mtl','mtr'],['fbl','fbr'],['ftl','ftr'],
   ['rbl','rtl'],['rbr','rtr'],['rtl','mtl'],['rtr','mtr'],['rbl','mbl'],['rbr','mbr'],
   ['mbl','fbl'],['mbr','fbr'],['mtl','ftl'],['mtr','ftr'],['fbl','ftl'],['fbr','ftr'],['mbl','mtl'],['mbr','mtr']]
    .forEach(([a, b]) => tube(n[a], n[b]));
  // firewall + seat + number plate
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.5), new THREE.MeshStandardMaterial({ color: '#f1ece2', side: THREE.DoubleSide, roughness: 0.8 }));
  fw.position.set(0, 1.15, -0.86); fw.rotation.x = 0.2; car.add(fw);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.8), M.rubber); seat.position.set(0, 0.5, -0.4); car.add(seat);
  const plate = document.createElement('canvas'); plate.width = 256; plate.height = 192;
  const p = plate.getContext('2d'); p.fillStyle = '#111'; p.fillRect(0, 0, 256, 192);
  p.fillStyle = '#e9e9e9'; p.font = 'bold 150px Arial, sans-serif'; p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillText('51', 128, 104);
  const tex = new THREE.CanvasTexture(plate); tex.colorSpace = THREE.SRGBColorSpace;
  const num = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.46), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));
  num.position.set(0, 0.72, 1.53); num.rotation.x = -0.12; car.add(num);
  // wheels, arms, shocks
  const tyre = new THREE.CylinderGeometry(0.48, 0.48, 0.38, 28);
  const rimG = new THREE.CylinderGeometry(0.26, 0.26, 0.4, 20);
  [[-1.15, 1.25, 'fbl', 'ftl'], [1.15, 1.25, 'fbr', 'ftr'], [-1.15, -0.85, 'rbl', 'rtl'], [1.15, -0.85, 'rbr', 'rtr']].forEach(([x, z, lo, hi]) => {
    const w = new THREE.Group(); w.position.set(x, 0.48, z);
    const t = new THREE.Mesh(tyre, M.rubber); t.rotation.z = Math.PI / 2; w.add(t);
    const rm = new THREE.Mesh(rimG, M.dark); rm.rotation.z = Math.PI / 2; w.add(rm);
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.4), M.steel); w.add(spoke);
    car.add(w); wheels.push(w);
    const hub = [x * 0.82, 0.48, z];
    tube(n[lo], hub, 0.05, M.gold);
    tube([n[lo][0], n[lo][1] + 0.25, n[lo][2]], hub, 0.05, M.gold);
    tube([n[hi][0], n[hi][1] - 0.1, n[hi][2]], [x * 0.7, 0.62, z], 0.075, M.red);
  });
  car.position.y = -0.9;
  g.rotation.set(0.18, -0.6, 0);
  g.scale.setScalar(1.35);
});

// ===================================================================
// 3 · Pentaview: chapters as stars on a globe, cross-references as arcs
// ===================================================================
let globe;
stage(3, g => {
  globe = new THREE.Group(); g.add(globe);
  const R = 2.6, N = 1189;                 // one star per Bible chapter
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), pts = [];
  const gold = new THREE.Color('#ffc857'), pale = new THREE.Color('#fff2d8');
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
    const v = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(R);
    pts.push(v); v.toArray(pos, i * 3);
    (Math.random() < 0.25 ? gold : pale).toArray(col, i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
  globe.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.055, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false })));
  const lineMat = new THREE.LineBasicMaterial({ color: '#ffc857', transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending });
  const rnd = mulberry(7);
  for (let k = 0; k < 170; k++) {
    const a = pts[Math.floor(rnd() * N)], b = pts[Math.floor(rnd() * N)];
    if (a.distanceTo(b) < 1) continue;
    const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(R * (1.15 + rnd() * 0.35));
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(28)), lineMat));
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(R * 0.97, 48, 32), new THREE.MeshBasicMaterial({ color: '#120b26', transparent: true, opacity: 0.55 }));
  globe.add(core);
  g.rotation.z = 0.35;
});

// ===================================================================
// 4 · Island: mountain with a hiking trail, lake with a sailboat, a plane
// ===================================================================
let boat, plane, prop, hiker, trail, navLight;
stage(4, g => {
  const land = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 0.5, 9), flat('#4f7a3a'));
  land.position.y = -1.6; g.add(land);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.2, 48), new THREE.MeshStandardMaterial({ color: '#2b6f9e', roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.92 }));
  water.position.y = -1.75; g.add(water);
  [[0, 1.6, 1.25, 0, 0], [-1.2, 1.0, 0.95, -0.6, 0.5], [1.1, 0.85, 0.8, 0.5, -0.7]].forEach(([x, h, r, z, rot]) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r * 1.4, h * 2, 7), flat('#6b5a4a'));
    m.position.set(x, -1.35 + h, z); m.rotation.y = rot; g.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.5, h * 0.72, 7), flat('#f4f1ea'));
    cap.position.set(x, -1.35 + h * 1.65, z); cap.rotation.y = rot; g.add(cap);
  });
  const rnd = mulberry(3);
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, r = 1.7 + rnd() * 0.8;
    const t = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 6), flat(rnd() < 0.5 ? '#2f5d34' : '#3e7a3f'));
    t.position.set(Math.cos(a) * r, -1.12, Math.sin(a) * r); g.add(t);
  }
  // trail spiralling up the big mountain
  const tp = [];
  for (let i = 0; i <= 80; i++) {
    const t = i / 80, a = t * Math.PI * 4.2 + 0.6, r = 1.65 * (1 - t) + 0.12, y = -1.32 + t * 3.0;
    tp.push(new THREE.Vector3(Math.cos(a) * r, y + 0.03, Math.sin(a) * r));
  }
  trail = new THREE.CatmullRomCurve3(tp);
  const tl = new THREE.Line(new THREE.BufferGeometry().setFromPoints(trail.getPoints(200)), new THREE.LineDashedMaterial({ color: '#ffc857', dashSize: 0.08, gapSize: 0.06 }));
  tl.computeLineDistances(); g.add(tl);
  hiker = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), M.sun); g.add(hiker);
  // sailboat
  boat = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.06, 0.9, 8, 1, false, 0, Math.PI), M.white);
  hull.rotation.set(0, 0, Math.PI / 2); hull.rotation.x = Math.PI; boat.add(hull);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.1, 6), M.dark); mast.position.y = 0.55; boat.add(mast);
  const sailShape = new THREE.Shape(); sailShape.moveTo(0, 0.08); sailShape.lineTo(0, 1.05); sailShape.lineTo(-0.5, 0.08); sailShape.closePath();
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape), new THREE.MeshStandardMaterial({ color: '#fff6e8', side: THREE.DoubleSide, roughness: 0.8 }));
  boat.add(sail);
  const jib = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(0.02, 0.95); s.lineTo(0.42, 0.1); s.lineTo(0.02, 0.1); s.closePath(); return s; })()), new THREE.MeshStandardMaterial({ color: '#ffc857', side: THREE.DoubleSide }));
  boat.add(jib);
  g.add(boat);
  // plane
  plane = new THREE.Group();
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 1.0, 12), M.white); fus.rotation.z = Math.PI / 2; plane.add(fus);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 1.5), M.white); wing.position.set(0.05, 0.1, 0); plane.add(wing);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.5), M.white); tail.position.set(-0.45, 0.02, 0); plane.add(tail);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.02), M.red); fin.position.set(-0.45, 0.13, 0); plane.add(fin);
  prop = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.36, 0.05), M.dark); prop.position.x = 0.52; plane.add(prop);
  navLight = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff4a3d' })); navLight.position.set(0.05, 0.12, -0.76); plane.add(navLight);
  g.add(plane);
  g.rotation.set(0.42, 0, 0);
  g.scale.setScalar(0.85);
});

stage(5, () => {});

// ---- Stars and dust through the whole journey ----
{
  const N = 2200, pos = new Float32Array(N * 3), rnd = mulberry(11);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (rnd() - 0.5) * 60;
    pos[i * 3 + 1] = 12 - rnd() * (STEP * 5 + 30);
    pos[i * 3 + 2] = -6 - rnd() * 30;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#fff6e8', size: 0.07, transparent: true, opacity: 0.7, depthWrite: false, fog: false })));
}

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ===================================================================
// Scroll → stage, pointer → tilt, drag → spin
// ===================================================================
const sections = Array.from(document.querySelectorAll('[data-stage]'));
let stageF = 0, stageTarget = 0;
let narrow = false;

function measure() {
  const mid = window.innerHeight * 0.5;
  // find the section crossing the middle of the screen; blend toward the next stage near its end
  for (let i = 0; i < sections.length; i++) {
    const r = sections[i].getBoundingClientRect();
    if (r.top <= mid && r.bottom > mid) {
      const s = +sections[i].dataset.stage;
      const next = sections[i + 1] ? +sections[i + 1].dataset.stage : s;
      const p = (mid - r.top) / r.height;            // 0..1 through this section
      const blend = next !== s ? smooth(Math.max(0, (p - 0.55) / 0.45)) : 0;
      stageTarget = s + (next - s) * blend;
      return;
    }
  }
  stageTarget = sections[0].getBoundingClientRect().top > mid ? 0 : 5;
}
function smooth(t) { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }

const pointer = new THREE.Vector2(), tilt = new THREE.Vector2();
window.addEventListener('pointermove', e => {
  pointer.set(e.clientX / window.innerWidth * 2 - 1, e.clientY / window.innerHeight * 2 - 1);
}, { passive: true });

// Drag the model (mouse/pen only; touch keeps scrolling)
let dragging = false, lastX = 0, spinVel = 0, spinAngle = 0;
window.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' || e.button !== 0) return;
  if (e.target.closest('a, button, input, .fretboard, .card, .shot, .result, .hobby')) return;
  if (!narrow && e.clientX < window.innerWidth * 0.45) return;      // text side stays selectable
  dragging = true; lastX = e.clientX; document.body.style.cursor = 'grabbing';
});
window.addEventListener('pointermove', e => {
  if (!dragging) return;
  const dx = e.clientX - lastX; lastX = e.clientX;
  spinVel = dx * 0.006; spinAngle += spinVel;
});
window.addEventListener('pointerup', () => { dragging = false; document.body.style.cursor = ''; });

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  narrow = w < 900;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  // Models sit right of the text on desktop; centred and higher on phones
  stages.forEach((g, i) => {
    g.position.copy(g.userData.base);
    if (narrow) { g.position.x = 0; g.position.y += i === 0 ? 4.4 : 2.3; }
    else g.position.x = Math.min(4.6, 2.4 + (w / h) * 1.1) + (i === 0 ? 1.1 : 0);
    if (i === 4 && !narrow) g.position.y += 0.9;
  });
  if (stages[0]) stages[0].scale.setScalar(narrow ? 0.75 : 0.9);
  if (stages[2]) stages[2].scale.setScalar(narrow ? 1.0 : 1.35);
  if (stages[4]) stages[4].scale.setScalar(narrow ? 0.7 : 0.85);
  if (stages[3]) stages[3].scale.setScalar(narrow ? 0.8 : 1);
  measure();
}
window.addEventListener('resize', resize);
window.addEventListener('scroll', measure, { passive: true });
resize();
stageF = stageTarget;

// ===================================================================
// Animate
// ===================================================================
const clock = new THREE.Timer();
const tmp = new THREE.Color();
let indexAngle = 0, indexFrom = 0, indexT = 1, indexTimer = 0;
let running = true;
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { clock.update(); loop(); } });

function frame(dt, t) {
  // ease the stage toward the scroll position
  stageF += (stageTarget - stageF) * (reduce ? 1 : Math.min(1, dt * 4));
  const camY = -stageF * STEP + (narrow ? 1.2 : 0);
  camera.position.set(0, camY, narrow ? 15.5 : 13);
  camera.lookAt(0, camY, 0);
  rim.position.set(-6, camY + 4, 6);

  // sky colour
  const i0 = Math.max(0, Math.min(SKY.length - 1, Math.floor(stageF))), i1 = Math.min(SKY.length - 1, i0 + 1);
  tmp.copy(SKY[i0]).lerp(SKY[i1], stageF - i0);
  scene.background.copy(tmp); scene.fog.color.copy(tmp);
  document.documentElement.style.setProperty('--bg', '#' + tmp.getHexString());

  // pointer tilt
  tilt.x += (pointer.x - tilt.x) * Math.min(1, dt * 3);
  tilt.y += (pointer.y - tilt.y) * Math.min(1, dt * 3);
  if (!dragging) { spinVel *= 0.94; spinAngle += spinVel; }

  const near = i => Math.abs(stageF - i) < 1.15;
  stages.forEach((g, i) => { g.visible = near(i); });
  const motion = reduce ? 0 : 1;

  // 0 · gear
  if (near(0)) {
    if (gearEdges && gearEdgeCount) {
      const n = Math.min(gearEdgeCount, Math.floor(t * 900) * 2);
      gearEdges.geometry.setDrawRange(0, reduce ? gearEdgeCount : n);
    }
    gear.rotation.z = -t * 0.25 * motion + spinAngle;
    stages[0].rotation.x = -0.35 + tilt.y * 0.25;
    stages[0].rotation.y = 0.55 + tilt.x * 0.35;
  }

  // 1 · tombstone indexes every 2.4 s; spindle plunges between indexes
  if (near(1)) {
    indexTimer += dt * motion;
    if (indexTimer > 2.4) { indexTimer = 0; indexFrom = indexAngle; indexAngle += Math.PI / 2; indexT = 0; }
    indexT = Math.min(1, indexT + dt * 1.6);
    const e = indexT < 0.5 ? 4 * indexT ** 3 : 1 - Math.pow(-2 * indexT + 2, 3) / 2;
    tomb.rotation.y = indexFrom + (indexAngle - indexFrom) * e + spinAngle;
    const plunge = indexT >= 1 ? Math.sin(Math.min(1, (indexTimer) / 1.6) * Math.PI) : 0;
    spindle.position.z = 3.4 - plunge * 1.0;
    stages[1].rotation.y = -0.6 + tilt.x * 0.3;
    stages[1].rotation.x = 0.25 + tilt.y * 0.15;
  }

  // 2 · car
  if (near(2)) {
    wheels.forEach(w => { w.rotation.x += dt * 4 * motion; });
    car.position.y = -0.9 + Math.sin(t * 9) * 0.02 * motion;
    stages[2].rotation.y = -0.6 + Math.sin(t * 0.3) * 0.7 * motion + spinAngle + tilt.x * 0.3;
    stages[2].rotation.x = 0.18 + tilt.y * 0.12;
  }

  // 3 · globe
  if (near(3)) {
    globe.rotation.y = t * 0.12 * motion + spinAngle + tilt.x * 0.5;
    globe.rotation.x = tilt.y * 0.3;
  }

  // 4 · island
  if (near(4)) {
    const a = t * 0.35 * motion;
    boat.position.set(Math.cos(a) * 4.1, -1.62 + Math.sin(t * 2) * 0.03 * motion, Math.sin(a) * 4.1);
    boat.rotation.y = -Math.PI / 2 - a;
    boat.rotation.z = Math.sin(t * 1.3) * 0.06 * motion;
    const b = -t * 0.5 * motion + 1;
    plane.position.set(Math.cos(b) * 3.6, 2.3 + Math.sin(t) * 0.15, Math.sin(b) * 3.6);
    plane.rotation.order = 'YXZ';
    plane.rotation.set(-0.38, Math.PI / 2 - b, 0);
    prop.rotation.x += dt * 40 * motion;
    navLight.visible = Math.sin(t * 6) > 0;
    hiker.position.copy(trail.getPointAt((t * 0.04 * motion) % 1 || 0.6));
    stages[4].rotation.y = t * 0.05 * motion + spinAngle + tilt.x * 0.35;
    stages[4].rotation.x = 0.42 + tilt.y * 0.12;
  }
}

function loop() {
  if (!running) return;
  clock.update();
  const dt = Math.min(0.05, clock.getDelta());
  frame(dt, clock.getElapsed());
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
loop();
