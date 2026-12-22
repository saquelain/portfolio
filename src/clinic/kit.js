// Shared shapes and helpers for the three clinic models. Nothing is downloaded: every shape is made here.
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
export { THREE };
export const { lerp, clamp, smoothstep } = THREE.MathUtils;
export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const ease = (from, to, speed, dt) => (calm ? to : lerp(from, to, 1 - Math.exp(-speed * dt)));
export const mat = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.36, ...o });
export const metal = (color, roughness = 0.2) => new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness });
export const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };
export const group = (...kids) => { const g = new THREE.Group(); g.add(...kids.filter(Boolean)); return g; };
// A soft box: e = 1 is an egg, smaller is squarer. `shape` can push the points around.
export function blob(w, h, d, e = 1, shape, seg = 40) {
  let g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7));
  g.deleteAttribute("uv"); g.deleteAttribute("normal"); g = mergeVertices(g, 1e-4);
  const p = g.attributes.position, v = new THREE.Vector3(), s = (n) => Math.sign(n) * Math.abs(n) ** e;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const r = Math.hypot(v.x, v.z) || 1e-6, rr = r ** e;
    v.set(s(v.x / r) * rr, s(v.y), s(v.z / r) * rr);
    if (shape) shape(v);
    p.setXYZ(i, v.x * w, v.y * h, v.z * d);
  }
  g.computeVertexNormals(); return g;
}
// A limb that hangs down from its joint.
export function limb(len, r1, r2, bulge = 0.12) {
  const pts = Array.from({ length: 31 }, (_, i) => { const t = i / 30; return new THREE.Vector2(Math.max(0.001, lerp(r1, r2, t) * (1 - Math.abs(2 * t - 1) ** 7) ** 0.5 * (1 + bulge * Math.sin(Math.PI * Math.min(1, t * 1.35)))), -t * len); });
  return new THREE.LatheGeometry(pts.reverse(), 36);
}
export const tube = (pts, r, seg = 60, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))), closed), seg, r, 12, closed);
export const rand = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
