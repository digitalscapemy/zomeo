// Semakan zon selamat (Shorts + Reels + TikTok) dan teks menutup objek utama, konsep Toon 3D.
//   node .claude/skills/zomeo-video/konsep/toon-3d/enjin/semak-teks.mjs videos/<folder> [folder lain ...] [--json keluar.json] [--serentak 4]
// 1) Kedudukan: setiap teks pada setiap 0.25 s. Animasi masuk (skala > 1) kurang 0.5 s dikira "sekejap", bukan gagal.
// 2) Objek utama: benda (bukan tanah atau latar) pada jarak sasaran kamera; TENGOK (perlu mata) jika teks menutup > 16% daripadanya; LULUS* = lulus zon, tetapi ada yang perlu ditengok.
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { pathToFileURL } from 'node:url';
const ROOT = process.cwd(), { launchBrowser } = await import(pathToFileURL(path.join(ROOT, 'tools/browser.mjs')).href);
const av = process.argv.slice(2), opt = (k, d) => { const i = av.indexOf('--' + k); return i < 0 ? d : av.splice(i, 2)[1]; };
const JSONF = opt('json', ''), N = +opt('serentak', 4), HAD = .16;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const senarai = av.filter(a => !a.startsWith('--')), HASIL = {}; let gagal = 0;

