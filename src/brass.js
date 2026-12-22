// Phone-first 3D product viewer demo. Every model is generated here, so there are no 3D files to download.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const $ = (s) => document.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = $("#view");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

/* A small photo studio for the metal to reflect: soft boxes in a maroon room. */
{
  const room = new THREE.Scene();
  const box = (w, h, x, y, z, color, power) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  };
  room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x3b1218, side: THREE.BackSide })));
  box(5, 9, -8, 3, 5, 0xfff0d8, 7);
  box(2.2, 9, 8, 2, 4, 0xffd9a0, 6);
  box(8, 3, 0, 9, 0, 0xffffff, 5);
  box(4, 7, 5, 1, -8, 0xffb070, 4);
  box(3, 6, -6, 0, -7, 0xffe2b8, 3);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(room, 0.03).texture;
  pmrem.dispose();
}
const key = new THREE.DirectionalLight(0xfff0d8, 1.4);
key.position.set(-3, 5, 4);
scene.add(key);

/* Hand-worked surface: fine lathe lines plus a beaded band. */
function worked(beads) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#808080"; g.fillRect(0, 0, 1024, 256);
  for (let y = 0; y < 256; y += 2) { g.fillStyle = `rgba(${y % 4 ? 255 : 0},${y % 4 ? 255 : 0},${y % 4 ? 255 : 0},${0.02 + 0.05 * Math.abs(Math.sin(y * 12.9898))})`; g.fillRect(0, y, 1024, 1); }
  if (beads) {
    const n = 32, w = 1024 / n;
    for (let i = 0; i < n; i++) {
      const x = i * w + w / 2, r = g.createRadialGradient(x, 128, 1, x, 128, 10);
      r.addColorStop(0, "#fff"); r.addColorStop(1, "#808080"); g.fillStyle = r; g.beginPath(); g.arc(x, 128, 10, 0, 7); g.fill();
      g.strokeStyle = "#d8d8d8"; g.lineWidth = 3; g.beginPath(); g.moveTo(x - w / 2, 170); g.quadraticCurveTo(x, 215, x + w / 2, 170); g.stroke();
      g.beginPath(); g.moveTo(x - w / 2, 86); g.quadraticCurveTo(x, 42, x + w / 2, 86); g.stroke();
    }
    g.fillStyle = "#e6e6e6"; g.fillRect(0, 100, 1024, 4); g.fillRect(0, 152, 1024, 4);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
const brass = (o = {}) => new THREE.MeshPhysicalMaterial({ color: 0xd09a3c, metalness: 1, roughness: 0.27, clearcoat: 0.25, clearcoatRoughness: 0.3, bumpMap: worked(false), bumpScale: 0.5, side: THREE.DoubleSide, ...o });
const plain = brass();
const ornate = brass({ bumpMap: worked(true), bumpScale: 3 });
const aged = brass({ color: 0x8f6426, roughness: 0.5 });

const turned = (pts, smooth = true, seg = 96) => {
  const v = pts.map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(smooth ? new THREE.SplineCurve(v).getPoints(pts.length * 10) : v, seg);
};
const ring = (r, t, y) => { const g = new THREE.TorusGeometry(r, t, 18, 96); g.rotateX(Math.PI / 2); g.translate(0, y, 0); return g; };
const add = (group, geo, mat) => { const m = new THREE.Mesh(geo, mat); group.add(m); return m; };

/* Flames */
const flameGeo = turned([[0, 0], [0.045, 0.04], [0.052, 0.09], [0.03, 0.17], [0, 0.27]], true, 20);
const flames = [];
function flame(group, x, y, z, s = 1) {
  const f = new THREE.Group();
  const outer = new THREE.Mesh(flameGeo, new THREE.MeshBasicMaterial({ color: 0xffa31f, transparent: true, opacity: 0.85, toneMapped: false }));
  const inner = new THREE.Mesh(flameGeo, new THREE.MeshBasicMaterial({ color: 0xfff3c4, toneMapped: false }));
  inner.scale.set(0.5, 0.62, 0.5); inner.position.y = 0.015;
  f.add(outer, inner); f.position.set(x, y, z); f.scale.setScalar(s); f.visible = false; f.userData.s = s; f.userData.p = Math.random() * 9;
  group.add(f); flames.push(f); return f;
}

/* Standing lamp: stepped foot, ringed stem, five-wick dish, finial */
function lamp() {
  const g = new THREE.Group();
  add(g, turned([[0, 0], [0.72, 0], [0.74, 0.05], [0.7, 0.1], [0.56, 0.15], [0.44, 0.24], [0.3, 0.34], [0.16, 0.42], [0.11, 0.5]]), ornate);
  add(g, turned([[0.11, 0.48], [0.1, 0.62], [0.17, 0.7], [0.1, 0.78], [0.085, 1.0], [0.13, 1.1], [0.2, 1.17], [0.13, 1.24], [0.085, 1.36], [0.08, 1.6], [0.14, 1.68], [0.08, 1.76], [0.1, 1.84]]), plain);
  add(g, mergeGeometries([ring(0.735, 0.022, 0.05), ring(0.45, 0.018, 0.235), ring(0.115, 0.022, 0.5), ring(0.172, 0.018, 0.7), ring(0.205, 0.02, 1.17), ring(0.142, 0.016, 1.68)]), plain);
  add(g, turned([[0.08, 1.8], [0.24, 1.84], [0.44, 1.93], [0.53, 2.03], [0.545, 2.06], [0.51, 2.05], [0.4, 1.97], [0.2, 1.91], [0, 1.9]]), ornate);
  const spouts = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2, s = new THREE.SphereGeometry(0.15, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    s.scale(1.25, 0.72, 0.74); s.translate(0.55, 2.055, 0); s.rotateY(-a); spouts.push(s);
    const wick = new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8); wick.rotateZ(-0.9); wick.translate(0.64, 2.07, 0); wick.rotateY(-a);
    add(g, wick, new THREE.MeshStandardMaterial({ color: 0xf4ead2, roughness: 1 }));
    flame(g, Math.cos(a) * 0.695, 2.1, Math.sin(a) * 0.695);
  }
  add(g, mergeGeometries(spouts), plain);
  const oil = add(g, new THREE.CircleGeometry(0.45, 48), new THREE.MeshPhysicalMaterial({ color: 0x6d3f08, roughness: 0.06, metalness: 0.1, clearcoat: 1 }));
  oil.rotation.x = -Math.PI / 2; oil.position.y = 2.005;
  add(g, turned([[0.12, 1.98], [0.07, 2.1], [0.06, 2.24], [0.14, 2.34], [0.17, 2.43], [0.12, 2.52], [0.05, 2.6], [0.075, 2.66], [0.03, 2.74], [0, 2.84]]), plain);
  g.userData = { h: 2.84, light: [0, 2.35, 0] };
  return g;
}

