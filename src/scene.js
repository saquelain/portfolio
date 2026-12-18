/*
 * 3D background: one particle system that morphs between a shape per section
 * as you scroll, pushed around by the cursor. If SITE.model.src is set, your GLB
 * is loaded into the hero: its surface is sampled into particles and the real
 * animated model fades in on top.
 *
 * Source file: edit here, then run `npm run build` to update js/scene.bundle.js.
 */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { MeshSurfaceSampler } from "three/addons/math/MeshSurfaceSampler.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const SITE = window.SITE || {};
const MODEL = SITE.model || {};
const isMobile = matchMedia("(max-width: 760px)").matches || matchMedia("(pointer: coarse)").matches;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const N = isMobile ? 7000 : 15000;
const emit = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));

// Where each shape sits on screen: x/y offset, scale, opacity, tilt and whether it spins.
const LAYOUT = {
  sphere: { x: 2.6, y: 0.1, s: 1, o: 1, rx: 0.15, rz: 0, spin: 1 },
  model: { x: 2.6, y: -0.1, s: 1, o: 0.55, rx: 0, rz: 0, spin: 0 },
  code: { x: -3.0, y: 0, s: 0.95, o: 0.95, rx: 0, rz: 0, spin: 0 },
  browser: { x: 0, y: 0, s: 1.35, o: 0.3, rx: 0, rz: 0, spin: 0 },
  helix: { x: 2.9, y: 0, s: 1, o: 0.95, rx: 0, rz: 0.45, spin: 1 },
  galaxy: { x: 0, y: -0.6, s: 1.45, o: 0.9, rx: 1.0, rz: 0, spin: 1 },
};
const LAYOUT_MOBILE = {
  sphere: { x: 0, y: 1.4, s: 0.72, o: 0.55 },
  model: { x: 0, y: 1.0, s: 0.75, o: 0.35 },
  code: { x: 0, y: 2.1, s: 0.55, o: 0.35 },
  browser: { x: 0, y: 0, s: 0.75, o: 0.22 },
  helix: { x: 0, y: 0, s: 0.8, o: 0.35 },
  galaxy: { x: 0, y: 0.2, s: 0.95, o: 0.6 },
};
const layoutFor = (name) => ({ ...LAYOUT[name], ...(isMobile ? LAYOUT_MOBILE[name] : null) });

/* ───────────── shape generators: each returns Float32Array(N*3) ───────────── */
const rand = (a, b) => a + Math.random() * (b - a);
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

function cloud() {
  const a = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(rand(4, 14));
    a.set([v.x, v.y, v.z], i * 3);
  }
  return a;
}

function sphere() {
  const a = new Float32Array(N * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const inner = Math.random() < 0.18;
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const R = inner ? rand(0.4, 1.45) : 1.75 + gauss() * 0.03;
    a.set([Math.cos(th) * r * R, y * R, Math.sin(th) * r * R], i * 3);
  }
  return a;
}

function textShape(text) {
  const W = 600, H = 300;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `700 230px "JetBrains Mono", ui-monospace, monospace`;
  g.fillText(text, W / 2, H / 2 + 10);
  const data = g.getImageData(0, 0, W, H).data;
  const px = [];
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (data[(y * W + x) * 4 + 3] > 128) px.push(x, y);
  const a = new Float32Array(N * 3);
  const sc = 4.4 / W;
  for (let i = 0; i < N; i++) {
    if (!px.length) { a.set([gauss(), gauss(), gauss()], i * 3); continue; }
    const k = (Math.random() * (px.length / 2)) | 0;
    a.set([(px[k * 2] - W / 2 + rand(-1, 1)) * sc, -(px[k * 2 + 1] - H / 2 + rand(-1, 1)) * sc, gauss() * 0.22], i * 3);
  }
  return a;
}

