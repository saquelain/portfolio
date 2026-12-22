import { THREE, mat, mesh, group, blob, tube, ease, clamp, lerp, smoothstep, calm, rand } from "./kit.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const W = 1.95, D = 1.55, outline = (a) => { const c = Math.cos(a), s = Math.sin(a), n = 5; return (Math.abs(c / W) ** n + Math.abs(s / D) ** n) ** (-1 / n); };
const wave = (x, z) => 0.05 * Math.sin(x * 6.2) * Math.cos(z * 5.6) + 0.035 * Math.sin(x * 11 + z * 7), top = (x, z) => 0.035 * Math.sin(x * 2.1 + 0.6) + 0.03 * Math.cos(z * 2.6) + 0.006 * Math.sin(x * 26) * Math.sin(z * 24);
// One layer of skin: a soft-edged slab whose top and bottom can ripple.
function slab(up, down, round = 0.06) {
  const N = 120, R = 34, pos = [], idx = [], ring = (r, y, k) => { for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, q = outline(a) * r, x = Math.cos(a) * q, z = Math.sin(a) * q; pos.push(x, y(x, z) + k, z); } };
  pos.push(0, up(0, 0), 0); for (let j = 1; j <= R; j++) ring((j / R) * 0.965, up, 0);
  for (let j = 1; j <= 5; j++) { const t = (j / 5) * (Math.PI / 2); ring(0.965 + 0.035 * Math.sin(t), up, -round * (1 - Math.cos(t))); }
  for (let j = 1; j <= 6; j++) ring(1, (x, z) => lerp(up(x, z) - round, down(x, z), j / 6), 0);
  const rows = R + 11; for (let i = 0; i < N; i++) { idx.push(0, 1 + ((i + 1) % N), 1 + i); for (let j = 0; j < rows - 1; j++) { const a = 1 + j * N + i, b = 1 + j * N + ((i + 1) % N); idx.push(a, b, a + N, b, b + N, a + N); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export default function skin(accent) {
  const r = rand(11), root = new THREE.Group(), y0 = 0.75, info = {};
  const layer = (name, geo, m) => { const g = group(mesh(geo, m)); g.children[0].userData.part = name; root.add(g); return (info[name] = g); };
  const face = slab((x, z) => y0 + top(x, z), (x, z) => 0.5 + wave(x, z), 0.09), tone = new THREE.Color(0xf6c9ae), n = face.attributes.position.count; face.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  const skinMat = mat(0xffffff, { vertexColors: true, roughness: 0.48, clearcoat: 0.25, sheen: 0.4, sheenColor: new THREE.Color(0xff9a86) });
  const epi = layer("Top layer (epidermis)", face, skinMat), derm = layer("Middle layer (dermis)", slab((x, z) => 0.5 + wave(x, z), () => -0.62, 0.02), mat(0xe9858a, { roughness: 0.36 })), fat = layer("Fat layer", slab(() => -0.62, () => -1.22, 0.02), mat(0xf5cf86, { roughness: 0.3 }));
  const lump = new THREE.SphereGeometry(1, 20, 16), butter = mat(0xf9dc9c, { roughness: 0.25, clearcoat: 0.8 }), fats = new THREE.InstancedMesh(lump, butter, 104), m4 = new THREE.Matrix4(); for (let i = 0; i < 104; i++) { const row = i % 2, a = ((Math.floor(i / 2) + row * 0.5) / 52) * Math.PI * 2, q = outline(a) - 0.09, s = 0.17 + 0.045 * r(); m4.makeScale(s, s * 0.95, s).setPosition(Math.cos(a) * q, -0.78 - row * 0.27, Math.sin(a) * q); fats.setMatrixAt(i, m4); } fats.castShadow = true; fats.userData.part = "Fat layer"; fat.add(fats);
  for (const [c, y, f, ph] of [[0xc62f3b, -0.32, 9, 0], [0x3f6fb5, -0.46, 8, 1.4]]) derm.add(mesh(tube(Array.from({ length: 90 }, (_, i) => { const a = (i / 90) * Math.PI * 2, q = outline(a) + 0.015; return [Math.cos(a) * q, y + 0.055 * Math.sin(a * f + ph), Math.sin(a) * q]; }), 0.036, 400, true), mat(c, { roughness: 0.3 })));

  const dark = mat(0x46291d, { roughness: 0.45 }), sheath = mat(0xf7bfa2, { roughness: 0.4 }), hairs = [];
  const spots = [[-1.35, D - 0.03], [-0.62, D - 0.01], [0.14, D], [0.9, D - 0.01], [1.5, D - 0.12]]; for (let i = 0; i < 12; i++) spots.push([-1.4 + (i % 4) * 0.9 + r() * 0.35, -1.1 + Math.floor(i / 4) * 0.72 + r() * 0.24]);
  for (const [x, z] of spots) {
    const lean = 0.25 + r() * 0.25, h = 0.55 + r() * 0.35, strand = mesh(tube([[0, -1.05, 0], [0.02, -0.4, 0], [lean * 0.25, h * 0.35, 0.02], [lean, h, 0.06]], 0.019, 40), dark), g = group(strand, mesh(blob(0.07, 0.085, 0.07), dark, 0, -1.06, 0)); g.position.set(x, y0 + top(x, z), z); epi.add(g);
    if (z > D - 0.2) derm.add(mesh(blob(0.13, 0.17, 0.09), sheath, x, y0 - 1.08, z - 0.02), mesh(tube([[x, y0 - 0.95, z - 0.02], [x, 0.42, z - 0.02]], 0.062, 20), sheath));
    hairs.push({ g, home: g.position.clone(), seed: r(), x });
  }
  const bumps = [[-0.95, 0.55, 0.2], [-0.2, 0.95, 0.15], [0.45, 0.25, 0.23], [1.15, 0.8, 0.17], [-0.45, -0.25, 0.16], [1.2, -0.35, 0.18], [0.1, -0.85, 0.14]].map(([x, z, s]) => { const g = group(mesh(blob(s, s * 0.55, s), mat(0xe5564f, { roughness: 0.3, clearcoat: 0.8 })), mesh(blob(s * 0.36, s * 0.24, s * 0.36), mat(0xfff0cf, { roughness: 0.2 }), 0, s * 0.45, 0)); g.position.set(x, y0 + top(x, z) - 0.01, z); g.scale.setScalar(0.001); epi.add(g); return g; });
  const patches = [[-0.7, 0.45, 0.5], [0.75, 0.65, 0.42], [0.35, -0.5, 0.55], [-1.2, -0.6, 0.34], [1.35, -0.55, 0.3]], P = face.attributes.position, mask = Array.from({ length: n }, (_, i) => { const x = P.getX(i), z = P.getZ(i); return P.getY(i) < 0.6 ? 0 : Math.max(...patches.map(([a, b, s]) => smoothstep(1 - Math.hypot(x - a, z - b) / s + 0.13 * Math.sin(x * 9 + z * 7), 0, 0.5))); }), brown = new THREE.Color(0xa9683f), C = face.attributes.color, mix = new THREE.Color(); let stain = -1;
  const paint = (k) => { if (Math.abs(k - stain) < 0.004) return; stain = k; for (let i = 0; i < n; i++) { mix.copy(tone).lerp(brown, mask[i] * k); C.setXYZ(i, mix.r, mix.g, mix.b); } C.needsUpdate = true; };

  const steel = mat(0xf1f1f1, { metalness: 1, roughness: 0.18 }), col = mat(accent, { roughness: 0.3 }), rim = mesh(new THREE.TorusGeometry(0.62, 0.07, 18, 60), col), lens = mesh(new THREE.CircleGeometry(0.6, 48), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.24, roughness: 0, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })); lens.castShadow = false;
  const glass = group(rim, lens, mesh(tube([[0.62, 0, 0], [0.75, 0, 0]], 0.05, 4), steel), mesh(tube([[0.75, 0, 0], [1.65, 0, 0]], 0.09, 8), col)); glass.rotation.set(-1.05, 0, -0.5);
  const beam = mesh(new THREE.CylinderGeometry(0.07, 0.13, 1, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xff2d55, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }), 0, -0.5, 0); beam.castShadow = false;
  const spot = mesh(new THREE.CircleGeometry(0.2, 32), new THREE.MeshBasicMaterial({ color: 0xff2d55, transparent: true, opacity: 0.55, depthWrite: false }), 0, -0.97, 0); spot.rotation.x = -Math.PI / 2; spot.castShadow = false;
  const laser = group(mesh(new RoundedBoxGeometry(0.42, 0.62, 0.42, 5, 0.12), mat(0xffffff, { roughness: 0.25 }), 0, 0.5, 0), mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.24, 32), col, 0, 0.1, 0), mesh(tube([[0, 0.78, 0], [0.1, 1.15, 0], [0.6, 1.4, -0.3], [1.2, 1.3, -0.8]], 0.06), col), beam, spot);
  // The peel: a thin film that rolls back from one side.
  const film = new THREE.PlaneGeometry(2 * W * 0.97, 2 * D * 0.97, 90, 30); film.rotateX(-Math.PI / 2); const flat = film.attributes.position.clone(), F = film.attributes.position, sheet = mesh(film, mat(0xffd3bd, { side: THREE.DoubleSide, roughness: 0.3, clearcoat: 0.7 })); sheet.visible = false; epi.add(sheet);
  const roll = (k) => { const edge = lerp(W, -W * 0.7, k), R0 = 0.2; for (let i = 0; i < F.count; i++) { const zz = flat.getZ(i) * 0.985, x = flat.getX(i) * (1 - Math.abs(zz / D) ** 5) ** 0.2 * 0.985, base = y0 + top(x, zz) + 0.018, over = x - edge; if (over <= 0) F.setXYZ(i, x, base, zz); else { const a = over / R0, rad = R0 + 0.018 * a; F.setXYZ(i, edge + Math.sin(a) * rad, y0 + 0.05 + R0 - Math.cos(a) * rad + 0.02, zz); } } F.needsUpdate = true; film.computeVertexNormals(); };
  for (const g of [glass, laser]) { g.scale.setScalar(0.001); root.add(g); }

  let act = -1, hit = null, gap = 0, since = 0, peel = 0, k = 0;
  const model = {
    root, width: 4.2, height: 3.4, tilt: 0.5, yaw: -0.42, targets: [epi.children[0], derm.children[0], fat.children[0], fats],
    treat(i) { act = i; hit = null; since = 0; model.face = model.yaw; },
    pick(o) { const l = o.userData.part; act = -1; hit = hit === l ? null : l; return hit; }, where() {},
    anchor: () => hit && info[hit].children[0],
    update(time, dt) {
      since += dt; model.zoom = hit ? 1.24 : act === 4 ? 1.12 : 1; gap = ease(gap, hit ? 1 : 0, 6, dt); epi.position.y = gap * 0.62 - 0.05; fat.position.y = -gap * 0.55 - 0.05; derm.position.y = -0.05;
      const show = (g, yes) => { const s = ease(g.scale.x, yes ? 1 : 0.001, 7, dt); g.scale.setScalar(s); g.visible = s > 0.01; };
      show(glass, act === 0); glass.position.set(calm ? 0 : 0.75 * Math.sin(time * 0.9), 1.55, 0.35 + (calm ? 0 : 0.35 * Math.cos(time * 0.7)));
      bumps.forEach((b, i) => { const s = ease(b.scale.x, act === 1 && since > i * 0.12 ? 1 + (calm ? 0 : 0.07 * Math.sin(time * 4 + i)) : 0.001, 9, dt); b.scale.setScalar(s); b.visible = s > 0.01; });
      k = ease(k, act === 5 ? 1 : 0, 3, dt); paint(k);
      const lx = calm ? 0.2 : lerp(-1.5, 1.7, (since * 0.32) % 1.25 / 1.25); show(laser, act === 4); laser.position.set(lx, y0 + 1, 0.55); beam.material.opacity = calm ? 0.6 : 0.45 + 0.25 * Math.sin(time * 30);
      for (const h of hairs) {
        let out = 0, fall = 0, size = 1;
        if (act === 2 && h.seed > 0.3) { const t = calm ? 0.4 : clamp(((since * 0.28 + h.seed) % 1.3), 0, 1); out = smoothstep(t, 0, 0.45); fall = smoothstep(t, 0.4, 0.72) * 1.42 * (h.x > 0 ? 1 : -1); size = 1 - smoothstep(t, 0.86, 1); }
        if (act === 4) size = h.x < lx ? 0.001 : 1;
        const s = ease(h.g.scale.y, Math.max(0.001, size), act === 2 ? 20 : 8, dt); h.g.scale.setScalar(s); h.g.visible = s > 0.01; h.g.position.set(h.home.x - 1.05 * Math.sin(fall), h.home.y + 1.1 * out - 1.05 + 1.05 * Math.cos(fall), h.home.z); h.g.rotation.z = fall;
      }
      peel = ease(peel, act === 3 ? (calm ? 0.55 : 0.5 - 0.5 * Math.cos(Math.min(since, 60) * 0.9)) : 0, 6, dt); sheet.visible = act === 3; if (sheet.visible) roll(peel);
    },
  };
  paint(0); return model;
}
