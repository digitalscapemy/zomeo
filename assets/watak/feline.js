// Watak kucing & harimau badan penuh (22 Dis 2026): satu badan bersambung (SDF -> surface nets), kulit bertulang,
// pembetulan bentuk untuk duduk/baring, bulu 3D berlapis, mata shader, empat kaki IK, ekor 14 tulang, rangka x-ray.
// Asal teknik: videos/haiwan/01-oyen-shopee/scene/oyen-model.js. Unit model: hadap +x, atas +y, lantai y 0, panjang badan ±0.5.
//   const K = bakeFeline(CAT_SPEC); const c = makeFeline(K, { shells: 16 }); poseFeline(c, { sit: 1 }, t);
import * as THREE from 'three';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const E = (x, y, z, o = 'YZX') => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, o));
const mkRnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const BN = ['pel', 's1', 's2', 'chest', 'neck', 'head', 'uL', 'fL', 'pL', 'uR', 'fR', 'pR', 'hL', 'kL', 'aL', 'qL', 'hR', 'kR', 'aR', 'qR'];
const BI = Object.fromEntries(BN.map((n, i) => [n, i])), NB = BN.length;

// =====================================================================
// SPESIFIKASI
// =====================================================================
function sides(o) { const r = {}; for (const k in o) { const [x, y, z] = o[k]; if (k.length === 1) { r[k + 'L'] = V(x, y, z); r[k + 'R'] = V(x, y, -z); } else r[k] = V(x, y, z); } return r; }
function builder() {
  const L = [];
  return { L, ell: (b, k, c, r, rot = 0) => L.push({ t: 0, b: BI[b], k, c, r, cs: Math.cos(rot), sn: Math.sin(rot) }),
    cap: (b, k, a, e, r1, r2) => L.push({ t: 1, b: BI[b], k, a, e, r1, r2, ab: [e[0] - a[0], e[1] - a[1], e[2] - a[2]] }) };
}
const ms = (v, f) => lerp(-1, clamp(v, -1, 1), clamp(f)); // tutup jalur ikut topeng f
const fill = (c, r, rot) => [1, -1].map(s => ({ t: 0, b: 20, k: 0.03, c: [c[0], c[1], s * c[2]], r, cs: Math.cos(rot), sn: Math.sin(rot) }));
const mirror = (f) => { for (const s of [1, -1]) f(s, s > 0 ? 'L' : 'R'); };
const seg2 = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)); return [Math.hypot(px - ax - dx * t, py - ay - dy * t), t]; };

// ---------- kucing kampung kelabu bertompok belang ----------
export function catSpec(o = {}) {
  const J = sides({ pel: [-0.205, 0.285, 0], s1: [-0.125, 0.292, 0], s2: [-0.042, 0.29, 0], chest: [0.04, 0.283, 0], neck: [0.125, 0.312, 0], head: [0.172, 0.345, 0],
    u: [0.105, 0.258, 0.05], f: [0.078, 0.148, 0.055], p: [0.115, 0.036, 0.05], h: [-0.178, 0.262, 0.05], k: [-0.118, 0.158, 0.062], a: [-0.232, 0.092, 0.056], q: [-0.205, 0.03, 0.056] });
  const H = [0.187, 0.408], B = builder(), { ell, cap } = B, cF = [0.133, 0.025, 0.05], cH = [-0.186, 0.024, 0.056];
  ell('pel', 0.04, [-0.208, 0.283, 0], [0.082, 0.082, 0.075]); cap('s1', 0.05, [-0.15, 0.286, 0], [-0.1, 0.283, 0], 0.08, 0.077);
  cap('s2', 0.05, [-0.07, 0.28, 0], [-0.02, 0.276, 0], 0.077, 0.081); ell('chest', 0.05, [0.03, 0.27, 0], [0.095, 0.096, 0.078]);
  ell('chest', 0.045, [0.088, 0.268, 0], [0.064, 0.078, 0.064], -0.3); cap('neck', 0.045, [0.09, 0.305, 0], [0.155, 0.37, 0], 0.066, 0.06);
  mirror((s, L) => {
    const z = (v) => s * v;
    ell('chest', 0.035, [0.092, 0.258, z(0.05)], [0.05, 0.062, 0.031], -0.2);
    cap('u' + L, 0.03, [0.103, 0.24, z(0.051)], [0.078, 0.15, z(0.055)], 0.037, 0.0285); cap('f' + L, 0.018, [0.078, 0.148, z(0.055)], [0.113, 0.042, z(0.05)], 0.0275, 0.0232);
    ell('p' + L, 0.014, [cF[0] - 0.004, 0.025, z(0.05)], [0.036, 0.0245, 0.032]);
    for (const [dx, dz] of [[0.018, -0.0215], [0.026, -0.0075], [0.026, 0.0075], [0.018, 0.0215]]) ell('p' + L, 0.007, [cF[0] + dx, 0.018, z(0.05) + dz], [0.0145, 0.0155, 0.01]);
    ell('h' + L, 0.035, [-0.165, 0.225, z(0.054)], [0.062, 0.084, 0.036], 0.5); cap('h' + L, 0.03, [-0.15, 0.2, z(0.06)], [-0.122, 0.16, z(0.062)], 0.042, 0.034);
    cap('k' + L, 0.022, [-0.12, 0.158, z(0.062)], [-0.225, 0.096, z(0.056)], 0.033, 0.0205); cap('a' + L, 0.014, [-0.23, 0.092, z(0.056)], [-0.206, 0.034, z(0.056)], 0.0195, 0.0205);
    ell('q' + L, 0.014, [cH[0] - 0.002, 0.023, z(0.056)], [0.034, 0.0225, 0.0295]);
    for (const [dx, dz] of [[0.02, -0.02], [0.027, -0.007], [0.027, 0.0075], [0.019, 0.0205]]) ell('q' + L, 0.007, [cH[0] + dx, 0.0175, z(0.056) + dz], [0.0138, 0.0148, 0.0096]);
  });
  // kepala (sama ukiran dengan Oyen)
  ell('head', 0.035, [H[0] - 0.005, H[1] + 0.004, 0], [0.104, 0.098, 0.119]);
  for (const s of [1, -1]) { ell('head', 0.035, [H[0] + 0.022, H[1] - 0.038, s * 0.062], [0.064, 0.052, 0.06]); ell('head', 0.014, [H[0] + 0.103, H[1] - 0.037, s * 0.0205], [0.029, 0.0235, 0.0265]); }
  ell('head', 0.02, [H[0] + 0.092, H[1] - 0.057, 0], [0.024, 0.019, 0.025]); cap('head', 0.03, [H[0] + 0.072, H[1] + 0.03, 0], [H[0] + 0.107, H[1] - 0.012, 0], 0.03, 0.0185);
  const EYE = { x: H[0] + 0.071, y: H[1] + 0.006, z: 0.0485, r: 0.0365, yaw: 0.3 };
  const EARS = [1, -1].map(s => ({ s, o: V(H[0] - 0.014, H[1] + 0.06, s * 0.068), q: E(s * 0.36, -s * 0.3, 0.06, 'YXZ') }));
  return { name: 'cat', J, H, prims: B.L, EYE, EARS, ear: { fl: 2.1, dy: 0.012, h: 0.108, r1: 0.05, r2: 0.0085, k: 0.55, bul: 0.28, inner: [0.0235, 0.036, 0.044, 0.0245, 0.005], ik: 0.012 }, cF, cH, A: V(-0.08, 0.27, 0), S: 0.005,
    lo: [-0.33, -0.012, -0.178], hi: [0.365, 0.6, 0.178], tail: { p: V(-0.255, 0.312, 0), L: 0.41, r: [0.0165, 0.0115], len: 0.0115, ring: 44, base: 0.55 },
    sit: { pel: [-0.168, 0.1], a: [0.8, 0.66, 0.5, 0.6], fp: [0.128, 0.025, 0.043], hp: [0.012, 0.024, 0.104], neck: 0.35, fill: fill([-0.07, 0.085, 0.09], [0.08, 0.072, 0.036], 0.3) }, lie: { pel: [-0.19, 0.118], a: [0.02, 0.03, 0.05, 0.12], fp: [0.2, 0.025, 0.05], hp: [-0.06, 0.024, 0.09], fill: fill([-0.12, 0.09, 0.082], [0.088, 0.078, 0.04], 0.1) },
    air: { f: [0.14, 0.125, 0.052], fs: [0.225, 0.235, 0.21], h: [-0.225, 0.048, 0.06], hs: [-0.33, 0.215, 0.2] }, ang: [115, 172],
    col: { base: '#a3a9b3', dark: '#4a505c', belly: '#fbf7f0', pink: '#f59ab0', skin: '#e8b9ae', skinD: '#8d7772', line: '#1c1c24', lid: '#8f959f', lidLo: '#e9e6e0', nose: '#ee7f96', nostril: '#7c2f40', whisk: '#fffaf0', dots: '#b5aca2', ir0: [0.78, 0.92, 0.26], ir1: [0.2, 0.5, 0.12], irc: [0.98, 0.86, 0.3] }, top: 0, round: 0,
    nose: { y: -0.0165, s: 1 }, mouth: { y: -0.026, w: 0.027, d: 0.0085 }, wh: { n: 4, y: -0.026, z: 0.031, l: 0.105, r: 0.00085 }, pads: '#f59ab0', coat: catCoat, stride: 0.4 };
}
function catCoat(sp, x, y, z, n, w) {
  const H = sp.H, EYE = sp.EYE, az = Math.abs(z), hd = w[5] > 0.5; let bel = -1, str = -1, len = 0.013, pink = 0, comb = [-1, -0.3, 0];
  const front = w[6] + w[7] + w[9] + w[10], fpaw = w[8] + w[11], hind = w[13] + w[14] + w[17] + w[18], th = w[12] + w[16], hpaw = w[15] + w[19];
  if (hd) {
    const hx = x - H[0], hy = y - H[1]; let ear = null;
    for (const e of sp.EARS) { const [a, b, c] = earL(e, x, y, z); if (b > 0.03 && Math.abs(c) < 0.075 && Math.abs(a) < 0.05 && Math.sign(z) === e.s) ear = [a, b, c]; }
    comb = [hx - 0.13, hy + 0.012, z]; len = 0.0085 + 0.012 * smooth(0.075, 0.12, az) * smooth(0.03, -0.03, hy);
    const mz = 0.05 + 0.02 * smooth(-0.02, -0.06, hy); bel = hx > 0.02 ? (1 - (z / mz) ** 2 - ((hy + 0.052) / 0.042) ** 2) * 0.7 : -1;
    bel = Math.max(bel, hx > 0.03 ? 0.8 * (1 - (z / 0.013) ** 2 - ((hy + 0.012) / 0.034) ** 2) : -1);
    if (hy < -0.055) bel = Math.max(bel, (0.07 - az) * 20);
    const ed = Math.hypot(hy - (EYE.y - H[1]) - 0.006, (az - EYE.z - 0.001) * 0.95); if (hx > 0.03) bel = Math.max(bel, (0.0412 - ed) * 110 * (hy > -0.01 ? 1 : 0.6));
    if (hx > -0.12 && hy > 0.03) { const v = hy - 0.05 + Math.max(0, 0.07 - hx) * 0.55;
      const L = [seg2(az, v, 0, 0.02, 0, 0.13), seg2(az, v, 0.018, 0.008, 0.024, 0.12), seg2(az, v, 0.018, 0.008, 0.036, 0.002), seg2(az, v, 0.04, 0.004, 0.05, 0.1)], W = [0.0052, 0.0056, 0.005, 0.0052];
      L.forEach(([d, t], i) => { str = Math.max(str, (W[i] * (1 - 0.35 * t) - d) * 260); }); }
    if (hy < 0.03) for (const [ay, by] of [[0.0, 0.012], [-0.026, -0.022]]) { const [d, t] = seg2(az, hy, 0.09, ay, 0.128, by); if (hx < 0.085) str = Math.max(str, (0.0052 * (0.55 + 0.6 * t) - d) * 260); }
    if (ear) { const [a, b, c] = ear; comb = [0, 1, -Math.sign(z) * 0.3]; len = 0.0045; str = -1; const inn = n[0] > 0.1 ? (0.036 * (1 - (b / 0.094) ** 1.6) - Math.abs(c)) * 90 * smooth(0.028, 0.042, b) : 0; pink = clamp(inn) * 0.92; bel = -1; if (inn > 0) len = lerp(0.0045, 0.0022, clamp(inn)); }
    const eD = Math.hypot(x - EYE.x, y - EYE.y, az - EYE.z) - EYE.r; len *= smooth(0.0, 0.03, eD) * 0.92 + 0.08; len *= lerp(0.35, 1, smooth(0.045, 0.1, Math.hypot(hx - 0.13, hy + 0.03, z)));
    return { bel, str, len, pink, comb };
  }
  const cy = 0.285, ang = Math.atan2(az, y - cy); // 0 = atas belakang, PI = perut
  const torso = w[0] + w[1] + w[2] + w[3] + w[4];
  bel = Math.max((ang - 2.3) * 2.6, ((n[0] - 0.42) * 3 + (0.055 - az) * 8 - 0.4) * smooth(0.02, 0.09, x) - smooth(0.09, 0.02, x)); if (x > 0.08 && y > 0.3) bel = Math.max(bel, (n[0] * 1.2 - n[1] - 0.2) * 1.6);
  len = 0.0125 + 0.006 * smooth(1.9, 2.6, ang) + 0.008 * w[4] + 0.007 * smooth(0.06, 0.12, x) * smooth(0.0, 0.7, n[0]);
  str = (Math.sin(x * 86 + 0.9 * Math.sin(ang * 1.5 + 0.4)) - 0.35 - 0.9 * smooth(1.35, 2.1, ang)) * 2.6; if (n[1] > 0.4) str = Math.max(str, (0.0125 - az) * 190);
  if (w[4] > 0.4) str = Math.max(-1, str - 1.2 * w[4]);
  if (th > 0.35) { str = lerp(str, (Math.sin((y * 0.82 - x * 0.55) * 112 + 1) - 0.4) * 2.6, smooth(0.35, 0.7, th)); comb = [-0.55, -1, 0]; bel = Math.max(-1, Math.min(bel, (-Math.sign(z) * n[2] - 0.2) * 3)); }
  if (hind + hpaw > 0.5) { comb = [-0.35, -1, 0]; len = lerp(0.0065, 0.0115, smooth(0.09, 0.18, y)); str = ms((Math.sin((y * 0.9 - x * 0.35) * 150) - 0.35) * 2.4, smooth(0.062, 0.078, y)); bel = (0.056 - y) * 90; }
  if (front + fpaw > 0.5) { comb = [0.1, -1, 0]; len = lerp(0.0065, 0.0115, smooth(0.13, 0.23, y)); bel = (0.066 - y) * 90; str = ms((Math.sin((y - 0.085) * 172) - 0.35) * 2.6, smooth(0.075, 0.09, y) * smooth(0.27, 0.235, y)); }
  if (y < 0.05) { len = 0.0042; comb = [1, -0.35, 0]; bel = 1; str = -1; if (n[1] < -0.75 && y < 0.02) { len = 0.0006; pink = 0.6; } }
  return { bel, str, len, pink, comb, torso };
}

