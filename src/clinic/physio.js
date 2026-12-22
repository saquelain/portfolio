import { THREE, mat, mesh, group, blob, limb, tube, ease, calm } from "./kit.js";

export default function physio(accent) {
  const hot = new THREE.Color(accent), base = 0xfbf1e2, parts = [], J = {};
  const part = (label, geo, x, y, z, color = base) => { const m = mesh(geo, mat(color, { roughness: 0.38 }), x, y, z); m.userData.part = label; m.userData.base = new THREE.Color(color); m.userData.glow = 0; parts.push(m); return m; };
  const joint = (label, r, x = 0, y = 0, z = 0) => part(label, new THREE.SphereGeometry(r, 32, 24), x, y, z, accent);
  const at = (name, x, y, z, ...kids) => { const g = group(...kids); g.position.set(x, y, z); return (J[name] = g); };
  const arm = (s) => { const w = s < 0 ? "Right" : "Left";
    return at("arm" + s, s * 0.78, 1.12, 0, joint(`${w} shoulder`, 0.21), part(`${w} shoulder`, limb(0.92, 0.19, 0.15), 0, -0.1, 0),
      at("elbow" + s, 0, -1.08, 0, joint(`${w} elbow`, 0.14), part(`${w} elbow`, limb(0.86, 0.155, 0.1, 0.16), 0, -0.08, 0),
        at("wrist" + s, 0, -1, 0, joint(`${w} wrist`, 0.1), part(`${w} wrist`, blob(0.13, 0.25, 0.08, 0.85, (v) => { v.x *= 1 - 0.25 * Math.max(0, -v.y); }), 0, -0.3, 0)))); };
  const leg = (s) => { const w = s < 0 ? "Right" : "Left";
    return at("leg" + s, s * 0.31, -0.3, 0, joint(`${w} hip`, 0.22), part(`${w} hip`, limb(1.24, 0.27, 0.19, 0.08), 0, -0.1, 0),
      at("knee" + s, 0, -1.42, 0, joint(`${w} knee`, 0.18), part(`${w} knee`, limb(1.18, 0.2, 0.115, 0.2), 0, -0.1, 0),
        at("ankle" + s, 0, -1.37, 0, joint(`${w} ankle`, 0.115), part(`${w} ankle`, blob(0.15, 0.12, 0.36, 0.8, (v) => { if (v.z > 0) v.y *= 1 - 0.35 * v.z; }), 0, -0.14, 0.17)))); };
  const head = at("head", 0, 1.38, 0, part("Neck", limb(0.42, 0.15, 0.17, 0), 0, 0.3, 0), part("Neck", blob(0.35, 0.47, 0.4, 0.95, (v) => { if (v.y < 0) { v.x *= 1 + 0.26 * v.y; v.z = v.z * (1 + 0.12 * v.y) + 0.12 * -v.y; } }), 0, 0.68, 0.03));
  const chest = at("chest", 0, 0.42, 0, joint("Lower back", 0.31), part("Upper back", blob(0.66, 0.6, 0.36, 0.8, (v) => { v.x *= 0.82 + 0.2 * v.y; v.z *= 0.95 + 0.08 * v.y; }), 0, 0.74, 0), head, arm(-1), arm(1));
  const spine = group(...Array.from({ length: 9 }, (_, i) => part(i < 4 ? "Lower back" : "Upper back", blob(0.1 - i * 0.004, 0.06, 0.07, 0.8), 0, 0.1 + i * 0.145, -0.3 - 0.07 * Math.sin((i / 8) * Math.PI), accent))); chest.add(spine);
  const pelvis = at("pelvis", 0, 0, 0, part("Lower back", blob(0.5, 0.36, 0.33, 0.85, (v) => { v.x *= 0.92 - 0.1 * v.y; })), chest, leg(-1), leg(1));
  const root = group(pelvis); const lift = -0.02;

  const cast = mesh(new THREE.CylinderGeometry(0.21, 0.17, 0.74, 40), mat(0xffffff, { roughness: 0.85, clearcoat: 0 }), 0, -0.55, 0), band = [-0.28, -0.55, -0.82].map((y) => mesh(new THREE.TorusGeometry(0.205 + (y + 0.28) * 0.055, 0.022, 10, 40), mat(accent), 0, y, 0)); band.forEach((b) => (b.rotation.x = Math.PI / 2));
  const plaster = group(cast, ...band); J.elbow1.add(plaster);
  const scan = group(mesh(new THREE.TorusGeometry(1.35, 0.035, 14, 90), new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.5 })), mesh(new THREE.CircleGeometry(1.34, 64), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }))); scan.rotation.x = Math.PI / 2; scan.children.forEach((c) => (c.castShadow = false));
  const beam = (a, b) => mesh(tube([a, b], 0.06, 2), mat(accent, { roughness: 0.35 })), H = -3.35;
  const house = group(beam([-1.75, H, -0.9], [-1.75, 2.35, -0.9]), beam([1.75, H, -0.9], [1.75, 2.35, -0.9]), beam([-2.15, 2.1, -0.9], [0, 3.75, -0.9]), beam([2.15, 2.1, -0.9], [0, 3.75, -0.9]), beam([-1.75, H, -0.9], [1.75, H, -0.9]), beam([1.1, 2.95, -0.9], [1.1, 3.7, -0.9])); house.visible = false;
  root.add(scan, house); scan.visible = plaster.visible = false;

  let act = -1, hit = null, glow = [], yaw = -0.42;
  const rest = () => ({ "arm-1": [0, 0, -0.16], arm1: [0, 0, 0.16], "elbow-1": [-0.16, 0, 0], elbow1: [-0.16, 0, 0], "leg-1": [0, 0, -0.05], leg1: [0, 0, 0.05] });
  const stretch = {
    Neck: () => ({ ...rest(), head: [0.1, 0, 0.42] }), shoulder: (s) => ({ ...rest(), ["arm" + s]: [0, 0, s * 2.75], ["elbow" + s]: [-0.2, 0, s * 0.35], chest: [0, 0, s * 0.16] }), elbow: (s) => ({ ...rest(), ["arm" + s]: [-0.45, 0, s * 0.2], ["elbow" + s]: [-1.75, 0, 0] }), wrist: (s) => ({ ...rest(), ["arm" + s]: [-1.25, 0, s * 0.2], ["elbow" + s]: [-0.2, 0, 0], ["wrist" + s]: [-1.1, 0, 0] }),
    "Upper back": () => ({ ...rest(), chest: [0.35, 0, 0], head: [0.4, 0, 0], "arm-1": [-1.5, 0.45, 0], arm1: [-1.5, -0.45, 0], "elbow-1": [-0.5, 0, 0], elbow1: [-0.5, 0, 0] }), "Lower back": () => ({ ...rest(), pelvis: [0.28, 0, 0], chest: [0.85, 0, 0], head: [0.25, 0, 0], "arm-1": [-1.1, 0, -0.1], arm1: [-1.1, 0, 0.1], "leg-1": [-0.28, 0, -0.05], leg1: [-0.28, 0, 0.05] }),
    hip: (s) => ({ ...rest(), ["leg" + s]: [-0.25, 0, s * 0.75], [`arm${-s}`]: [0, 0, -s * 0.7] }), knee: (s) => ({ ...rest(), ["leg" + s]: [-1.45, 0, s * 0.08], ["knee" + s]: [1.6, 0, 0], ["arm" + s]: [-0.5, 0, s * 0.2], ["elbow" + s]: [-0.6, 0, 0] }), ankle: (s) => ({ ...rest(), ["leg" + s]: [-0.75, 0, s * 0.1], ["knee" + s]: [0.25, 0, 0], ["ankle" + s]: [-0.5, 0, 0] }),
  };
  let pose = rest();
  const posed = (label) => { const [w, name] = label.split(" "), s = w === "Left" ? 1 : -1; return stretch[label]?.() || stretch[name](s); };
  const turn = (label) => (/back/.test(label) ? -1.05 : /Neck/.test(label) ? -0.2 : /Left/.test(label) ? -0.62 : 0.62);
  const choose = (label) => { act = -1; hit = label; glow = [label]; pose = posed(label); model.face = turn(label); };
  const model = {
    root, width: 2.75, height: 6.55, tilt: 0.06, yaw, targets: parts,
    treat(i) {
      act = i; hit = null; pose = rest(); glow = []; model.face = yaw;
      if (i === 0) pose = { ...rest(), "arm-1": [0, 0, -0.55], arm1: [0, 0, 0.55] };
      if (i === 1) { pose = stretch["Lower back"](); glow = ["Lower back", "Neck"]; model.face = -1.15; }
      if (i === 2) { pose = { ...stretch.knee(-1), "arm-1": [0, 0, -0.75], "elbow-1": [-0.3, 0, 0], arm1: [0, 0, 2.7], elbow1: [-0.2, 0, 0.3] }; glow = ["Right knee", "Left shoulder"]; model.face = 0.5; }
      if (i === 3) { pose = { ...rest(), arm1: [-0.42, 0, 0.1], elbow1: [0, 0.3, -1.62] }; model.face = 0.12; }
      if (i === 4) { glow = ["Left ankle", "Right ankle", "Left knee", "Right knee"]; model.face = -1.0; }
      if (i === 5) { pose = { ...rest(), "arm-1": [0, 0, -2.15], "elbow-1": [0, 0, -0.6] }; model.face = -0.18; }
    },
    pick(o) { const l = o.userData.part; if (hit === l) { hit = null; glow = []; pose = rest(); model.face = yaw; return null; } choose(l); return l; },
    where(label) { if (parts.some((p) => p.userData.part === label)) choose(label); },
    anchor: () => hit && parts.find((p) => p.userData.part === hit),
    update(time, dt) {
      const p = { ...pose }, w = calm ? 0 : Math.sin(time * 1.6);
      if (act === 4) { const r = calm ? 0.9 : Math.sin(time * 5.2), c = calm ? 0 : Math.cos(time * 5.2); for (const s of [-1, 1]) { p["leg" + s] = [-0.35 - s * r * 0.85, 0, 0]; p["knee" + s] = [0.75 + s * c * 0.65, 0, 0]; p["ankle" + s] = [0.15, 0, 0]; p["arm" + s] = [s * r * 0.85, 0, s * 0.14]; p["elbow" + s] = [-1.35, 0, 0]; } p.chest = [0.16, r * 0.12, 0]; }
      if (act === 1) { p.chest = [0.62 + 0.24 * w, 0, 0]; p["arm-1"] = [-0.95 - 0.24 * w, 0, -0.1]; p.arm1 = [-0.95 - 0.24 * w, 0, 0.1]; }
      if (act === 5) p["elbow-1"] = [0, 0, -0.7 - 0.35 * (calm ? 0 : Math.sin(time * 5))];
      if (act < 0 && !hit) p.chest = [0.02 * w, 0, 0];
      for (const [k, g] of Object.entries(J)) { const t = p[k] || [0, 0, 0], v = act === 4 ? 14 : 5; g.rotation.set(ease(g.rotation.x, t[0], v, dt), ease(g.rotation.y, t[1], v, dt), ease(g.rotation.z, t[2], v, dt)); }
      pelvis.position.y = ease(pelvis.position.y, lift + (act === 4 && !calm ? 0.1 * Math.abs(Math.sin(time * 5.2)) : 0), 12, dt);
      for (const m of parts) { const u = m.userData; u.glow = ease(u.glow, glow.includes(u.part) ? 1 : 0, 7, dt); m.material.color.copy(u.base).lerp(hot, u.glow * 0.8); m.material.emissive.copy(hot); m.material.emissiveIntensity = u.glow * (calm ? 0.3 : 0.26 + 0.14 * Math.sin(time * 5)); }
      scan.visible = act === 0; scan.position.y = calm ? 0.8 : -0.3 + 2.7 * Math.sin(time * 1.1); plaster.visible = act === 3;
      const hs = ease(house.scale.y, act === 5 ? 1 : 0.001, 6, dt); house.scale.set(1, hs, 1); house.position.y = -3.35 * (1 - hs); house.visible = hs > 0.02;
      model.zoom = act === 5 ? 1.16 : act === 2 || /shoulder/.test(hit || "") ? 1.17 : 1;
    },
  };
  return model;
}
