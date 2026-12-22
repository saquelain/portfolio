// Sculpts the human figure for the physio page as one continuous body and saves it as figure.bin.
import { writeFileSync } from "node:fs";
const V = (x, y, z) => [x, y, z], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const egg = (p, c, r) => { const d = sub(p, c), a = Math.hypot(d[0] / r[0], d[1] / r[1], d[2] / r[2]), b = Math.hypot(d[0] / r[0] ** 2, d[1] / r[1] ** 2, d[2] / r[2] ** 2); return b < 1e-9 ? -Math.min(...r) : (a * (a - 1)) / b; };
const bone = (p, a, b, r1, r2) => { const pa = sub(p, a), ba = sub(b, a), t = cl(dot(pa, ba) / dot(ba, ba)); return Math.hypot(pa[0] - ba[0] * t, pa[1] - ba[1] * t, pa[2] - ba[2] * t) - (r1 + (r2 - r1) * t); };
const mix = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - (h * h * k) / 4; }, all = (k, ...d) => d.reduce((a, b) => mix(a, b, k));

export const J = { hip: V(0.24, 0.06, 0), knee: V(0.262, -1.5, 0.05), ankle: V(0.27, -3.0, -0.07), shoulder: V(0.7, 1.92, -0.04), elbow: V(0.9, 0.96, -0.03), wrist: V(1.04, 0.12, 0.1), neck: V(0, 2.2, -0.05), waist: V(0, 0.55, -0.02), chest: V(0, 1.12, -0.03) };
const torso = (p) => { const x = Math.abs(p[0]), q = [x, p[1], p[2]];
  const trunk = all(0.2, egg(q, V(0, 1.42, -0.02), V(0.53, 0.76, 0.32)), egg(q, V(0, 0.7, 0), V(0.4, 0.56, 0.245)), egg(q, V(0, 0.16, 0), V(0.415, 0.36, 0.27)), egg(q, V(0.5, 1.93, -0.05), V(0.26, 0.17, 0.17)));
  const form = all(0.17, trunk, egg(q, V(0.22, 1.7, 0.13), V(0.3, 0.24, 0.13)), egg(q, V(0.15, 0.0, -0.13), V(0.25, 0.28, 0.2)), egg(q, V(0.27, 1.62, -0.24), V(0.2, 0.32, 0.1)), bone(q, V(0.05, 2.24, -0.06), V(0.52, 2.02, -0.07), 0.12, 0.1));
  const spine = Math.exp(-((p[0] / 0.05) ** 2)) * ss(0.02, -0.12, p[2]) * ss(0.1, 0.5, p[1]) * ss(2.1, 1.7, p[1]), front = Math.exp(-((p[0] / 0.045) ** 2)) * ss(0.02, 0.14, p[2]) * ss(0.45, 0.8, p[1]) * ss(1.95, 1.7, p[1]);
  return form + 0.034 * spine + 0.017 * front; };
const head = (p) => { const q = [Math.abs(p[0]), p[1], p[2]];
  const skull = all(0.2, egg(q, V(0, 2.92, -0.03), V(0.226, 0.275, 0.275)), egg(q, V(0, 2.75, 0.06), V(0.165, 0.25, 0.18)), egg(q, V(0, 2.59, 0.12), V(0.075, 0.075, 0.075)));
  return mix(skull, bone(q, V(0, 2.62, -0.06), V(0, 2.16, -0.07), 0.138, 0.17), 0.12); };
const arm = (p) => { const q = [Math.abs(p[0]), p[1], p[2]], s = J.shoulder, e = J.elbow, w = J.wrist;
  const limb = all(0.07, egg(q, V(0.71, 1.86, -0.04), V(0.17, 0.24, 0.17)), bone(q, V(0.74, 1.8, -0.04), e, 0.125, 0.088), egg(q, V(0.81, 1.42, 0.03), V(0.085, 0.24, 0.09)), egg(q, V(0.83, 1.42, -0.1), V(0.08, 0.27, 0.08)), bone(q, e, w, 0.092, 0.056), egg(q, V(0.94, 0.75, 0), V(0.1, 0.25, 0.095)));
  const hand = all(0.045, egg(q, V(1.065, -0.02, 0.13), V(0.045, 0.14, 0.085)), ...[-0.048, -0.016, 0.016, 0.046].map((z, i) => bone(q, V(1.07, -0.13, 0.13 + z), V(1.055, -0.36 + [0.05, 0.005, 0, 0.03][3 - i], 0.155 + z * 0.9), 0.024, 0.017)), bone(q, V(1.045, 0.01, 0.2), V(1.02, -0.16, 0.265), 0.027, 0.019)); void s;
  return mix(limb, hand, 0.05); };