// ---------- harimau Malaya ----------
export function tigerSpec(o = {}) {
  o = { seed: 11, hs: 1, cub: 0, S: 0.0052, ...o }; const c = o.cub, lf = 1 + 0.1 * c;
  const J = sides({ pel: [-0.195, 0.298, 0], s1: [-0.09, 0.304, 0], s2: [0.02, 0.3, 0], chest: [0.12, 0.29, 0], neck: [0.225, 0.318, 0], head: [0.292, 0.342, 0],
    u: [0.183, 0.25, 0.07], f: [0.148, 0.148, 0.076], p: [0.186, 0.045, 0.07], h: [-0.172, 0.265, 0.068], k: [-0.108, 0.162, 0.082], a: [-0.228, 0.104, 0.074], q: [-0.2, 0.036, 0.074] });
  const hs = o.hs, H = [0.292 + 0.05 * hs, 0.342 + 0.03 * hs], B = builder(), { ell, cap } = B, cF = [0.207, 0.031, 0.07], cH = [-0.176, 0.029, 0.074], h = (x, y, z) => [H[0] + x * hs, H[1] + y * hs, z * hs], hr = (a) => a.map(q => q * hs);
  ell('pel', 0.045, [-0.2, 0.292, 0], [0.095, 0.095, 0.087]); cap('s1', 0.055, [-0.13, 0.297, 0], [-0.06, 0.292, 0], 0.092, 0.09);
  cap('s2', 0.055, [-0.02, 0.288, 0], [0.05, 0.282, 0], 0.09 + 0.004 * c, 0.096); ell('chest', 0.055, [0.115, 0.28, 0], [0.11, 0.118, 0.095]);
  ell('chest', 0.05, [0.185, 0.277, 0], [0.076, 0.094, 0.079], -0.3); ell('chest', 0.05, [0.12, 0.345, 0], [0.085, 0.05, 0.055], -0.1); cap('neck', 0.055, [0.19, 0.315, 0], [0.285, 0.352, 0], 0.088, 0.08);
  mirror((s, L) => {
    const z = (v) => s * v;
    ell('chest', 0.045, [0.162, 0.272, z(0.066)], [0.066, 0.085, 0.043], -0.25);
    cap('u' + L, 0.035, [0.18, 0.235, z(0.072)], [0.15, 0.152, z(0.076)], 0.052 * lf, 0.042 * lf); cap('f' + L, 0.022, [0.149, 0.15, z(0.076)], [0.184, 0.052, z(0.07)], 0.0405 * lf, 0.0345 * lf);
    ell('p' + L, 0.018, [cF[0] - 0.006, 0.031, z(0.07)], [0.05 * lf, 0.0315, 0.045 * lf]);
    for (const [dx, dz] of [[0.026, -0.03], [0.038, -0.0108], [0.038, 0.0108], [0.026, 0.03]]) ell('p' + L, 0.008, [cF[0] + dx * lf, 0.0235, z(0.07) + dz * lf], [0.0195, 0.0205, 0.0142]);
    ell('h' + L, 0.045, [-0.155, 0.23, z(0.066)], [0.078, 0.102, 0.05], 0.45); cap('h' + L, 0.035, [-0.14, 0.205, z(0.076)], [-0.112, 0.165, z(0.082)], 0.057, 0.047);
    cap('k' + L, 0.028, [-0.11, 0.162, z(0.082)], [-0.222, 0.108, z(0.074)], 0.045, 0.029 * lf); cap('a' + L, 0.018, [-0.226, 0.104, z(0.074)], [-0.202, 0.042, z(0.074)], 0.0275 * lf, 0.0295 * lf);
    ell('q' + L, 0.018, [cH[0] - 0.004, 0.029, z(0.074)], [0.046 * lf, 0.029, 0.0405 * lf]);
    for (const [dx, dz] of [[0.025, -0.027], [0.036, -0.0098], [0.036, 0.0098], [0.025, 0.027]]) ell('q' + L, 0.008, [cH[0] + dx * lf, 0.022, z(0.074) + dz * lf], [0.0185, 0.0192, 0.013]);
  });
  // kepala: tengkorak lebar, muncung besar, dagu kuat, bulu pipi
  ell('head', 0.04, h(-0.008, 0.004, 0), hr([0.1, 0.09, 0.106]));
  for (const s of [1, -1]) {
    ell('head', 0.04, h(-0.012, -0.034, s * 0.077), hr([0.047, 0.066, 0.05]));                  // bulu pipi
    ell('head', 0.03, h(0.038, -0.022, s * 0.05), hr([0.058, 0.044, 0.044]));                   // tulang pipi
    ell('head', 0.018, h(0.108 - 0.014 * c, -0.039, s * 0.0268), hr([0.043, 0.034, 0.0345]));   // muncung
    ell('head', 0.018, h(0.062, 0.041, s * 0.041), hr([0.03, 0.014, 0.03]), -0.3);              // tulang kening
  }
  ell('head', 0.024, h(0.098 - 0.014 * c, -0.069, 0), hr([0.037, 0.024, 0.034])); cap('head', 0.032, h(0.055, 0.03, 0), h(0.134 - 0.014 * c, -0.012, 0), 0.034 * hs, 0.026 * hs);
  const EYE = { x: H[0] + 0.0735 * hs, y: H[1] + 0.0165 * hs, z: 0.046 * hs, r: (0.0245 + 0.005 * c) * hs, yaw: 0.36 };
  const EARS = [1, -1].map(s => ({ s, o: V(...h(-0.03, 0.062, s * 0.073)), q: E(s * 0.5, -s * 0.42, 0.05, 'YXZ') }));
  return { name: 'tiger', o, hs, J, H, prims: B.L, EYE, EARS, ear: { fl: 2.0, dy: 0.012 * hs, h: 0.056 * hs, r1: 0.046 * hs, r2: 0.0265 * hs, k: 0.55, bul: 0.1, inner: [0.0215 * hs, 0.026 * hs, 0.03 * hs, 0.029 * hs, 0.0155 * hs], ik: 0.012 }, cF, cH, A: V(0, 0.26, 0), S: o.S,
    lo: [-0.33, -0.012, -0.215], hi: [0.36 + 0.17 * hs, 0.43 + 0.12 * hs, 0.215], tail: { p: V(-0.255, 0.322, 0), L: 0.58, r: [0.027, 0.0235], len: 0.012, ring: 50, base: -0.95 },
    sit: { pel: [-0.172, 0.118], a: [0.7, 0.52, 0.36, 0.52], fp: [0.2, 0.031, 0.058], hp: [0.0, 0.029, 0.128], neck: 0.35, fill: fill([-0.075, 0.105, 0.115], [0.1, 0.09, 0.052], 0.3) }, lie: { pel: [-0.19, 0.125], a: [0, 0, 0, 0.04], fp: [0.3, 0.031, 0.075], hp: [-0.05, 0.029, 0.115], fill: fill([-0.12, 0.1, 0.1], [0.1, 0.09, 0.05], 0.1) },
    air: { f: [0.22, 0.12, 0.07], fs: [0.3, 0.2, 0.2], h: [-0.215, 0.045, 0.078], hs: [-0.3, 0.2, 0.2] }, ang: [112, 170],
    col: { base: '#ee8428', dark: '#1d1716', belly: '#fff6e8', pink: '#e9a994', skin: '#d9b3a4', skinD: '#5a4744', line: '#1d1414', lid: '#1f1715', lidLo: '#1f1715', nose: '#de8078', nostril: '#5c2723', whisk: '#ffffff', dots: '#3a2a26', ir0: [1.0, 0.8, 0.26], ir1: [0.72, 0.4, 0.06], irc: [1.0, 0.9, 0.45] }, top: 1, round: 1,
    nose: { y: -0.0155 * hs, s: 1.62 * hs }, mouth: { y: -0.033 * hs, w: 0.034 * hs, d: 0.0105 * hs }, wh: { n: 4, y: -0.03 * hs, z: 0.04 * hs, l: 0.125 * hs, r: 0.0009 }, pads: '#c98a7c', coat: tigerCoat, ST: tigerStripes(o.seed), stride: 0.46 };
}
// belang badan: garis dari belakang ke perut dalam (x, sudut), dijana berasingan setiap sisi dan setiap ekor
function tigerStripes(seed) {
  const R = mkRnd(seed * 7919 + 13), side = () => {
    const L = [], n = 13;
    for (let i = 0; i < n; i++) {
      const x0 = lerp(-0.275, 0.24, i / (n - 1)) + (R() - 0.5) * 0.016, a0 = R() < 0.3 ? 0.35 + R() * 0.35 : 0, a1 = 1.45 + R() * 0.85, sl = (R() - 0.35) * 0.05, wv = (R() - 0.5) * 0.024, ph = R() * 6, wd = 0.0064 + R() * 0.0034, pts = [];
      for (let k = 0; k <= 9; k++) { const t = k / 9; pts.push([x0 + sl * t + wv * Math.sin(t * 4 + ph), lerp(a0, a1, t) * 0.1]); } L.push({ pts, wd, tp: a0 > 0 ? 1 : 0 });
      if (R() < 0.45) { const t0 = 0.35 + R() * 0.2, k0 = Math.round(t0 * 9), p = pts[k0], dir = R() < 0.5 ? -1 : 1, q = []; for (let k = 0; k <= 5; k++) { const t = k / 5; q.push([p[0] + dir * 0.02 * Math.sin(t * 1.5) + sl * t * 0.5, p[1] + t * (0.05 + 0.02 * R())]); } L.push({ pts: q, wd: wd * 0.72, tp: 0 }); }
      else if (R() < 0.6) { const xx = x0 + 0.02, s0 = 0.5 + R() * 0.7, q = []; for (let k = 0; k <= 5; k++) { const t = k / 5; q.push([xx + sl * 0.6 * t + 0.005 * Math.sin(t * 3 + ph), (s0 + t * (0.5 + 0.4 * R())) * 0.1]); } L.push({ pts: q, wd: 0.0042, tp: 1 }); }
    }
    return { L, th: R() * 6, tf: 88 + R() * 26, h: [R(), R(), R(), R()], leg: R() * 6 };
  }; return { p: side(), n: side() };
}
function strokeD(st, x, s) { let m = -1; for (const L of st.L) { const P = L.pts; if (Math.abs(P[0][0] - x) > 0.1) continue; const N = P.length - 1; for (let i = 0; i < N; i++) { const [d, t] = seg2(x, s, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1]); if (d > 0.03) continue; const u = (i + t) / N, w = L.wd * (L.tp ? Math.pow(Math.sin(PI * clamp(u, 0.03, 0.97)), 0.6) : 1 - 0.8 * u ** 1.5); m = Math.max(m, (w - d) * 230); } } return m; }
function tigerCoat(sp, x, y, z, n, w) {
  const H = sp.H, k = 1 / sp.hs, EYE = sp.EYE, az = Math.abs(z), hd = w[5] > 0.5, st = z >= 0 ? sp.ST.p : sp.ST.n, cub = sp.o.cub; let bel = -1, str = -1, len = 0.0095 + 0.004 * cub, pink = 0, comb = [-1, -0.3, 0];
  const front = w[6] + w[7] + w[9] + w[10], fpaw = w[8] + w[11], hind = w[13] + w[14] + w[17] + w[18], th = w[12] + w[16], hpaw = w[15] + w[19];
  if (hd) {
    const hx = (x - H[0]) * k, hy = (y - H[1]) * k, hz = az * k, j = st.h; let ear = null;
    for (const e of sp.EARS) { const [a, b, c] = earL(e, x, y, z).map(q => q * k); if (b > 0.022 && Math.abs(c) < 0.062 && Math.abs(a) < 0.045 && Math.sign(z) === e.s) ear = [a, b, c]; }
    comb = [hx - 0.13, hy + 0.012, z * k]; len = 0.0062 + 0.017 * smooth(0.075, 0.115, hz) * smooth(0.035, -0.02, hy) + 0.006 * smooth(-0.06, -0.09, hy) * smooth(0.08, 0.02, hx);
    // putih: muncung, dagu, tompok atas mata, bawah mata, pipi
    if (hx > 0.05) bel = Math.max(bel, (1 - ((hz - 0.034) / 0.036) ** 2 - ((hy + 0.05) / 0.031) ** 2) * 1.2); if (hy < -0.05) bel = Math.max(bel, (hy + 0.05) * -60 + (0.09 - hz) * 10);
    if (hx > 0.01) bel = Math.max(bel, (1 - ((hz - 0.047) / 0.03) ** 2 - ((hy - 0.05) / 0.0145) ** 2) * 1.1, (1 - ((hz - 0.052) / 0.036) ** 2 - ((hy + 0.012) / 0.014) ** 2) * 1.1);
    bel = Math.max(bel, (1 - ((hz - 0.105) / 0.032) ** 2 - ((hy + 0.038) / 0.05) ** 2) * 1.3, (1 - ((hz - 0.075) / 0.05) ** 2 - ((hy + 0.045) / 0.034) ** 2) * 1.3);
    // garis hitam: keliling mata, ekor mata, dahi, pipi
    const ed = Math.hypot(hy - (EYE.y - H[1]) * k, (hz - EYE.z * k) * 0.93), er = EYE.r * k; if (hx > 0.02) str = Math.max(str, (0.0048 - Math.abs(ed - er - 0.0022)) * 240);
    const add = (ax, ay, bx, by, wd, tp = 0.7) => { const [d, t] = seg2(hz, hy, ax, ay, bx, by); str = Math.max(str, (wd * (1 - tp * t) - d) * 230); };
    if (hx > -0.02) { add(0.046 + er, 0.017, 0.098, 0.008 + 0.01 * j[0], 0.0055); add(0.028, 0.012, 0.0215, -0.004, 0.0045); }
    const v = hy + Math.max(0, 0.055 - hx) * 0.42; // ikut lengkung dahi ke belakang
    const addV = (ax, ay, bx, by, wd, tp = 0.75) => { const [d, t] = seg2(hz, v, ax, ay, bx, by); str = Math.max(str, (wd * (1 - tp * t) - d) * 230); };
    if (hy > 0.03) { addV(0, 0.066, 0, 0.135, 0.0046, 0.2); for (let i = 0; i < 4; i++) { const y0 = 0.071 + i * 0.0155 + 0.004 * (j[i] - 0.5); addV(0.0065 + 0.003 * j[(i + 1) % 4], y0, 0.044 + 0.014 * j[i], y0 + 0.007 + 0.005 * i, 0.0052, 0.8); } addV(0.052, 0.082 + 0.006 * j[2], 0.074, 0.098, 0.0046, 0.6); addV(0.06, 0.066, 0.086, 0.07 + 0.01 * j[3], 0.005, 0.6); }
    if (hx < 0.075) { add(0.128, 0.026, 0.092, -0.022 + 0.008 * j[0], 0.0075, 0.75); add(0.132, -0.012, 0.094, -0.052 + 0.008 * j[1], 0.0078, 0.75); add(0.12, -0.055, 0.082, -0.078, 0.0065, 0.75); }
    if (hx < -0.03 && hy > -0.03) { const q = hx + 0.02 * Math.sin(hz * 40 + j[1] * 6); str = Math.max(str, ms((0.006 - Math.abs(((q + 0.2) % 0.034) - 0.017)) * 200, smooth(-0.03, -0.045, hx))); }
    if (ear) { const [a, b, c] = ear; comb = [0, 1, -Math.sign(z) * 0.3]; len = 0.0055; const f = n[0] > 0.05; if (f) { const inn = (0.034 * Math.sqrt(Math.max(0, 1 - ((b - 0.03) / 0.034) ** 2)) - Math.abs(c)) * 90; str = -1; bel = inn > -0.4 ? 1 : -1; pink = 0.45 * clamp(inn) * smooth(0.055, 0.03, b); len = inn > 0 ? 0.0105 : 0.005; } else { bel = (0.0135 - Math.hypot(b - 0.05, c)) * 200; str = bel > 0 ? -1 : 1; } }
    const eD = Math.hypot(x - EYE.x, y - EYE.y, az - EYE.z) - EYE.r; len *= smooth(0.0, 0.025, eD) * 0.92 + 0.08; len *= lerp(0.35, 1, smooth(0.05, 0.11, Math.hypot(hx - 0.14, hy + 0.03, z * k)));
    return { bel, str, len, pink, comb };
  }
  const ang = Math.atan2(az, y - 0.292);
  bel = Math.max((ang - 2.05) * 2.4, ((n[0] - 0.55) * 2.6 + (0.05 - az) * 7) * smooth(0.12, 0.2, x) - smooth(0.2, 0.12, x)); if (x > 0.17 && y < 0.36) bel = Math.max(bel, (n[0] * 1.1 - n[1] - 0.5) * 1.5);
  len += 0.004 * smooth(1.9, 2.6, ang) + 0.008 * w[4]; str = strokeD(st, x, ang * 0.1); if (n[1] > 0.5 && x < 0.2) str = Math.max(str, (0.0052 + 0.0022 * Math.sin(x * 60) - az) * 210);
  if (w[4] > 0.35) str = Math.max(str, ms((Math.sin(x * 105 + 2 * Math.sin(ang * 2 + st.th)) - 0.55) * 2.5, smooth(2.4, 1.9, ang) * smooth(0.35, 0.5, w[4])));
  if (th > 0.3) { const q = (y * 0.86 - x * 0.5) * st.tf + st.th + 0.7 * Math.sin(x * 34 + st.th), t2 = ms((Math.sin(q) - 0.42) * 2.4, smooth(0.0, 0.2, Math.abs(n[2]))); str = lerp(str, t2, smooth(0.3, 0.62, th)); comb = [-0.55, -1, 0]; bel = Math.max(-1, Math.min(bel, (-Math.sign(z) * n[2] - 0.15) * 3)); }
  if (hind + hpaw > 0.5) { comb = [-0.35, -1, 0]; len = lerp(0.006, 0.0095, smooth(0.09, 0.18, y)); str = ms((Math.sin((y * 0.9 - x * 0.45) * 132 + st.leg) - 0.45) * 2.3, smooth(0.08, 0.1, y)); bel = Math.max((0.05 - y) * 40, (-Math.sign(z) * n[2] - 0.35) * 3); }
  if (front + fpaw > 0.5) { comb = [0.1, -1, 0]; len = lerp(0.006, 0.0095, smooth(0.13, 0.23, y)); const inr = -Math.sign(z) * n[2]; bel = Math.max((0.05 - y) * 40, (inr - 0.3) * 3); str = ms((Math.sin((y - x * 0.25) * 118 + st.leg) - 0.6) * 2.4, smooth(0.095, 0.115, y) * smooth(-0.55, -0.1, inr + 0.45 * smooth(0.14, 0.22, y))); }
  if (y < 0.06 && hind + front + hpaw + fpaw > 0.4) { len = 0.0046; comb = [1, -0.35, 0]; bel = Math.max(bel, (0.03 - y) * 50, 0.35); str = -1; if (n[1] < -0.75 && y < 0.022) { len = 0.0006; pink = 0.6; } }
  return { bel, str, len, pink, comb };
}

