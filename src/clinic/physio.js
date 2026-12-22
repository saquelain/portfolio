import { THREE, mat, mesh, group, tube, ease, lerp, calm, metal } from "./kit.js";

const zones = ["Neck", "Upper back", "Lower back", ...["Right", "Left"].flatMap((s) => ["shoulder", "elbow", "wrist", "hip", "knee", "ankle"].map((n) => `${s} ${n}`))];
const load = async () => { const src = window.figureData ? Uint8Array.from(atob(window.figureData), (c) => c.charCodeAt(0)).buffer : await (await fetch(new URL("../figure.bin", location.href))).arrayBuffer();
  const [n, m] = new Uint32Array(src, 0, 2); let o = 8; const P = new Int16Array(src, o, n * 3); o += n * 6 + (n % 2 ? 2 : 0); const I = new Uint16Array(src, o, m); o += m * 2; const take = (k) => { const a = new Uint8Array(src, o, n * k); o += n * k; return a; };
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(P, (v) => v / 8000), 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.setAttribute("skinIndex", new THREE.BufferAttribute(take(4), 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(take(4), 4, true)); g.setAttribute("zone", new THREE.BufferAttribute(Float32Array.from(take(1)), 1)); g.setAttribute("fall", new THREE.BufferAttribute(take(1), 1, true)); g.computeVertexNormals(); return g; };

export default async function physio(accent) {
  const geo = await load(), B = [], glow = new Float32Array(zones.length), aim = new Float32Array(zones.length), hot = new THREE.Color(0xd8512a);
  const bone = (parent, x, y, z) => { const b = new THREE.Bone(); b.position.set(x, y, z); if (parent >= 0) { const w = new THREE.Vector3(); let p = B[parent]; while (p) { w.add(p.position); p = p.parent?.isBone ? p.parent : null; } b.position.sub(w); B[parent].add(b); } B.push(b); };
  bone(-1, 0, 0.1, 0); bone(0, 0, 0.55, -0.02); bone(1, 0, 1.12, -0.03); bone(2, 0, 2.2, -0.05);
  for (const s of [-1, 1]) { const o = B.length; bone(2, s * 0.68, 1.92, -0.04); bone(o, s * 0.9, 0.96, -0.03); bone(o + 1, s * 1.04, 0.12, 0.1); bone(0, s * 0.24, 0.06, 0); bone(o + 3, s * 0.262, -1.5, 0.03); bone(o + 4, s * 0.27, -3, -0.07); }
  const name = { pelvis: 0, waist: 1, chest: 2, head: 3 }; [-1, 1].forEach((s, i) => ["arm", "elbow", "wrist", "leg", "knee", "ankle"].forEach((n, j) => (name[n + s] = 4 + i * 6 + j)));
  const plaster = new THREE.MeshPhysicalMaterial({ color: 0xe9e3d8, roughness: 0.58, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xfff2e0) });
  plaster.onBeforeCompile = (s) => { s.uniforms.glow = { value: glow }; s.uniforms.hot = { value: hot };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float zone; attribute float fall; uniform float glow[15]; varying float vGlow;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvGlow = fall * glow[int(zone + 0.5)];");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 hot; varying float vGlow;").replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, hot, vGlow * 0.9);").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += hot * vGlow * 0.32;"); };
  const figure = new THREE.SkinnedMesh(geo, plaster); figure.castShadow = figure.receiveShadow = true; figure.frustumCulled = false; figure.add(B[0]); figure.updateMatrixWorld(true); figure.bind(new THREE.Skeleton(B)); figure.userData.zone = (hit) => { const f = hit.face; return zones[geo.attributes.zone.getX(f.a)]; };
  const root = group(figure), brass = metal(0xc79a5b, 0.24);

  const ring = mesh(new THREE.TorusGeometry(1.42, 0.012, 12, 160), brass); ring.rotation.x = Math.PI / 2; root.add(ring);
  const H = -3.26, line = (a, b) => mesh(tube([a, b], 0.016, 2), brass), house = group(line([-1.55, H, -0.7], [-1.55, 2.65, -0.7]), line([1.55, H, -0.7], [1.55, 2.65, -0.7]), line([-1.55, 2.65, -0.7], [0, 3.85, -0.7]), line([1.55, 2.65, -0.7], [0, 3.85, -0.7]), line([-1.55, H, -0.7], [1.55, H, -0.7])); house.scale.y = 0.001; house.visible = false; root.add(house);
  // A slim knee brace: two cuffs, side bars and hinges.
  const cuff = (r, y, z) => { const c = mesh(new THREE.CylinderGeometry(r, r * 0.95, 0.11, 64, 1, true), mat(0x23282a, { roughness: 0.55, side: THREE.DoubleSide }), 0, y, z), a = mesh(new THREE.TorusGeometry(r * 1.005, 0.009, 10, 64), brass, 0, y + 0.055, z), b = mesh(new THREE.TorusGeometry(r * 0.955, 0.009, 10, 64), brass, 0, y - 0.055, z); a.rotation.x = b.rotation.x = Math.PI / 2; return group(c, a, b); };
  const bars = (y0, y1, r0, r1, z) => group(...[-1, 1].map((s) => mesh(tube([[s * r0, y0, z], [s * (r0 + r1) * 0.5, (y0 + y1) / 2, z * 0.5], [s * r1, y1, 0.02]], 0.017, 20), brass)));
  const upper = group(cuff(0.212, -1.0, 0.045), bars(-1.0, -1.56, 0.215, 0.175, 0.045)), lower = group(cuff(0.176, -0.5, -0.05), bars(-0.5, 0, 0.178, 0.175, -0.05), ...[-1, 1].map((s) => { const h = mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 32), brass, s * 0.18, 0, 0.02); h.rotation.z = Math.PI / 2; return h; }));
  B[name.leg1].add(upper); B[name.knee1].add(lower);

  const rest = () => ({ "arm-1": [0, 0, 0.05], arm1: [0, 0, -0.05], "elbow-1": [-0.14, 0, 0], elbow1: [-0.14, 0, 0], chest: [0, 0, 0] }), side = (label) => (label.startsWith("Left") ? 1 : -1);
  const moves = {
    Neck: () => ({ ...rest(), head: [0.06, 0.18, 0.34], chest: [0, 0, -0.03] }), "Upper back": () => ({ ...rest(), waist: [0.08, 0, 0], chest: [0.24, 0, 0], head: [0.34, 0, 0], "arm-1": [-1.15, 0.32, 0.1], arm1: [-1.15, -0.32, -0.1], "elbow-1": [-0.85, 0, 0], elbow1: [-0.85, 0, 0] }), "Lower back": () => ({ ...rest(), pelvis: [0.12, 0, 0], waist: [0.34, 0, 0], chest: [0.3, 0, 0], head: [0.2, 0, 0], "arm-1": [-0.6, 0, 0.05], arm1: [-0.6, 0, -0.05], "leg-1": [-0.12, 0, 0], leg1: [-0.12, 0, 0] }),
    shoulder: (s) => ({ ...rest(), ["arm" + s]: [-0.1, 0, s * 2.35], ["elbow" + s]: [-0.25, 0, s * 0.25], waist: [0, 0, s * 0.06], chest: [0, 0, s * 0.09], head: [0, 0, s * -0.06] }), elbow: (s) => ({ ...rest(), ["arm" + s]: [-0.42, 0, s * 0.02], ["elbow" + s]: [-1.55, 0, 0] }), wrist: (s) => ({ ...rest(), ["arm" + s]: [-1.1, 0, s * -0.08], ["elbow" + s]: [-0.3, 0, 0], ["wrist" + s]: [-0.75, 0, 0] }),
    hip: (s) => ({ ...rest(), ["leg" + s]: [-0.12, 0, s * 0.5], ["arm" + -s]: [0, 0, -s * 0.5], waist: [0, 0, s * 0.05] }), knee: (s) => ({ ...rest(), ["leg" + s]: [-1.12, 0, s * 0.05], ["knee" + s]: [1.25, 0, 0], ["ankle" + s]: [0.25, 0, 0], ["arm" + s]: [-0.4, 0, 0], ["elbow" + s]: [-0.55, 0, 0] }), ankle: (s) => ({ ...rest(), ["leg" + s]: [-0.55, 0, s * 0.05], ["knee" + s]: [0.18, 0, 0], ["ankle" + s]: [-0.38, 0, 0] }),
  };
  let act = -1, hit = null, pose = rest(); const home = -0.42, spot = new THREE.Object3D(); root.add(spot);
  const light = (...l) => { aim.fill(0); l.forEach((n) => (aim[zones.indexOf(n)] = 1)); };
  const joint = (label) => ({ Neck: 3, "Upper back": 2, "Lower back": 1 })[label] ?? name[label.split(" ")[1].replace("shoulder", "arm").replace("hip", "leg") + side(label)];
  const choose = (label) => { act = -1; hit = label; light(label); pose = (moves[label] || moves[label.split(" ")[1]])(side(label)); model.face = /back/.test(label) ? 2.45 : label === "Neck" ? -0.3 : -side(label) * 0.62; };
  const model = {
    root, width: 2.7, height: 6.75, tilt: 0.03, yaw: home, targets: [figure],
    treat(i) {
      act = i; hit = null; pose = rest(); light(); model.face = home;
      if (i === 0) pose = { ...rest(), "arm-1": [0, 0, -0.22], arm1: [0, 0, 0.22] };
      if (i === 1) { pose = moves["Lower back"](); light("Lower back", "Neck"); model.face = 2.2; }
      if (i === 2) { pose = { ...moves.knee(-1), arm1: [-0.1, 0, 2.3], elbow1: [-0.2, 0, 0.25], "arm-1": [0, 0, -0.35], "elbow-1": [-0.2, 0, 0] }; light("Right knee", "Left shoulder"); model.face = 0.55; }
      if (i === 3) { light("Left knee"); model.face = -0.62; }
      if (i === 4) { light("Left knee", "Right knee", "Left ankle", "Right ankle"); model.face = -1.05; }
      if (i === 5) { pose = { ...rest(), "arm-1": [-0.15, 0, -1.7], "elbow-1": [0, 0, -0.95] }; model.face = -0.2; }
    },
    pick(o, h) { const l = o.userData.zone(h); if (hit === l) { hit = null; light(); pose = rest(); model.face = home; return null; } choose(l); return l; },
    where(label) { if (zones.includes(label)) choose(label); },
    anchor: () => (hit ? B[joint(hit)] : null),
    update(time, dt) {
      const p = { ...pose }, w = calm ? 0 : Math.sin(time * 0.9), breathe = calm ? 0 : 0.012 * Math.sin(time * 1.2);
      if (act === 4) { const f = calm ? 0.9 : Math.sin(time * 3.4), c = calm ? 0 : Math.cos(time * 3.4); for (const s of [-1, 1]) { p["leg" + s] = [-0.28 - s * f * 0.7, 0, 0]; p["knee" + s] = [0.62 + s * c * 0.5, 0, 0]; p["ankle" + s] = [0.1, 0, 0]; p["arm" + s] = [s * f * 0.65, 0, -s * 0.05]; p["elbow" + s] = [-1.2, 0, 0]; } p.chest = [0.08, f * 0.1, 0]; p.waist = [0.08, 0, 0]; }
      if (act === 1) { p.waist = [0.26 + 0.12 * w, 0, 0]; p.chest = [0.24 + 0.1 * w, 0, 0]; p["arm-1"] = [-0.5 - 0.2 * w, 0, 0.05]; p.arm1 = [-0.5 - 0.2 * w, 0, -0.05]; }
      if (act === 3) { p.leg1 = [-0.5 - 0.18 * w, 0, 0.03]; p.knee1 = [0.62 + 0.42 * w, 0, 0]; p.ankle1 = [0.05, 0, 0]; }
      if (act === 5) p["elbow-1"] = [0, 0, -0.95 - (calm ? 0 : 0.18 * Math.sin(time * 2.6))];
      for (const [k, i] of Object.entries(name)) { const t = p[k] || [0, 0, 0], v = act === 4 ? 9 : 2.6, r = B[i].rotation; r.set(ease(r.x, t[0] + (k === "chest" ? breathe : 0), v, dt), ease(r.y, t[1], v, dt), ease(r.z, t[2], v, dt)); }
      for (let i = 0; i < glow.length; i++) glow[i] = ease(glow[i], aim[i] * (calm ? 0.9 : 0.86 + 0.12 * Math.sin(time * 2.2)), 4, dt);
      ring.visible = act === 0; ring.position.y = calm ? 0.8 : -0.1 + 2.9 * Math.sin(time * 0.6); upper.visible = lower.visible = act === 3;
      const s = ease(house.scale.y, act === 5 ? 1 : 0.001, 3.5, dt); house.scale.set(1, s, 1); house.position.y = H * (1 - s); house.visible = s > 0.02;
      model.zoom = act === 5 ? 1.16 : act === 2 || /shoulder/.test(hit || "") ? 1.12 : 1; void lerp; void accent;
    },
  };
  return model;
}
