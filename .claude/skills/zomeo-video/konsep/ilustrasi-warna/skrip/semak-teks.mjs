// Semak zon selamat teks (YouTube Shorts + Reels + TikTok) bagi video enjin Ilustrasi Warna dan Whiteboard:
//   node .claude/skills/zomeo-video/konsep/ilustrasi-warna/skrip/semak-teks.mjs <folder video…> [--langkah 0.25] [--halaman 3] [--json <fail>]
// Diukur dalam unit 540x960 tanpa melukis piksel, jadi ±1–2 s setiap video. GAGAL = teks di luar zon, atau teks menutup muka, objek atau teks lain.
// 'ikon' = tulisan yang melekat pada objek (papan tanda, kad, skrin): mesti berada dalam zon juga (kecuali cetakan pada not duit), tetapi tidak dikira menutup objeknya sendiri.
// Teks yang masuk atau keluar semasa kamera berpindah babak dikira berasingan (GERAK) dan tidak menggagalkan video.
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import { spawn } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../..'), { launchBrowser } = await import(pathToFileURL(path.join(ROOT, 'tools/browser.mjs')).href);
const A = process.argv.slice(2), ambil = (n, v) => { const i = A.indexOf('--' + n); return i < 0 ? v : A.splice(i, 2)[1]; }, langkah = +ambil('langkah', .25), nh = +ambil('halaman', 3), json = ambil('json'), giliran = [...A], hasil = [];
if (!giliran.length) { console.error('beri sekurang-kurangnya satu folder video'); process.exit(2); }
let lulus = 0; const lapor = h => { hasil.push(h); const X = h.isu.filter(x => !x.gerak && x.n > 1 || x.jenis === 'RALAT'); h.sekilas = h.isu.filter(x => !x.gerak && x.n === 1 && x.jenis !== 'RALAT').length; if (!X.length) lulus++; console.log([(X.length ? 'GAGAL ' : 'lulus ') + h.nama, ...X.map(x => `   ${x.jenis}: "${x.s}" ${x.dari ?? ''}–${x.hingga ?? ''} s (${x.n} frame) ${x.kotak || ''}${x.lain ? ' lawan ' + x.lain.join(' ') : ''}`)].join('\n')); if (json) fs.writeFileSync(json, JSON.stringify(hasil)); };
const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const s = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': JENIS[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(r => s.listen(0, '127.0.0.1', r));
const profil = fs.mkdtempSync(path.join(os.tmpdir(), 'semak-teks-')), b = await launchBrowser({ headless: true, userDataDir: profil, defaultViewport: { width: 540, height: 960 } });
// dijalankan dalam halaman
const periksa = langkah => {
  const Z = { atas: 90, bawah: 725, kiri: 20, kanan: 520, butang: 450, butangDari: 420 }, had = 1, M = new Map(), B = ZOMEO.BAB;
  const luas = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)), saiz = a => Math.max(1, (a.x1 - a.x0) * (a.y1 - a.y0)), tindih = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 3 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 3;
  for (let t = .1; t < ZOMEO.TOTAL; t += langkah) {
    const gerak = B.some(x => x.a > 0 && t >= x.a - .1 && t <= x.a + (x.kamLama ?? .8) + .05), semua = ZOMEO.zon(t).filter(z => z.lapis !== 'lama' && z.x1 > 0 && z.x0 < 540 && z.y1 > 0 && z.y0 < 960);
    const beri = (jenis, z, lain) => { const k = (gerak ? 'GERAK ' : '') + jenis + '|' + z.s; if (!M.has(k)) M.set(k, { gerak, jenis, s: z.s, dari: +t.toFixed(2), n: 0, kotak: [z.x0, z.y0, z.x1, z.y1].map(Math.round), lain: lain && [lain.jenis, lain.s, ...[lain.x0, lain.y0, lain.x1, lain.y1].map(Math.round)] }); const q = M.get(k); q.n++; q.hingga = +t.toFixed(2); };
    const T = semua.filter(z => ['teks', 'harga', 'tajuk', 'sari', 'tanda'].includes(z.jenis)), muka = semua.filter(z => z.jenis === 'muka'), benda = semua.filter(z => z.jenis === 'benda' && !/^(awan|pokok|kelapa|pisang|rumput|semak|bintang|bulan|matahari)$/.test(z.s));
    for (const z of [...T, ...semua.filter(z => z.jenis === 'ikon' && z.s.trim() && z.s !== 'RM' && !semua.some(o => o.jenis === 'benda' && /^not/.test(o.s) && luas(z, o) > .6 * saiz(z)))]) { if (z.y0 < Z.atas - had) beri(z.jenis + ' atas zon', z); if (z.y1 > Z.bawah + had) beri(z.jenis + ' bawah zon', z); if (z.x0 < Z.kiri - had || z.x1 > Z.kanan + had) beri(z.jenis + ' tepi zon', z); else if (z.y1 > Z.butangDari && z.x1 > Z.butang + had) beri(z.jenis + ' lajur butang', z); }
    for (const z of T) { const tetap = ['tajuk', 'sari', 'tanda'].includes(z.jenis); for (const m of muka) if (semua.indexOf(z) > semua.indexOf(m) /* teks yang dilukis kemudian = di depan muka */ && luas(z, m) > (tetap ? .05 : .15) * saiz(m)) beri(z.jenis + ' tutup muka', z, m); if (!tetap) continue; for (const w of T) if ((w.jenis === 'teks' || w.jenis === 'harga') && tindih(z, w)) beri(z.jenis + ' tindih teks', z, w); if (z.jenis !== 'tanda') for (const o of benda) if (luas(z, o) > .35 * saiz(o)) beri(z.jenis + ' tutup objek', z, o); }
  }
  return { isu: [...M.values()], jarak: Math.max(0, ...B.map(x => x.geser ? Math.hypot(x.geser[0], x.geser[1]) : 0)), zum: Math.min(1, ...B.map(x => x.geser?.[2] ?? 1)), naik: (ZOMEO.ARAS || []).filter(y => y !== 700).length };
};
const ulang = new Set();
async function kerja() {
  for (let d; (d = giliran.shift());) {
    const nama = path.basename(d), pg = await b.newPage(), ralat = []; pg.on('pageerror', e => ralat.push(e.message));
    await pg.evaluateOnNewDocument(() => { const P = CanvasRenderingContext2D.prototype; for (const k of ['fill', 'stroke', 'drawImage', 'fillText', 'strokeText', 'fillRect']) P[k] = () => {}; });
    try { await pg.goto(`http://127.0.0.1:${s.address().port}/${path.relative(ROOT, path.resolve(d)).replace(/\\/g, '/')}/scene/index.html?render=1`, { waitUntil: 'load' }); await pg.waitForFunction('window.__ready===true', { timeout: 90000 }); lapor({ nama, ...await pg.evaluate(periksa, langkah) }); }
    catch (e) { if (!ulang.has(d)) { ulang.add(d); giliran.push(d); } else lapor({ nama, isu: [{ jenis: 'RALAT', s: ralat[0] || e.message.split('\n')[0], n: 1 }] }); }
    await pg.close();
  }
}
await Promise.all(Array.from({ length: nh }, kerja)); console.log(`LULUS ${lulus}/${hasil.length} · ${hasil.filter(h => h.sekilas).length} video ada teks yang tersentuh sempadan sekilas (≤${langkah} s, biasanya semasa label melompat masuk)`); if (json) fs.writeFileSync(json, JSON.stringify(hasil));
b.process()?.kill(); s.close(); // b.close() dan membuang profil boleh mengambil setengah minit di Windows, jadi profil dibuang oleh proses berasingan
spawn(process.execPath, ['-e', 'setTimeout(()=>require("fs").rmSync(process.argv[1],{recursive:true,force:true,maxRetries:5}),1500)', profil], { detached: true, stdio: 'ignore', windowsHide: true }).unref(); process.exit(lulus === hasil.length ? 0 : 1);
