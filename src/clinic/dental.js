import { THREE, mat, mesh, group, blob, tube, ease, clamp, smoothstep, calm } from "./kit.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const kinds = { front: [0.25, 0.4, 0.17], side: [0.2, 0.36, 0.16], canine: [0.22, 0.39, 0.2], premolar: [0.21, 0.31, 0.25], molar: [0.29, 0.29, 0.3] };
const order = ["front", "side", "canine", "premolar", "premolar", "molar", "molar"];
const names = { front: "front tooth", side: "front tooth", canine: "canine", premolar: "premolar", molar: "molar" };
const crown = (k) => blob(...kinds[k], k === "molar" ? 0.55 : 0.68, (v) => {
  const up = smoothstep(v.y, 0.05, 1), neck = 0.8 + 0.2 * smoothstep(v.y, -1, 0.1);
  if (k === "molar" || k === "premolar") {
    const cx = k === "molar" ? 0.52 : 0, cz = 0.5, bump = Math.exp(-((Math.abs(v.x) - cx) ** 2 + (Math.abs(v.z) - cz) ** 2) * 8);
    v.y += up * (0.34 * bump - 0.2 * Math.exp(-(v.x ** 2 + v.z ** 2) * 6));
  } else if (k === "canine") { v.x *= 1 - 0.3 * up; v.z *= 1 - 0.55 * up; v.y += up * 0.16 * (1 - Math.abs(v.x)) - up * 0.1; }
  else v.z *= 1 - 0.66 * up;
  v.x *= neck; v.z *= neck;
}, 44);

// The arch: half an ellipse, measured so teeth can sit side by side.
const A = 1.72, B = 2.25, steps = 400, table = [[0, 0]];
for (let i = 1; i <= steps; i++) { const a = (i / steps) * 1.75, b = ((i - 1) / steps) * 1.75; table.push([a, table[i - 1][1] + Math.hypot(A * (Math.sin(a) - Math.sin(b)), B * (Math.cos(a) - Math.cos(b)))]); }
const angleAt = (s) => Math.sign(s) * table.find(([, l]) => l >= Math.abs(s))?.[0] || 0;
const on = (a, out = 0) => { const n = new THREE.Vector2(Math.sin(a) / A, Math.cos(a) / B).normalize(); return new THREE.Vector3(A * Math.sin(a) + n.x * out, 0, B * Math.cos(a) + n.y * out); };

