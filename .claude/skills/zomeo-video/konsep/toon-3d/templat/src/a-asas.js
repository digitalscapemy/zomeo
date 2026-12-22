// <Channel> NN: <Tajuk> (Toon 3D). Rangka kosong: util, garis luar dan sorotan. Biasanya tidak perlu diubah.
// scene.js DICANTUM daripada scene/src/*.js: edit di src, kemudian bash scene/src/build.sh
// Preview dengan VO; ?t=<saat>; ?render=1 untuk tools/render.mjs; ?thumb=1 untuk tools/thumb.mjs.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const W = 540, H = 960;
const qs = new URLSearchParams(location.search);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('frame').prepend(renderer.domElement);
const camera = new THREE.PerspectiveCamera(38, W / H, 0.05, 2000);
const scene = new THREE.Scene();
const VSH = 48; camera.setViewOffset(W, H, 0, VSH, W, H); // subjek sedikit ke atas (jalur caption di bawah)

// ---------- util ----------
const PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const LV = (a, b, k) => a.clone().lerp(b, k);
const backOut = (x) => { const c = 1.9; x = clamp(x); return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const RAMP = (() => {
  const d = new Uint8Array([120, 120, 120, 255, 200, 200, 200, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const mat = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: RAMP, ...o });
function outlineMat(w) {
  const m = new THREE.MeshBasicMaterial({ color: '#0b0c12', side: THREE.BackSide });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${w.toFixed(5)};`); };
  m.customProgramCacheKey = () => 'ol' + w.toFixed(5); // setiap lebar garis perlu program sendiri
  return m;
}
function outlineMatU(w0) {
  const m = new THREE.MeshBasicMaterial({ color: '#0b0c12', side: THREE.BackSide });
  const u = { value: w0 }; m.userData.uW = u;
  m.onBeforeCompile = (s) => { s.uniforms.uW = u; s.vertexShader = 'uniform float uW;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uW;'); };
  m.customProgramCacheKey = () => 'olU';
  return m;
}
const OL = outlineMat(0.02);
function add(parent, geo, color, pos = [0, 0, 0], o = {}) {
  const m = new THREE.Mesh(geo, o.material || mat(color, o.m));
  m.position.set(...pos);
  if (o.rot) m.rotation.set(...o.rot);
  if (o.scale) m.scale.set(...o.scale);
  m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
  if (o.line !== false) { const ol = new THREE.Mesh(geo, o.ol || OL); ol.userData.isOL = true; ol.castShadow = false; m.add(ol); }
  parent.add(m); return m;
}
let SEED = 2020; const rnd = () => (SEED = (SEED * 16807) % 2147483647) / 2147483647;
const mkRnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const basic = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const sgeo = (r, sx, sy, sz, ws = 24, hs = 16) => { const g = new THREE.SphereGeometry(r, ws, hs); g.scale(sx, sy, sz); return g; };
const tube = (pts, r, seg = 24, rs = 8, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, rs, closed);
const md = (t, p) => ((t % p) + p) % p;
function lumpy(g, amt = 0.08, f = 3, seed = 1) { const p = g.attributes.position, R = mkRnd(seed); const ph = [R() * 6, R() * 6, R() * 6]; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + amt * (Math.sin(x * f + ph[0]) * Math.cos(y * f * 1.3 + ph[1]) + Math.sin(z * f * 1.1 + ph[2]) * 0.6); p.setXYZ(i, x * n, y * n, z * n); } g.computeVertexNormals(); return g; }
const pxW = (d, px) => px * 2 * d * Math.tan(camera.fov * PI / 360) / 960;
const basisQ = (x, y) => { const X = x.clone().normalize(); const Y = y.clone().addScaledVector(X, -y.dot(X)).normalize(); const Z = X.clone().cross(Y); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); };

const GLOWTEX = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.22, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const glowSprite = (c, op = 1, add_ = true) => new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOWTEX, blending: add_ ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, transparent: true, color: c, opacity: op }));
// ---------- sorotan grafik ----------
const HICOL = '#ffe24a';
const env = (lt, t0, dur = 1.3) => smooth(t0 - 0.15, t0 + 0.12, lt) * (1 - smooth(t0 + dur - 0.35, t0 + dur, lt));
const ringMat = (c) => basic(c, { transparent: true, opacity: 0, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false });
function mkRing(ro, a = 0.9) { const G = new THREE.Group(); const k = new THREE.Mesh(new THREE.RingGeometry(a - 0.09, 1.07, 64), ringMat('#0a0c14')), c = new THREE.Mesh(new THREE.RingGeometry(a, 1.0, 64), ringMat('#ffffff')); k.renderOrder = ro; c.renderOrder = ro + 1; G.add(k, c); G.userData = { k, c }; G.visible = false; scene.add(G); return G; }
const HRING = Array.from({ length: 8 }, () => mkRing(40)), RIP = Array.from({ length: 14 }, () => mkRing(42, 0.92));
let HRI = 0, RPI = 0;
function hring(p, px, k, col, T = 0) { if (k <= 0.01) return; const G = HRING[HRI++]; if (!G) return; G.visible = true; G.position.copy(p); G.quaternion.copy(camera.quaternion); G.scale.setScalar(pxW(camera.position.distanceTo(p), px) * (1 + 0.05 * Math.sin(T * 5)) * backOut(clamp(k * 1.2))); G.userData.c.material.color.set(col); G.userData.c.material.opacity = clamp(k); G.userData.k.material.opacity = 0.5 * clamp(k); }
function rip(p, px, u, col, op = 0.9) { if (u <= 0 || u >= 1) return; const G = RIP[RPI++]; if (!G) return; G.visible = true; G.position.copy(p); G.quaternion.copy(camera.quaternion); G.scale.setScalar(pxW(camera.position.distanceTo(p), px) * (0.25 + 1.0 * u)); const a = op * (1 - u) * smooth(0, 0.08, u); G.userData.c.material.color.set(col); G.userData.c.material.opacity = a; G.userData.k.material.opacity = a * 0.45; }
const ripAt = (p, px, lt, t0, col, dur = 0.9) => rip(p, px, (lt - t0) / dur, col);
function scrP(x, y, d) { const v = V((x / W) * 2 - 1, -(y / H) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize(); return camera.position.clone().addScaledVector(v, d); }
// anak panah rata menghadap kamera: hujung ekor di p, arah roll (sudut skrin)
const ARSH = (() => { const mk = (e) => { const s = new THREE.Shape(); const w = 0.09 + e, hw = 0.27 + e * 1.7, h0 = 0.62 - e; s.moveTo(-e, -w); s.lineTo(h0, -w); s.lineTo(h0, -hw); s.lineTo(1 + e * 1.9, 0); s.lineTo(h0, hw); s.lineTo(h0, w); s.lineTo(-e, w); s.lineTo(-e, -w); return new THREE.ShapeGeometry(s); }; return [mk(0), mk(0.055)]; })();
const ARWS = Array(8).fill('#9be37a').map(col => { const G = new THREE.Group(); const o = new THREE.Mesh(ARSH[1], ringMat('#0a0c14')), c = new THREE.Mesh(ARSH[0], ringMat(col)); o.renderOrder = 30; c.renderOrder = 31; G.add(o, c); G.userData = { o, c }; G.visible = false; scene.add(G); return G; });
function arrowAt(i, p, roll, px, k, col = '#9be37a') { const A = ARWS[i]; A.userData.c.material.color.set(col); A.visible = k > 0.01; if (!A.visible) return; A.position.copy(p); A.quaternion.copy(camera.quaternion); A.rotateZ(roll); const s = pxW(camera.position.distanceTo(p), px); A.scale.set(s * lerp(0.6, 1, clamp(k)), s, s); A.userData.c.material.opacity = clamp(k * 1.5); A.userData.o.material.opacity = clamp(k * 1.5); }
function mark3(col, segs) { const G = new THREE.Group(); G.visible = false; scene.add(G); const cm = basic(col, { depthTest: false, fog: false }), km = basic('#0a0c14', { depthTest: false, fog: false });
  segs.forEach(([l, x, y, a]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(l, 0.2, 0.02), cm); b.position.set(x, y, 0.01); b.rotation.z = a; b.renderOrder = 46; G.add(b); const o = new THREE.Mesh(new THREE.BoxGeometry(l + 0.12, 0.32, 0.02), km); o.position.set(x, y, 0); o.rotation.z = a; o.renderOrder = 45; G.add(o); }); return G; }
const XM = mark3('#ff4d5e', [[1.2, 0, 0, PI / 4], [1.2, 0, 0, -PI / 4]]);
const CHK = mark3('#3ddc7a', [[0.55, -0.28, -0.12, -PI / 4], [1.0, 0.18, 0.08, PI / 3.6]]);
function m3px(G, p, px, k) { if (k <= 0.01) return; G.visible = true; G.position.copy(p); G.quaternion.copy(camera.quaternion); G.scale.setScalar(pxW(camera.position.distanceTo(p), px) * backOut(clamp(k))); }
function offPx(p, dx, dy) { const d = camera.position.distanceTo(p); const r = V(1, 0, 0).applyQuaternion(camera.quaternion), u = V(0, 1, 0).applyQuaternion(camera.quaternion); return p.clone().addScaledVector(r, pxW(d, dx)).addScaledVector(u, pxW(d, dy)); }
const OLBASE = new THREE.Color('#0b0c12');
const scrAng = (a, b) => { const p = a.clone().project(camera), q = b.clone().project(camera); return Math.atan2((q.y - p.y) * H, (q.x - p.x) * W); };
const SPR = Array.from({ length: 90 }, () => { const s = glowSprite('#ffffff', 0.9); s.visible = false; scene.add(s); return s; });
let SPI = 0; const spr = (p, size, col, op = 0.9) => { const s = SPR[SPI++]; if (!s) return; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.color.set(col); s.material.opacity = op; };
// lebar garis luar kekal ±px di skrin, walau jauh atau dekat kamera
function olFit(G, px = 3.4) { const m = G.userData.ol; if (!m) return; m.userData.uW.value = clamp(pxW(camera.position.distanceTo(G.getWorldPosition(V(0, 0, 0))), px) / G.scale.x, 0.0005, 0.06); }
