// Semak banyak video serentak dalam satu pelayar: helaian frame + amaran + thumbnail.
//   node .claude/skills/zomeo-video/konsep/ilustrasi-warna/skrip/lembar.mjs <folder keluaran> <folder video> [<folder video> ...] [--langkah 3] [--masa 1,5,9] [--thumb] [--ui]   (--ui = tandakan kawasan butang dan description aplikasi)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../..'), { launchBrowser } = await import('file:///' + path.join(ROOT, 'tools/browser.mjs').replace(/\\/g, '/'));
const A = process.argv.slice(2), pil = k => { const i = A.indexOf('--' + k); return i < 0 ? null : A.splice(i, 2)[1]; }, langkah = +(pil('langkah') || 3), masa = pil('masa'), thumb = A.includes('--thumb'), ui = A.includes('--ui'); const [out, ...dirs] = A.filter(x => !x.startsWith('--')); fs.mkdirSync(out, { recursive: true });
const J = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' }, s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': J[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => s.listen(0, '127.0.0.1', r)); const b = await launchBrowser({ headless: true, defaultViewport: { width: 540, height: 960, deviceScaleFactor: 1 } });
for (const d of dirs) {
  const nm = path.basename(d), no = nm.split('-')[0], pg = await b.newPage(), am = [];
  pg.on('pageerror', e => am.push('RALAT ' + e.message + ' ' + (e.stack || '').split('\n')[1])); pg.on('console', m => { const t = m.text(); if (/^SEMAK/.test(t)) am.push(t); else if (m.type() === 'error' && !/404/.test(t)) am.push('RALAT ' + t); });
  try {
    await pg.goto(`http://127.0.0.1:${s.address().port}/${d.replace(/\\/g, '/')}/scene/index.html?render=1`, { waitUntil: 'load' }); await pg.waitForFunction('window.__ready === true', { timeout: 15000 });
    const T = await pg.evaluate(() => ZOMEO.TOTAL), ts = masa ? masa.split(',').map(Number) : []; if (!masa) for (let t = 1; t < T; t += langkah) ts.push(t);
    const ds = await pg.evaluate(async (ts, ui) => { const k = document.createElement('canvas'), W = 270, H = 480, n = Math.min(8, ts.length); k.width = W * n; k.height = H * Math.ceil(ts.length / n); const g = k.getContext('2d'); g.imageSmoothingQuality = 'high'; ts.forEach((t, i) => { ZOMEO.seek(t); const x = i % n * W, y = Math.floor(i / n) * H; g.drawImage(document.querySelector('#frame canvas'), x, y, W, H); if (ui) { g.fillStyle = 'rgba(255,0,60,.33)'; g.fillRect(x, y, W, 45); g.fillRect(x, y + 362.5, W, H - 362.5); g.fillRect(x + 225, y + 210, W - 225, 152.5); g.fillRect(x, y + 45, 10, 317.5); g.fillRect(x + 260, y + 45, 10, 165); } g.fillStyle = '#000'; g.fillRect(x, y, 48, 16); g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText(t.toFixed(1), x + 4, y + 12); }); return k.toDataURL('image/jpeg', .85); }, ts, ui);
    fs.writeFileSync(path.join(out, no + '.jpg'), Buffer.from(ds.split(',')[1], 'base64'));
    if (thumb) { fs.mkdirSync(path.join(ROOT, d, 'export'), { recursive: true }); await pg.setViewport({ width: 540, height: 960, deviceScaleFactor: 2 }); await pg.goto(`http://127.0.0.1:${s.address().port}/${d.replace(/\\/g, '/')}/scene/index.html?render=1&thumb=1`, { waitUntil: 'load' }); await pg.waitForFunction('window.__thumb === true', { timeout: 15000 }); const u = await pg.evaluate(() => { ZOMEO_THUMB(); return document.querySelector('#frame canvas').toDataURL('image/png'); }); fs.writeFileSync(path.join(ROOT, d, 'export/thumbnail.png'), Buffer.from(u.split(',')[1], 'base64')); }
    console.log(`${no} ${T.toFixed(1)} s`);
  } catch (e) { am.push('GAGAL ' + e.message.split('\n')[0]); }
  for (const x of [...new Set(am)]) console.log(`${no} ${x}`); await pg.close();
}
s.close(); b.process()?.kill(); process.exit(0);
