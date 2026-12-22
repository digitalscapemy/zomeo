// Uji had badan: node uji-badan.mjs. Jalankan setiap kali TANGAN, BAHU, L1/L2 atau sendi() berubah.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./sketsa.js', import.meta.url), 'utf8'), a = src.indexOf('const TANGAN = {'), b = src.indexOf('// ---------- mulut ikut huruf');
const { TANGAN, BAHU, L1, L2, HAD, sendi, lenganDari, sendiAntara } = new Function(src.slice(a, b) + ';return { TANGAN, BAHU, L1, L2, HAD, sendi, lenganDari, sendiAntara };')();
let n = 0; const salah = new Map(), catat = (m, d) => { if (!salah.has(m)) salah.set(m, []); salah.get(m).push(d); };
const semak = (q, i, d) => { n++; const o = i ? 1 : -1, [s, e, h] = lenganDari(q, i), P = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]);
  if (![...e, ...h].every(Number.isFinite)) catat('nombor rosak', d);
  if ((e[0] - s[0]) * o < 0) catat('siku masuk melintang dada', d);
  if (P(s, e) > L1 + .1 || P(e, h) > L2 + .1) catat('lengan terlalu panjang', d);
  if (P(s, e) < L1 * HAD.atas - .1 || P(e, h) < L2 * HAD.bawah - .1) catat('lengan terlalu pendek', d);
  if (Array.isArray(d) && d.length === 3 && typeof d[0] === 'number' && d[1] > s[1] - 20 && e[1] < s[1] + 24) catat('siku terangkat sedangkan tangan di bawah bahu', d);
  if (e[1] < s[1] - 14) catat('siku lebih tinggi daripada bahu', d); };
for (const i of [0, 1]) {
  for (let x = -190; x <= 190; x += 6) for (let y = -480; y <= -170; y += 6) semak(sendi(x, y, i), i, [x, y, i]);
  const T = Object.entries(TANGAN); for (const [m, u] of T) { const q = sendi(u[i * 3], u[i * 3 + 1], i); if (q.silap > 9 && m !== 'riba') catat('isyarat tidak dicapai', [m, i, q.silap.toFixed(1)]);
    for (const [k, v] of T) for (let z = -.1; z <= 1.15; z += .05) semak(sendiAntara(q, sendi(v[i * 3], v[i * 3 + 1], i), z), i, [m, k, z.toFixed(2)]); }
}
for (const [m, d] of salah) console.log(`SALAH: ${m} x${d.length}`, JSON.stringify(d.slice(0, 5)));
console.log(`${n} kedudukan lengan diuji, ${salah.size ? 'ADA MASALAH' : 'semua dalam had manusia'}`); process.exit(salah.size ? 1 : 0);