// =====================================================================
// SDF
// =====================================================================
const coneD = (px, py, pz, h, r1, r2, bul) => { const t = clamp(py / h), r = lerp(r1, r2, t) * (1 + bul * Math.sin(t * PI)); return Math.hypot(px, py - t * h, pz) - r; };
function earL(e, x, y, z) { const m = e.m, a = x - e.o.x, b = y - e.o.y, c = z - e.o.z; return [m[0] * a + m[4] * b + m[8] * c, m[1] * a + m[5] * b + m[9] * c, m[2] * a + m[6] * b + m[10] * c]; }
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
function pd(p, x, y, z) {
  if (p.t === 0) { let a = x - p.c[0], b = y - p.c[1]; const c = z - p.c[2]; if (p.sn) { const t = a * p.cs + b * p.sn; b = -a * p.sn + b * p.cs; a = t; }
    const r = p.r, u = a / r[0], v = b / r[1], w = c / r[2], k0 = Math.sqrt(u * u + v * v + w * w), u2 = u / r[0], v2 = v / r[1], w2 = w / r[2], k1 = Math.sqrt(u2 * u2 + v2 * v2 + w2 * w2); return k1 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : k0 * (k0 - 1) / k1; }
  const a = x - p.a[0], b = y - p.a[1], c = z - p.a[2], d = p.ab, t = clamp((a * d[0] + b * d[1] + c * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]));
  const q = a - d[0] * t, r = b - d[1] * t, s = c - d[2] * t; return Math.sqrt(q * q + r * r + s * s) - (p.r1 + (p.r2 - p.r1) * t);
}
// X = null (rehat) atau 20 matriks songsang (tulang berpose -> rehat)
function field(sp, X = null) {
  const o = [0, 0, 0], to = (b, x, y, z) => { if (!X) { o[0] = x; o[1] = y; o[2] = z; return; } const m = X[b]; o[0] = m[0] * x + m[4] * y + m[8] * z + m[12]; o[1] = m[1] * x + m[5] * y + m[9] * z + m[13]; o[2] = m[2] * x + m[6] * y + m[10] * z + m[14]; };
  const near = (x, y, z, r) => sp.prims.filter(p => { to(p.b, x, y, z); return pd(p, o[0], o[1], o[2]) < r; }), Er = sp.ear, EY = sp.EYE;
  const d = (x, y, z, act = sp.prims) => {
    let v = 1; for (let i = 0; i < act.length; i++) { const p = act[i]; if (X) to(p.b, x, y, z); else { o[0] = x; o[1] = y; o[2] = z; } v = smin(v, pd(p, o[0], o[1], o[2]), p.k); }
    to(5, x, y, z); const a0 = o[0], b0 = o[1], c0 = o[2];
    if (Math.abs(a0 - sp.H[0]) < 0.2 && b0 > sp.H[1] - 0.05) {
      for (const e of sp.EARS) { const [a, b, c] = earL(e, a0, b0, c0); if (Math.abs(a) > 0.09 || Math.abs(c) > 0.09 || b > 0.14 || b < -0.06) continue;
        v = smin(v, coneD(a * Er.fl, b + Er.dy, c, Er.h, Er.r1, Er.r2, Er.bul) * Er.k, 0.026); const I = Er.inner; v = -smin(-v, coneD((a - I[0]) * 1.5, b - I[1], c, I[2], I[3], I[4], Er.bul) * 0.6, Er.ik); }
      if (a0 > EY.x - EY.r * 1.6) v = -smin(-v, Math.hypot(a0 - EY.x, b0 - EY.y, Math.abs(c0) - EY.z) - EY.r, 0.008);
    } return v; };
  const g = (x, y, z, act, h = 0.0012) => { const a = d(x + h, y, z, act) - d(x - h, y, z, act), b = d(x, y + h, z, act) - d(x, y - h, z, act), c = d(x, y, z + h, act) - d(x, y, z - h, act), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
  return { d, g, near };
}
function surfaceNets(sp, F0, S) {
  const lo = sp.lo, n = [0, 1, 2].map(i => Math.ceil((sp.hi[i] - lo[i]) / S)), [NX, NY, NZ] = n, F = new Float32Array(NX * NY * NZ).fill(1), id = (i, j, k) => i + NX * (j + NY * k), Q = 6, br = S * Q * 0.9 + 0.012;
  for (let K = 0; K < NZ; K += Q) for (let J = 0; J < NY; J += Q) for (let I = 0; I < NX; I += Q) {
    const cx = lo[0] + (I + Q / 2) * S, cy = lo[1] + (J + Q / 2) * S, cz = lo[2] + (K + Q / 2) * S, c = F0.d(cx, cy, cz), skip = Math.abs(c) > br * 1.6, act = skip ? null : F0.near(cx, cy, cz, br * 2 + 0.06);
    for (let k = K; k < Math.min(NZ, K + Q); k++) for (let j = J; j < Math.min(NY, J + Q); j++) for (let i = I; i < Math.min(NX, I + Q); i++) F[id(i, j, k)] = skip ? c : F0.d(lo[0] + i * S, lo[1] + j * S, lo[2] + k * S, act);
  }
  const vid = new Int32Array(NX * NY * NZ).fill(-1), P = [], I = [];
  for (let k = 0; k < NZ - 1; k++) for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
    const b0 = id(i, j, k), f = [F[b0], F[b0 + 1], F[b0 + NX], F[b0 + NX + 1], F[b0 + NX * NY], F[b0 + NX * NY + 1], F[b0 + NX * NY + NX], F[b0 + NX * NY + NX + 1]]; let m = 0; for (let q = 0; q < 8; q++) if (f[q] < 0) m |= 1 << q;
    if (m === 0 || m === 255) continue; let x = 0, y = 0, z = 0, c = 0;
    for (let a = 0; a < 8; a++) for (const s of [1, 2, 4]) if (!(a & s)) { const b = a | s; if ((f[a] < 0) !== (f[b] < 0)) { const t = f[a] / (f[a] - f[b]); x += (a & 1) + (s === 1 ? t : 0); y += (a >> 1 & 1) + (s === 2 ? t : 0); z += (a >> 2) + (s === 4 ? t : 0); c++; } }
    vid[b0] = P.length / 3; P.push(lo[0] + (i + x / c) * S, lo[1] + (j + y / c) * S, lo[2] + (k + z / c) * S);
  }
  const quad = (a, b, c, d, fl) => fl ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d);
  for (let k = 1; k < NZ - 1; k++) for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const v = F[id(i, j, k)] < 0;
    if (v !== F[id(i + 1, j, k)] < 0) quad(vid[id(i, j - 1, k - 1)], vid[id(i, j, k - 1)], vid[id(i, j, k)], vid[id(i, j - 1, k)], !v);
    if (v !== F[id(i, j + 1, k)] < 0) quad(vid[id(i - 1, j, k - 1)], vid[id(i - 1, j, k)], vid[id(i, j, k)], vid[id(i, j, k - 1)], !v);
    if (v !== F[id(i, j, k + 1)] < 0) quad(vid[id(i - 1, j - 1, k)], vid[id(i, j - 1, k)], vid[id(i, j, k)], vid[id(i - 1, j, k)], !v); }
  return { P, I };
}