/* Hanging bell with a clapper and a chain */
function bell() {
  const g = new THREE.Group(), swing = new THREE.Group();
  swing.position.y = 2.1; g.add(swing);
  const b = new THREE.Group(); b.position.y = -2.1; swing.add(b);
  add(b, turned([[0.0, 1.62], [0.2, 1.61], [0.34, 1.54], [0.41, 1.4], [0.44, 1.15], [0.48, 0.88], [0.57, 0.64], [0.7, 0.47], [0.78, 0.4]]), ornate);
  add(b, turned([[0.78, 0.4], [0.76, 0.37], [0.7, 0.39], [0.55, 0.58], [0.45, 0.84], [0.4, 1.12], [0.37, 1.36], [0.28, 1.5], [0, 1.56]]), aged);
  add(b, mergeGeometries([ring(0.78, 0.03, 0.4), ring(0.62, 0.016, 0.58), ring(0.425, 0.018, 1.3), ring(0.35, 0.018, 1.54)]), plain);
  add(b, turned([[0.12, 1.6], [0.16, 1.68], [0.08, 1.75], [0.06, 1.8], [0, 1.82]]), plain);
  const clap = new THREE.Group(); clap.position.y = 1.5; b.add(clap);
  const rod = new THREE.CylinderGeometry(0.02, 0.02, 1.05, 12); rod.translate(0, -0.52, 0);
  const ball = new THREE.SphereGeometry(0.115, 32, 20); ball.translate(0, -1.1, 0);
  add(clap, mergeGeometries([rod, ball]), aged);
  const links = [];
  for (let i = 0; i < 6; i++) { const l = new THREE.TorusGeometry(0.072, 0.019, 12, 28); l.scale(0.75, 1.15, 1); if (i % 2) l.rotateY(Math.PI / 2); l.translate(0, 1.87 + i * 0.125, 0); links.push(l); }
  add(b, mergeGeometries(links), plain);
  g.userData = { h: 2.6, swing, clap };
  return g;
}

