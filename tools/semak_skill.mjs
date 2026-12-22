// Skill mesti mengandungi cara buat sahaja: tiada tajuk video, laluan video, atau senarai idea terpakai.
// node tools/semak_skill.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), SK = path.join(ROOT, '.claude/skills/zomeo-video');
const slugs = new Set(); const V = path.join(ROOT, 'videos');
for (const k of fs.existsSync(V) ? fs.readdirSync(V) : []) for (const f of fs.readdirSync(path.join(V, k))) { const m = f.match(/^\d+-(.+)$/); if (m && m[1].includes('-')) slugs.add(m[1]); }
const bad = []; let n = 0;
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== '__pycache__') walk(p); continue; }
  if (/^(idea-terpakai|kajian)\.md$|-brief\.md$|^tts-/.test(f.name)) { if (f.name !== 'kajian.md') bad.push([p, 0, 'fail ini bukan milik skill']); continue; } // kajian.md: PC sahaja (gitignore)
  if (!/\.(md|js|mjs|py|json|html|sh)$/.test(f.name)) continue; n++;
  fs.readFileSync(p, 'utf8').split(/\r?\n/).forEach((l, i) => { const t = l.toLowerCase();
    if (/videos\/[a-z-]+\/\d/.test(t)) bad.push([p, i + 1, 'laluan video: ' + l.trim().slice(0, 90)]);
    for (const s of slugs) if (new RegExp(`(?<![a-z-])(${s}${s.split('-').length > 2 ? '|' + s.replaceAll('-', ' ') : ''})(?![a-z-])`).test(t)) bad.push([p, i + 1, `tajuk video "${s}": ` + l.trim().slice(0, 90)]); }); } })(SK);
for (const [p, i, m] of bad) console.log(`${path.relative(ROOT, p)}:${i}  ${m}`);
console.log(bad.length ? `GAGAL: ${bad.length} perkara` : `BERSIH: ${n} fail, tiada tajuk daripada ${slugs.size} video`); process.exit(bad.length ? 1 : 0);
