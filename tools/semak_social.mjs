// Semak social.md: Facebook, Instagram, TikTok dan YouTube mesti ada Tajuk + Description yang lengkap.
//   node tools/semak_social.mjs videos/<kategori>/<folder> [folder lain ...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HAD = { Facebook: { t: 80, d: 5000 }, Instagram: { t: 60, d: 2200, h: 5 }, TikTok: { t: 60, d: 2200, h: 5 }, YouTube: { t: 100, d: 5000 } };
const pj = s => [...s].length;
export function semakSocial(dir) {
  const f = path.join(path.resolve(ROOT, dir), 'social.md'), s = [];
  if (!fs.existsSync(f)) return ['tiada social.md'];
  const md = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'), bhg = md.split(/^## /m).slice(1);
  for (const [n, had] of Object.entries(HAD)) {
    const b = bhg.find(x => x.toLowerCase().startsWith(n.toLowerCase()));
    if (!b) { s.push(`${n}: tiada bahagian "## ${n}"`); continue; }
    const ambil = k => (new RegExp(`^\\*\\*${k}[^\\n]*\\n+\`\`\`[^\\n]*\\n([\\s\\S]*?)\\n\`\`\``, 'm').exec(b) || [])[1]?.trim();
    const t = ambil('Tajuk'), d = ambil('Description');
    if (!t) s.push(`${n}: tiada Tajuk`); else if (pj(t) > had.t) s.push(`${n}: Tajuk ${pj(t)} aksara (maks ${had.t})`);
    if (!d) { s.push(`${n}: tiada Description`); continue; }
    if (pj(d) > had.d) s.push(`${n}: Description ${pj(d)} aksara (maks ${had.d})`);
    if (pj(d) < 80) s.push(`${n}: Description terlalu pendek`);
    const h = (d.match(/#[\p{L}\p{N}_]+/gu) || []).length;
    if (!h) s.push(`${n}: tiada hashtag`); else if (had.h && h > had.h) s.push(`${n}: ${h} hashtag (maks ${had.h})`);
    if (!/follow|subscribe/i.test(d)) s.push(`${n}: tiada ajakan follow`);
    if (/<[^>\n]+>/.test(t + d)) s.push(`${n}: masih ada ruang <...> yang belum diisi`);
  }
  return s;
}
const dirs = process.argv.slice(2); let gagal = 0;
if (!dirs.length) { console.error('guna: node tools/semak_social.mjs videos/<kategori>/<folder>'); process.exit(1); }
for (const d of dirs) { const s = semakSocial(d); if (s.length) gagal++; console.log(`${s.length ? 'BELUM LENGKAP' : 'LENGKAP'}  ${d}${s.map(x => '\n   - ' + x).join('')}`); }
process.exit(gagal ? 1 : 0);
