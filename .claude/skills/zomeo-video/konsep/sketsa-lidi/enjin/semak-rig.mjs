// Semakan rig setiap frame: node <folder skill>/konsep/sketsa-lidi/enjin/semak-rig.mjs <folder video> [folder lain ...]
// Kaedah (sentuhan, kaki terkunci, siluet bersambung) disesuaikan daripada stickman-video-director (MIT, lihat LESEN-PIHAK-KETIGA.md).
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { pathToFileURL } from 'node:url';
const ROOT = process.cwd(), { launchBrowser } = await import(pathToFileURL(path.join(ROOT, 'tools/browser.mjs')).href), FPS = 30;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
export function periksa(F, S, amaran) {   // F = rangka setiap frame, S = siluet
  const m = new Map(), catat = (k, t) => { if (!m.has(k)) m.set(k, []); m.get(k).push(+t.toFixed(2)); }; for (const a of amaran) if (a.startsWith('BADAN')) catat(a, 0);
  F.forEach((f, n) => { const p = F[n - 1], potong = !p || p.tempat !== f.tempat || Math.abs(p.kamera.z - f.kamera.z) / f.kamera.z > .12 || Math.hypot(p.kamera.x - f.kamera.x, p.kamera.y - f.kamera.y) > 45;
    for (const j of f.jejak) { const q = p?.jejak.find(o => o.nm === j.nm && o.jenis === j.jenis && o.i === j.i);
      if (j.jenis === 'pinggang') { if (Math.abs(j.beza[1][0]) > 1 || Math.abs(j.beza[1][1]) > 1 || j.beza.some(b => Math.hypot(...b) > 6)) catat(`${j.nm}: badan atas tidak bersambung pada pinggang (${j.pose}, anjak ${Math.max(...j.beza.map(b => Math.hypot(...b))).toFixed(0)} unit)`, f.t); continue; }
      if (j.jenis === 'lengan') { const o = j.i ? 1 : -1; if ((j.siku[0] - j.bahu[0]) * o < -.5) catat(`${j.nm}: siku melintang dada`, f.t); if (q && !potong && p.pose[j.nm] === f.pose[j.nm] && Math.hypot(j.tangan[0] - q.tangan[0], j.tangan[1] - q.tangan[1]) > 115) catat(`${j.nm}: tangan melompat`, f.t); }
      else j.kaki.forEach((k, i) => { const u = q?.kaki[i];
        if (j.jalan) { if (Math.abs(k.paha - 98) > .6 || Math.abs(k.betis - 98) > .6) catat(`${j.nm}: kaki memanjang atau memendek`, f.t); if (k.lutut < -1.5) catat(`${j.nm}: lutut terlipat ke belakang`, f.t); }
        if (u && !potong && j.arah === q.arah && k.pijak && u.pijak && !k.sudut && !u.sudut && Math.hypot(k.x - u.x, k.y - u.y) > (j.jalan || q.jalan ? 2.2 : .6)) catat(`${j.nm}: tapak kaki menggelongsor`, f.t); });
      if (j.jenis === 'kaki' && !j.kaki.some(k => k.pijak)) catat(`${j.nm}: kedua-dua kaki terapung semasa berjalan`, f.t); }
    if (!potong) for (const nm in f.pose) if (p.pose[nm] && f.pose[nm] && p.pose[nm] !== f.pose[nm]) catat(`${nm}: bertukar ${p.pose[nm]} -> ${f.pose[nm]} di depan kamera; potong kamera pada saat itu`, f.t); });
  for (const { nm, t, k, pose } of S) { if (!k.length) continue; if (k.length > 1) catat(`${nm}: ada bahagian badan terpisah`, t); const b = [Math.min(...k.map(q => q.kotak[0])), Math.min(...k.map(q => q.kotak[1])), Math.max(...k.map(q => q.kotak[2])), Math.max(...k.map(q => q.kotak[3]))]; if (pose === 'baring' ? b[2] - b[0] > 560 || b[1] < -260 : b[1] < -650 || b[3] > 24 || b[0] < -290 || b[2] > 300) catat(`${nm}: bentuk memancut keluar daripada badan`, t); }
  return m;
}
// --uji: rosakkan rig dengan sengaja; semakan mesti menangkap setiap satu
const rosak = (F, S) => { const C = () => structuredClone(F), jl = F.findIndex((f, n) => n && f.jejak.some((j, i) => j.jalan && j.kaki.some((k, q) => k.pijak && !k.sudut && F[n - 1].jejak.find(o => o.nm === j.nm && o.jenis === 'kaki')?.kaki[q].sudut === 0 && F[n - 1].jejak.find(o => o.nm === j.nm && o.jenis === 'kaki').kaki[q].pijak))), U = (nama, kata, ubah) => { const f = C(), k = structuredClone(S); ubah(f, k); return [nama, kata, periksa(f, k, [])]; }, kk = f => f[jl].jejak.filter(j => j.jalan);
  return [U('kaki digelongsorkan', 'menggelongsor', f => kk(f).forEach(j => j.kaki.forEach(k => k.x += 9))), U('betis dipanjangkan', 'memanjang', f => kk(f).forEach(j => j.kaki[0].betis = 120)), U('pinggang dianjakkan', 'tidak bersambung', f => { f[5].jejak.find(o => o.jenis === 'pinggang').beza[1][0] = 8; }), U('lutut dibalikkan', 'ke belakang', f => kk(f).forEach(j => j.kaki[0].lutut = -20)), U('siku dimasukkan ke dada', 'melintang', f => { const j = f[5].jejak.find(o => o.jenis === 'lengan' && o.i); j.siku[0] = 0; }), U('tangan dilompatkan', 'melompat', f => { f[5].jejak.find(o => o.jenis === 'lengan').tangan[0] += 200; }), U('tangan ditanggalkan', 'terpisah', (f, k) => k[0].k.push({ n: 500, kotak: [150, -300, 180, -270] })), U('lengan memancut', 'memancut', (f, k) => { k[0].k[0].kotak[1] = -900; }), U('pose ditukar mendadak', 'di depan kamera', f => { const nm = Object.keys(f[5].pose)[0]; for (const x of f.slice(5)) x.pose[nm] = 'duduk'; })]; };