function browser() {
  const w = 4.4, h = 2.9, L = -w / 2, T = h / 2;
  // [kind, weight, x, y, w, h]
  const prims = [
    ["outline", 30, L, T, w, h],
    ["line", 5, L, T - 0.38, w, 0],
    ["dot", 1.2, L + 0.22, T - 0.19, 0.06, 0], ["dot", 1.2, L + 0.42, T - 0.19, 0.06, 0], ["dot", 1.2, L + 0.62, T - 0.19, 0.06, 0],
    ["outline", 4, L + 1.1, T - 0.08, 2.2, 0.22],
    ["fill", 16, L + 0.3, T - 0.65, 2.1, 0.9],
    ["fill", 3, L + 2.7, T - 0.7, 1.3, 0.1], ["fill", 3, L + 2.7, T - 0.95, 1.1, 0.1], ["fill", 3, L + 2.7, T - 1.2, 1.25, 0.1],
    ["outline", 7, L + 0.3, T - 1.8, 1.1, 0.85], ["outline", 7, L + 1.65, T - 1.8, 1.1, 0.85], ["outline", 7, L + 3.0, T - 1.8, 1.1, 0.85],
  ];
  const total = prims.reduce((s, p) => s + p[1], 0);
  const a = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    let r = Math.random() * total, p = prims[0];
    for (const q of prims) { if ((r -= q[1]) <= 0) { p = q; break; } }
    const [kind, , x, y, pw, ph] = p;
    let px, py;
    if (kind === "fill") { px = x + Math.random() * pw; py = y - Math.random() * ph; }
    else if (kind === "line") { px = x + Math.random() * pw; py = y; }
    else if (kind === "dot") { const t = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * pw; px = x + Math.cos(t) * rr; py = y + Math.sin(t) * rr; }
    else {
      const per = 2 * (pw + ph), d = Math.random() * per;
      if (d < pw) { px = x + d; py = y; } else if (d < pw + ph) { px = x + pw; py = y - (d - pw); }
      else if (d < 2 * pw + ph) { px = x + pw - (d - pw - ph); py = y - ph; } else { px = x; py = y - ph + (d - 2 * pw - ph); }
    }
    a.set([px + gauss() * 0.012, py + gauss() * 0.012, gauss() * 0.05], i * 3);
  }
  return a;
}

function helix() {
  const a = new Float32Array(N * 3);
  const H = 4.6, R = 1.05, turns = 2.4, rungs = 22;
  for (let i = 0; i < N; i++) {
    let t, x, z, y;
    if (Math.random() < 0.72) {
      t = Math.random();
      const ang = t * turns * Math.PI * 2 + (Math.random() < 0.5 ? 0 : Math.PI);
      const r = R + gauss() * 0.07;
      x = Math.cos(ang) * r; z = Math.sin(ang) * r; y = (t - 0.5) * H;
    } else {
      t = ((Math.random() * rungs) | 0) / (rungs - 1);
      const ang = t * turns * Math.PI * 2, s = rand(-1, 1);
      x = Math.cos(ang) * R * s; z = Math.sin(ang) * R * s; y = (t - 0.5) * H + gauss() * 0.02;
    }
    a.set([x, y, z], i * 3);
  }
  return a;
}

function galaxy() {
  const a = new Float32Array(N * 3);
  const arms = 3;
  for (let i = 0; i < N; i++) {
    const r = Math.pow(Math.random(), 1.6) * 3.2;
    const ang = ((i % arms) / arms) * Math.PI * 2 + r * 1.35;
    const spread = 0.08 + r * 0.12;
    a.set([Math.cos(ang) * r + gauss() * spread, gauss() * 0.22 * (1 - r / 3.6), Math.sin(ang) * r + gauss() * spread], i * 3);
  }
  return a;
}

function sampleModel(root) {
  root.updateMatrixWorld(true);
  const meshes = [];
  root.traverse((o) => o.isMesh && o.geometry?.attributes.position && meshes.push(o));
  if (!meshes.length) return null;
  const weights = meshes.map((m) => (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count));
  const total = weights.reduce((s, w) => s + w, 0);
  const a = new Float32Array(N * 3);
  const v = new THREE.Vector3();
  let k = 0;
  meshes.forEach((m, mi) => {
    const count = mi === meshes.length - 1 ? N - k : Math.round((weights[mi] / total) * N);
    const geo = m.geometry.clone();
    geo.applyMatrix4(m.matrixWorld);
    const sampler = new MeshSurfaceSampler(new THREE.Mesh(geo)).build();
    for (let i = 0; i < count && k < N; i++, k++) { sampler.sample(v); a.set([v.x, v.y, v.z], k * 3); }
    geo.dispose();
  });
  return a;
}