// =====================================================================
// POSE (tulen: dipakai semasa membina dan semasa main)
// =====================================================================
const M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), q2 = new THREE.Quaternion(), ID = new THREE.Quaternion();
const basis = (d, pole) => { const x = d.clone().normalize(), z = x.clone().cross(pole).normalize(), y = z.clone().cross(x); return new THREE.Matrix4().makeBasis(x, y, z); };
const A3 = (a, s = 1) => V(a[0], a[1], a[2] * s), mix3 = (a, b, k) => a.clone().lerp(b, k);
const RZ = (a) => E(0, 0, a);
// P: sit, lie, crouch, walk (jarak dilalui dalam unit model), wa 0..1, air 0..1 (kaki ikut badan), spread, twF, twB, bend, drink, headX/Y/Z, reach, wave, breathe
function solve(sp, P = {}, t = 0) {
  const J = sp.J, sit = P.sit || 0, lie = P.lie || 0, cr = P.crouch || 0, dr = P.drink || 0, spr = P.spread || 0, air = P.air || 0, wa = P.walk != null ? (P.wa ?? 1) : 0, ph = P.walk != null ? P.walk / sp.stride * 2 * PI : 0, br = (P.still ? 0 : Math.sin(t * 1.9)) * (1 - 0.6 * wa), B = {}, C = {};
  const ps = [J.pel.x, J.pel.y]; const px = lerp(lerp(ps[0], sp.sit.pel[0], sit), sp.lie.pel[0], lie), py = lerp(lerp(ps[1], sp.sit.pel[1], sit), sp.lie.pel[1], lie) - cr * 0.062 + wa * 0.004 * Math.sin(ph * 2);
  const bend = P.bend || 0, tw = [P.twB || 0, 0, 0, P.twF || 0]; tw[1] = lerp(tw[0], tw[3], 0.33); tw[2] = lerp(tw[0], tw[3], 0.67);
  const a = [0, 1, 2, 3].map(i => sp.sit.a[i] * sit + sp.lie.a[i] * lie - bend * (i - 1.5) * 0.62 - 0.16 * dr - 0.02 * cr + (i === 3 ? 0.006 * br : 0));
  if (wa) a[3] += 0.018 * wa * Math.sin(ph * 2 + 1);
  const yw = wa * 0.05 * Math.sin(ph), q = [0, 1, 2, 3].map(i => E(0, yw * (i - 1.5) / 1.5, a[i]).multiply(E(tw[i], 0, 0))), names = ['pel', 's1', 's2', 'chest']; let p = V(px, py, 0);
  names.forEach((nm, i) => { if (i) p = B[names[i - 1]].p.clone().add(J[nm].clone().sub(J[names[i - 1]]).applyQuaternion(q[i - 1])); B[nm] = { p: p.clone(), q: q[i] }; });
  B.chest.s = [1 + 0.006 * br, 1 + 0.004 * br, 1 + 0.012 * br]; const at = (nm, v) => v.clone().sub(J[nm]).applyQuaternion(B[nm].q).add(B[nm].p);
  // leher + kepala
  const hz = P.headZ || 0, qt = E(tw[3], 0, 0), qH = qt.clone().multiply(E(P.headX || 0, (P.headY || 0) + (P.still ? 0 : 0.015 * Math.sin(t * 0.9)), hz + 0.02 * (sit) - 0.75 * dr + 0.006 * br));
  const qN = qt.clone().multiply(E((P.headX || 0) * 0.4, (P.headY || 0) * 0.45, sp.sit.neck * sit + 0.12 * lie + 0.4 * hz - 1.0 * dr - 0.22 * cr + 0.5 * a[3] * (1 - sit)));
  B.neck = { p: at('chest', J.neck), q: qN }; B.head = { p: at('neck', J.head).add(V(0, 0.0012 * br, 0)), q: qH };
  // kaki
  const limb = (S, D0, l1, l2, pole, max = 1.05) => { let D = D0.clone().sub(S), dl = D.length(); const L = (l1 + l2) * max; if (dl > L) { D.multiplyScalar(L / dl); dl = L; } const e = S.clone().add(D), st = Math.max(1, dl / (l1 + l2) * 1.003), A = l1 * st, Bq = l2 * st, dn = D.clone().normalize(), ca = clamp((A * A + dl * dl - Bq * Bq) / (2 * A * Math.max(dl, 1e-5)), -1, 1), pp = pole.clone().addScaledVector(dn, -pole.dot(dn)).normalize(); return { e, k: S.clone().addScaledVector(dn, A * ca).addScaledVector(pp, A * Math.sqrt(1 - ca * ca)) }; };
  const rot = (r0, r1, w0, w1, rp, wp) => { M1.copy(basis(r1.clone().sub(r0), rp)); M2.copy(basis(w1.clone().sub(w0), wp)); return new THREE.Quaternion().setFromRotationMatrix(M2.multiply(M1.transpose())); };
  // satu langkah: fasa 0..1; pijak 62%, hayun 38%
  const gait = (f) => { f = ((f % 1) + 1) % 1; const st = 0.62, A = sp.stride * st / 2; if (f < st) return [lerp(A, -A, f / st), 0, 0]; const u = (f - st) / (1 - st), s = u * u * (3 - 2 * u); return [lerp(-A, A, s), 0.052 * Math.sin(PI * u) ** 1.2, -0.75 * Math.sin(PI * Math.min(1, u * 1.25))]; };
  for (const [L, s] of [['L', 1], ['R', -1]]) {
    // depan
    { const S = at('chest', J['u' + L]), C0 = A3(sp.cF, s); let c = mix3(mix3(C0, A3(sp.sit.fp, s), sit), A3(sp.lie.fp, s), lie), qP = new THREE.Quaternion(), pole = V(-1, 0.1, s * lerp(0.22, 0.5, lie)); pole.y += 0.6 * lie;
      if (wa) { const g = gait(ph / 2 / PI + (s > 0 ? 0 : 0.5) + 0.25); c.x += g[0] * wa; c.y += g[1] * wa; qP = RZ(g[2] * wa); c.z -= s * 0.012 * wa; }
      if (dr) c.x += 0.03 * dr;
      if (air) { const loc = mix3(A3(sp.air.f, s), A3(sp.air.fs, s), spr), wob = P.still ? 0 : 0.012 * Math.sin(t * 5 + s); loc.x += wob; c.lerp(at('chest', loc), air); qP.slerp(B.chest.q.clone().multiply(E(-s * 0.9 * spr, 0, lerp(-0.7, 0.15, spr))), air); pole.lerp(V(-1, 0.1 + 0.5 * spr, s * 0.3).applyQuaternion(B.chest.q), air); }
      if (s > 0 && P.reach) { c.lerp(S.clone().add(V(0.2, 0.13, 0.01)), P.reach); qP.slerp(RZ(0.7), P.reach); pole.lerp(V(-0.4, -1, 0.2), P.reach); }
      if (s > 0 && P.wave) { const wv = Math.sin(t * 7.5), wc = V(S.x + 0.07, S.y + 0.06, 0.128 + 0.016 * wv); c.lerp(wc, P.wave); c.x += 0.06 * Math.sin(P.wave * PI); qP.slerp(E(-0.3 * wv, 0, 1.38, 'XYZ'), P.wave); pole.lerp(V(-0.35, -1, 0.5), P.wave); }
      if (P.leg && P.leg[s > 0 ? 0 : 1]) c.add(P.leg[s > 0 ? 0 : 1]);
      const off = J['p' + L].clone().sub(C0).applyQuaternion(qP), r = limb(S, c.clone().add(off), J['u' + L].distanceTo(J['f' + L]), J['f' + L].distanceTo(J['p' + L]), pole), rp = V(-1, 0.1, s * 0.22);
      B['u' + L] = { p: S, q: rot(J['u' + L], J['f' + L], S, r.k, rp, pole) }; B['f' + L] = { p: r.k, q: rot(J['f' + L], J['p' + L], r.k, r.e, rp, pole) }; B['p' + L] = { p: r.e, q: qP }; C['p' + L] = { p: r.e.clone().sub(off), q: qP }; }
    // belakang: tiga ruas
    { const S = at('pel', J['h' + L]), C0 = A3(sp.cH, s); let c = mix3(mix3(C0, A3(sp.sit.hp, s), sit), A3(sp.lie.hp, s), lie), qP = new THREE.Quaternion(), th = lerp(sp.ang[0], sp.ang[1], Math.max(sit, lie)) + 46 * cr, pole = V(1, 0.25 + 0.6 * Math.max(sit, lie), s * lerp(0.15, 0.4, Math.max(sit, lie)));
      if (wa) { const g = gait(ph / 2 / PI + (s > 0 ? 0 : 0.5)); c.x += g[0] * wa; c.y += g[1] * wa; qP = RZ(g[2] * wa); th += (g[0] / sp.stride * -60 + g[1] * 260) * wa; c.z -= s * 0.012 * wa; }
      let qF = new THREE.Quaternion(); if (air) { const loc = mix3(A3(sp.air.h, s), A3(sp.air.hs, s), spr), wob = P.still ? 0 : 0.012 * Math.sin(t * 5 + s + 2); loc.x += wob; c.lerp(at('pel', loc), air); qP.slerp(B.pel.q.clone().multiply(E(-s * 0.9 * spr, 0, lerp(-0.6, -0.9, spr))), air); th = lerp(th, lerp(110, 45, spr), air); qF.slerp(B.pel.q.clone().multiply(E(-s * 0.9 * spr, 0, 0)), air); pole.lerp(V(1, 0.2 + 0.5 * spr, s * 0.3).applyQuaternion(B.pel.q), air); }
      if (P.leg && P.leg[s > 0 ? 2 : 3]) c.add(P.leg[s > 0 ? 2 : 3]);
      const qj = J['q' + L].clone().sub(C0).applyQuaternion(qP).add(c), m0 = J['a' + L].clone().sub(J['q' + L]), a0 = Math.atan2(m0.y, m0.x), dq = qF.clone().multiply(RZ(th * PI / 180 - a0)), hock = qj.clone().add(m0.clone().applyQuaternion(dq));
      const r = limb(S, hock, J['h' + L].distanceTo(J['k' + L]), J['k' + L].distanceTo(J['a' + L]), pole), sh = r.e.clone().sub(hock), rp = V(1, 0.25, s * 0.15);
      B['h' + L] = { p: S, q: rot(J['h' + L], J['k' + L], S, r.k, rp, pole) }; B['k' + L] = { p: r.k, q: rot(J['k' + L], J['a' + L], r.k, r.e, rp, pole) }; B['a' + L] = { p: r.e, q: dq }; B['q' + L] = { p: qj.add(sh), q: qP }; C['q' + L] = { p: c.clone().add(sh), q: qP }; }
  }
  return { B, C, at };
}
const boneM = (sp, B, n) => { const b = B[n]; return new THREE.Matrix4().compose(b.p, b.q, V(1, 1, 1)).multiply(new THREE.Matrix4().makeTranslation(-sp.J[n].x, -sp.J[n].y, -sp.J[n].z)); };

