// Render semua video dalam satu kategori ke fail BAHARU. Fail MP4 asal tidak disentuh.
//
//   node tools/render_semua.mjs videos/<kategori>                 → export/NN-Tajuk-ZON-60fps.mp4 bagi setiap video
//   node tools/render_semua.mjs videos/<kategori> --senarai       (senarai sahaja, tiada render)
//
// Pilihan: --nama ZON  --jobs 6  --hanya 142,150  --seconds 3 (ujian pendek; nama fail bertanda UJIAN)
// Boleh dihentikan (Ctrl+C) dan dijalankan semula: video yang sudah siap dilangkau.
// Berkongsi kunci tools/.renderlock dengan render_lock.sh, jadi hanya satu render berjalan pada satu masa.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const KAT = process.argv[2];
if (!KAT || KAT.startsWith('--')) { console.error('guna: node tools/render_semua.mjs videos/<kategori>'); process.exit(2); }
const DIR = path.resolve(ROOT, KAT), SAAT = arg('seconds'), JOBS = arg('jobs', process.env.ZOMEO_JOBS || '6');
const NAMA = arg('nama', 'ZON') + (SAAT ? '-UJIAN' : ''), HANYA = arg('hanya')?.split(',').map(s => s.trim());
const KUNCI = path.join(ROOT, 'tools/.renderlock'), tidur = ms => new Promise(r => setTimeout(r, ms));

const senarai = fs.readdirSync(DIR).filter(d => /^\d+-/.test(d) && fs.existsSync(path.join(DIR, d, 'scene/index.html')))
  .filter(d => !HANYA || HANYA.includes(d.split('-')[0]))
  .sort((a, b) => parseInt(a) - parseInt(b))
  .map(d => {
    const tajuk = d.split('-').map((x, i) => (i && x ? x[0].toUpperCase() + x.slice(1) : x)).join('-'), ex = path.join(DIR, d, 'export');
    return { d, asal: path.join(ex, `${tajuk}-60fps.mp4`), baru: path.join(ex, `${tajuk}-${NAMA}-60fps.mp4`), kerja: path.join(ex, '_render-semua.mp4') };
  });
const baki = senarai.filter(v => !fs.existsSync(v.baru));
console.log(`${senarai.length} video, ${senarai.length - baki.length} sudah siap, ${baki.length} lagi`);
if (process.argv.includes('--senarai')) { baki.forEach(v => console.log('  ' + v.d)); process.exit(0); }

const ukur = f => {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type:format=duration', '-of', 'json', f], { encoding: 'utf8' });
  if (r.status !== 0) return null;
  const j = JSON.parse(r.stdout);
  return { lama: +j.format.duration, bunyi: j.streams.some(s => s.codec_type === 'audio'), gambar: j.streams.some(s => s.codec_type === 'video') };
};

let anak = null, pegang = false;
const lepas = () => { if (pegang) { pegang = false; fs.rmdirSync(KUNCI); } };
process.on('exit', lepas);
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { anak?.kill(); console.log('\ndihentikan; jalankan semula untuk sambung'); process.exit(130); });

async function kunci() {
  for (let n = 0; ; n++) {
    try { fs.mkdirSync(KUNCI); pegang = true; return; } catch (e) { if (e.code !== 'EEXIST') throw e; }
    if (n % 15 === 0) console.log('menunggu render lain (tools/.renderlock)...');
    await tidur(20000);
  }
}

const gagal = [], t0 = Date.now();
let berturut = 0, siap = 0;
for (const [i, v] of baki.entries()) {
  await kunci();
  console.log(`\n[${i + 1}/${baki.length}] ${v.d}`);
  const a = ['tools/render.mjs', path.join(DIR, v.d), '--fps', '60', '--jobs', JOBS, '--out', v.kerja, ...(SAAT ? ['--seconds', SAAT] : [])];
  const kod = await new Promise(r => { anak = spawn(process.execPath, a, { cwd: ROOT, stdio: 'inherit' }); anak.on('close', r); anak.on('error', () => r(1)); });
  anak = null; lepas();
  let sebab = kod === 0 ? '' : `render keluar ${kod}`;
  if (!sebab) {
    const b = ukur(v.kerja), o = !SAAT && fs.existsSync(v.asal) ? ukur(v.asal) : null;
    if (!b?.gambar || !b.bunyi) sebab = 'fail rosak atau tiada audio';
    else if (o && Math.abs(o.lama - b.lama) > 1) sebab = `tempoh ${b.lama.toFixed(1)} s, fail asal ${o.lama.toFixed(1)} s`;
  }
  if (sebab) { gagal.push(`${v.d}: ${sebab}`); console.error('GAGAL ' + gagal.at(-1)); if (++berturut >= 5) { console.error('5 video gagal berturut-turut; dihentikan'); break; } continue; }
  fs.renameSync(v.kerja, v.baru); berturut = 0; siap++;
  const min = (Date.now() - t0) / 60000;
  console.log(`siap ${path.basename(v.baru)}; anggaran baki ${Math.round(min / (i + 1) * (baki.length - i - 1))} minit`);
}
console.log(`\nSELESAI: ${siap} siap, ${gagal.length} gagal, ${baki.length - siap - gagal.length} belum dicuba${gagal.length ? '\n- ' + gagal.join('\n- ') : ''}`);
process.exitCode = siap === baki.length ? 0 : 1;
