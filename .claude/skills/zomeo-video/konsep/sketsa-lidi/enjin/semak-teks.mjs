// Semakan zon selamat (Shorts + Reels + TikTok) dan teks menutup muka: node <folder skill>/konsep/sketsa-lidi/enjin/semak-teks.mjs <folder video> [folder lain ...]
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { pathToFileURL } from 'node:url';
const ROOT = process.cwd(), { launchBrowser } = await import(pathToFileURL(path.join(ROOT, 'tools/browser.mjs')).href);
const ZON = { atas: 90, bawah: 725, kiri: 20, kanan: 520, butang: 451, butangDari: 420 };   // unit 540x960
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const senarai = process.argv.slice(2), browser = await launchBrowser({ headless: true, defaultViewport: { width: 540, height: 960 } }); let gagal = 0;
async function kerja() {
  for (let d; (d = senarai.shift());) {
    const rel = path.relative(ROOT, path.resolve(d)).split(path.sep).join('/'), page = await browser.newPage();
    try {
      await page.goto(`http://127.0.0.1:${server.address().port}/${rel}/scene/index.html?render=1`, { waitUntil: 'load' }); await page.waitForFunction('window.__ready === true', { timeout: 60000, polling: 100 });
      const F = await page.evaluate(() => { const o = []; for (let t = .2; t < ZOMEO.TOTAL; t += .5) o.push({ t: +t.toFixed(2), ...ZOMEO.zon(t) }); return o; }), S = new Map(), catat = (k, t) => S.set(k, [...(S.get(k) || []), t]);
      for (const f of F) for (const b of f.teks) {
        if (b.s === '' || b.x1 < 0 || b.x0 > 540) continue;
        if (b.y0 < ZON.atas || b.y1 > ZON.bawah || b.x0 < ZON.kiri || b.x1 > ZON.kanan || (b.y1 > ZON.butangDari && b.x1 > ZON.butang)) catat(`teks "${b.s}" di luar zon selamat`, f.t);
        for (const m of f.muka) { const dx = Math.max(b.x0 - m.x, 0, m.x - b.x1), dy = Math.max(b.y0 - m.y, 0, m.y - b.y1); if (Math.hypot(dx, dy) < m.r * .72) catat(`${b.y0 > 400 ? 'caption' : 'tajuk'} menutup muka ${m.nm}`, f.t); }
      }
      if (S.size) gagal++; console.log(`${S.size ? 'GAGAL' : 'LULUS'} ${rel}`); for (const [k, t] of S) console.log(`  - ${k} (saat ${[...new Set(t)].slice(0, 6).join(', ')}${t.length > 6 ? ' …' : ''})`);
    } catch (e) { gagal++; console.log(`GAGAL ${rel}\n  - ralat ${e.message.split('\n')[0]}`); }
    await page.close();
  }
}
await Promise.all([1, 2, 3, 4].map(kerja)); await browser.close(); server.close(); process.exit(gagal ? 1 : 0);
