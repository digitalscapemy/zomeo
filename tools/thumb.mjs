// Ambil thumbnail 9:16 (1080x1920 PNG) dari page scene dalam mod ?thumb=1.
//   node tools/thumb.mjs videos/haiwan/01-oyen-shopee   → videos/haiwan/01-oyen-shopee/export/thumbnail.png
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser } from './browser.mjs';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VDIR = path.resolve(ROOT, process.argv[2]);
const OUT = path.join(VDIR, 'export', 'thumbnail.png');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const rel = path.relative(ROOT, VDIR).split(path.sep).join('/');
const browser = await launchBrowser({ headless: true,
  defaultViewport: { width: 540, height: 960, deviceScaleFactor: 2 } });
const page = await browser.newPage();
page.on('pageerror', e => console.error('ralat page:', e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/${rel}/scene/index.html?render=1&thumb=1`, { waitUntil: 'networkidle0', timeout: 180000 });
await page.waitForFunction('window.__thumb === true', { timeout: 180000 });
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => ZOMEO_THUMB());
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const box = await page.$eval('#frame', e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
await page.screenshot({ path: OUT, clip: box });
await browser.close(); server.close();
console.log('siap: ' + path.relative(ROOT, OUT));
