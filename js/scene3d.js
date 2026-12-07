import * as THREE from 'three';
import { getBarbellState } from './barbell-state.js';

const lowPower = (navigator.hardwareConcurrency || 8) <= 4 || matchMedia('(pointer:coarse)').matches;
const metal = new THREE.MeshStandardMaterial({ color: 0x8a8b8e, metalness: .95, roughness: .27 });
const rubber = new THREE.MeshStandardMaterial({ color: 0x171717, metalness: .55, roughness: .35 });
const orange = new THREE.MeshStandardMaterial({ color: 0xff4500, metalness: .55, roughness: .3 });
function cylinder(radius, depth, material) { const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, lowPower ? 32 : 64, 1), material); mesh.rotation.z = Math.PI / 2; return mesh; }
function createBarbell() {
  const group = new THREE.Group(), pairs = [];
  const steel = new THREE.MeshStandardMaterial({ color: 0xb7c2cc, metalness: .8, roughness: .25 });
  const graphite = new THREE.MeshStandardMaterial({ color: 0x22242a, metalness: .25, roughness: .65 });
  const accent = new THREE.MeshStandardMaterial({ color: 0xff4500, metalness: .3, roughness: .4 });
  const geometries = new Map();
  const addCylinder = (radius, length, material, x, parent = group) => {
    const key = `${radius}:${length}`;
    if (!geometries.has(key)) geometries.set(key, new THREE.CylinderGeometry(radius, radius, length, lowPower ? 32 : 64));
    const mesh = new THREE.Mesh(geometries.get(key), material); mesh.rotation.z = Math.PI / 2; mesh.position.x = x; parent.add(mesh); return mesh;
  };
  addCylinder(.085, 6.7, steel, 0);
  for (const sign of [-1, 1]) {
    addCylinder(.18, 1.45, steel, sign * 2.63); addCylinder(.29, .13, steel, sign * 1.88);
    for (let i = 0; i < 32; i++)addCylinder(.089, .012, graphite, sign * (.45 + i * .037));
  }
  const labelCanvas = document.createElement('canvas'); labelCanvas.width = 256; labelCanvas.height = 256;
  const ctx = labelCanvas.getContext('2d'); ctx.fillStyle = '#efefef'; ctx.textAlign = 'center'; ctx.font = 'bold 28px Arial'; ctx.fillText('TITAN', 128, 52); ctx.fillText('20 KG', 128, 215);
  const texture = new THREE.CanvasTexture(labelCanvas); texture.colorSpace = THREE.SRGBColorSpace;
  const labelMaterial = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const labelGeometry = new THREE.PlaneGeometry(1.52, 1.52), ringGeometry = new THREE.TorusGeometry(.71, .025, lowPower ? 6 : 12, lowPower ? 32 : 64);
  for (let index = 0; index < 4; index++) {
    const pair = [];
    for (const sign of [-1, 1]) {
      const plate = new THREE.Group(); plate.visible = false; group.add(plate);
      addCylinder(.84, .265, graphite, 0, plate); addCylinder(.21, .28, steel, 0, plate);
      for (const side of [-1, 1]) {
        const ring = new THREE.Mesh(ringGeometry, accent); ring.rotation.y = Math.PI / 2; ring.position.x = side * .136; plate.add(ring);
        const label = new THREE.Mesh(labelGeometry, labelMaterial); label.rotation.y = side * Math.PI / 2; label.position.x = side * .142; plate.add(label);
      }
      pair.push({ plate, sign, target: sign * (2.12 + index * .29) });
    }
    pairs.push(pair);
  }
  return {
    group, update(progress) {
      const state = getBarbellState(progress);
      pairs.forEach((pair, index) => pair.forEach(({ plate, sign, target }) => {
        const movement = state.plates[index]; plate.visible = movement.visible; plate.position.x = target + sign * movement.offset; plate.scale.setScalar(movement.scale);
      }));
    }
  };
}
function weightPlate() {
  const group = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.TorusGeometry(.78, .23, 12, lowPower ? 40 : 72), rubber); group.add(plate);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.93, .025, 6, 64), metal); ring.position.z = .13; group.add(ring);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(.35, .06, 8, 48), metal); innerRing.position.z = .03; group.add(innerRing);
  for (let i = 0; i < 3; i++) { const bar = new THREE.Mesh(new THREE.BoxGeometry(.16, .48, .18), rubber); const angle = i * Math.PI * 2 / 3; bar.rotation.z = angle; bar.position.set(-Math.sin(angle) * .54, Math.cos(angle) * .54, 0); group.add(bar); }
  const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 256; const ctx = canvas.getContext('2d'); ctx.fillStyle = '#d8d8d8'; ctx.font = 'bold 29px Arial'; ctx.textAlign = 'center'; ctx.fillText('TITAN', 128, 65); ctx.font = 'bold 34px Arial'; ctx.fillStyle = '#ff4500'; ctx.fillText('20 KG', 128, 208); const texture = new THREE.CanvasTexture(canvas); const label = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })); label.position.z = .245; group.add(label); group.rotation.set(-.25, -.45, -.3); return group;
}

