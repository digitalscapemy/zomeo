// Render satu video dari page preview (scene/index.html) ke MP4 9:16, frame demi frame, + VO.
//
//   node tools/render.mjs videos/haiwan/01-oyen-shopee                          → export/video.mp4 (30 fps)
//   node tools/render.mjs videos/haiwan/01-oyen-shopee --fps 60 --jobs 6        → 6 proses pelayar serentak, kemudian dicantum
//   node tools/render.mjs videos/haiwan/01-oyen-shopee --from 40 --seconds 6    (ujian pendek)
//
// Pilihan: --fps 30  --scale 2 (540x960 x2 = 1080x1920)  --jobs 1  --out export/nama.mp4
// --jobs N: garis masa dipecah ikut nombor frame kepada N bahagian, setiap bahagian satu proses pelayar headless
// (fail sementara export/_parts/), dicantum dengan ffmpeg concat (-c copy) dan VO dicampur sekali.
// Guna Chrome (atau Edge) headless + ffmpeg, Windows atau Mac. Sekali sahaja: npm install (lihat README.md).
// three.js + font dimuat dari CDN (perlu internet).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { launchBrowser } from './browser.mjs';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), '..');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const flag = (k) => process.argv.includes('--' + k);
const VIDEO = process.argv[2];
if (!VIDEO || VIDEO.startsWith('--')) throw new Error('guna: node tools/render.mjs videos/<folder> [--fps 60] [--jobs 6]');
const VDIR = path.resolve(ROOT, VIDEO);
const FPS = +arg('fps', 30), SCALE = +arg('scale', 2), FROM = +arg('from', 0), JOBS = Math.max(1, +arg('jobs', 1));
const OUT = path.resolve(VDIR, arg('out', 'export/video.mp4'));

// ---------- buka page dalam Edge headless ----------
async function openPage() {
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg' };
  const server = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const rel = path.relative(ROOT, VDIR).split(path.sep).join('/');
  const browser = await launchBrowser({
    headless: true,
    args: ['--autoplay-policy=no-user-gesture-required'],
    defaultViewport: { width: 540, height: 960, deviceScaleFactor: SCALE },
  });
  const page = await browser.newPage();
  page.on('pageerror', e => console.error('ralat page:', e.message));
  page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) console.error('console:', m.text()); });
  await page.goto(`http://127.0.0.1:${server.address().port}/${rel}/scene/index.html?render=1`, { waitUntil: 'networkidle0', timeout: 180000 });
  await page.waitForFunction('window.__ready === true', { timeout: 180000 });
  const badan = await page.evaluate(() => [...(window.ZOMEO?.amaran || [])].filter(m => m.startsWith('BADAN')));   // Sketsa Lidi: posisi badan mustahil
  if (badan.length) { console.error('RENDER DIHENTIKAN, betulkan dahulu:\n- ' + badan.join('\n- ')); await browser.close(); process.exit(1); }
  await page.evaluate(() => document.fonts.ready);
  const info = await page.evaluate(() => ({ TOTAL: ZOMEO.TOTAL, START: ZOMEO.START, ORDER: ZOMEO.ORDER }));
  const box = await page.$eval('#frame', e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  // Sketsa Lidi dilukis pada satu kanvas 2D: ambil frame terus daripada kanvas (jauh lebih pantas daripada tangkapan skrin)
  const kanvas = SCALE === 2 && await page.evaluate(() => { const c = document.querySelectorAll('#frame > canvas'); return !!document.querySelector('script[src*="konsep/sketsa-lidi/enjin/"], script[src*="konsep/ilustrasi-warna/enjin/"]') && c.length === 1 && c[0].width === 1080 && c[0].height === 1920; });
  return { page, info, box, kanvas, close: async () => { await browser.close(); server.close(); } };
}

// ---------- render frame [sf, sf+nf) ke satu fail video (tanpa audio, atau dengan wav) ----------
async function renderFrames(P, sf, nf, out, wav, tag = '') {
  const vargs = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', P.kanvas ? 'mjpeg' : 'png', '-i', '-'];
  if (wav) vargs.push('-i', wav);
  if (P.kanvas) vargs.push('-vf', 'scale=in_range=pc:out_range=tv:flags=accurate_rnd+full_chroma_int');
  vargs.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-g', String(FPS * 2));
  if (wav) vargs.push('-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart');
  vargs.push(out);
  const ff = spawn('ffmpeg', vargs, { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((ok, bad) => ff.on('close', c => (c === 0 ? ok() : bad(new Error('ffmpeg keluar ' + c)))));
  const t0 = Date.now();
  for (let i = 0; i < nf; i++) {
    const t = FROM + (sf + i) / FPS; let buf;
    // toDataURL, bukan toBlob: toBlob menunggu masa lapang pelayar dan boleh tersangkut ~1 s setiap frame
    if (P.kanvas) buf = Buffer.from(await P.page.evaluate(t => { ZOMEO.seek(t); const u = document.querySelector('#frame > canvas').toDataURL('image/jpeg', .98); return u.slice(u.indexOf(',') + 1); }, t), 'base64');
    else { await P.page.evaluate(x => ZOMEO.seek(x), t); buf = await P.page.screenshot({ type: 'png', clip: P.box, captureBeyondViewport: false, optimizeForSpeed: true }); }
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % FPS === 0 || i === nf - 1) {
      const s = (Date.now() - t0) / 1000;
      const msg = `${tag}frame ${i + 1}/${nf}  ${s.toFixed(0)} s, ~${((s / (i + 1)) * (nf - i - 1)).toFixed(0)} s lagi`;
      if (tag) { if (i % (FPS * 10) === 0 || i === nf - 1) console.log(msg); } else process.stdout.write('\r' + msg + '   ');
    }
  }
  ff.stdin.end();
  await done;
}

// ---------- trek VO: setiap klip pada masa mula dalam garis masa ----------
function buildAudio(info, seconds, wav) {
  const ins = [], flt = [];
  info.ORDER.forEach((c, i) => {
    ins.push('-i', path.join(VDIR, 'assets', 'vo', `${c}.mp3`));
    const ms = Math.max(0, Math.round((info.START[c] - FROM) * 1000));
    flt.push(`[${i}:a]aresample=48000,adelay=${ms}|${ms}[a${i}]`);
  });
  flt.push(`${info.ORDER.map((_, i) => `[a${i}]`).join('')}amix=inputs=${info.ORDER.length}:normalize=0,atrim=0:${seconds.toFixed(3)},apad=whole_dur=${seconds.toFixed(3)}[out]`);
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...ins, '-filter_complex', flt.join(';'), '-map', '[out]', '-ac', '2', wav], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('ffmpeg audio gagal');
}