const leg = (p) => { const q = [Math.abs(p[0]), p[1], p[2]], k = J.knee, a = J.ankle;
  const limb = all(0.1, bone(q, V(0.215, 0, 0), V(0.258, -1.42, 0.03), 0.222, 0.13), egg(q, V(0.26, -0.6, 0.06), V(0.185, 0.62, 0.17)), egg(q, V(0.26, -1.5, 0.075), V(0.115, 0.14, 0.105)), bone(q, V(0.262, -1.58, 0.01), a, 0.118, 0.066), egg(q, V(0.29, -1.98, -0.085), V(0.115, 0.4, 0.115)), egg(q, V(0.215, -2.0, -0.08), V(0.09, 0.36, 0.1))); void k;
  const foot = all(0.07, bone(q, V(0.27, -3.02, -0.08), V(0.275, -3.18, -0.12), 0.075, 0.08), bone(q, V(0.275, -3.12, -0.02), V(0.31, -3.2, 0.33), 0.085, 0.05), bone(q, V(0.24, -3.2, 0.3), V(0.255, -3.215, 0.42), 0.045, 0.034), bone(q, V(0.33, -3.21, 0.28), V(0.36, -3.225, 0.36), 0.042, 0.028));
  return Math.max(mix(limb, foot, 0.06), -3.262 - p[1]); };
const body = (p) => { const t = mix(torso(p), head(p), 0.14), l = leg(p), a = arm(p); return mix(mix(t, l, 0.24), a, p[1] > 1.55 ? 0.12 : 0.02); };

const h = 0.04, lo = V(-1.25, -3.34, -0.5), dim = [Math.ceil(2.5 / h), Math.ceil(6.66 / h), Math.ceil(1.08 / h)], [nx, ny, nz] = dim, at = (i, j, k) => V(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
const F = new Float32Array((nx + 1) * (ny + 1) * (nz + 1)), id = (i, j, k) => i + (nx + 1) * (j + (ny + 1) * k);
for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) F[id(i, j, k)] = body(at(i, j, k));
const verts = [], cell = new Map(), tri = [], edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
const grad = (p) => { const e = 0.004, g = [0, 1, 2].map((a) => { const u = [...p], v = [...p]; u[a] += e; v[a] -= e; return (body(u) - body(v)) / (2 * e); }); return g; };
for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
  const c = [0, 1, 2, 3, 4, 5, 6, 7].map((b) => F[id(i + (b & 1), j + ((b >> 1) & 1), k + (b >> 2))]), neg = c.filter((v) => v < 0).length; if (!neg || neg === 8) continue;
  let n = 0, s = [0, 0, 0]; for (const [a, b] of edges) if (c[a] < 0 !== c[b] < 0) { const t = c[a] / (c[a] - c[b]), A = [a & 1, (a >> 1) & 1, a >> 2], B = [b & 1, (b >> 1) & 1, b >> 2]; s = s.map((v, x) => v + A[x] + (B[x] - A[x]) * t); n++; }
  let p = V(lo[0] + (i + s[0] / n) * h, lo[1] + (j + s[1] / n) * h, lo[2] + (k + s[2] / n) * h);
  for (let r = 0; r < 2; r++) { const g = grad(p), d = body(p), m = dot(g, g) || 1, st = cl(d / m, -h * 0.4, h * 0.4); p = [p[0] - g[0] * st, p[1] - g[1] * st, p[2] - g[2] * st]; }
  cell.set(i + nx * (j + ny * k), verts.push(p) - 1);
}
const C = (i, j, k) => cell.get(i + nx * (j + ny * k));
for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const a = F[id(i, j, k)] < 0; for (const [d, q] of [[[1, 0, 0], [C(i, j - 1, k - 1), C(i, j, k - 1), C(i, j, k), C(i, j - 1, k)]], [[0, 1, 0], [C(i - 1, j, k - 1), C(i - 1, j, k), C(i, j, k), C(i, j, k - 1)]], [[0, 0, 1], [C(i - 1, j - 1, k), C(i, j - 1, k), C(i, j, k), C(i - 1, j, k)]]]) { if (a === F[id(i + d[0], j + d[1], k + d[2])] < 0 || q.includes(undefined)) continue; const [w, x, y, z] = a ? q : [q[3], q[2], q[1], q[0]]; tri.push(w, x, y, w, y, z); } }