function createScene(canvas, isHero, config) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !lowPower, powerPreference: 'low-power' }); } catch { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.25 : 1.7)); renderer.setClearColor(0x000000, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(isHero ? 35 : 36, 1, .1, 100); camera.position.set(0, isHero ? 0 : 2.3, isHero ? 4.4 : 12);
  scene.add(new THREE.HemisphereLight(0xe6edff, 0x222233, 3));
  const key = new THREE.DirectionalLight(0xffffff, 6); key.position.set(-3, 5, 4); scene.add(key);
  const rim = new THREE.PointLight(0xff4500, 35, 20, 2); rim.position.set(2, 1, 2); scene.add(rim);
  const fill = new THREE.DirectionalLight(0x9aafdb, 4); fill.position.set(-3, -2, -3); scene.add(fill);
  // Analytic studio environment gives PBR metal a local reflection map, with no HDR download.
  const environmentScene = new THREE.Scene(); environmentScene.background = new THREE.Color(0x161a20);
  [[-3, 3, 2, 0xffffff, 2], [4, 0, 1, 0xff4500, 1], [-1, -4, 1, 0x8e9bb5, 1]].forEach(([x, y, z, color, intensity]) => { const softbox = new THREE.Mesh(new THREE.PlaneGeometry(5, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide })); softbox.position.set(x, y, z); softbox.lookAt(0, 0, 0); environmentScene.add(softbox); });
  const pmrem = new THREE.PMREMGenerator(renderer); const env = pmrem.fromScene(environmentScene, .04); scene.environment = env.texture; pmrem.dispose(); environmentScene.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  const barbell = isHero ? null : createBarbell();
  const object = isHero ? weightPlate() : barbell.group; scene.add(object);
  const particleCount = lowPower ? 24 : 80, positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < positions.length; i++)positions[i] = (Math.random() - .5) * 12;
  const particleGeometry = new THREE.BufferGeometry(); particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0xb3917b, size: .016, transparent: true, opacity: .5, depthWrite: false })); scene.add(particles);
  const parent = canvas.parentElement; let active = false, frame = 0, last = 0, disposed = false, cameraDistance = 12; const pointer = { x: 0, y: 0 };
  function resize() { const w = parent.clientWidth, h = parent.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; cameraDistance = Math.max(12, 12 / camera.aspect); camera.updateProjectionMatrix(); }
  const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(parent); resize();
  const onPointer = event => { pointer.x = (event.clientX / innerWidth - .5) * .4; pointer.y = (event.clientY / innerHeight - .5) * .25; };
  if (!lowPower) addEventListener('pointermove', onPointer, { passive: true });
  function render(time) {
    frame = 0; if (!active || document.hidden || disposed) return;
    if (lowPower && time - last < 32) { frame = requestAnimationFrame(render); return; } last = time;
    const progress = window.titanStoryProgress || 0, t = time * .0003;
    const x = isHero ? -.2 + Math.sin(t) * .07 : 0;
    const y = isHero ? -.35 : Math.sin(progress * Math.PI) * .43 - .18;
    object.rotation.x += (x + pointer.y - object.rotation.x) * .05; object.rotation.y += (y + pointer.x - object.rotation.y) * .05;
    object.rotation.z = isHero ? -.3 + window.scrollY * .0002 : Math.sin(progress * Math.PI * 2) * .08;
    object.position.y = isHero ? Math.sin(t) * .05 : 0; object.position.x = 0;
    if (!isHero) { barbell.update(progress); camera.position.z = cameraDistance - Math.sin(progress * Math.PI) * .4; camera.position.x += (pointer.x * .3 - camera.position.x) * .03; camera.lookAt(0, 0, 0); rim.intensity = 30 + Math.sin(progress * Math.PI * 4) * 10; }
    particles.rotation.y = t * .05; renderer.render(scene, camera); parent.classList.add('webgl-ready'); parent.querySelector('img')?.setAttribute('aria-hidden', 'true'); frame = requestAnimationFrame(render);
  }
  function start() { if (active && !document.hidden && !frame && !disposed) frame = requestAnimationFrame(render); }
  const observer = new IntersectionObserver(entries => { active = entries[0].isIntersecting; if (active) start(); else { cancelAnimationFrame(frame); frame = 0; } }, { rootMargin: '100px' }); observer.observe(parent);
  const visibility = () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else start(); }; document.addEventListener('visibilitychange', visibility);
  const contextLost = event => { event.preventDefault(); parent.classList.remove('webgl-ready'); parent.querySelector('img')?.removeAttribute('aria-hidden'); cancelAnimationFrame(frame); frame = 0; disposed = true; }; canvas.addEventListener('webglcontextlost', contextLost);
  const media = matchMedia('(prefers-reduced-motion:reduce)'); media.addEventListener('change', event => { if (event.matches) { disposed = true; cancelAnimationFrame(frame); parent.classList.remove('webgl-ready'); } });
  return () => { disposed = true; cancelAnimationFrame(frame); observer.disconnect(); resizeObserver.disconnect(); removeEventListener('pointermove', onPointer); document.removeEventListener('visibilitychange', visibility); const geometries = new Set(), materials = new Set(), textures = new Set(); scene.traverse(o => { if (o.geometry) geometries.add(o.geometry); for (const material of (o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [])) { materials.add(material); if (material.map) textures.add(material.map); } }); geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); textures.forEach(t => t.dispose()); env.dispose(); renderer.dispose(); };
}
export function initScenes(config) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const scenes = [createScene(document.querySelector('#hero-canvas'), true, config), createScene(document.querySelector('#story-canvas'), false, config)];
  addEventListener('pagehide', () => scenes.forEach(dispose => dispose?.()), { once: true });
}