/* ───────────── shaders ───────────── */
const NOISE = /* glsl */ `
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+2.0*C.xxx; vec3 x3=x0-1.0+3.0*C.xxx;
  i=mod(i,289.0);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=1.0/7.0; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const vertexShader = /* glsl */ `
attribute vec3 aFrom; attribute vec3 aTo; attribute float aRand;
uniform float uMix, uTime, uSize, uPixelRatio, uScatter, uWobble, uSpin, uSpinFrom, uSpinTo, uMouseStrength;
uniform vec3 uMouse, uColA, uColB, uColC;
varying vec3 vColor; varying float vAlpha;
${NOISE}
void main(){
  float d = aRand * 0.45;
  float t = smoothstep(d, d + 0.55, uMix);
  vec3 p = mix(aFrom, aTo, t);
  float ang = uSpin * mix(uSpinFrom, uSpinTo, t);
  float c = cos(ang), s = sin(ang);
  p.xz = mat2(c, -s, s, c) * p.xz;
  float burst = sin(t * 3.14159);
  vec3 q = p * 0.55 + uTime * 0.12;
  vec3 n = vec3(snoise(q), snoise(q + 17.0), snoise(q + 41.0));
  p += n * (uWobble + burst * uScatter);
  vec4 world = modelMatrix * vec4(p, 1.0);
  vec3 dir = world.xyz - uMouse;
  float dist = length(dir);
  world.xyz += normalize(dir + 1e-4) * smoothstep(1.6, 0.0, dist) * uMouseStrength;
  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (0.5 + aRand) * uPixelRatio * (8.0 / -mv.z) * (1.0 + burst * 0.6);
  float h = clamp(p.y * 0.22 + 0.5 + n.x * 0.18, 0.0, 1.0);
  vColor = mix(uColA, uColB, h);
  if (aRand > 0.982) vColor = uColC;
  vAlpha = 0.55 + 0.45 * sin(uTime * 1.6 + aRand * 60.0);
}`;

const fragmentShader = /* glsl */ `
uniform float uOpacity;
varying vec3 vColor; varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = pow(smoothstep(0.5, 0.0, d), 1.7);
  gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
}`;

/* ───────────── setup ───────────── */
async function start() {
  const canvas = document.getElementById("gl");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    document.documentElement.classList.add("no-webgl");
    emit("scene:ready");
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 8);

  const group = new THREE.Group();
  scene.add(group);

  const colors = SITE.theme?.particles || ["#6d4aff", "#22d3ee", "#d4ff3a"];
  const geometry = new THREE.BufferGeometry();
  const from = new THREE.BufferAttribute(new Float32Array(N * 3), 3);
  const to = new THREE.BufferAttribute(new Float32Array(N * 3), 3);
  const rnd = new Float32Array(N);
  for (let i = 0; i < N; i++) rnd[i] = Math.random();
  geometry.setAttribute("position", to); // used only for bounds
  geometry.setAttribute("aFrom", from);
  geometry.setAttribute("aTo", to);
  geometry.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));

  const uniforms = {
    uMix: { value: 0 }, uTime: { value: 0 }, uSize: { value: isMobile ? 5.5 : 6.5 },
    uPixelRatio: { value: renderer.getPixelRatio() }, uScatter: { value: 0.9 }, uWobble: { value: 0.035 },
    uSpin: { value: 0 }, uSpinFrom: { value: 1 }, uSpinTo: { value: 1 },
    uMouse: { value: new THREE.Vector3(99, 99, 0) }, uMouseStrength: { value: isMobile ? 0.35 : 0.55 },
    uOpacity: { value: 1 },
    uColA: { value: new THREE.Color(colors[0]) }, uColB: { value: new THREE.Color(colors[1]) }, uColC: { value: new THREE.Color(colors[2]) },
  };
  const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  group.add(points);

  /* sections → shapes */
  await document.fonts.ready.catch(() => {});
  const sections = [...document.querySelectorAll("[data-scene]")];
  const gens = { sphere, code: () => textShape(SITE.codeGlyph || "</>"), browser, helix, galaxy };
  const names = sections.map((s) => s.dataset.scene);
  const shapes = names.map((n) => (gens[n] || sphere)());
  const intro = cloud();

  /* optional GLB model */
  let model = null, mixer = null, actions = [], clipIndex = 0;
  if (MODEL.src) {
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      const rim = new THREE.DirectionalLight(colors[0], 3);
      rim.position.set(-3, 2, -4);
      scene.add(rim);

      const loader = new GLTFLoader();
      const draco = new DRACOLoader();
      draco.setDecoderPath("vendor/draco/");
      loader.setDRACOLoader(draco);
      const gltf = await loader.loadAsync(MODEL.src);
      const root = gltf.scene;

      // Fit the model into a ~3.4 unit box centred on the origin.
      const box = new THREE.Box3().setFromObject(root);
      const size = box.getSize(new THREE.Vector3());
      const fit = (3.4 / Math.max(size.x, size.y, size.z)) * (MODEL.scale ?? 1);
      root.scale.setScalar(fit);
      root.position.copy(box.getCenter(new THREE.Vector3()).multiplyScalar(-fit));
      root.position.y += MODEL.offsetY ?? 0;
      model = new THREE.Group();
      model.rotation.y = MODEL.rotationY ?? 0;
      model.add(root);
      root.traverse((o) => {
        if (o.isMesh) {
          o.frustumCulled = false;
          [].concat(o.material).forEach((m) => { m.transparent = true; m.userData.baseOpacity = m.opacity; });
        }
      });
      group.add(model);

      const sampled = sampleModel(model);
      if (sampled && names[0] === "sphere") { shapes[0] = sampled; names[0] = "model"; }

      const clips = [...gltf.animations];
      for (const url of MODEL.animations || []) {
        try { clips.push(...(await loader.loadAsync(url)).animations); } catch (e) { console.warn("Animation file failed to load:", url, e); }
      }
      if (clips.length) {
        mixer = new THREE.AnimationMixer(root);
        actions = clips.map((c) => mixer.clipAction(c));
        clipIndex = Math.max(0, clips.findIndex((c) => c.name === MODEL.clip));
        actions[clipIndex].play();
        emit("scene:clips", { names: clips.map((c) => c.name), current: clipIndex });
        window.addEventListener("scene:nextclip", () => {
          const prev = actions[clipIndex];
          clipIndex = (clipIndex + 1) % actions.length;
          actions[clipIndex].reset().play();
          prev.crossFadeTo(actions[clipIndex], 0.5, false);
          emit("scene:clips", { names: clips.map((c) => c.name), current: clipIndex });
        });
      }
    } catch (e) {
      console.warn("Model failed to load, showing the default sphere instead:", e);
    }
  }
  const setModelOpacity = (o) => {
    if (!model) return;
    model.visible = o > 0.01;
    model.traverse((m) => m.isMesh && [].concat(m.material).forEach((mat) => (mat.opacity = o * (mat.userData.baseOpacity ?? 1))));
  };

  /* state */
  let pair = -1; // which section index is in aFrom
  const setPair = (i) => {
    pair = i;
    from.array.set(shapes[i]);
    to.array.set(shapes[Math.min(i + 1, shapes.length - 1)]);
    from.needsUpdate = to.needsUpdate = true;
    uniforms.uSpinFrom.value = layoutFor(names[i]).spin;
    uniforms.uSpinTo.value = layoutFor(names[Math.min(i + 1, shapes.length - 1)]).spin;
  };
  // intro: cloud → first shape
  from.array.set(intro); to.array.set(shapes[0]);
  from.needsUpdate = to.needsUpdate = true;
  uniforms.uSpinFrom.value = uniforms.uSpinTo.value = layoutFor(names[0]).spin;
  let introT = 0, introRunning = false, introDone = false;
  const beginIntro = () => { if (reduceMotion) { introT = 1; } introRunning = true; };
  window.addEventListener("site:intro", beginIntro, { once: true });

  let progress = 0, targetProgress = 0;
  let centers = [];
  const measure = () => {
    centers = sections.map((s) => { const r = s.getBoundingClientRect(); return r.top + scrollY + r.height / 2; });
  };
  const computeTarget = () => {
    const v = scrollY + innerHeight / 2;
    if (v <= centers[0]) return 0;
    for (let i = 0; i < centers.length - 1; i++) {
      if (v < centers[i + 1]) {
        const f = (v - centers[i]) / (centers[i + 1] - centers[i]);
        return i + THREE.MathUtils.clamp((f - 0.2) / 0.6, 0, 1);
      }
    }
    return centers.length - 1;
  };

  let W = 0, H = 0;
  const resize = () => {
    const w = innerWidth, h = innerHeight;
    if (w === W && Math.abs(h - H) < 120) { measure(); return; }
    W = w; H = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    measure();
  };
  resize();
  addEventListener("resize", resize);
  new ResizeObserver(measure).observe(document.body);

  /* pointer */
  const ndc = new THREE.Vector2(9, 9), smoothNdc = new THREE.Vector2();
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3();
  addEventListener("pointermove", (e) => ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), { passive: true });
  document.addEventListener("pointerleave", () => ndc.set(9, 9));

  let lastScroll = scrollY, velocity = 0, spinAngle = 0;
  const timer = new THREE.Timer();
  timer.connect(document);
  const cur = { ...layoutFor(names[0]) };

  renderer.setAnimationLoop(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    const time = timer.getElapsed();
    uniforms.uTime.value = reduceMotion ? time * 0.3 : time;

    // scroll velocity
    const sv = (scrollY - lastScroll) / Math.max(dt, 1e-3);
    lastScroll = scrollY;
    velocity += (sv - velocity) * 0.1;
    spinAngle += dt * (0.18 + Math.min(Math.abs(velocity) / 2500, 1.5));
    uniforms.uSpin.value = spinAngle;

    if (!introDone) {
      if (introRunning) introT = Math.min(1, introT + dt / 2.4);
      const e = 1 - Math.pow(1 - introT, 3);
      uniforms.uMix.value = e;
      uniforms.uScatter.value = 1.6;
      if (introT >= 1) { introDone = true; uniforms.uScatter.value = 0.9; progress = targetProgress = computeTarget(); setPair(Math.min(Math.floor(progress), shapes.length - 1)); }
    } else {
      targetProgress = computeTarget();
      progress += (targetProgress - progress) * (reduceMotion ? 1 : Math.min(1, dt * 4));
      const i = Math.min(Math.floor(progress), shapes.length - 1);
      if (i !== pair) setPair(i);
      uniforms.uMix.value = progress - i;
    }

    // blend layout between the two active sections
    const iA = introDone ? pair : 0, iB = Math.min(iA + 1, names.length - 1);
    const m = introDone ? THREE.MathUtils.smoothstep(uniforms.uMix.value, 0, 1) : 0;
    const A = layoutFor(names[iA]), B = layoutFor(names[iB]);
    const narrow = Math.min(1, camera.aspect / 1.6);
    for (const k of ["x", "y", "s", "o", "rx", "rz"]) {
      const target = (A[k] ?? 0) + ((B[k] ?? 0) - (A[k] ?? 0)) * m;
      cur[k] += (target - cur[k]) * Math.min(1, dt * 6);
    }
    smoothNdc.lerp(ndc.x > 5 ? new THREE.Vector2() : ndc, Math.min(1, dt * 4));
    group.position.set(cur.x * narrow, cur.y, 0);
    group.scale.setScalar(cur.s * (isMobile ? 1 : Math.max(0.75, narrow)));
    group.rotation.set(cur.rx - smoothNdc.y * 0.18, smoothNdc.x * 0.35 + Math.sin(time * 0.3) * 0.12, cur.rz);
    uniforms.uOpacity.value = cur.o * (introDone ? 1 : 0.4 + 0.6 * introT);

    // model: visible only around the hero, after the intro
    if (model) {
      const heroWeight = introDone ? 1 - THREE.MathUtils.clamp(progress * 1.6, 0, 1) : Math.max(0, introT - 0.6) / 0.4;
      setModelOpacity(heroWeight);
      model.rotation.y = (MODEL.rotationY ?? 0) + smoothNdc.x * 0.25;
    }
    mixer?.update(dt);

    // pointer in world space (z = 0 plane)
    if (ndc.x > 5) uniforms.uMouse.value.set(99, 99, 0);
    else { ray.setFromCamera(ndc, camera); if (ray.ray.intersectPlane(plane, hit)) uniforms.uMouse.value.lerp(hit, 0.25); }

    renderer.render(scene, camera);
  });

  emit("scene:ready");
}

start().catch((e) => {
  console.error(e);
  document.documentElement.classList.add("no-webgl");
  emit("scene:ready");
});