// =====================================================================
// BINA MESH
// =====================================================================
export function bakeFeline(sp, { S = sp.S, poses = ['sit'] } = {}) {
  sp.EARS.forEach(e => { e.m = new THREE.Matrix4().makeRotationFromQuaternion(e.q.clone().invert()).elements; });
  const F0 = field(sp), { P, I } = surfaceNets(sp, F0, S), N = P.length / 3, nor = new Float32Array(N * 3), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), A = new Float32Array(N * 4), Cb = new Float32Array(N * 3), w = new Float64Array(NB), H = sp.H, J0 = sp.J, lim = sp.name === 'tiger' ? 0.0125 : 0.0095, TX = [J0.pel.x + 0.012, lerp(J0.s1.x, J0.s2.x, 0.3), lerp(J0.s2.x, J0.chest.x, 0.2), J0.chest.x + 0.02];
  for (let v = 0; v < N; v++) {
    const v3 = v * 3; let x = P[v3], y = P[v3 + 1], z = P[v3 + 2]; const act = F0.near(x, y, z, 0.075);
    for (let it = 0; it < 2; it++) { const g = F0.g(x, y, z, act), d = clamp(F0.d(x, y, z, act), -S * 0.6, S * 0.6); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; } P[v3] = x; P[v3 + 1] = y; P[v3 + 2] = z;
    const n = F0.g(x, y, z, act); nor.set(n, v3); w.fill(0); for (const p of act) w[p.b] += Math.exp(-Math.max(pd(p, x, y, z), 0) / lim);
    if (y > H[1] + 0.02 && x > H[0] - 0.14) { w.fill(0); w[5] = 1; } // tulang kaki kiri tidak mempengaruhi kanan
    { const W = w[0] + w[1] + w[2] + w[3], X = TX; if (W > 0) { w[0] = w[1] = w[2] = w[3] = 0; if (x <= X[0]) w[0] = W; else if (x >= X[3]) w[3] = W; else { const i = x < X[1] ? 0 : x < X[2] ? 1 : 2, t = smooth(X[i], X[i + 1], x); w[i] = W * (1 - t); w[i + 1] = W * t; } } }
    let s = 0; for (const q of w) s += q; if (!s) { w[0] = 1; s = 1; } for (let q = 0; q < NB; q++) w[q] /= s;
    const o = [...w.keys()].sort((a, b) => w[b] - w[a]).slice(0, 4), t = o.reduce((a, q) => a + w[q], 0); o.forEach((q, i) => { si[v * 4 + i] = q; sw[v * 4 + i] = w[q] / t; });
    const c = sp.coat(sp, x, y, z, n, w); A.set([clamp(c.bel, -1, 1), clamp(c.str, -1, 1), c.len, c.pink], v * 4);
    let [a, b, e] = c.comb; const k = a * n[0] + b * n[1] + e * n[2]; a -= n[0] * k; b -= n[1] * k; e -= n[2] * k; const l = Math.hypot(a, b, e) || 1; Cb.set([a / l, b / l, e / l], v3);
  }
  const g = new THREE.BufferGeometry(), at = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(a, k)); at('position', new Float32Array(P), 3); at('normal', nor, 3); at('skinIndex', si, 4); at('skinWeight', sw, 4); at('aCoat', A, 4); at('aComb', Cb, 3);
  // pembetulan bentuk: letak bucu pada SDF yang berpose, simpan beza dalam ruang rehat
  for (const [nm, P0] of [['aSit', { sit: 1, still: 1 }], ['aLie', { lie: 1, still: 1 }]]) {
    const R = solve(sp, P0, 0), Ms = BN.map(n => boneM(sp, R.B, n)), F1 = field(sp, Ms.map(m => m.clone().invert().elements)), D = new Float32Array(N * 4), DN = new Float32Array(N * 3), M = new THREE.Matrix4(), M3 = new THREE.Matrix3(), me = M.elements, v0 = V(0, 0, 0), dv = V(0, 0, 0);
    for (let v = 0; v < N; v++) {
      me.fill(0); for (let i = 0; i < 4; i++) { const e = Ms[si[v * 4 + i]].elements, k = sw[v * 4 + i]; if (k) for (let j = 0; j < 16; j++) me[j] += e[j] * k; }
      v0.set(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]).applyMatrix4(M); let x = v0.x, y = v0.y, z = v0.z; const act = F1.near(x, y, z, 0.1); let n = null;
      for (let it = 0; it < 6; it++) { const d = F1.d(x, y, z, act); n = F1.g(x, y, z, act); if (Math.abs(d) < 0.0004) break; const s = clamp(d, -0.012, 0.012); x -= n[0] * s; y -= n[1] * s; z -= n[2] * s; }
      if (y < 0.001) y = 0.001; dv.set(x - v0.x, y - v0.y, z - v0.z); if (dv.length() > 0.06) dv.setLength(0.06);
      M3.setFromMatrix4(M); const tr = M3.clone().transpose(), iv = M3.invert(); dv.applyMatrix3(iv); D.set([dv.x, dv.y, dv.z], v * 4); dv.set(n[0], n[1], n[2]).applyMatrix3(tr).normalize(); DN.set([dv.x - nor[v * 3], dv.y - nor[v * 3 + 1], dv.z - nor[v * 3 + 2]], v * 3);
    }
    at(nm, D, 4); at(nm + 'N', DN, 3);
  }
  at('aRest', new Float32Array(P), 3); g.setIndex(I); const K = { sp, geo: g, tail: buildTail(sp), F: F0, key: {} };
  for (const k of poses) K.key[k] = keyMesh(sp, k, S, lim, TX);
  return K;
}
// jaring berasingan yang dibina terus daripada bentuk berpose (tiada lipatan); bulu + corak ikut koordinat rehat supaya sepadan
function keyMesh(sp, k, S, lim, TX) {
  const R = solve(sp, { [k]: 1, still: 1 }, 0), Ms = BN.map(n => boneM(sp, R.B, n)), inv = Ms.map(m => m.clone().invert()), X = [...inv.map(m => m.elements), new THREE.Matrix4().elements], F2 = field({ ...sp, prims: [...sp.prims, ...sp[k].fill] }, X), lo = k === 'sit' ? [-0.34, 0, -0.21] : [-0.34, 0, -0.21], hi = k === 'sit' ? [0.4 + (sp.round ? 0.2 * sp.hs : 0), 0.62 + 0.08 * (sp.hs || 1) * sp.round, 0.21] : [0.5, 0.5, 0.21];
  const fd = F2.d, F1 = { near: F2.near, d: (x, y, z, a) => { const d = fd(x, y, z, a); return -smin(-d, y - 0.0015, 0.004); } }; F1.g = (x, y, z, act, h = 0.0012) => { const a = F1.d(x + h, y, z, act) - F1.d(x - h, y, z, act), b = F1.d(x, y + h, z, act) - F1.d(x, y - h, z, act), c = F1.d(x, y, z + h, act) - F1.d(x, y, z - h, act), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
  lo[1] = -0.012; const { P, I } = surfaceNets({ lo, hi }, F1, S), N = P.length / 3, nor = new Float32Array(N * 3), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), A = new Float32Array(N * 4), Cb = new Float32Array(N * 3), Rs = new Float32Array(N * 3), w = new Float64Array(NB), q = V(0, 0, 0), M = new THREE.Matrix4(), me = M.elements;
  for (let v = 0; v < N; v++) {
    const v3 = v * 3; let x = P[v3], y = P[v3 + 1], z = P[v3 + 2]; const act = F1.near(x, y, z, 0.075); for (let it = 0; it < 2; it++) { const g = F1.g(x, y, z, act), d = clamp(F1.d(x, y, z, act), -S * 0.6, S * 0.6); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; } P[v3] = x; P[v3 + 1] = y; P[v3 + 2] = z;
    const n = F1.g(x, y, z, act); nor.set(n, v3); w.fill(0); for (const p of act) if (p.b < NB) { q.set(x, y, z).applyMatrix4(inv[p.b]); w[p.b] += Math.exp(-Math.max(pd(p, q.x, q.y, q.z), 0) / lim); }
    let s = 0; for (const e of w) s += e; if (!s) { w[0] = 1; s = 1; } const blend = () => { me.fill(0); for (let b = 0; b < NB; b++) if (w[b] > 0.001) { const e = Ms[b].elements, k = w[b] / s; for (let j = 0; j < 16; j++) me[j] += e[j] * k; } return M.clone().invert(); };
    q.set(x, y, z).applyMatrix4(blend()); const W = w[0] + w[1] + w[2] + w[3]; if (W > 0) { w[0] = w[1] = w[2] = w[3] = 0; if (q.x <= TX[0]) w[0] = W; else if (q.x >= TX[3]) w[3] = W; else { const i = q.x < TX[1] ? 0 : q.x < TX[2] ? 1 : 2, t = smooth(TX[i], TX[i + 1], q.x); w[i] = W * (1 - t); w[i + 1] = W * t; } }
    { const h = q.set(x, y, z).applyMatrix4(inv[5]); if (h.y > sp.H[1] + 0.02 && h.x > sp.H[0] - 0.14) { w.fill(0); w[5] = 1; s = 1; } }
    const iv = blend(), av = V(0, 0, 0); for (let b = 0; b < NB; b++) if (w[b] > 0.001) av.addScaledVector(q.set(x, y, z).applyMatrix4(inv[b]), w[b] / s); q.copy(av); const rx = q.x, ry = Math.max(q.y, 0.002), rz = q.z; Rs.set([rx, ry, rz], v3); const rn = V(...n).transformDirection(iv);
    for (let b = 0; b < NB; b++) w[b] /= s; const o = [...w.keys()].sort((a, b) => w[b] - w[a]).slice(0, 4), t = o.reduce((a, e) => a + w[e], 0); o.forEach((e, i) => { si[v * 4 + i] = e; sw[v * 4 + i] = w[e] / t; });
    const c = sp.coat(sp, rx, ry, rz, [rn.x, rn.y, rn.z], w); A.set([clamp(c.bel, -1, 1), clamp(c.str, -1, 1), y < 0.006 && n[1] < -0.5 ? 0.0006 : c.len, c.pink], v * 4); const cb = V(...c.comb).transformDirection(M), kk = cb.dot(q.set(...n)); cb.addScaledVector(q, -kk).normalize(); Cb.set([cb.x, cb.y, cb.z], v3);
  }
  const g = new THREE.BufferGeometry(), at = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(a, k)); at('position', new Float32Array(P), 3); at('normal', nor, 3); at('skinIndex', si, 4); at('skinWeight', sw, 4); at('aCoat', A, 4); at('aComb', Cb, 3); at('aRest', Rs, 3); for (const n of ['aSit', 'aLie']) { at(n, new Float32Array(N * 4), 4); at(n + 'N', new Float32Array(N * 3), 3); } g.setIndex(I);
  return { geo: g, inv: BN.map((n) => new THREE.Matrix4().compose(R.B[n].p, R.B[n].q, V(1, 1, 1)).invert()) };
}
const TB = 14;
function buildTail(sp) {
  const T = sp.tail, nu = 120, nv = 26, P = [], N = [], si = [], sw = [], A = [], Cb = [], I = [], tg = sp.name === 'tiger';
  for (let i = 0; i <= nu; i++) { const u = i / nu, tip = u > 0.93 ? Math.sqrt(Math.max(0, 1 - ((u - 0.93) / 0.07) ** 2)) : 1, r = lerp(T.r[0], T.r[1], u) * tip * (1 + 0.35 * smooth(0.08, 0, u)), x = u * T.L;
    for (let j = 0; j < nv; j++) { const a = j / nv * PI * 2, c = Math.cos(a), s = Math.sin(a), nx = u > 0.93 ? (u - 0.93) / 0.07 : 0, l = Math.hypot(nx, 1); P.push(x, r * c, r * s); N.push(nx / l, c * (1 - nx * 0.9), s * (1 - nx * 0.9));
      const b = clamp(u * TB - 0.5, 0, TB - 1), b0 = Math.floor(b), f = b - b0; si.push(b0, Math.min(TB - 1, b0 + 1), 0, 0); sw.push(1 - f, f, 0, 0);
      A.push(tg ? clamp((-c - 0.35) * 2.5, -1, 1) : -1, u > 0.9 ? 1 : clamp((Math.sin(u * T.ring) - (tg ? 0.35 : 0.1)) * 3, -1, 1), T.len * (0.75 + 0.5 * u), 0); Cb.push(1, 0, 0); } }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * nv + j, b = i * nv + (j + 1) % nv, c = a + nv, d = b + nv; I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(), at = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(a, k)), z = new Float32Array(P.length), z4 = new Float32Array(P.length / 3 * 4); at('position', new Float32Array(P), 3); at('normal', new Float32Array(N), 3); at('skinIndex', new Uint16Array(si), 4); at('skinWeight', new Float32Array(sw), 4); at('aCoat', new Float32Array(A), 4); at('aComb', new Float32Array(Cb), 3); for (const n of ['aSit', 'aLie']) { at(n, z4, 4); at(n + 'N', z, 3); } at('aRest', new Float32Array(P), 3); g.setIndex(I); return g;
}