// Bones: 0 pelvis, 1 waist, 2 chest, 3 head, then right (4-9) and left (10-15): arm, elbow, wrist, leg, knee, ankle.
const unit = (v) => { const l = len(v); return v.map((x) => x / l); }, along = (q, j, d, w) => ss(-w, w, dot(sub(q, j), unit(d)));
const zones = [["neck", V(0, 2.3, -0.02), 0.5], ["chest", V(0, 1.5, -0.3), 0.72], ["waist", V(0, 0.62, -0.25), 0.62]], limbs = ["shoulder", "elbow", "wrist", "hip", "knee", "ankle"];
const bones = [], weights = [], zone = [], fall = [], pick = [];
for (const p of verts) {
  const left = p[0] > 0, q = [Math.abs(p[0]), p[1], p[2]], w = new Float32Array(16), o = left ? 10 : 4, isArm = arm(p) < leg(p) && (q[0] > 0.52 && (q[1] > 1.5 || arm(p) < torso(p) + 0.01));
  const sh = isArm ? along(q, V(0.6, 1.93, -0.04), V(0.9, -0.45, 0), 0.17) : 0, el = isArm ? along(q, J.elbow, V(0.17, -0.9, 0.06), 0.13) : 0, wr = isArm ? along(q, J.wrist, V(0.08, -0.9, 0.1), 0.07) : 0;
  const lg = isArm ? 0 : along(q, V(0.2, 0.02, 0), V(0.25, -1, 0), 0.2) * ss(-0.02, 0.1, q[0]) , kn = along(q, J.knee, V(0, -1, 0), 0.15), an = along(q, J.ankle, V(0, -1, 0), 0.09);
  const wa = ss(0.25, 0.85, q[1]), ch = ss(0.85, 1.4, q[1]), hd = ss(2.12, 2.42, q[1]), up = 1 - sh - (1 - sh) * lg;
  w[0] += up * (1 - wa); w[1] += up * wa * (1 - ch); w[2] += up * ch * (1 - hd); w[3] += up * hd;
  w[o] += sh * (1 - el); w[o + 1] += sh * el * (1 - wr); w[o + 2] += sh * el * wr; const L = (1 - sh) * lg; w[o + 3] += L * (1 - kn); w[o + 4] += L * kn * (1 - an); w[o + 5] += L * kn * an;
  const top = [...w].map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 4), sum = top.reduce((a, b) => a + b[0], 0); top.forEach(([v, i]) => { bones.push(i); weights.push(Math.round((v / sum) * 255)); });
  const near = [...zones.map(([, c, r], i) => [len(sub(q, c)) / r, i]).filter(([, i]) => !isArm || i === 9), ...limbs.map((n, i) => [len(sub(q, J[n])) / (i < 3 ? 0.42 : 0.5), 3 + i + (left ? 6 : 0)]).filter(([, i]) => ((i - 3) % 6 < 3) === isArm)].sort((a, b) => a[0] - b[0])[0];
  zone.push(near[1]); pick.push(near[1]); fall.push(Math.round(ss(1, 0.12, near[0]) * 255));
}
if (verts.length > 65535) throw new Error("too many points");
const head32 = new Uint32Array([verts.length, tri.length]), P = new Int16Array(verts.flatMap((p) => p.map((v) => Math.round(v * 8000)))), I = new Uint16Array(tri), pad = P.length % 2 ? new Int16Array(1) : new Int16Array(0);
writeFileSync("demos/clinic/figure.bin", Buffer.concat([head32, P, pad, I, new Uint8Array(bones), new Uint8Array(weights), new Uint8Array(zone), new Uint8Array(fall)].map((a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength))));
console.log("figure", verts.length, "points", tri.length / 3, "triangles");
