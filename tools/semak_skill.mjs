// Skill mesti mengandungi cara buat sahaja: tiada tajuk video, laluan video, senarai idea terpakai, nama jenama (jenama.json) atau suara user (suara.json).
// node tools/semak_skill.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), SK = path.join(ROOT, '.claude/skills/zomeo-video');
const slugs = new Set(); const V = path.join(ROOT, 'videos');
for (const k of fs.existsSync(V) ? fs.readdirSync(V).filter(k => fs.statSync(path.join(V, k)).isDirectory()) : []) for (const f of fs.readdirSync(path.join(V, k))) { const m = f.match(/^\d+-(.+)$/); if (m && m[1].includes('-')) slugs.add(m[1]); }
let J = {}; try { J = JSON.parse(fs.readFileSync(path.join(ROOT, 'jenama.json'), 'utf8')); } catch { }
let suara = []; try { suara = Object.values(JSON.parse(fs.readFileSync(path.join(ROOT, 'suara.json'), 'utf8'))).flat().flatMap(v => [v.nama, v.voice_id]); } catch { }
const jenama = [...new Set(Object.values(J).flatMap(v => typeof v === 'string' ? [v] : Object.values(v)))].concat(suara).filter(Boolean).map(v => [v, new RegExp(`(?<![\\p{L}\\p{N}])${v.replace(/[^\p{L}\p{N}]+/gu, '[ _-]?')}(?![\\p{L}\\p{N}])`, 'iu')]);
const teknikal = /zomeo-video|config `zomeo`|ZOMEO_[A-Z]+|\bZOMEO\b/g; // nama skill, launch config, pemboleh ubah dan kontrak window.ZOMEO
const bad = []; let n = 0;
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== '__pycache__') walk(p); continue; }
  if (/^(idea-terpakai|kajian)\.md$|-brief\.md$|^tts-/.test(f.name)) { if (f.name !== 'kajian.md') bad.push([p, 0, 'fail ini bukan milik skill']); continue; } // kajian.md: PC sahaja (gitignore)
  if (!/\.(md|js|mjs|py|json|html|sh)$/.test(f.name)) continue; n++;
  fs.readFileSync(p, 'utf8').split(/\r?\n/).forEach((l, i) => { const t = l.toLowerCase();
    if (/videos\/[a-z-]+\/\d/.test(t)) bad.push([p, i + 1, 'laluan video: ' + l.trim().slice(0, 90)]);
    for (const [v, re] of jenama) if (re.test(l.replace(teknikal, ''))) bad.push([p, i + 1, `nama jenama atau suara "${v}": ` + l.trim().slice(0, 90)]);
    for (const s of slugs) if (new RegExp(`(?<![a-z-])(${s}${s.split('-').length > 2 ? '|' + s.replaceAll('-', ' ') : ''})(?![a-z-])`).test(t)) bad.push([p, i + 1, `tajuk video "${s}": ` + l.trim().slice(0, 90)]); }); } })(SK);
for (const [p, i, m] of bad) console.log(`${path.relative(ROOT, p)}:${i}  ${m}`);
console.log(bad.length ? `GAGAL: ${bad.length} perkara` : `BERSIH: ${n} fail, tiada tajuk daripada ${slugs.size} video, tiada ${jenama.length} nama jenama atau suara`); process.exit(bad.length ? 1 : 0);
