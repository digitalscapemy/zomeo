// Ambil beberapa frame (PNG) dari page scene pada masa tertentu, untuk semakan tanpa pane Browser.
//   node tools/still.mjs videos/fakta/03-air-kumbahan 3.8 14.6 22.6      → videos/fakta/03-air-kumbahan/export/_still/t3.8.png ...
//   --sheet  : gabung semua jadi satu lembaran (sheet.jpg), lebar 270 px setiap frame
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { launchBrowser } from './browser.mjs';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const VDIR = path.resolve(ROOT, args[0]);
const TIMES = args.slice(1).filter(a => !a.startsWith('--')).map(Number);
const OUTD = path.join(VDIR, 'export', '_still'); fs.mkdirSync(OUTD, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const rel = path.relative(ROOT, VDIR).split(path.sep).join('/');
const browser = await launchBrowser({ headless: true, defaultViewport: { width: 540, height: 960, deviceScaleFactor: 1 } });
const page = await browser.newPage();
page.on('pageerror', e => console.error('ralat page:', e.message));
page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) console.error('console:', m.text()); if (m.type() === 'warning' || m.type() === 'warn') console.error('amaran:', m.text()); });
await page.goto(`http://127.0.0.1:${server.address().port}/${rel}/scene/index.html?render=1`, { waitUntil: 'networkidle0', timeout: 180000 });
await page.waitForFunction('window.__ready === true', { timeout: 180000 });
await page.evaluate(() => document.fonts.ready);
const box = await page.$eval('#frame', e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
const files = [];
for (const t of TIMES) { await page.evaluate(x => ZOMEO.seek(x), t); const f = path.join(OUTD, `t${t}.png`); await page.screenshot({ path: f, clip: box }); files.push(f); }
await browser.close(); server.close();
if (args.includes('--sheet') && files.length) {
  const ins = files.flatMap(f => ['-i', f]);
  const flt = files.map((_, i) => `[${i}:v]scale=270:-1,setsar=1[v${i}]`).join(';') + ';' + files.map((_, i) => `[v${i}]`).join('')
    + (files.length <= 10 ? `hstack=inputs=${files.length}` : `concat=n=${files.length}:v=1:a=0,tile=10x${Math.ceil(files.length / 10)}`); // >10 frame: grid 10 lajur
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...ins, '-filter_complex', files.length > 1 ? flt : '[0:v]scale=270:-1', '-frames:v', '1', path.join(OUTD, 'sheet.jpg')], { stdio: 'inherit' });
}
console.log('siap: ' + files.length + ' frame dalam ' + path.relative(ROOT, OUTD));