const UJI = process.argv.includes('--uji'); let gagal = 0;
await Promise.all(process.argv.slice(2).filter(d => !d.startsWith('--')).map(async d => {
  const browser = await launchBrowser({ headless: true, defaultViewport: { width: 540, height: 960 } });   // satu pelayar setiap adegan: tab tersembunyi tidak memuatkan gambar
  const page = await browser.newPage(), rel = path.relative(ROOT, path.resolve(d)).split(path.sep).join('/'); page.on('pageerror', e => { gagal++; console.error(`${rel}: ralat ${e.message}`); });
  await page.goto(`http://127.0.0.1:${server.address().port}/${rel}/scene/index.html?render=1`, { waitUntil: 'load' }); await page.waitForFunction('window.__ready === true', { timeout: 30000, polling: 100 });
  const { F, S, A } = await page.evaluate(fps => { const F = [], S = []; for (let n = 0; n < ZOMEO.TAMAT * fps; n++) { const t = n / fps, r = ZOMEO.rangka(t); F.push({ t, ...r }); if (n % 6 === 0) for (const nm of ZOMEO.WATAK) if (r.pose[nm]) S.push({ nm, t, pose: r.pose[nm], k: ZOMEO.siluet(nm, t) }); } return { F, S, A: [...ZOMEO.amaran] }; }, FPS);
  await browser.close();
  if (UJI) for (const [nama, kata, r] of rosak(F, S)) { const ok = [...r.keys()].some(k => k.includes(kata)); if (!ok) gagal++; console.log(`${ok ? 'ditangkap' : 'TERLEPAS'}: ${nama}`); }
  const m = periksa(F, S, A); gagal += m.size; console.log(`${m.size ? 'GAGAL' : 'LULUS'} ${rel}: ${F.length} frame, ${S.length} siluet`); for (const [k, t] of m) console.log(`  - ${k} (saat ${[...new Set(t)].slice(0, 6).join(', ')}${t.length > 6 ? ` … ${t.length} kali` : ''})`);
}));
server.close(); process.exit(gagal ? 1 : 0);