// =====================================================================
// BAHAN
// =====================================================================
const SOFT = (() => { const n = 64, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const x = i / (n - 1), v = 0.36 + 0.3 * smooth(0.36, 0.56, x) + 0.34 * smooth(0.6, 0.84, x); d.set([v * 255, v * 255, v * 255, 255], i * 4); }
  const t = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
const SOFTCLIP = 'float mx = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); if (mx > 0.72) outgoingLight *= (0.72 + 0.28 * (1.0 - exp(-(mx - 0.72) / 0.5))) / mx;';
const VHEAD = 'attribute vec4 aCoat, aSit, aLie; attribute vec3 aComb, aSitN, aLieN, aRest; uniform float uSit, uLie; uniform vec3 uShv;\nfloat shv(vec3 p) { return uShv.z * smoothstep(uShv.x - 0.008, uShv.x + 0.008, p.x) * smoothstep(uShv.y + 0.008, uShv.y - 0.008, p.x) * smoothstep(0.2, 0.215, p.y); }\n';
const VNORM = 'vec3 objectNormal = normalize(normal + aSitN * uSit + aLieN * uLie);', VPOS = 'vec3 rest = position + aSit.xyz * uSit + aLie.xyz * uLie;';
function furMat(sp, U, h) {
  const m = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: SOFT }), c = sp.col; if (h > 0) m.alphaToCoverage = true; const C = (x) => ({ value: new THREE.Color(x) });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uH: { value: h }, cB: C(c.base), cD: C(c.dark), cW: C(c.belly), cP: C(c.pink), cS: C(c.skin), cSD: C(c.skinD), uTop: { value: sp.top } });
    s.vertexShader = VHEAD + 'uniform float uH; varying vec4 vCoat; varying vec3 vRest; varying float vSh;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', VNORM).replace('#include <begin_vertex>', `${VPOS} vSh = shv(aRest); vCoat = aCoat; vCoat.z *= 1.0 - vSh; vRest = aRest; vec3 transformed = rest + (objectNormal * (uH - 0.22 * uH * uH) + aComb * 0.75 * uH * uH) * vCoat.z;`);
    s.fragmentShader = `uniform float uH, uRim, uExp, uTop, uMute; uniform vec3 cB, cD, cW, cP, cS, cSD, uRimC, uGlow; uniform vec4 uTint; varying vec4 vCoat; varying vec3 vRest; varying float vSh;
      vec3 h33(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
      vec4 strand(vec3 p) { vec3 i = floor(p - 0.5), f = p - i; float d = 9.; vec3 id = vec3(0.); for (int a = 0; a <= 1; a++) for (int b = 0; b <= 1; b++) for (int c = 0; c <= 1; c++) { vec3 g = vec3(a, b, c), o = h33(i + g), r = g + 0.15 + 0.7 * o - f; float q = dot(r, r); if (q < d) { d = q; id = o; } } return vec4(id, sqrt(d)); }
      float vn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float n[8]; for (int k = 0; k < 8; k++) n[k] = h33(i + vec3(k & 1, (k >> 1) & 1, k >> 2)).x; return mix(mix(mix(n[0], n[1], f.x), mix(n[2], n[3], f.x), f.y), mix(mix(n[4], n[5], f.x), mix(n[6], n[7], f.x), f.y), f.z); }
      ` + s.fragmentShader.replace('#include <color_fragment>', `
      vec3 fp = vRest * 440.; vec4 st = strand(fp); float fw = length(fwidth(fp)); float far = smoothstep(0.75, 1.7, fw);
      float hh = 0.45 + 0.55 * st.x; float cov = 0.66 * (1. - uH / hh);
      if (uH > 0.) { float a = clamp((cov - st.w) / max(fwidth(st.w), 0.02) + 0.5, 0., 1.); a = mix(a, step(uH, 0.45), far); if (vCoat.z < 0.0012 || a < 0.03) discard; diffuseColor.a = a; }
      float nz = (st.y - 0.5) * mix(0.5, 0.1, far) + (vn(vRest * 150.) - 0.5) * 0.5;
      float wK = smoothstep(-0.12, 0.12, vCoat.x + nz * 0.5), sK = smoothstep(-0.16, 0.16, vCoat.y + nz * mix(0.55, 0.3, uTop));
      vec3 b0 = cB * (0.94 + 0.16 * vn(vRest * 28.)); vec3 col = uTop > 0.5 ? mix(mix(b0, cW, wK), cD, sK) : mix(mix(b0, cD, sK * 0.9), cW, wK); col = mix(col, cP, vCoat.w);
      col *= mix(mix(0.72, 0.9, wK), 1.07, smoothstep(0., 0.85, max(uH, far * 0.8))) * (0.93 + 0.14 * st.z * (1. - far)); if (vCoat.z < 0.0012 && vSh < 0.5 && (uTop < 0.5 || vCoat.w > 0.3)) col = mix(cW, cP, vCoat.w);
      if (vSh > 0.02 && uH == 0.) { float s2 = smoothstep(-0.22, 0.3, vCoat.y); vec3 sc = mix(cS * (0.95 + 0.1 * vn(vRest * 60.)), cSD, s2 * 0.85); sc = mix(sc, sc * 0.9, step(0.8, st.x) * (1. - far)); col = mix(col, sc, smoothstep(0.02, 0.6, vSh)); }
      col = mix(col, uTint.rgb * (0.4 + 0.6 * dot(col, vec3(.3, .5, .2))), uTint.a); col = mix(col, col * vec3(0.42, 0.42, 0.26) * 1.25, uMute); float gK = sK * (uTop > 0.5 ? 1. : 1. - wK);
      diffuseColor.rgb = col;`)
      .replace('#include <opaque_fragment>', `float rm = pow(1. - clamp(dot(normalize(vViewPosition), normalize(vNormal)), 0., 1.), 3.); outgoingLight = outgoingLight * uExp + uRim * rm * uRimC * (0.35 + diffuseColor.rgb); ${SOFTCLIP} outgoingLight = mix(outgoingLight, uGlow, gK * clamp(max(uGlow.r, max(uGlow.g, uGlow.b)), 0., 1.));\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'feline' + (h > 0 ? 'a' : 'b'); return m;
}
const soft = (color, U, o = {}) => { const m = new THREE.MeshToonMaterial({ color, gradientMap: SOFT, ...o }); m.onBeforeCompile = (s) => { s.uniforms.uExp = U.uExp; s.fragmentShader = 'uniform float uExp;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight *= uExp; ${SOFTCLIP}\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'felsoft'; return m; };
function outlineMat(sp, U) { const m = new THREE.MeshBasicMaterial({ color: sp.col.line, side: THREE.BackSide }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = VHEAD + 'uniform float uW;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', VNORM).replace('#include <begin_vertex>', `${VPOS} vec3 transformed = rest + objectNormal * (uW + 0.55 * aCoat.z * (1.0 - shv(aRest))) + aComb * 0.2 * aCoat.z;`); }; m.customProgramCacheKey = () => 'felOl'; return m; }
function ghostMat(U) { const m = new THREE.MeshBasicMaterial({ color: '#8fd6ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = VHEAD + 'varying vec3 vNg, vPg;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', VNORM).replace('#include <begin_vertex>', `${VPOS} vec3 transformed = rest + objectNormal * 0.55 * aCoat.z;`).replace('#include <skinning_vertex>', '#include <skinning_vertex>\n vNg = normalize(normalMatrix * objectNormal);').replace('#include <project_vertex>', '#include <project_vertex>\n vPg = -mvPosition.xyz;');
    s.fragmentShader = 'varying vec3 vNg, vPg;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float f = 1. - abs(dot(normalize(vNg), normalize(vPg))); outgoingLight = diffuse * (0.07 + 0.95 * pow(f, 2.2)); diffuseColor.a = 1.;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'felGhost'; return m; }
function eyeMat(sp, U) {
  return new THREE.ShaderMaterial({ uniforms: { ...U, i0: { value: V(...sp.col.ir0) }, i1: { value: V(...sp.col.ir1) }, i2: { value: V(...sp.col.irc) }, uRound: { value: sp.round } }, vertexShader: 'varying vec3 vP; void main() { vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vP; uniform float uDil, uLit, uRound; uniform vec2 uLook; uniform vec3 i0, i1, i2;
    void main() { vec3 n = normalize(vP); vec2 p = n.xy - uLook; if (n.z < 0.) p = vec2(2.); float r = length(p), a = atan(p.y, p.x), e = fwidth(r) * 1.2 + 0.004;
      vec3 c = mix(vec3(1.0, 0.985, 0.95), vec3(0.80, 0.80, 0.86), smoothstep(0.55, 1.0, r) * 0.7 + 0.35 * smoothstep(0.1, 0.9, p.y));
      float R = mix(0.9, 1.0, uRound); float f = 0.5 + 0.5 * sin(a * 34. + 3. * sin(a * 7.));
      vec3 ir = mix(i0, i1, smoothstep(0.2, R, r)); ir *= 0.93 + 0.13 * f * smoothstep(0.2, 0.5, r); ir = mix(ir, i2, 0.55 * (1. - smoothstep(0.22, 0.5, r)));
      ir *= mix(1.18, 0.62, smoothstep(-0.55, 0.6, p.y)); ir = mix(ir, i1 * 0.25, smoothstep(R - 0.16, R - 0.01, r));
      c = mix(ir, c, smoothstep(R - e, R + e, r));
      float pw = mix(mix(0.1, 0.6, uDil), mix(0.2, 0.52, uDil), uRound), ph = mix(mix(0.68, 0.64, uDil), pw, uRound); float q = length(vec2(p.x / pw / (1. - mix(0.55, 0., max(uDil, uRound)) * p.y * p.y / ph / ph), p.y / ph)); float qe = fwidth(q) + 0.02;
      c = mix(vec3(0.03, 0.025, 0.05), c, smoothstep(1. - qe, 1. + qe, q));
      vec2 h1 = n.xy - vec2(0.27, 0.33), h2 = n.xy - vec2(-0.25, -0.31); float hs = max(1. - smoothstep(0.185 - e, 0.185 + e, length(h1)), 0.85 * (1. - smoothstep(0.085 - e, 0.085 + e, length(h2))));
      c *= 1. - 0.38 * smoothstep(0.35, 0.85, n.y); c *= uLit; c = mix(c, vec3(1.0), hs);
      gl_FragColor = vec4(c * c * (0.3 * c + 0.7), 1.);
      #include <colorspace_fragment>
    }` });
}

