// The live 3D model on each clinic page: drag to turn it, tap a part, or pick a treatment to watch it.
import { THREE, calm, ease, clamp } from "./kit.js";
import dental from "./dental.js"; import physio from "./physio.js"; import skin from "./skin.js";

const box = document.querySelector("#stage"), canvas = box.querySelector("canvas"), tag = box.querySelector(".tag"), css = getComputedStyle(document.documentElement);
async function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80), pm = new THREE.PMREMGenerator(renderer); const dark = css.getPropertyValue("--night").trim() === "1";
  // A photo studio: a big soft light above, a tall strip on each side and a rim light behind.
  const room = new THREE.Scene(), wall = new THREE.Mesh(new THREE.SphereGeometry(20, 40, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: dark ? 0x141716 : 0xaab0ae })); room.add(wall);
  for (const [w, h, x, y, z, v] of [[11, 8, -2, 12, 3, dark ? 5.5 : 4.4], [3, 11, -11, 2, 5, dark ? 5 : 4], [2, 10, 12, 1, 3, dark ? 3.2 : 2.6], [8, 3, 0, 5, -13, dark ? 5 : 3], [14, 14, 0, -12, 0, dark ? 0.12 : 1.5], [9, 6, -3, 3, 14, dark ? 0.16 : 2.6]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v * 0.985, v * 0.95), side: THREE.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); room.add(p); }
  scene.environment = pm.fromScene(room, 0.02).texture; scene.environmentIntensity = dark ? 0.62 : 0.8; pm.dispose();
  const model = await { dental, physio, skin }[box.dataset.kind](), spin = new THREE.Group(), tilt = new THREE.Group(); spin.add(model.root); tilt.add(spin); scene.add(tilt);
  const key = new THREE.DirectionalLight(0xfff3e4, dark ? 2.3 : 1.35), rim = new THREE.DirectionalLight(dark ? 0xffe2bd : 0xffffff, dark ? 2.6 : 0.8), far = Math.max(model.width, model.height); key.position.set(-0.6 * far, 0.95 * far, 1.35 * far); rim.position.set(6, 3, -5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 3; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; Object.assign(key.shadow.camera, { left: -far * 0.8, right: far * 0.8, top: far * 0.8, bottom: -far * 0.8, near: 0.5, far: far * 4 }); scene.add(key, rim);
  // A soft pool of shadow under the model.
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), rg = g.createRadialGradient(64, 64, 4, 64, 64, 62); rg.addColorStop(0, "rgba(0,0,0,.5)"); rg.addColorStop(0.5, "rgba(0,0,0,.2)"); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: dark ? 0x000000 : css.getPropertyValue("--ink").trim(), transparent: true, opacity: dark ? 0.9 : 0.42, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.scale.set(model.width * 1.25, model.width * 0.95, 1); floor.position.y = -model.height / 2 - 0.12; tilt.add(floor);

  let yaw = model.yaw - (calm ? 0 : 1.1), goal = model.yaw, lean = 0, leanGoal = 0, spinV = 0, down = null, moved = 0, seen = true, ratio = 2, w = 0, h = 0, zoom = 1, px = 0, py = 0;
  const size = () => { w = box.clientWidth; h = box.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, ratio)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(box); size();
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) loop(); }).observe(box);
  const face = () => { if (model.face == null) return; goal = model.face; goal += Math.round((yaw - goal) / (2 * Math.PI)) * 2 * Math.PI; leanGoal = 0; spinV = 0; model.face = null; };
  const told = (part) => box.dispatchEvent(new CustomEvent("part", { detail: part }));
  const ray = new THREE.Raycaster(), at = new THREE.Vector2(), hit = (e) => { const b = canvas.getBoundingClientRect(); at.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2); ray.setFromCamera(at, camera); return ray.intersectObjects(model.targets, false)[0]; };
  canvas.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; moved = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => { if (!down) { if (e.pointerType === "mouse") canvas.style.cursor = hit(e) ? "pointer" : "grab"; return; } const dx = e.clientX - down[0], dy = e.clientY - down[1]; down = [e.clientX, e.clientY]; moved += Math.hypot(dx, dy); if (moved > 6) { box.classList.add("used"); goal += dx * 0.011; yaw += dx * 0.011; spinV = dx * 0.011; leanGoal = clamp(leanGoal + dy * 0.006, -0.5, 0.6); } });
  const up = (e) => { if (down && moved <= 6 && e.type === "pointerup") { const o = hit(e); if (o) { box.classList.add("used"); told(model.pick(o.object, o)); face(); } } down = null; }; canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("keydown", (e) => { const d = { ArrowLeft: -0.3, ArrowRight: 0.3 }[e.key]; if (d) { e.preventDefault(); goal += d; } });
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; } }, { passive: true });

  const p = new THREE.Vector3(); let last = 0, running = false, time = 0, slow = 0, shots = 0, arm = 34;
  function frame(now) {
    // After a slow frame the browser can report a time before the last one, so never step backwards.
    const dt = clamp((now - last) / 1000, 0.001, 0.05); last = now; time += dt;
    if (!down && Math.abs(spinV) > 0.0005 && !calm) { goal += spinV; spinV *= 0.94; }
    yaw = ease(yaw, goal, down ? 30 : 2.6, dt); lean = ease(lean, leanGoal, 6, dt); model.update(time, dt); zoom = ease(zoom, model.zoom || 1, 2.6, dt);
    spin.rotation.y = yaw + (calm ? 0 : 0.09 * Math.sin(time * 0.32) + px * 0.16); tilt.rotation.x = model.tilt + lean + (calm ? 0 : py * 0.06);
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); camera.position.z = zoom * (Math.max(model.height / 2 / t, model.width / 2 / t / camera.aspect) * 1.08 + model.width * 0.3);
    renderer.render(scene, camera);
    const a = model.anchor?.(); tag.hidden = !a; if (a) { if (a.geometry) { a.geometry.boundingSphere || a.geometry.computeBoundingSphere(); p.copy(a.geometry.boundingSphere.center); } else p.set(0, 0, 0); p.applyMatrix4(a.matrixWorld).project(camera); const x = (p.x / 2 + 0.5) * w, y = clamp((0.5 - p.y / 2) * h, 20, h - 20), left = x > w * 0.52, words = tag.offsetWidth - arm, space = (left ? x : w - x) - words - 14; arm = clamp(space, 12, Math.max(34, w * 0.12)); tag.classList.toggle("left", left); tag.style.setProperty("--arm", `${arm}px`); tag.style.transform = `translate(${x}px, ${y}px) translate(${left ? "-100%" : "0"}, -50%)`; }
  }
  // On a slower phone, draw fewer pixels so turning the model stays smooth.
  const tick = (now) => { if (!seen || document.hidden) { running = false; return; } if (shots < 90) { slow += now - last > 30 ? 1 : 0; if (++shots === 90 && slow > 45) { ratio = 1; size(); } } frame(now); requestAnimationFrame(tick); };
  function loop() { if (!running && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
  document.addEventListener("visibilitychange", loop);
  window.model3d = { get turn() { return yaw - goal; }, treat(i) { model.treat(i); face(); }, where(l) { model.where(l); face(); }, still(t) { seen = false; for (let i = 0; i < 200; i++) { time = t - 200 / 60 + i / 60; model.update(time, 1 / 60); } yaw = goal; lean = 0; zoom = model.zoom || 1; frame(last + 16); } };
  frame(performance.now()); loop(); box.classList.add("live"); box.dispatchEvent(new Event("ready"));
}
start().catch((e) => { console.warn(e); box.classList.add("flat"); });
