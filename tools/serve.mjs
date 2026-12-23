// Pelayan preview:  node tools/serve.mjs [port]   → http://localhost:8780/videos/<kategori>/<folder>/scene/index.html
import http from 'node:http';
import fs from 'node:fs';
import { pipeline } from 'node:stream';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = +(process.argv[2] || process.env.PORT || 8780);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ttf': 'font/ttf' };
http.createServer((req, res) => {
  let p;
  try { p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname)); } catch { res.writeHead(400); return res.end(); }
  if (p !== ROOT && !p.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!fs.existsSync(p)) { res.writeHead(404); return res.end('tiada fail'); }
  const size = fs.statSync(p).size, h = { 'Content-Type': MIME[path.extname(p).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' };
  const r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''); // Safari perlukan Range untuk audio/video
  if (r && +r[1] < size) {
    const a = +r[1], b = Math.min(size - 1, r[2] ? +r[2] : size - 1);
    res.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${b}/${size}`, 'Content-Length': b - a + 1 });
    return void pipeline(fs.createReadStream(p, { start: a, end: b }), res, () => {});
  }
  res.writeHead(200, { ...h, 'Content-Length': size }); pipeline(fs.createReadStream(p), res, () => {}); // tutup fail walaupun pelayar berhenti separuh jalan
}).listen(PORT, '127.0.0.1', () => console.log(`preview: http://localhost:${PORT}/`));