// =====================================================================
export function makeFeline(K, { shells = 16, face = 1, xray = false, bandage = false } = {}) {
  const sp = K.sp, J = sp.J, c = sp.col, G = new THREE.Group(), hs = sp.hs || 1;
  const U = { uSit: { value: 0 }, uLie: { value: 0 }, uShv: { value: V(0, 0, 0) }, uGlow: { value: new THREE.Color(0, 0, 0) }, uTint: { value: new THREE.Vector4(0.4, 0.42, 0.45, 0) }, uMute: { value: 0 }, uRim: { value: 0.3 }, uRimC: { value: new THREE.Color('#ffffff') }, uExp: { value: 1 }, uW: { value: 0.004 }, uDil: { value: 0.5 }, uLit: { value: 1 } };
  const bones = BN.map(n => { const b = new THREE.Bone(); b.position.copy(J[n]); b.name = n; G.add(b); return b; }), B = Object.fromEntries(BN.map((n, i) => [n, bones[i]]));
  const skel = new THREE.Skeleton(bones, BN.map(n => new THREE.Matrix4().makeTranslation(-J[n].x, -J[n].y, -J[n].z)));
  const olm = outlineMat(sp, U), MATS = Array.from({ length: shells + 1 }, (_, i) => furMat(sp, U, i / Math.max(1, shells))), fur = [];
  const skin = (geo, sk) => { for (let i = -1; i <= shells; i++) { const m = new THREE.SkinnedMesh(geo, i < 0 ? olm : MATS[i]); m.bind(sk, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = i === 0; m.receiveShadow = i >= 0; m.renderOrder = i > 0 ? 0.01 * i : 0; G.add(m); fur.push(m); m.userData.set = SET; } }; let SET = 'main';
  skin(K.geo, skel); for (const k in K.key) { SET = k; skin(K.key[k].geo, new THREE.Skeleton(bones, K.key[k].inv)); } SET = 'tail';
  const tb = [], tInv = [], T = sp.tail; for (let i = 0; i < TB; i++) { const b = new THREE.Bone(); G.add(b); tb.push(b); tInv.push(new THREE.Matrix4().makeTranslation(-i * T.L / TB, 0, 0)); }
  const tsk = new THREE.Skeleton(tb, tInv); skin(K.tail, tsk);
  const ol2 = new THREE.MeshBasicMaterial({ color: c.line, side: THREE.BackSide }); ol2.onBeforeCompile = (s) => { s.uniforms.uW = U.uW; s.vertexShader = 'uniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uW * 0.5;'); }; ol2.customProgramCacheKey = () => 'felOl2';
  const bas = (col, o = {}) => new THREE.MeshBasicMaterial({ color: col, ...o });
  const mesh = (par, geo, mt, p, rot, ol) => { const m = new THREE.Mesh(geo, mt); m.position.set(...p); if (rot) m.rotation.set(...rot); m.castShadow = !!ol; m.receiveShadow = false; if (ol) { const q = new THREE.Mesh(geo, ol); m.add(q); } par.add(m); return m; };
  // ---------- muka ----------
  const FC = new THREE.Group(); G.add(FC); const H = sp.H, EY = sp.EYE, hp = (x, y, z) => [x - J.head.x, y - J.head.y, z - J.head.z], lids = [], sdf = K.F.d;
  const lidM = soft(c.lid, U), lowM = soft(c.lidLo, U), lineM = bas('#1d1210');
  const eyes = [1, -1].map(s => { const e = new THREE.Group(); e.position.set(...hp(EY.x, EY.y, s * EY.z)); e.rotation.set(0, PI / 2 - s * EY.yaw, 0, 'YXZ'); FC.add(e); const Us = { uDil: U.uDil, uLit: U.uLit, uLook: { value: new THREE.Vector2() } };
    e.add(new THREE.Mesh(new THREE.SphereGeometry(EY.r * 0.985, 48, 36), eyeMat(sp, Us))); const R = EY.r * 1.045, up = new THREE.Group(), lo = new THREE.Group(); e.add(up, lo);
    mesh(up, new THREE.SphereGeometry(R, 32, 14, 0, PI * 2, 0, PI / 2), lidM, [0, 0, 0]); mesh(up, new THREE.TorusGeometry(R, 0.0019, 8, 48), lineM, [0, 0, 0], [PI / 2, 0, 0]);
    mesh(lo, new THREE.SphereGeometry(R, 32, 14, 0, PI * 2, PI / 2, PI / 2), lowM, [0, 0, 0]); mesh(lo, new THREE.TorusGeometry(R, 0.0012, 8, 48), lineM, [0, 0, 0], [PI / 2, 0, 0]); lids.push({ up, lo, s }); e.userData = { U: Us }; return e; });
  const front = (y, z, off = 0.0008) => { let x = H[0] + 0.2 * hs; for (let i = 0; i < 80; i++) { const d = sdf(x, y, z); if (d < 0.0002) break; x -= Math.max(d * 0.6, 0.0003); } return V(x + off, y, z); };
  { const q = sp.nose.s, s = new THREE.Shape(), m = (f, ...a) => s[f](...a.map(v => v * q)); m('moveTo', -0.0125, 0.0055); m('quadraticCurveTo', 0, 0.0095, 0.0125, 0.0055); m('quadraticCurveTo', 0.0145, 0.001, 0.007, -0.0045); m('quadraticCurveTo', 0, -0.0105, -0.007, -0.0045); m('quadraticCurveTo', -0.0145, 0.001, -0.0125, 0.0055);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.002 * q, bevelEnabled: true, bevelThickness: 0.005 * q, bevelSize: 0.0035 * q, bevelSegments: 6, curveSegments: 14 }), f = front(H[1] + sp.nose.y + 0.0015, 0), n = mesh(FC, g, soft(c.nose, U), hp(f.x - 0.004 * q, H[1] + sp.nose.y, 0), [0, PI / 2, 0], ol2); n.rotation.set(-0.2, PI / 2, 0, 'YXZ');
    mesh(n, new THREE.SphereGeometry(0.0026 * q, 12, 8), bas('#ffe9ea'), [-0.0035 * q, 0.0045 * q, 0.0066 * q]).scale.set(1.7, 0.8, 0.4); for (const w of [-1, 1]) mesh(n, new THREE.SphereGeometry(0.0022 * q, 10, 8), bas(c.nostril), [w * 0.0062 * q, -0.0018 * q, 0.0062 * q]).scale.set(1.2, 0.8, 0.4); }
  const tube = (pts, r, mt = lineM, taper = true) => { const cv = new THREE.CatmullRomCurve3(pts), n = 28, g = new THREE.TubeGeometry(cv, n, r, 7), p = g.attributes.position; if (taper) for (let i = 0; i <= n; i++) { const q = cv.getPointAt(i / n), k = typeof taper === 'function' ? taper(i / n) : Math.pow(Math.sin(PI * clamp(i / n, 0.04, 0.96)), 0.35); for (let j = 0; j <= 7; j++) { const v = i * 8 + j; p.setXYZ(v, lerp(q.x, p.getX(v), k), lerp(q.y, p.getY(v), k), lerp(q.z, p.getZ(v), k)); } } const m = new THREE.Mesh(g, mt); FC.add(m); return m; };
  const F = (dy, z) => front(H[1] + dy, z).sub(J.head), mo = sp.mouth, lw = 0.0014 * (1 + 0.35 * sp.round) * hs;
  tube([F(mo.y, 0), F(mo.y - 0.006 * hs, 0), F(mo.y - 0.013 * hs, 0)], lw * 0.9);
  for (const s of [1, -1]) tube([0, 0.2, 0.4, 0.6, 0.8, 1].map(t => F(mo.y - 0.013 * hs - mo.d * Math.sin(t * PI * 0.78), s * t * mo.w)), lw);
  if (face) { const WM = bas(c.whisk), D = sp.wh; for (const s of [1, -1]) { for (let i = 0; i < D.n; i++) { const a = F(D.y - i * 0.0055 * hs, s * (D.z + (i % 2) * 0.004)), l = D.l - Math.abs(i - 1.3) * 0.012, el = 0.2 - i * 0.17, d = V(0.1, el, s).normalize(), e = a.clone().addScaledVector(d, l).add(V(-0.045, -0.014, 0)), m = a.clone().addScaledVector(d, l * 0.5).add(V(0.004, 0.004, 0)); tube([a, m, e], D.r, WM, t => 1 - 0.85 * t); }
      for (let r = 0; r < 2 + sp.round; r++) for (let i = 0; i < 3 + sp.round; i++) { const q = F((-0.03 - r * 0.0075) * hs, s * (0.017 + i * 0.0068) * hs * (1 + 0.15 * sp.round)); mesh(FC, new THREE.SphereGeometry(0.0011 * hs, 8, 6), bas(c.dots), [q.x + 0.001, q.y, q.z]); } } }
  // ---------- bantal tapak ----------
  const padM = soft(sp.pads, U), legs = []; for (const [k, fr] of [['p', true], ['q', false]]) for (const [L, s] of [['L', 1], ['R', -1]]) { const pw = new THREE.Group(); G.add(pw); const q = sp.round ? 1.38 : 1;
    for (const [x, z, rx, rz] of [[0, 0, 0.0115, 0.0115], [-0.008, 0.0085, 0.0085, 0.0075], [-0.008, -0.0085, 0.0085, 0.0075]]) mesh(pw, new THREE.SphereGeometry(1, 16, 10), padM, [x * q, -(fr ? sp.cF[1] : sp.cH[1]) + 0.0028, z * q]).scale.set(rx * q, 0.0042, rz * q);
    for (const [dx, dz] of [[0.0175, -0.0205], [0.0255, -0.0075], [0.0255, 0.0075], [0.0175, 0.0205]]) mesh(pw, new THREE.SphereGeometry(1, 12, 8), padM, [dx * q, -(fr ? sp.cF[1] : sp.cH[1]) + 0.0042, dz * q]).scale.set(0.0072 * q, 0.0045, 0.0055 * q);
    legs.push({ n: L, s, front: fr, k: k + L, paw: pw, g: new THREE.Group() }); G.add(legs[legs.length - 1].g); }
  // penanda lama (scene guna localToWorld): asal di sp.A, ikut dada / pinggul / tengah
  const mk = () => { const g = new THREE.Group(); G.add(g); return g; }, u = { sp, K, HD: mk(), FH: mk(), BH: mk(), T: mk(), FC, legs, eyes, lids, B, tb, fur, olm, ol2, U, bones: [], skin: fur };
  if (bandage) { const w = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: SOFT }), f0 = J.fL, f1 = J.pL, d = f1.clone().sub(f0).normalize(); const bd = new THREE.Group(); B.fL.add(bd); bd.position.copy(d.clone().multiplyScalar(0.058)); bd.quaternion.setFromUnitVectors(V(0, -1, 0), d);
    for (let i = 0; i < 4; i++) mesh(bd, new THREE.CylinderGeometry(0.0375, 0.0365, 0.0165, 28), w, [0, 0.021 - i * 0.014, 0], [0.09 * (i % 2 ? 1 : -1), 0, 0.05], ol2); bd.visible = false; legs[0].bandage = bd; }
  if (xray) buildSkeleton(u, mesh);
  G.userData = u; if (xray) { const gm = ghostMat(U); u.ghost = [[K.geo, skel], [K.tail, tsk]].map(([g, s]) => { const m = new THREE.SkinnedMesh(g, gm); m.bind(s, new THREE.Matrix4()); m.frustumCulled = false; m.visible = false; m.renderOrder = 12; G.add(m); return m; }); }
  poseFeline(G, {}, 0); return G;
}
// rangka: tengkorak, ruas tulang belakang, rusuk, tulang kaki, saluran keseimbangan dalam telinga
function buildSkeleton(u, mesh) {
  const { sp, B } = u, J = sp.J, bm = new THREE.MeshToonMaterial({ color: '#c9bb98', gradientMap: SOFT, fog: false, emissive: '#1c1810' }), sm = bm.clone(), em = new THREE.MeshBasicMaterial({ color: '#ffcf3a', fog: false, depthTest: false }), ol = new THREE.MeshBasicMaterial({ color: '#10202e', side: THREE.BackSide, fog: false }); u.spineM = sm; u.earM = em; ol.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * 0.0022;'); }; ol.customProgramCacheKey = () => 'bonOl';
  const put = (bn, geo, p, q, m = bm, line = true) => { const g = mesh(B[bn], geo, m, [p.x - J[bn].x, p.y - J[bn].y, p.z - J[bn].z], null, line ? ol : null); if (q) g.quaternion.copy(q); g.castShadow = false; g.visible = false; u.bones.push(g); return g; };
  const long = (bn, a, b, r, m = bm) => { const d = b.clone().sub(a), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, k = 1 + 0.75 * Math.exp(-((t / 0.13) ** 2)) + 0.75 * Math.exp(-(((1 - t) / 0.13) ** 2)); pts.push(new THREE.Vector2(i === 0 || i === 16 ? 0 : r * k * (i === 1 || i === 15 ? 0.9 : 1), (t - 0.5) * l * 1.04)); } put(bn, new THREE.LatheGeometry(pts, 14), a.clone().lerp(b, 0.5), q, m); };
  // tulang belakang
  const sc = new THREE.CatmullRomCurve3([V(-0.262, 0.312, 0), V(-0.205, 0.335, 0), V(-0.12, 0.343, 0), V(-0.03, 0.338, 0), V(0.05, 0.328, 0), V(0.11, 0.335, 0), V(0.155, 0.372, 0)]), nV = 24;
  for (let i = 0; i < nV; i++) { const t = i / (nV - 1), p = sc.getPointAt(t), d = sc.getTangentAt(t), q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), d), bn = p.x < -0.165 ? 'pel' : p.x < -0.083 ? 's1' : p.x < 0 ? 's2' : p.x < 0.1 ? 'chest' : 'neck'; put(bn, new THREE.CapsuleGeometry(0.0088, 0.0062, 6, 12).rotateZ(PI / 2), p, q, sm); const w = put(bn, new THREE.ConeGeometry(0.0036, 0.017, 8), p.clone().add(V(-0.003, 0.012, 0)), q, sm); w.rotateZ(0.35); }
  // rusuk
  for (let i = 0; i < 8; i++) { const x = -0.052 + i * 0.0195, r = 0.056 + 0.013 * Math.sin(i / 7 * PI), bn = x < 0 ? 's2' : 'chest'; for (const s of [1, -1]) { const c = new THREE.CatmullRomCurve3([V(x, 0.33, s * 0.006), V(x - 0.008, 0.318, s * r * 0.72), V(x - 0.008, 0.274, s * r * 0.95), V(x + 0.004, 0.228, s * r * 0.66), V(x + 0.018, 0.21, s * 0.014)].map(p => p.sub(J[bn]))); const g = mesh(B[bn], new THREE.TubeGeometry(c, 20, 0.0034, 7), bm, [0, 0, 0], null, ol); g.castShadow = false; g.visible = false; u.bones.push(g); } } long('chest', V(0.0, 0.208, 0), V(0.11, 0.222, 0), 0.0042);
  for (const L of ['L', 'R']) { const s = L === 'L' ? 1 : -1; long('u' + L, J['u' + L], J['f' + L], 0.0072); long('f' + L, J['f' + L], J['p' + L], 0.006); long('chest', V(0.052, 0.336, s * 0.034), J['u' + L], 0.0085); long('h' + L, J['h' + L], J['k' + L], 0.0078); long('k' + L, J['k' + L], J['a' + L], 0.0062); long('a' + L, J['a' + L], J['q' + L], 0.0056); long('pel', V(-0.215, 0.318, s * 0.02), J['h' + L], 0.009);
    for (const [bn, C0] of [['p' + L, sp.cF], ['q' + L, sp.cH]]) for (const dz of [-0.018, -0.006, 0.006, 0.018]) long(bn, V(C0[0] - 0.014, 0.022, C0[2] * s + dz * 0.6), V(C0[0] + 0.026, 0.0145, C0[2] * s + dz), 0.0026); }
  // tengkorak
  const H = sp.H, h = (x, y, z) => V(H[0] + x, H[1] + y, z); put('head', new THREE.SphereGeometry(1, 28, 20).scale(0.074, 0.062, 0.068), h(-0.022, 0.012, 0)); put('head', new THREE.SphereGeometry(1, 20, 14).scale(0.05, 0.026, 0.034), h(0.062, -0.018, 0)); put('head', new THREE.CapsuleGeometry(0.009, 0.07, 6, 10).rotateZ(PI / 2 - 0.12), h(0.045, -0.058, 0));
  const dk = new THREE.MeshBasicMaterial({ color: '#17303f', fog: false }); for (const s of [1, -1]) { put('head', new THREE.SphereGeometry(0.023, 20, 14), h(0.047, 0.01, s * 0.042), null, dk, false); for (const [a, b, c] of [[0, 0, 0], [PI / 2, 0, 0], [0, PI / 2, 0]]) { const g = put('head', new THREE.TorusGeometry(0.0125, 0.0036, 8, 26), h(-0.028, 0.03, s * 0.066), E(a, b, c), em, false); g.renderOrder = 14; } }
  // ekor
  u.tb.forEach((b, i) => { const g = mesh(b, new THREE.CapsuleGeometry(0.0062 - 0.0003 * i, 0.013, 6, 10).rotateZ(PI / 2), sm, [0.015, 0, 0], null, ol); g.castShadow = false; g.visible = false; u.bones.push(g); });
}
function setMesh(u) { u.fur.forEach(m => m.visible = !u.xr && (m.userData.set === 'tail' || m.userData.set === (u.cur || 'main'))); }
export function xrayFeline(c, on) { const u = c.userData; u.xr = on; setMesh(u); u.FC.visible = !on; u.legs.forEach(L => L.paw.visible = !on); u.bones.forEach(b => b.visible = on); (u.ghost || []).forEach(m => m.visible = on); }