function gum(gaps) {
  const N = 150, M = 28, pos = [], idx = [], end = angleAt(gaps.at(-1) + 0.12);
  for (let i = 0; i <= N; i++) {
    const a = -end + (2 * end * i) / N, s = Math.sign(a) * (table.find(([t]) => t >= Math.abs(a))?.[1] || 0), cap = Math.sqrt(clamp(1 - Math.abs((2 * i) / N - 1) ** 24, 0, 1));
    const gap = Math.min(...gaps.map((g) => Math.abs(Math.abs(s) - g))), rise = 0.12 * Math.exp(-((gap / 0.09) ** 2));
    const out = on(a, 1).sub(on(a)), c = on(a);
    for (let j = 0; j < M; j++) {
      const t = (j / M) * Math.PI * 2, x = Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.75, y = Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** 0.75;
      const w = (0.33 - 0.035 * Math.exp(-((gap / 0.08) ** 2))) * cap, up = y > 0 ? (0.22 + rise * Math.abs(x)) * y : 0.3 * y;
      pos.push(c.x + out.x * x * w, up * (0.3 + 0.7 * cap) - 0.32, c.z + out.z * x * w);
      if (i < N) { const p = i * M + j, q = i * M + ((j + 1) % M); idx.push(p, q, p + M, q, q + M, p + M); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export default function dental(accent) {
  const enamel = 0xfffdf6, stained = new THREE.Color(0xf3e3b4), white = new THREE.Color(enamel), hot = new THREE.Color(0xff7a59), pink = mat(0xe58a8c, { roughness: 0.32, clearcoat: 0.8, side: THREE.DoubleSide });
  const shapes = Object.fromEntries(Object.keys(kinds).map((k) => [k, crown(k)])), gaps = [0]; order.forEach((k) => gaps.push(gaps.at(-1) + kinds[k][0] * 1.9));
  const root = new THREE.Group(), teeth = [], jaws = {}, braces = [];
  for (const jaw of ["Upper", "Lower"]) {
    const up = jaw === "Upper", inner = new THREE.Group(), pivot = group(inner); inner.position.set(0, -0.33, 0.9); pivot.position.z = -1.3; if (up) inner.scale.y = -1, inner.position.y = 0.33;
    const size = up ? 1.04 : 0.98; inner.scale.x *= size; inner.scale.z *= size;
    inner.add(mesh(gum(gaps), pink)); root.add(pivot); jaws[jaw] = pivot;
    const wire = [];
    for (const sideOf of [-1, 1]) order.forEach((k, i) => {
      const a = angleAt(sideOf * (gaps[i] + gaps[i + 1]) / 2), at = on(a), out = on(a, 1).sub(at), skin = mat(enamel, { roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.15, specularIntensity: 0.55 }), rootSkin = mat(0xf0dcae, { roughness: 0.5, side: THREE.DoubleSide });
      const top = mesh(shapes[k], skin), roots = group(...(k === "molar" ? [[-0.13, 0.07], [0.13, 0.07], [0, -0.13]] : [[0, 0]]).map(([x, z]) => { const m = mesh(blob(k === "molar" ? 0.12 : 0.13, 0.46, 0.12, 0.9, (v) => { const t = smoothstep(-v.y, -0.4, 1); v.x *= 1 - 0.62 * t; v.z *= 1 - 0.62 * t; v.x += Math.sign(x) * 0.5 * t * t; }, 20), rootSkin, x, -0.55, z); return m; }));
      roots.scale.setScalar(0.01); roots.visible = false;
      const tooth = group(top, roots); tooth.position.copy(at); tooth.rotation.y = Math.atan2(out.x, out.z); inner.add(tooth);
      const label = `${jaw} ${sideOf < 0 ? "right" : "left"} ${names[k]}`, t = { jaw, k, tooth, top, roots, skin, rootSkin, home: at.clone(), out, yaw: Math.atan2(out.x, out.z), label, lift: 0, glow: 0, s: sideOf * i, side: sideOf, i };
      top.userData.part = label; top.userData.tooth = t; teeth.push(t);
      const face = kinds[k][2] * (k === "molar" || k === "premolar" ? 1 : 0.86), b = mesh(new RoundedBoxGeometry(0.17, 0.15, 0.09, 3, 0.03), mat(accent, { metalness: 0.35, roughness: 0.25 }), at.x + out.x * (face + 0.03), 0.02, at.z + out.z * (face + 0.03));
      b.rotation.y = t.yaw; b.scale.setScalar(0.001); inner.add(b); braces.push({ b, order: Math.abs(i) }); wire.push([a, new THREE.Vector3(at.x + out.x * (face + 0.09), 0.02, at.z + out.z * (face + 0.09))]);
    });
    const w = mesh(tube(wire.sort((p, q) => p[0] - q[0]).map((p) => p[1]), 0.022, 160), mat(0xdfe6ea, { metalness: 1, roughness: 0.2 })); w.visible = false; inner.add(w); braces.push({ b: w, wire: true });
  }
  const tongue = mesh(blob(0.92, 0.26, 1.35, 0.85, (v) => { v.y -= 0.3 * Math.exp(-(v.x * v.x) * 14) * (v.y > 0 ? 1 : 0); }), mat(0xd96f77, { roughness: 0.38 }), 0, -0.62, 1.25); jaws.Lower.add(tongue);

  // Tools, one per treatment.
  const steel = mat(0xe8eef1, { metalness: 1, roughness: 0.16 }), white2 = mat(0xffffff, { roughness: 0.3 }), col = mat(accent, { roughness: 0.3 });
  const ring = mesh(new THREE.TorusGeometry(0.34, 0.045, 16, 48), steel), glass = mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.03, 40), mat(0xffffff, { metalness: 1, roughness: 0.03 })); glass.rotation.x = Math.PI / 2;
  const mirror = group(ring, glass, mesh(tube([[0, -0.34, 0], [0.05, -0.8, 0.1], [0.12, -2.4, 0.5]], 0.045), steel));
  const brush = group(mesh(new RoundedBoxGeometry(0.95, 0.12, 0.26, 4, 0.06), white2), mesh(new RoundedBoxGeometry(2.3, 0.16, 0.2, 4, 0.08), col, 1.75, 0, 0), ...Array.from({ length: 24 }, (_, i) => mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.3, 8), i % 4 > 1 ? col : white2, -0.4 + (i % 8) * 0.115, 0, (Math.floor(i / 8) - 1) * 0.08)));
  brush.children.slice(2).forEach((c) => { c.position.y = c.position.z; c.position.z = -0.18; c.rotation.x = Math.PI / 2; });
  const foam = Array.from({ length: 16 }, (_, i) => { const m = mesh(new THREE.SphereGeometry(0.05 + (i % 4) * 0.025, 16, 12), mat(0xffffff, { transparent: true, opacity: 0.7, roughness: 0.05 })); m.castShadow = false; return m; });
  const inlay = mesh(blob(0.17, 0.06, 0.17, 0.7), mat(0x3d2a22, { roughness: 0.6 })), pulp = group(...[[-0.13, 0.07], [0.13, 0.07], [0, -0.13]].map(([x, z]) => mesh(tube([[0, 0.06, 0], [x * 0.7, -0.15, z * 0.7], [x, -0.5, z], [x * 1.35, -0.92, z]], 0.035, 30), new THREE.MeshStandardMaterial({ color: 0xe0312d, emissive: 0xc01818, emissiveIntensity: 0.6 }))), mesh(blob(0.14, 0.1, 0.14), new THREE.MeshStandardMaterial({ color: 0xe0312d, emissive: 0xc01818, emissiveIntensity: 0.6 }), 0, 0.06, 0));
  const cap = mesh(shapes.molar, mat(0xf0b13c, { metalness: 1, roughness: 0.18, side: THREE.DoubleSide }));
  [mirror, brush].forEach((g) => { g.scale.setScalar(0.001); root.add(g); }); foam.forEach((f) => { f.visible = false; root.add(f); });

  let act = -1, since = 0, chosen = null, open = 0.02;
  const front = teeth.find((t) => t.jaw === "Lower" && t.k === "molar" && t.side === 1);
  const needsTooth = (i) => i === 2 || i === 3 || i === 4;
  const model = {
    root, width: 4.0, height: 3.1, tilt: 0.16, yaw: -0.34, targets: teeth.map((t) => t.top),
    treat(i) { act = i; since = 0; if (needsTooth(i)) { if (!chosen || chosen.k !== "molar" || chosen.jaw !== "Lower") chosen = front; [inlay, pulp, cap].forEach((m) => m.removeFromParent()); chosen.tooth.add([inlay, pulp, cap][i - 2]); model.face = -chosen.yaw * 0.62; } else { chosen = null; model.face = i === 5 ? 0 : -0.25; } return null; },
    pick(o) { const t = o.userData.tooth; chosen = chosen === t && act < 0 ? null : t; act = -1; model.face = chosen ? -t.yaw * 0.72 : model.yaw; return chosen ? t.label : null; },
    where(label) { const t = teeth.find((x) => x.label === label); if (!t) return; act = -1; chosen = t; model.face = -t.yaw * 0.72; },
    anchor: () => act < 0 && chosen?.top,
    update(time, dt) {
      since += dt;
      open = ease(open, act === 5 ? 0.06 : act === 1 ? 0.12 : needsTooth(act) ? 0.36 : 0.24 + (calm ? 0 : 0.03 * Math.sin(time * 1.1)), 4, dt);
      jaws.Lower.rotation.x = open * 0.72; jaws.Upper.rotation.x = -open * 0.38;
      const sweep = calm ? 1 : (since * 0.55) % 2.4 - 0.2;
      for (const t of teeth) {
        const me = t === chosen, work = me && needsTooth(act);
        t.lift = ease(t.lift, me ? 1 : 0, 7, dt); t.glow = ease(t.glow, me && act < 0 ? 1 : 0, 8, dt);
        t.tooth.position.copy(t.home).addScaledVector(t.out, t.lift * 0.3); t.tooth.position.y = t.lift * (work ? 0.78 : 0.4); t.tooth.scale.setScalar(1 + t.lift * (work ? 0.55 : 0.16)); t.tooth.rotation.x = work ? ease(t.tooth.rotation.x, act === 2 ? 0.62 : 0.12, 6, dt) : ease(t.tooth.rotation.x, 0, 6, dt);
        t.roots.visible = t.lift > 0.02; t.roots.scale.setScalar(Math.max(0.01, t.lift));
        const clean = act === 1 && t.jaw === "Upper" && !calm ? smoothstep((sweep - 1) * 7, t.s - 1.2, t.s + 0.6) : 1;
        t.skin.color.copy(act === 1 && t.jaw === "Upper" ? stained : white).lerp(white, clean).lerp(hot, t.glow * 0.62); t.skin.emissive.copy(hot); t.skin.emissiveIntensity = t.glow * (calm ? 0.2 : 0.16 + 0.1 * Math.sin(time * 5));
        const see = me && act === 3; for (const m of [t.skin, t.rootSkin]) { if (m.transparent !== see) { m.transparent = see; m.depthWrite = !see; m.needsUpdate = true; } m.opacity = ease(m.opacity, see ? 0.34 : 1, 5, dt); }
      }
      const show = (g, yes) => { const s = ease(g.scale.x, yes ? 1 : 0.001, 7, dt); g.scale.setScalar(s); g.visible = s > 0.01; };
      show(mirror, act === 0); const m = calm ? 0.4 : Math.sin(time * 0.9) * 0.75, mp = on(m, 0.62); mirror.position.set(mp.x, -0.1, mp.z - 0.75); mirror.rotation.set(-0.2, m, -0.12);
      show(brush, act === 1); const bx = clamp((sweep - 1) * 1.25, -1.35, 1.35), ba = Math.asin(clamp(bx / 1.75, -0.95, 0.95)), bp = on(ba, 0.5); brush.position.set(bp.x, 0.38 + (calm ? 0 : 0.05 * Math.sin(time * 22)), bp.z - 0.66); brush.rotation.set(0, ba * 0.8, 0.06);
      foam.forEach((f, i) => { f.visible = act === 1 && !calm; if (f.visible) { const l = (time * 0.6 + i * 0.137) % 1, a = ((i * 0.618) % 1) * 2 - 1, p = on(a * 0.9, 0.5 + 0.25 * l); f.position.set(p.x, 0.2 + l * 0.9, p.z - 0.6); f.scale.setScalar(Math.sin(l * Math.PI)); } });
      inlay.position.set(0, 0.24, 0); const fill = act === 2 ? smoothstep(calm ? 9 : since % 5, 1.2, 1.7) : 0; inlay.material.color.set(0x3d2a22).lerp(new THREE.Color(accent), fill); inlay.scale.setScalar(1 + 0.25 * Math.sin(Math.PI * fill)); inlay.visible = act === 2;
      pulp.visible = act === 3; pulp.scale.setScalar(calm ? 1 : 1 + 0.05 * Math.sin(time * 6));
      cap.visible = act === 4; const drop = act === 4 ? 1 - smoothstep(calm ? 9 : since % 5.5, 0.5, 1.7) : 1; cap.position.y = 0.035 + drop * 1.15; cap.rotation.y = drop * 2; cap.scale.setScalar(1.09);
      braces.forEach((x) => { if (x.wire) x.b.visible = act === 5 && since > 0.9; else { const s = ease(x.b.scale.x, act === 5 && since > x.order * 0.09 ? 1 : 0.001, 10, dt); x.b.scale.setScalar(s); x.b.visible = s > 0.01; } });
    },
  };
  root.position.y = 0; return model;
}