async function ukur(page) {
  return page.evaluate(async HAD => {
    const THREE = await import('three'); let R, S, C;
    THREE.Scene.prototype.onBeforeRender = function (r, s, c, rt) { if (!rt && c.isPerspectiveCamera) { R = r; S = s; C = c; } };
    const GL = WebGL2RenderingContext.prototype, asal = ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'].map(k => [k, GL[k]]);
    const lukis = on => asal.forEach(([k, f]) => { GL[k] = on ? f : () => {}; });
    await document.fonts.ready; await new Promise(r => setTimeout(r, 300)); ZOMEO.seek(1); ZON.susun();
    // --- 1) kedudukan (tanpa lukisan GPU: jauh lebih pantas)
    const J0 = performance.now(), JAM = {}; lukis(false); const F = [];
    for (let t = .05; t < ZOMEO.TOTAL; t += .25) { ZOMEO.seek(t); F.push({ t: +t.toFixed(2), teks: ZOMEO.zon(), asing: ZOMEO.asing() }); }
    JAM.kedudukan = Math.round(performance.now() - J0);
    // --- ayat subtitle
    const A = []; let a = null;
    for (const f of F) { const c = f.teks.find(b => b.k === 'caption'); if (!c) { a = null; continue; } if (a && c.s === a.akhir) { a.hingga = f.t; a.y1.push(c.y1); a.y0.push(c.y0); continue; }
      if (!a || /[.?!]["”]?$/.test(a.akhir)) A.push(a = { dari: f.t, s: '', y1: [], y0: [] }); a.s += (a.s && ' ') + c.s; a.akhir = c.s; a.hingga = f.t; a.y1.push(c.y1); a.y0.push(c.y0); }
    // --- 2) objek utama: topeng jarak + arah permukaan, 90x160
    lukis(true); const w = 90, h = 160, rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType }), buf = new Float32Array(w * h * 4);
    const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: `#include <common>
      #include <skinning_pars_vertex>
      varying vec3 p; varying float d; void main(){ vec3 transformed = position;
      #include <skinbase_vertex>
      #include <skinning_vertex>
      vec4 q = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        q = instanceMatrix * q;
      #endif
      vec4 m = modelMatrix * q; p = m.xyz; vec4 v = viewMatrix * m; d = -v.z; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `varying vec3 p; varying float d; void main(){ vec3 n = normalize(cross(dFdx(p), dFdy(p))); gl_FragColor = vec4(d, abs(n.y), 1., 1.); }` });
    const topeng = t => {
      ZOMEO.seek(t); const sorok = [], tgt = window.ZDBG ? (() => { try { return ZDBG('TGT').clone(); } catch { return null; } })() : null;
      S.traverseVisible(o => { const m = o.material; if (!m) return; const q = Array.isArray(m) ? m[0] : m; if (o.isSprite || o.isPoints || o.isLine || (q.transparent && (q.opacity < .6 || q.isShaderMaterial || q.blending === THREE.AdditiveBlending)) || q.colorWrite === false || q.side === THREE.BackSide) sorok.push(o); }); sorok.forEach(o => { o.layers.disableAll(); });
      const bg = S.background, sm = R.shadowMap.enabled, lama = R.getRenderTarget(), cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(); S.background = null; S.overrideMaterial = mat; R.shadowMap.autoUpdate = false; R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.render(S, C); R.readRenderTargetPixels(rt, 0, 0, w, h, buf);
      R.setRenderTarget(lama); R.setClearColor(cc, ca); S.overrideMaterial = null; S.background = bg; R.shadowMap.autoUpdate = true; sorok.forEach(o => o.layers.enable(0));
      const px = (x, y) => (h - 1 - y) * w * 4 + x * 4, D = [];
      for (let y = 45; y < 105; y++) for (let x = 20; x < 70; x++) { const i = px(x, y); if (buf[i + 2] && buf[i + 1] < .97) D.push(buf[i]); }
      if (D.length < 60) return null; D.sort((p, q) => p - q); let j = D[D.length >> 1];
      if (tgt) { const z = -tgt.applyMatrix4(C.matrixWorldInverse).z; if (D.some(q => q > z * .8 && q < z * 1.2)) j = z; }
      const O = new Uint8Array(w * h); let n = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = px(x, y); if (buf[i + 2] && buf[i] > j * .5 && buf[i] < j * 1.22 && buf[i + 1] < .97) { O[y * w + x] = 1; n++; } }
      return { O, n };
    };
    const tutup = (m, b) => { let n = 0, s = 0; for (let y = Math.max(0, Math.floor(b.y0 / 6)); y < Math.min(h, b.y1 / 6); y++) for (let x = Math.max(0, Math.floor(b.x0 / 6)); x < Math.min(w, b.x1 / 6); x++) { s++; n += m.O[y * w + x]; } return { obj: n / m.n, kotak: s ? n / s : 0 }; };
    const med = l => l.sort((p, q) => p - q)[l.length >> 1];
    for (const y of A) {
      const T = [.1, .3, .5, .7, .9].map(k => y.dari + (y.hingga - y.dari) * k), M = T.map(topeng).filter(Boolean); if (!M.length) { y.obj = 0; y.kotak = 0; continue; }
      const yy = [Math.min(...y.y0), Math.max(...y.y1)], u = M.map(m => tutup(m, { x0: 100, x1: 440, y0: yy[0], y1: yy[1] })), at = M.map(m => tutup(m, { x0: 100, x1: 440, y0: 130, y1: 215 }));
      y.obj = +med(u.map(q => q.obj)).toFixed(3); y.kotak = +med(u.map(q => q.kotak)).toFixed(2); y.atas = +med(at.map(q => q.obj)).toFixed(3); y.luas = +(med(M.map(m => m.n)) / w / h).toFixed(2);
    }
    // tajuk, nombor, cop: tutup objek?
    const blok = new Map(); for (const f of F) for (const b of f.teks) if (['num', 'stamp', 'title', 'ttl', 'label'].includes(b.k)) { const k = b.k + '|' + b.s; if (!blok.has(k)) blok.set(k, []); blok.get(k).push({ t: f.t, b }); }
    const B = []; for (const [k, l] of blok) { if (l.length < 2) continue; const u = [.35, .6, .85].map(q => l[Math.floor((l.length - 1) * q)]).map(q => { const m = topeng(q.t); return m ? tutup(m, q.b).obj : 0; }); B.push({ k, dari: l[0].t, hingga: l.at(-1).t, obj: +med(u).toFixed(3) }); }
    JAM.semua = Math.round(performance.now() - J0); return { JAM, TOTAL: ZOMEO.TOTAL, F, A: A.map(({ akhir, y0, y1, ...q }) => ({ ...q, y0: Math.min(...y0), y1: Math.max(...y1), beza: +(Math.max(...y1) - Math.min(...y1)).toFixed(1) })), B };
  }, HAD);
}
async function kerja() {
  const browser = await launchBrowser({ headless: true, defaultViewport: { width: 540, height: 960 } });
  for (let d; (d = senarai.shift());) {
    const rel = path.relative(ROOT, path.resolve(d)).split(path.sep).join('/'), page = await browser.newPage(), mula = Date.now(), ralat = []; page.on('pageerror', e => ralat.push(e.message));
    try {
      await page.goto(`http://127.0.0.1:${server.address().port}/${rel}/scene/index.html?render=1&dbg=1`, { waitUntil: 'load', timeout: 90000 }); await page.waitForFunction('window.__ready === true && window.ZOMEO && document.fonts.status === "loaded"', { timeout: 90000, polling: 100 });
      const H = await ukur(page), Z = await page.evaluate(() => { const { atas, bawah, kiri, kanan, butang, butangDari } = ZON; return { atas, bawah, kiri, kanan, butang, butangDari }; }), S = new Map(), catat = (k, t) => S.set(k, [...(S.get(k) || []), t]); let tera = 0;
      for (const f of H.F) {
        if (f.teks.some(b => b.k === 'brand')) tera++;
        for (const a of f.asing) catat(`teks tidak diuruskan enjin: "${a}"`, f.t);
        for (const b of f.teks) {
          const e = .6, luar = [b.y0 < Z.atas - e && 'atas', b.y1 > Z.bawah + e && 'bawah', b.x0 < Z.kiri - e && 'kiri', b.x1 > Z.kanan + e && 'kanan', b.y1 > Z.butangDari && b.x1 > Z.butang + e && 'butang'].filter(Boolean);
          if (luar.length) catat(`${b.skala > 1.002 ? '(sekejap) ' : ''}${b.k} "${b.s}" keluar zon ${luar.join('+')}`, f.t);
          if (b.kecil < .6) catat(`${b.k} "${b.s}" mengecil ke ${b.kecil.toFixed(2)}`, f.t);
        }
        const T = f.teks; for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const p = T[i], q = T[j]; if (Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0) > 3 && Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0) > 3) catat(`${Math.max(p.skala, q.skala) > 1.01 ? '(sekejap) ' : ''}${p.k} "${p.s.slice(0, 24)}" bertindih ${q.k} "${q.s.slice(0, 24)}"`, f.t); }
      }
      if (tera !== H.F.length) catat(`watermark hilang dalam ${H.F.length - tera} sampel`, 0);
      for (const y of H.A) { if (y.beza > 10) catat(`subtitle melompat ${y.beza}px dalam satu ayat "${y.s.slice(0, 40)}"`, y.dari); if (y.obj > HAD) catat(`TENGOK subtitle menutup objek utama ${Math.round(y.obj * 100)}% "${y.s.slice(0, 40)}"`, y.dari); }
      for (const b of H.B) if (b.obj > HAD) catat(`TENGOK ${b.k.split('|')[0]} menutup objek utama ${Math.round(b.obj * 100)}% "${b.k.split('|')[1].slice(0, 40)}"`, b.dari);
      for (const e of ralat) catat('ralat ' + e.slice(0, 120), 0);
      const M = [...S].filter(([k, t]) => !(k.startsWith('(sekejap)') && t.length <= 2)); const G = M.some(([k]) => !k.startsWith('TENGOK')); if (G) gagal++; HASIL[rel] = { ...H, masalah: M }; delete HASIL[rel].F;
      console.log(`${G ? "GAGAL" : M.length ? "LULUS*" : "LULUS"} ${rel} (${((Date.now() - mula) / 1000).toFixed(0)} s; ukur ${(H.JAM.kedudukan / 1000).toFixed(0)}/${(H.JAM.semua / 1000).toFixed(0)} s)`); for (const [k, t] of M) console.log(`  - ${k} (saat ${t.slice(0, 4).join(', ')}${t.length > 4 ? ` … ${t.length}x` : ''})`);
    } catch (e) { gagal++; HASIL[rel] = { ralat: e.message }; console.log(`GAGAL ${rel}\n  - ralat ${e.message.split('\n')[0]} ${ralat[0] || ''}`); }
    await page.close();
  }
  await browser.close();
}
await Promise.all(Array.from({ length: Math.min(N, senarai.length) }, kerja)); server.close(); if (JSONF) fs.writeFileSync(JSONF, JSON.stringify(HASIL)); process.exit(gagal ? 1 : 0);