// ---------- pose masa main ----------
// tambahan P: look, lookY, squint, sleepy, blink, dil, tail, wag, tailUp, tailSide, earBack
export function poseFeline(C, P = {}, t = 0) {
  const u = C.userData, sp = u.sp, { B: R, C: PW, at } = solve(sp, P, t), J = sp.J, sit = P.sit || 0, lie = P.lie || 0, air = P.air || 0;
  for (const n of BN) { const b = u.B[n], r = R[n]; b.position.copy(r.p); b.quaternion.copy(r.q); if (r.s) b.scale.set(...r.s); }
  u.U.uSit.value = smooth(0.35, 1, sit) * (1 - (P.wave ? 0 : 0)); u.U.uLie.value = smooth(0.35, 1, lie) * (1 - air);
  const cur = air < 0.01 && !P.crouch && !P.reach ? (sit > 0.985 && u.K.key.sit ? 'sit' : lie > 0.985 && u.K.key.lie ? 'lie' : 'main') : 'main'; if (cur !== u.cur) { u.cur = cur; setMesh(u); } if (cur !== 'main') u.U.uSit.value = u.U.uLie.value = 0;
  u.FC.position.copy(R.head.p); u.FC.quaternion.copy(R.head.q); u.HD.position.copy(at('head', V(sp.H[0], sp.H[1], 0))); u.HD.quaternion.copy(R.head.q);
  for (const [g, n] of [[u.FH, 'chest'], [u.BH, 'pel'], [u.T, 's2']]) { g.position.copy(at(n, sp.A)); g.quaternion.copy(R[n].q); }
  for (const L of u.legs) { L.paw.position.copy(PW[L.k].p); L.paw.quaternion.copy(PW[L.k].q); L.g.position.copy(R[(L.front ? 'f' : 'k') + L.n].p).add(V(0, L.front ? 0.05 : 0.05, 0)); }
  // ekor
  const T = sp.tail, wag = P.wag ?? 0.12, curl = P.tail ?? 0.3, up = P.tailUp ?? 0, side = P.tailSide ?? 1, tg = sp.round, nt = u.tb.length; let p = at('pel', T.p); const gr = Math.max(sit, lie) * (1 - air), fl = T.r[0] + 0.004, q = R.pel.q; let yaw = PI - 0.5 * gr * side, pit = lerp(T.base + up, tg ? -0.5 : -0.35, gr);
  u.tb.forEach((b, i) => { const k = i / (nt - 1), w = Math.sin(t * 1.7 - i * 0.42) * wag; let d;
    yaw -= (0.2 * (1 - 0.55 * k) * gr * side + 0.05 * Math.sin(t * 1.3 - i * 0.35) * wag * 4 * k);
    const sitP = lerp(-0.02, 0.25 + 2.2 * curl + 0.5 * wag * Math.sin(t * 1.7 - 0.5), smooth(0.3, 1, k)), std = tg ? lerp(T.base + up, 0.35 + 2.0 * curl + up, smooth(0.35, 1, k)) : lerp(T.base + up, T.base + up + 0.5 - 2.4 * curl * k, smooth(0.1, 1, k));
    pit = lerp(pit, lerp(std, sitP, gr) + w * 0.5 * (1 - gr), 0.5); d = V(Math.cos(yaw) * Math.cos(pit), Math.sin(pit), -Math.sin(yaw) * Math.cos(pit)); if (!gr) d.z += w * 0.6 * k; if (air > 0) { const e = V(-Math.cos(0.3 + curl * k), Math.sin(0.3 + curl * k), w * 1.4 * k).applyQuaternion(q); d.lerp(e, air); } d.normalize();
    b.position.copy(p); b.quaternion.setFromRotationMatrix(basis(d, V(0.001, 1, 0.0005))); p = p.clone().addScaledVector(d, T.L / TB); if (air < 0.5 && p.y < fl) p.y = fl; });
  // mata + kelopak
  const md = (x, m) => ((x % m) + m) % m, bt = md(t, 4.1), bl = P.blink != null ? P.blink : bt < 0.18 ? Math.sin(bt / 0.18 * PI) : 0, close = clamp(Math.max(bl, P.sleepy || 0)), sq = P.squint || 0, o0 = tg ? -1.08 : -1.36, l0 = tg ? 0.98 : 1.12;
  u.lids.forEach(({ up, lo, s }) => { up.rotation.set(lerp(o0 + 0.45 * sq, 0.12, close), 0, s * (tg ? -0.16 : 0.02)); lo.rotation.set(lerp(l0 - 0.5 * sq, 0.12, close), 0, -s * 0.12); });
  u.eyes.forEach((e, i) => { const s = i ? -1 : 1; e.userData.U.uLook.value.set((P.look || 0) * 0.14 + s * (tg ? 0.14 : 0.1), (P.lookY || 0) * 0.14 + 0.16 * clamp(-(P.headZ || 0) - 0.05, 0, 0.4) / 0.4); });
  u.U.uDil.value = P.dil ?? (tg ? 0.45 : 0.6);
}
