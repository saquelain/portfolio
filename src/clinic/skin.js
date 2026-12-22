import { THREE, mat, metal, mesh, group, blob, tube, ease, clamp, lerp, smoothstep, calm, rand } from "./kit.js";

const W = 1.95, D = 1.55, outline = (a) => { const c = Math.cos(a), s = Math.sin(a), n = 3.6; return (Math.abs(c / W) ** n + Math.abs(s / D) ** n) ** (-1 / n); };
const wave = (x, z) => 0.045 * Math.sin(x * 4.6 + 0.4) * Math.cos(z * 4.2) + 0.02 * Math.sin(x * 9 + z * 6), top = (x, z) => 0.03 * Math.sin(x * 1.7 + 0.6) + 0.025 * Math.cos(z * 2.1) + 0.0025 * Math.sin(x * 30) * Math.sin(z * 28);
// One layer of skin: a soft-edged slab whose top and bottom can ripple.
function slab(up, down, round = 0.06) {
  const N = 120, R = 34, pos = [], idx = [], ring = (r, y, k) => { for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, q = outline(a) * r, x = Math.cos(a) * q, z = Math.sin(a) * q; pos.push(x, y(x, z) + k, z); } };
  pos.push(0, up(0, 0), 0); for (let j = 1; j <= R; j++) ring((j / R) * 0.965, up, 0);
  for (let j = 1; j <= 5; j++) { const t = (j / 5) * (Math.PI / 2); ring(0.965 + 0.035 * Math.sin(t), up, -round * (1 - Math.cos(t))); }
  for (let j = 1; j <= 6; j++) ring(1, (x, z) => lerp(up(x, z) - round, down(x, z), j / 6), 0);
  const rows = R + 11; for (let i = 0; i < N; i++) { idx.push(0, 1 + ((i + 1) % N), 1 + i); for (let j = 0; j < rows - 1; j++) { const a = 1 + j * N + i, b = 1 + j * N + ((i + 1) % N); idx.push(a, b, a + N, b, b + N, a + N); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export default function skin() {
  const r = rand(11), root = new THREE.Group(), y0 = 0.75, info = {};
  const layer = (name, geo, m) => { const g = group(mesh(geo, m)); g.children[0].userData.part = name; root.add(g); return (info[name] = g); };
  const face = slab((x, z) => y0 + top(x, z), (x, z) => 0.5 + wave(x, z), 0.09), tone = new THREE.Color(0xe9c8b2), n = face.attributes.position.count; face.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  const skinMat = mat(0xffffff, { vertexColors: true, roughness: 0.46, sheen: 0.5, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffd9c8) }), brass = metal(0xe0bd86, 0.22), steel = metal(0xdfe3e4, 0.16);
  const epi = layer("Top layer (epidermis)", face, skinMat), derm = layer("Middle layer (dermis)", slab((x, z) => 0.5 + wave(x, z), () => -0.62, 0.02), mat(0xd8a097, { roughness: 0.26 })), fat = layer("Fat layer", slab((x, z) => -0.62, (x, z) => -1.12, 0.05), mat(0xf1e2ca, { roughness: 0.22 }));
  for (const [c, y, f, ph] of [[0x8c1d2b, -0.3, 7, 0], [0xb08a56, -0.4, 6, 1.4]]) derm.add(mesh(tube(Array.from({ length: 90 }, (_, i) => { const a = (i / 90) * Math.PI * 2, q = outline(a) + 0.015; return [Math.cos(a) * q, y + 0.055 * Math.sin(a * f + ph), Math.sin(a) * q]; }), 0.0115, 400, true), mat(c, { roughness: 0.25 })));

  const dark = mat(0x4a3027, { roughness: 0.4 }), sheath = mat(0xe0b49c, { roughness: 0.4 }), hairs = [];
  const spots = [[-1.35, D - 0.03], [-0.62, D - 0.01], [0.14, D], [0.9, D - 0.01], [1.5, D - 0.12]]; for (let i = 0; i < 12; i++) spots.push([-1.4 + (i % 4) * 0.9 + r() * 0.35, -1.1 + Math.floor(i / 4) * 0.72 + r() * 0.24]);
  for (const [x, z] of spots) {
    const lean = 0.24 + r() * 0.06, h = 0.42 + r() * 0.1, strand = mesh(tube([[0, -1.05, 0], [0, -0.35, 0], [lean * 0.1, h * 0.18, 0.01], [lean * 0.45, h * 0.62, 0.03], [lean, h, 0.06]], 0.0075, 40), dark), g = group(strand, mesh(blob(0.036, 0.05, 0.036), dark, 0, -1.06, 0)); g.position.set(x, y0 + top(x, z), z); epi.add(g);
    if (z > D - 0.2) derm.add(mesh(blob(0.075, 0.11, 0.05), sheath, x, y0 - 1.08, z - 0.02), mesh(tube([[x, y0 - 0.95, z - 0.02], [x, 0.42, z - 0.02]], 0.03, 20), sheath));
    hairs.push({ g, home: g.position.clone(), seed: r(), x });
  }
  const bumps = [[-0.95, 0.55, 0.2], [-0.2, 0.95, 0.15], [0.45, 0.25, 0.23], [1.15, 0.8, 0.17], [-0.45, -0.25, 0.16], [1.2, -0.35, 0.18], [0.1, -0.85, 0.14]].map(([x, z, s]) => { const g = group(mesh(blob(s * 0.8, s * 0.3, s * 0.8), mat(0xc4615a, { roughness: 0.4 })), mesh(blob(s * 0.2, s * 0.1, s * 0.2), mat(0xf6e6cc, { roughness: 0.2 }), 0, s * 0.25, 0)); g.position.set(x, y0 + top(x, z) - 0.01, z); g.scale.setScalar(0.001); epi.add(g); return g; });
  const patches = [[-0.7, 0.45, 0.5], [0.75, 0.65, 0.42], [0.35, -0.5, 0.55], [-1.2, -0.6, 0.34], [1.35, -0.55, 0.3]], P = face.attributes.position, mask = Array.from({ length: n }, (_, i) => { const x = P.getX(i), z = P.getZ(i); return P.getY(i) < 0.6 ? 0 : Math.max(...patches.map(([a, b, s]) => smoothstep(1 - Math.hypot(x - a, z - b) / s + 0.13 * Math.sin(x * 9 + z * 7), 0, 0.5))); }), brown = new THREE.Color(0x9a6244), C = face.attributes.color, mix = new THREE.Color(); let stain = -1;
  const paint = (k) => { if (Math.abs(k - stain) < 0.004) return; stain = k; for (let i = 0; i < n; i++) { mix.copy(tone).lerp(brown, mask[i] * k); C.setXYZ(i, mix.r, mix.g, mix.b); } C.needsUpdate = true; };

  const rim = mesh(new THREE.TorusGeometry(0.62, 0.026, 18, 90), steel), lens = mesh(new THREE.CircleGeometry(0.6, 48), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.24, roughness: 0, side: THREE.DoubleSide, depthWrite: false })); lens.castShadow = false;
  const glass = group(rim, lens, mesh(tube([[0.63, 0, 0], [0.8, 0, 0]], 0.022, 4), brass), mesh(tube([[0.8, 0, 0], [1.9, 0, 0]], 0.036, 8), steel)); glass.rotation.set(-1.05, 0, -0.5);
  const beam = mesh(new THREE.CylinderGeometry(0.016, 0.03, 1, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xff2d55, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }), 0, -0.5, 0); beam.castShadow = false;
  const spot = mesh(new THREE.CircleGeometry(0.1, 40), new THREE.MeshBasicMaterial({ color: 0xff2d55, transparent: true, opacity: 0.55, depthWrite: false }), 0, -0.97, 0); spot.rotation.x = -Math.PI / 2; spot.castShadow = false;
  const laser = group(mesh(new THREE.CylinderGeometry(0.125, 0.12, 0.34, 64), steel, 0, 0.38, 0), mesh(new THREE.CylinderGeometry(0.115, 0.035, 0.24, 64), mat(0x1f2324, { roughness: 0.35 }), 0, 0.12, 0), mesh(new THREE.CylinderGeometry(0.127, 0.127, 0.022, 64), brass, 0, 0.25, 0), beam, spot);
  // The peel: a thin film that rolls back from one side.
  const film = new THREE.PlaneGeometry(2 * W * 0.97, 2 * D * 0.97, 90, 30); film.rotateX(-Math.PI / 2); const flat = film.attributes.position.clone(), F = film.attributes.position, sheet = mesh(film, mat(0xf3ddd0, { side: THREE.DoubleSide, roughness: 0.28, iridescence: 0.35, iridescenceIOR: 1.3 })); sheet.visible = false; epi.add(sheet);
  const roll = (k) => { const edge = lerp(W, -W * 0.7, k), R0 = 0.2; for (let i = 0; i < F.count; i++) { const zz = flat.getZ(i) * 0.985, x = flat.getX(i) * (1 - Math.abs(zz / D) ** 3.6) ** (1 / 3.6) * 0.985, base = y0 + top(x, zz) + 0.018, over = x - edge; if (over <= 0) F.setXYZ(i, x, base, zz); else { const a = over / R0, rad = R0 + 0.018 * a; F.setXYZ(i, edge + Math.sin(a) * rad, y0 + 0.05 + R0 - Math.cos(a) * rad + 0.02, zz); } } F.needsUpdate = true; film.computeVertexNormals(); };
  for (const g of [glass, laser]) { g.scale.setScalar(0.001); root.add(g); }

  let act = -1, hit = null, gap = 0, since = 0, peel = 0, k = 0;
  const model = {
    root, width: 4.2, height: 3.3, tilt: 0.42, yaw: -0.5, targets: [epi.children[0], derm.children[0], fat.children[0]],
    treat(i) { act = i; hit = null; since = 0; model.face = model.yaw; },
    pick(o) { const l = o.userData.part; act = -1; hit = hit === l ? null : l; return hit; }, where() {},
    anchor: () => hit && info[hit].children[0],
    update(time, dt) {
      since += dt; model.zoom = hit ? 1.24 : act === 4 ? 1.12 : 1; gap = ease(gap, hit ? 1 : 0, 3, dt); epi.position.y = gap * 0.62 - 0.05; fat.position.y = -gap * 0.55 - 0.05; derm.position.y = -0.05;
      const show = (g, yes) => { const s = ease(g.scale.x, yes ? 1 : 0.001, 7, dt); g.scale.setScalar(s); g.visible = s > 0.01; };
      show(glass, act === 0); glass.position.set(calm ? 0 : 0.75 * Math.sin(time * 0.45), 1.5, 0.35 + (calm ? 0 : 0.3 * Math.cos(time * 0.35)));
      bumps.forEach((b, i) => { const s = ease(b.scale.x, act === 1 && since > i * 0.12 ? 1 + (calm ? 0 : 0.03 * Math.sin(time * 1.8 + i)) : 0.001, 9, dt); b.scale.setScalar(s); b.visible = s > 0.01; });
      k = ease(k, act === 5 ? 1 : 0, 3, dt); paint(k);
      const lx = calm ? 0.2 : lerp(-1.5, 1.7, (since * 0.18) % 1.25 / 1.25); show(laser, act === 4); laser.position.set(lx, y0 + 1, 0.55); beam.material.opacity = calm ? 0.6 : 0.6 + 0.12 * Math.sin(time * 9);
      for (const h of hairs) {
        let out = 0, fall = 0, size = 1;
        if (act === 2 && h.seed > 0.3) { const t = calm ? 0.4 : clamp(((since * 0.17 + h.seed) % 1.3), 0, 1); out = smoothstep(t, 0, 0.45); fall = smoothstep(t, 0.4, 0.72) * 1.42 * (h.x > 0 ? 1 : -1); size = 1 - smoothstep(t, 0.86, 1); }
        if (act === 4) size = h.x < lx ? 0.001 : 1;
        const s = ease(h.g.scale.y, Math.max(0.001, size), act === 2 ? 20 : 8, dt); h.g.scale.setScalar(s); h.g.visible = s > 0.01; h.g.position.set(h.home.x - 1.05 * Math.sin(fall), h.home.y + 1.1 * out - 1.05 + 1.05 * Math.cos(fall), h.home.z); h.g.rotation.z = fall;
      }
      peel = ease(peel, act === 3 ? (calm ? 0.55 : 0.5 - 0.5 * Math.cos(Math.min(since, 60) * 0.55)) : 0, 6, dt); sheet.visible = act === 3; if (sheet.visible) roll(peel);
    },
  };
  paint(0); return model;
}
