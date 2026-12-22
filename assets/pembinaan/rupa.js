// Pek rupa video pembinaan (22 Dis 2026): kaca memantul langit + tingkap menyala rawak, keluli berkilat, konkrit bertekstur,
// bandar bergrid dengan jalan raya + kereta, pokok berumpun, tanah tapak, langit bermatahari. Skala: 1 unit = 10 m.
// Semua bahan ialah MeshToonMaterial sedia ada yang ditampal: warna / emissive / setColorAt lama terus berfungsi.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const RU = { uTop: { value: new THREE.Color('#5fb0e6') }, uBot: { value: new THREE.Color('#d9eef7') }, uSun: { value: new THREE.Vector3(0.4, 0.7, 0.5) }, uNite: { value: 0 }, uTm: { value: 0 } };
export const softRamp = () => { const n = 64, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const x = i / (n - 1), v = 0.44 + 0.31 * smooth(0.34, 0.5, x) + 0.25 * smooth(0.62, 0.84, x); d.set([v * 255, v * 255, v * 255, 255], i * 4); } const t = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
const LIB = `
float h11(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float h31(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h31(i), h31(i + vec3(1, 0, 0)), f.x), mix(h31(i + vec3(0, 1, 0)), h31(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h31(i + vec3(0, 0, 1)), h31(i + vec3(1, 0, 1)), f.x), mix(h31(i + vec3(0, 1, 1)), h31(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float fb(vec2 p) { return n2(p) * .55 + n2(p * 2.1 + 7.) * .28 + n2(p * 4.3 + 3.) * .17; }
vec3 skyc(vec3 r) { vec3 c = mix(uBot, uTop, smoothstep(-.02, .55, r.y)); vec3 g = mix(uBot * vec3(.42, .5, .46), uBot * .8, smoothstep(-.5, 0., r.y)); c = mix(g, c, smoothstep(-.06, .05, r.y)); return c; }
`;
function patch(m, key, { col = '', out = '', vert = '', U = {} }) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, RU, U);
    s.vertexShader = 'varying vec3 vOP, vWP, vWN, vSC, vON; flat varying float vID;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { mat4 mm = modelMatrix; vID = 0.;
      #ifdef USE_INSTANCING
        mm = modelMatrix * instanceMatrix; vID = float(gl_InstanceID) + (mm[3][0] > 0. ? 97. : 0.);
      #endif
      vOP = position; vON = normal; vSC = vec3(length(mm[0].xyz), length(mm[1].xyz), length(mm[2].xyz)); vWP = (mm * vec4(position, 1.)).xyz; vWN = mat3(mm) * (normal / (vSC * vSC)); ${vert} }`);
    s.fragmentShader = `varying vec3 vOP, vWP, vWN, vSC, vON; flat varying float vID; uniform vec3 uTop, uBot, uSun; uniform float uNite, uTm; ${Object.keys(U).map(k => `uniform float ${k};`).join(' ')}\n` + LIB + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>\n vec3 wN = normalize(vWN) * (gl_FrontFacing ? 1. : -1.), vD = normalize(vWP - cameraPosition), rF = reflect(vD, wN); float ndv = clamp(-dot(vD, wN), 0., 1.), lit = 0.;\n ${col}`)
      .replace('#include <opaque_fragment>', `${out}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'rupa_' + key; m.needsUpdate = true; return m;
}
// kaca menara: u = kedudukan mengikut lilitan (GLSL), n = bilangan tingkap
export function glassMat(m, uExpr, key = 'g') {
  return patch(m, 'glass' + key, { col: `
    float gu = ${uExpr}, gf = fract(gu), ga = clamp(fwidth(gu) * 1.6, 0., 1.), ci = floor(gu), h1 = h21(vec2(ci, vID)), h2 = h21(vec2(ci + 31., vID * 1.7 + 5.)), far = smoothstep(.22, .6, fwidth(gu));
    float nG = clamp(emissive.r / .85, 0., 1.);`, out: `
    vec3 rj = normalize(rF + vec3(h1 - .5, (h2 - .5) * .7, h1 * h2 - .25) * .16 * (1. - far)); float fr = .3 + .6 * pow(1. - ndv, 2.5);
    vec3 oL = outgoingLight - totalEmissiveRadiance, gc = diffuseColor.rgb * (.62 + .2 * mix(h1, .5, far)); vec3 day = mix(gc * (.35 + .75 * oL / max(diffuseColor.rgb, vec3(.05))), skyc(rj), fr * (1. - .35 * nG));
    day += pow(max(dot(rj, uSun), 0.), 60.) * vec3(1., .93, .78) * .9 * (1. - nG);
    float mull = mix(1. - smoothstep(.05, .05 + ga, min(gf, 1. - gf)), .1, far); day *= 1. - .5 * mull;
    float on = mix(step(.3, h2), .68, far); vec3 lamp = mix(vec3(1., .74, .38), mix(vec3(1., .9, .68), vec3(.72, .86, 1.), step(.86, h1)), step(.45, h1)) * mix(.55 + .6 * h1, .85, far);
    vec3 nit = day * .35 + lamp * mix(.16, .8, on) * (1. - .7 * mull) * (.74 + .42 * ndv) * vec3(1.06, 1., .9); outgoingLight = mix(day, nit, nG);` });
}
export function steelMat(m, flood = 1, key = 's') {
  return patch(m, 'steel' + key, { out: `
    float br = .5 + .5 * sin(vOP.y * 210. + vID * 2.); br = mix(br, .5, smoothstep(.01, .03, fwidth(vOP.y))); float nS = clamp(emissive.g / .24, 0., 1.);
    vec3 sk = skyc(normalize(rF + vec3(0., .12, 0.))); vec3 c0 = outgoingLight - totalEmissiveRadiance; c0 = mix(c0, c0 * .45 + sk * .62, .42 + .3 * pow(1. - ndv, 2.)) * (.95 + .08 * br);
    c0 += pow(max(dot(rF, uSun), 0.), 26.) * vec3(1., .94, .82) * .55 * (1. - nS);
    vec3 fl = vec3(.98, .97, 1.) * (.5 + .22 * n3(vWP * .5)) * ${flood.toFixed(2)} * (.72 + .28 * max(wN.z, 0.)); outgoingLight = mix(c0, c0 * .5 + fl, nS);` });
}
export function concreteMat(m, key = 'c') {
  return patch(m, 'conc' + key, { col: `
    vec3 q = vWP; float s1 = n3(q * 2.3), s2 = n3(q * 11.), str = n3(vec3(q.x * 7., q.y * .9, q.z * 7.)); float tone = .9 + .16 * s1 + .07 * (s2 - .5) - .09 * smoothstep(.55, .85, str);
    float pl = abs(fract(vWP.y / .1383) - .5); tone *= 1. - .06 * smoothstep(.44, .5, pl) * (1. - smoothstep(.02, .06, fwidth(vWP.y))) * step(abs(wN.y), .5); diffuseColor.rgb *= tone;` });
}
// bangunan bandar: kotak unit berskala; tingkap ikut saiz sebenar
export function wallMat(m) {
  return patch(m, 'wall', { col: `
    vec3 an = abs(vON); vec2 fp = an.x > .5 ? vec2(vOP.z * vSC.z, vSC.z) : vec2(vOP.x * vSC.x, vSC.x); float yy = (vOP.y + .5) * vSC.y; float side = step(an.y, .5), bh = h11(vID * 1.37 + 3.);
    vec2 cs = vec2(mix(.34, .62, bh), .4); float nx = max(1., floor(fp.y * .9 / cs.x)); float wx = (fp.x / fp.y + .5) * nx * 1.1 - nx * .05, wy = (yy - .12) / cs.y; vec2 ce = floor(vec2(wx, wy)), cf = fract(vec2(wx, wy)); vec2 fw = fwidth(vec2(wx, wy)); float fd = smoothstep(.3, .8, max(fw.x, fw.y));
    float inx = step(0., wx) * step(wx, nx); vec2 mg = bh > .62 ? vec2(.04, .24) : vec2(.2, .22); vec2 ed = smoothstep(mg - fw, mg + fw, cf) * smoothstep(mg - fw, mg + fw, 1. - cf); float top = step(yy, vSC.y - .22);
    float win = ed.x * ed.y * inx * top * side; win = mix(win, .38 * side, fd); float hw = h31(vec3(ce, vID)); vec3 wc = mix(vec3(.2, .33, .42), skyc(rF), .45) * (.8 + .4 * hw);
    diffuseColor.rgb *= 1. - .1 * side * step(yy, .1) - .16 * side * smoothstep(.5, 0., yy); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.08 + .03, side * step(vSC.y - .16, yy)); if (side < .5) { vec2 rp = abs(vOP.xz) * 2.; float rim = step(1. - .16 / min(vSC.x, vSC.z), max(rp.x, rp.y)); diffuseColor.rgb = mix(diffuseColor.rgb * .74, diffuseColor.rgb, rim); }
    diffuseColor.rgb = mix(diffuseColor.rgb, wc, win * .88); lit = win * mix(step(.58, hw), .4, fd);`, out: `
    outgoingLight = outgoingLight - totalEmissiveRadiance; outgoingLight += lit * uNite * mix(vec3(1., .72, .36), vec3(1., .9, .7), h11(vID)) * .95;` });
}
// tanah: rumput bertompok, jalan bergrid (jarak 14, lebar 2.2) dengan kereta; kosong dalam lingkungan uR
export const GRID = 14, ROADW = 1.15;
export function groundMat(m, R = 26, highway = -1e4, frontZ = 1e4) {
  return patch(m, 'ground', { U: { uR: { value: R }, uHw: { value: highway }, uFz: { value: frontZ } }, col: `
    vec2 g = vWP.xz; float fw = fwidth(g.x) + fwidth(g.y), nf = 1. - smoothstep(.15, .9, fw); float b1 = fb(g * .09), b2 = fb(g * .55 + 4.), b3 = n2(g * 7.);
    vec3 base = diffuseColor.rgb; diffuseColor.rgb = base * mix(vec3(.84, .9, .8), vec3(1.1, 1.06, .96), smoothstep(.3, .7, b1)) * (.93 + .14 * b2) * (1. + (b3 - .5) * .2 * nf);
    vec2 r = abs(mod(g + ${(GRID / 2).toFixed(1)}, ${GRID.toFixed(1)}) - ${(GRID / 2).toFixed(1)}); vec2 rq = ${(GRID / 2).toFixed(1)} - r; // jarak ke garis tengah jalan pada x,z = 7 + 14k
    float inn = max(abs(g.x), abs(g.y)); vec2 hw = vec2(0.); float ok = smoothstep(uR, uR + .5, inn) * (1. - smoothstep(118., 126., inn)); ok *= step(1., abs(g.y)) * step(4.2, abs(g.y - uHw)) * (1. - step(uFz, g.y) * step(abs(g.x), 33.));
    float dX = rq.x, dZ = rq.y, e = max(fw * .7, .02), road = max(1. - smoothstep(${ROADW} - e, ${ROADW} + e, dX), 1. - smoothstep(${ROADW} - e, ${ROADW} + e, dZ)) * ok, walk = max(1. - smoothstep(1.5 - e, 1.5 + e, dX), 1. - smoothstep(1.5 - e, 1.5 + e, dZ)) * ok;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .6, .55), walk); vec3 asp = vec3(.115, .125, .145) * (.92 + .2 * b2); bool alongZ = dX < dZ; float across = alongZ ? dX : dZ, al = alongZ ? g.y : g.x, sg = alongZ ? mod(g.x, 14.) - 7. : mod(g.y, 14.) - 7.; float both = step(max(dX, dZ), 1.5);
    float ln = (1. - smoothstep(.045, .045 + e, across)) * step(.5, fract(al * .55)) * (1. - both); asp = mix(asp, vec3(.8), ln * (1. - smoothstep(.2, .7, fw)));
    float lane = floor((alongZ ? g.x : g.y) / 14.), dir = sg > 0. ? 1. : -1., cp = al * .22 - dir * uTm * .5 * (.8 + .4 * h11(lane + 9.)) + h11(lane * 3. + dir) * 9., cid = floor(cp), cc = (fract(cp) - .5) / .22, hc = h21(vec2(cid, lane * 7. + dir + (alongZ ? 0. : 50.)));
    float cx = across - .58, car = step(hc, .55) * (1. - both) * (1. - smoothstep(.26, .26 + e, abs(cx))) * (1. - smoothstep(.5, .5 + e, abs(cc))); vec3 cc3 = hc < .12 ? vec3(.75, .12, .1) : hc < .24 ? vec3(.12, .3, .62) : hc < .38 ? vec3(.8) : hc < .46 ? vec3(.85, .6, .1) : vec3(.12); cc3 = mix(cc3, vec3(.25, .4, .5), step(abs(cc + dir * -.05), .2) * step(abs(cx), .18));
    asp = mix(asp, cc3, car); diffuseColor.rgb = mix(diffuseColor.rgb, asp, road);
    float hd = step(hc, .55) * (1. - both) * exp(-pow(cx / .3, 2.)) * road; lit = 0.; vec3 lt = vec3(1., .92, .7) * hd * exp(-pow((cc - dir * .8) / .55, 2.)) * .9 + vec3(1., .1, .06) * hd * exp(-pow((cc + dir * .6) / .22, 2.)) * .9;
    float lampG = walk * exp(-pow((fract(al / 3.5) - .5) * 3.4, 2.)) * exp(-pow((across - 1.2) / .8, 2.)); lt += vec3(1., .72, .36) * lampG * .5;`, out: `outgoingLight += lt * uNite;` });
}
// tanah tapak bina: tanah merah, jejak tayar, kerikil
export function siteMat(m) {
  return patch(m, 'site', { col: `
    vec2 g = vWP.xz; float fw = fwidth(g.x) + fwidth(g.y), nf = 1. - smoothstep(.08, .5, fw), a = fb(g * .22), b = fb(g * 1.3 + 9.); diffuseColor.rgb *= mix(.86, 1.08, smoothstep(.3, .7, a)) * (.94 + .12 * b); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.8, .72, .66), smoothstep(.58, .74, fb(g * .35 + 20.)) * .6);
    float tr = 0.; for (int i = 0; i < 3; i++) { float f = float(i), c = (i == 0 ? g.y - 7.8 - sin(g.x * .16) * 1.2 : i == 1 ? g.y + 8.2 + sin(g.x * .13 + 1.) * 1.1 : g.x + 13. + sin(g.y * .2) * .9); float d = min(abs(c - .32), abs(c + .32)); tr = max(tr, (1. - smoothstep(.1, .16, d)) * (.6 + .4 * step(.4, fract((i == 2 ? g.y : g.x) * 5.)) * nf)); } diffuseColor.rgb *= 1. - .2 * tr;
    vec2 gc = floor(g * 5.), gp = fract(g * 5.) - .5 - (vec2(h21(gc), h21(gc + 9.)) - .5) * .6; float peb = step(.72, h21(gc + 3.)) * (1. - smoothstep(.1, .15, length(gp))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.52, .46, .4), peb * nf * .7);` });
}
export function leafMat(m) { return patch(m, 'leaf', { col: `float l = n3(vWP * 5.5), l2 = n3(vWP * 14.); diffuseColor.rgb *= (.78 + .34 * smoothstep(-.7, .8, vWN.y / max(length(vWN), .001))) * (.86 + .3 * l + .12 * (l2 - .5)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.18, 1.12, .8), smoothstep(.62, .8, l) * .6);` }); }
export function hillMat(m) { return patch(m, 'hill', { col: `float l = n3(vWP * .42), l2 = n3(vWP * 1.1); diffuseColor.rgb *= .84 + .2 * l + .14 * l2 + .1 * wN.y;` }); }
// serat memanjang (pelepah pucuk rebung)
export function fiberMat(m) { return patch(m, 'fiber', { col: `float a = atan(vOP.z, vOP.x), f = n2(vec2(a * 34., vOP.y * 3.)), f2 = n2(vec2(a * 90., vOP.y * 5.)); float n0 = 1. - smoothstep(.5, 1.4, fwidth(a * 34.)); diffuseColor.rgb *= 1. + ((f - .5) * .34 + (f2 - .5) * .2) * n0; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.66, .5, .42), smoothstep(.7, .95, n2(vec2(a * 9., vOP.y * 14.))) * .35);` }); }
// mahkota pokok berumpun (jejari ±1, pusat asal)
export function crownGeo(seed = 1) {
  const g = []; let s = seed * 7919; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; const L = [[0, 0.1, 0, 0.74]]; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + R(); L.push([Math.cos(a) * 0.5, -0.16 + R() * 0.24, Math.sin(a) * 0.5, 0.44 + R() * 0.12]); } for (let i = 0; i < 3; i++) { const a = i * 2.1 + R(); L.push([Math.cos(a) * 0.28, 0.5 + R() * 0.1, Math.sin(a) * 0.28, 0.42]); }
  for (const [x, y, z, r] of L) { const q = new THREE.SphereGeometry(r, 12, 9); q.translate(x, y, z); q.deleteAttribute('uv'); g.push(q.toNonIndexed()); } return mergeGeometries(g);
}
// susun atur bandar dalam blok 14 x 14; pulangkan {b: bangunan, r: bumbung, t: pokok, w: jentera bumbung} untuk separuh z < 0 / z > 0
export function layCity({ seed = 5, R = 23, clear = () => false, low = () => false, tall = 1 }) {
  let s = seed * 104729; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, out = { back: { b: [], r: [], t: [], w: [] }, front: { b: [], r: [], t: [], w: [] } }, cols = ['#f1e6d0', '#e9d2bc', '#dfe5e8', '#f4eee2', '#d3ddd3', '#ead9e0', '#cfd8e2', '#f0dcc0'], rc = ['#c8643e', '#a9553a', '#b5583c'];
  for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) {
    const cx = i * GRID, cz = j * GRID, d = Math.hypot(cx, cz); if (Math.max(Math.abs(cx), Math.abs(cz)) < R - 5 || d > 122) continue; const park = rnd() < 0.13, near = d < 48, centre = smooth(105, 45, d) * tall;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const x = cx + a * 3.6 + (rnd() - 0.5) * 0.7, z = cz + b * 3.6 + (rnd() - 0.5) * 0.7, k = z < 0 ? 'back' : 'front', q = rnd(), e1 = rnd(), e2 = rnd(), e3 = rnd(), e4 = rnd(); if (Math.abs(z) < 3.4 || Math.max(Math.abs(x), Math.abs(z)) < R || clear(x, z)) continue; const o = out[k];
      if (park || q < 0.2) { for (let n = 0; n < 3; n++) o.t.push([x + (rnd() - 0.5) * 2.6, z + (rnd() - 0.5) * 2.6, 0.62 + rnd() * 0.55]); continue; }
      const lo = low(x, z); if (lo && q < 0.6) { o.t.push([x, z, 0.5 + rnd() * 0.25]); continue; } const house = lo || e1 < (near ? 0.42 : 0.26), hh = house ? 0.7 + e2 * 0.5 : 1.5 + Math.pow(e2, 2.2) * (4 + 9 * centre), w = house ? 1.7 + e3 * 0.8 : 1.6 + e3 * 1.2, dd = house ? 1.6 + e4 * 0.7 : 1.6 + e4 * 1.2; o.b.push({ p: [x, hh / 2, z], s: [w, hh, dd], c: cols[Math.floor(e1 * 97) % 8], r: 0 });
      if (house) o.r.push({ p: [x, hh + 0.33, z], s: [w * 0.78, 0.68, dd * 0.78], r: Math.PI / 4, c: rc[Math.floor(e2 * 31) % 3] }); else { o.w.push({ p: [x + (e2 - 0.5) * w * 0.4, hh + 0.13, z + (e3 - 0.5) * dd * 0.4], s: [w * 0.34, 0.26, dd * 0.3], c: '#b9bec4' }); if (e4 > 0.62 && hh > 4) o.b.push({ p: [x, hh + 0.6, z], s: [w * 0.6, 1.2, dd * 0.6], c: cols[Math.floor(e1 * 97) % 8], r: 0 }); }
    }
    for (let n = 0; n < 7; n++) { const u = (rnd() - 0.5) * 11, sd = Math.floor(rnd() * 4), z0 = sd < 2 ? cz + (sd ? 5.35 : -5.35) : cz + u, x0 = sd < 2 ? cx + u : cx + (sd === 2 ? 5.35 : -5.35), sc = 0.5 + rnd() * 0.3; if (Math.abs(z0) < 2 || Math.max(Math.abs(x0), Math.abs(z0)) < R || clear(x0, z0)) continue; out[z0 < 0 ? 'back' : 'front'].t.push([x0, z0, sc]); }
  } return out;
}
export const SKYFRAG = `uniform vec3 top; uniform vec3 bot; uniform vec3 uSun; uniform float uNite; varying float h; varying vec3 vd;
void main() { vec3 d = normalize(vd); vec3 c = mix(bot, top, smoothstep(-0.02, 0.6, h)); float s = max(dot(d, normalize(uSun)), 0.); c += vec3(1., .86, .6) * (pow(s, 7.) * .13 + pow(s, 60.) * .22) * (1. - uNite); c = mix(c, vec3(1., .97, .86), smoothstep(.9988, .9992, s) * (1. - uNite));
  c += mix(vec3(.12, .1, .16), vec3(0.), smoothstep(0., .35, h)) * uNite; gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`;

// air tasik: riak halus, pantulan langit, cahaya lampu waktu malam
export function waterMat(m) {
  return patch(m, 'water', { col: `
    vec2 g = vWP.xz; float t = uTm; vec2 e = vec2(.06, 0.); float a = n2(g * 2.2 + vec2(t * .5, t * .3)) + .5 * n2(g * 5. - vec2(t * .7, 0.)), ax = n2((g + e.xy) * 2.2 + vec2(t * .5, t * .3)) + .5 * n2((g + e.xy) * 5. - vec2(t * .7, 0.)), az = n2((g + e.yx) * 2.2 + vec2(t * .5, t * .3)) + .5 * n2((g + e.yx) * 5. - vec2(t * .7, 0.));
    vec3 wn = normalize(vec3((a - ax) * 1.6, 1., (a - az) * 1.6)); vec3 wr = reflect(vD, wn);`, out: `
    vec3 wc = mix(outgoingLight, skyc(wr), .3 + .5 * pow(1. - max(-dot(vD, wn), 0.), 2.)); wc += pow(max(dot(wr, uSun), 0.), 80.) * vec3(1., .95, .8) * (1. - uNite); wc += uNite * vec3(1., .74, .4) * smoothstep(.72, 1., n2(vec2(g.x * 1.1, g.y * .35 + t * .1)) * .6 + a * .4) * .6; outgoingLight = wc;` });
}