/* Small hand lamp */
function diya() {
  const g = new THREE.Group();
  add(g, turned([[0, 0], [0.42, 0], [0.44, 0.04], [0.34, 0.09], [0.16, 0.14], [0.13, 0.22], [0.26, 0.3], [0.52, 0.4], [0.7, 0.55], [0.76, 0.7], [0.74, 0.73], [0.69, 0.7], [0.6, 0.56], [0.4, 0.46], [0, 0.42]]), ornate);
  add(g, mergeGeometries([ring(0.752, 0.024, 0.715), ring(0.43, 0.018, 0.04), ring(0.142, 0.02, 0.18)]), plain);
  const lip = new THREE.SphereGeometry(0.24, 36, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); lip.scale(1.35, 0.8, 0.72); lip.translate(0.78, 0.715, 0); add(g, lip, plain);
  const handle = new THREE.TorusGeometry(0.2, 0.034, 18, 48); handle.scale(1, 1.15, 1); handle.translate(-0.95, 0.62, 0); add(g, handle, plain);
  add(g, new THREE.SphereGeometry(0.055, 20, 14).translate(-0.95, 0.87, 0), plain);
  const oil = add(g, new THREE.CircleGeometry(0.665, 64), new THREE.MeshPhysicalMaterial({ color: 0x6d3f08, roughness: 0.05, metalness: 0.1, clearcoat: 1 })); oil.rotation.x = -Math.PI / 2; oil.position.y = 0.655;
  const wick = new THREE.CylinderGeometry(0.022, 0.022, 0.42, 10); wick.rotateZ(-1.2); wick.translate(0.86, 0.72, 0); add(g, wick, new THREE.MeshStandardMaterial({ color: 0xf4ead2, roughness: 1 }));
  flame(g, 1.05, 0.78, 0, 1.7);
  g.userData = { h: 1.15, light: [1.05, 1.1, 0] };
  return g;
}

const items = [
  { tab: "Lamp", name: "Five-wick standing lamp", price: "₹4,850", size: "38 cm tall, 2.1 kg", desc: "Turned on a lathe in three parts, with a ringed stem and a beaded foot. Light it to see how it looks in the evening.", make: lamp, act: ["Light the lamp", "Put it out"] },
  { tab: "Bell", name: "Temple bell with chain", price: "₹3,200", size: "24 cm tall, 1.6 kg", desc: "A heavy cast bell with a beaded shoulder and a loose clapper. Turn it over to look inside, or ring it.", make: bell, act: ["Ring the bell"] },
  { tab: "Diya", name: "Hand diya with loop", price: "₹980", size: "11 cm wide, 420 g", desc: "A small lamp with a deep oil bowl and a finger loop, for daily use.", make: diya, act: ["Light the diya", "Put it out"] },
];
const glow = new THREE.PointLight(0xff9a3c, 0, 9, 1.6);
scene.add(glow);
const shadow = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"), r = g.createRadialGradient(128, 128, 8, 128, 128, 128);
  r.addColorStop(0, "rgba(10,0,2,.75)"); r.addColorStop(0.5, "rgba(10,0,2,.32)"); r.addColorStop(1, "rgba(10,0,2,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); return m;
})();

const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.07, enablePan: false, autoRotate: !calm, autoRotateSpeed: 1.1, rotateSpeed: 0.85, minPolarAngle: 0.12, maxPolarAngle: Math.PI - 0.35 });
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE };
const touched = () => { controls.autoRotate = false; $("#hint").classList.add("off"); goal = null; };
let goal = null, current = -1, lit = false, ringAt = -99, fit = 7;
controls.addEventListener("start", touched);