// =====================================================================
if (flag('worker')) {
  // proses anak: satu bahagian, video sahaja
  const sf = +arg('sf'), nf = +arg('nf'), out = arg('partout'), tag = `[bahagian ${arg('k')}] `;
  const P = await openPage();
  await renderFrames(P, sf, nf, out, null, tag);
  await P.close();
} else {
  { // Sketsa Lidi: semak rig setiap frame dahulu; berhenti jika ada kaki, siku atau pose yang tidak logik
    const h = path.join(VDIR, 'scene/index.html'), alat = path.join(ROOT, '.claude/skills/zomeo-video/konsep/sketsa-lidi/enjin/semak-rig.mjs');
    if (fs.existsSync(alat) && fs.existsSync(h) && fs.readFileSync(h, 'utf8').includes('konsep/sketsa-lidi/enjin/') && spawnSync(process.execPath, [alat, VDIR], { cwd: ROOT, stdio: 'inherit' }).status) { console.error('RENDER DIHENTIKAN: betulkan rig dahulu'); process.exit(1); }
  }
  const P = await openPage();
  const SECONDS = +arg('seconds', P.info.TOTAL - FROM);
  const N = Math.round(SECONDS * FPS);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const wav = OUT.replace(/\.mp4$/, '-vo.wav');
  buildAudio(P.info, SECONDS, wav);
  const t0 = Date.now();
  if (JOBS === 1) {
    await renderFrames(P, 0, N, OUT, wav);
    await P.close();
  } else {
    await P.close();
    const dir = path.join(path.dirname(OUT), '_parts'); fs.mkdirSync(dir, { recursive: true });
    const B = JOBS * Math.max(1, +arg('pecah', process.env.ZOMEO_PECAH || 1)), per = Math.ceil(N / B), parts = [], kerja = [], hidup = new Set();   // --pecah 3: lebih banyak bahagian daripada proses, supaya babak berat tidak meninggalkan proses menganggur
    console.log(`${N} frame, ${B} bahagian x ~${per} frame`);
    for (let k = 0; k < B; k++) {
      const sf = k * per, nf = Math.min(per, N - sf); if (nf <= 0) break;
      const out = path.join(dir, `part${String(k).padStart(2, '0')}.mp4`); parts.push(out);
      const a = [SELF, VIDEO, '--worker', '--k', String(k + 1), '--sf', String(sf), '--nf', String(nf), '--partout', out,
        '--fps', String(FPS), '--scale', String(SCALE), '--from', String(FROM)];
      kerja.push(() => new Promise((ok, bad) => { const ch = spawn(process.execPath, a, { stdio: 'inherit' }); hidup.add(ch); ch.on('close', c => { hidup.delete(ch); c === 0 ? ok() : bad(new Error(`bahagian ${k + 1} gagal (${c})`)); }); }));
    }
    // bahagian yang gagal diulang sendiri (3 cubaan), bukan seluruh video; gagal terus = hentikan bahagian lain supaya tiada proses tertinggal
    const cuba = async f => { for (let c = 1; ; c++) try { return await f(); } catch (e) { console.error(`${e.message}, cubaan ${c}`); if (c === 3) throw e; await new Promise(r => setTimeout(r, 5000)); } };
    try { await Promise.all(Array.from({ length: JOBS }, async () => { for (let f; (f = kerja.shift());) await cuba(f); })); }
    catch (e) { kerja.length = 0; for (const ch of hidup) ch.kill(); throw e; }
    const list = path.join(dir, 'list.txt');
    fs.writeFileSync(list, parts.map(p => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
    const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-i', wav,
      '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', OUT], { stdio: 'inherit' });
    if (r.status !== 0) throw new Error('ffmpeg cantum gagal');
    fs.rmSync(dir, { recursive: true, force: true });
  }
  fs.rmSync(wav, { force: true });
  console.log(`\nsiap: ${path.relative(ROOT, OUT)}  (${((Date.now() - t0) / 60000).toFixed(1)} minit)`);
}