function frame() {
  const u = items[current].model.userData, a = Math.min(1, camera.aspect * 1.25);
  fit = ((u.h * 0.5 + (current === 2 ? 0.5 : 0.78)) / Math.tan(THREE.MathUtils.degToRad(16))) / a * (current === 2 ? 1.12 : 1);
  controls.target.set(0, u.h * 0.5 - fit * 0.03, 0);
  controls.minDistance = fit * 0.3; controls.maxDistance = fit * 1.5;
}
const views = { front: [0, 1.32, 1], side: [Math.PI / 2, 1.32, 1], back: [Math.PI, 1.32, 1], top: [0, 0.35, 1], close: [0.35, 1.2, 0.42] };
const at = ([th, ph, k]) => new THREE.Vector3().setFromSphericalCoords(fit * k, ph, th).add(controls.target);
function setLit(on) {
  lit = on; const it = items[current];
  flames.forEach((f) => (f.visible = on && f.parent === it.model));
  if (on) glow.position.set(...it.model.userData.light);
  if (it.act[1]) $("#act").textContent = it.act[on ? 1 : 0];
}
function show(i) {
  if (current >= 0) scene.remove(items[current].model);
  current = i; const it = items[i]; it.model ??= it.make(); scene.add(it.model);
  $("#name").textContent = $("#barname").textContent = it.name; $("#price").textContent = it.price; $("#size").textContent = it.size; $("#desc").textContent = it.desc; $("#act").textContent = it.act[0];
  $("#tabs").querySelectorAll("button").forEach((b, n) => b.setAttribute("aria-pressed", n === i));
  shadow.visible = i !== 1; setLit(false); frame(); goal = null; camera.position.copy(at([0.5, 1.28, 1])); controls.update();
}
items.forEach((it, i) => { const b = document.createElement("button"); b.textContent = it.tab; b.onclick = () => show(i); $("#tabs").append(b); });
document.querySelectorAll("[data-view]").forEach((b) => (b.onclick = () => { touched(); goal = at(views[b.dataset.view]); if (calm) { camera.position.copy(goal); goal = null; } }));
canvas.addEventListener("keydown", (e) => {
  const d = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.18], ArrowDown: [0, 0.18] }[e.key]; if (!d) return;
  e.preventDefault(); touched(); const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)); s.theta += d[0]; s.phi = THREE.MathUtils.clamp(s.phi + d[1], 0.12, Math.PI - 0.35); camera.position.setFromSpherical(s).add(controls.target);
});

/* Bell sound: a few detuned partials, no audio file */
let audio;
function chime() {
  try {
    audio ??= new AudioContext(); audio.resume(); const t = audio.currentTime;
    [[523, 0.3, 3.6], [1046, 0.2, 2.6], [1255, 0.14, 2.1], [1570, 0.1, 1.5], [2093, 0.07, 1.0], [2790, 0.05, 0.6]].forEach(([f, v, d]) => {
      const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f * (1 + Math.random() * 0.002); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.5, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d);
    });
  } catch { /* sound is optional */ }
}
$("#act").onclick = () => { if (current === 1) { ringAt = clock.getElapsedTime(); chime(); } else setLit(!lit); };
let hide; const say = (m) => { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(hide); hide = setTimeout(() => t.classList.remove("on"), 3200); };
$("#cart").onclick = () => say("Added. In a real shop this updates the cart.");
$("#buy").onclick = () => say("In a real shop this opens UPI or card checkout.");
const wa = window.SITE?.contact?.whatsapp;
$("#hire").href = wa ? `https://wa.me/${wa}?text=${encodeURIComponent("Hi Saquelain, I tried your 3D brass demo and want this for my products.")}` : "../../#contact";

const clock = new THREE.Clock();
function size() {
  const { clientWidth: w, clientHeight: h } = canvas.parentElement; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (current >= 0) { const k = camera.position.clone().sub(controls.target).length() / fit, dir = camera.position.clone().sub(controls.target).normalize(); frame(); camera.position.copy(dir.multiplyScalar(fit * k)).add(controls.target); }
}
size(); show(0);
new ResizeObserver(size).observe(canvas.parentElement);
let visible = true; new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
renderer.setAnimationLoop(() => {
  if (!visible || document.hidden) return;
  const t = clock.getElapsedTime();
  if (goal) { camera.position.lerp(goal, 0.09); if (camera.position.distanceTo(goal) < 0.01) goal = null; }
  flames.forEach((f) => { if (!f.visible) return; const n = calm ? 0 : Math.sin(t * 9 + f.userData.p) * 0.06 + Math.sin(t * 23 + f.userData.p * 3) * 0.04, s = f.userData.s; f.scale.set(s * (1 - n), s * (1 + n * 1.6), s * (1 - n)); f.rotation.z = n * 0.7; });
  const dim = lit ? 1 : 0; glow.intensity += (dim * (7 + (calm ? 0 : Math.sin(t * 11) * 0.7)) - glow.intensity) * 0.12;
  scene.environmentIntensity += ((lit ? 0.42 : 1) - scene.environmentIntensity) * 0.08; key.intensity += ((lit ? 0.35 : 1.4) - key.intensity) * 0.08;
  const b = items[1].model?.userData; if (b && current === 1) { const d = t - ringAt, k = d < 6 && !calm ? Math.exp(-d * 0.75) : 0; b.swing.rotation.z = Math.sin(d * 5.2) * 0.2 * k; b.clap.rotation.z = Math.sin(d * 5.2 + 1.1) * 0.3 * k; }
  controls.update(); renderer.render(scene, camera);
});
window.__ready = true;
