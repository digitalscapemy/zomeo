// Enjin "Ilustrasi Warna": 11 gaya berwarna penuh, kamera, watak berpakaian, prop. Canvas 2D, tiada pustaka luar.
// Deterministik: seek(t) yang sama memberi frame yang sama. Unit = 540x960. Rujukan penuh: rujukan/enjin.md
(() => {
const W = 540, H = 960, FON = '/.claude/skills/zomeo-video/konsep/whiteboard/assets/fon/';
const Q = new URLSearchParams(location.search), RENDER = Q.has('render'), THUMB = Q.has('thumb');
const jepit = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), camp = (a, b, k) => a + (b - a) * k;
const licin = x => 1 - Math.pow(1 - jepit(x), 3), dua = x => { x = jepit(x); return x * x * (3 - 2 * x); };
const lompat = x => { x = jepit(x); return x === 1 || x === 0 ? x : 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2); };
const bersih = s => s.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, '');
const rng = n => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const amaran = new Set(), beri = m => { if (!amaran.has(m)) { amaran.add(m); console.warn('SEMAK: ' + m); } };
const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const keHex = a => '#' + a.map(v => Math.round(jepit(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const gaul = (a, b, k) => { const x = hex(a), y = hex(b); return keHex(x.map((v, i) => camp(v, y[i], k))); };
const terangnya = h => { const [r, g, b] = hex(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const kontras = (a, b) => { const x = terangnya(a), y = terangnya(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const bul = (x, y, r, ry = r) => `M${x - r},${y} A${r},${ry} 0 1 1 ${x + r},${y} A${r},${ry} 0 1 1 ${x - r},${y} Z`;
const kot = (x, y, w, h, r = 0) => r ? `M${x + r},${y} L${x + w - r},${y} Q${x + w},${y} ${x + w},${y + r} L${x + w},${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} L${x + r},${y + h} Q${x},${y + h} ${x},${y + h - r} L${x},${y + r} Q${x},${y} ${x + r},${y} Z` : `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;
const ulang = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(' ');
const bintang = (n, R, r) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; return `${(q * Math.cos(a)).toFixed(1)},${(q * Math.sin(a)).toFixed(1)}`; }).join(' L') + ' Z';
const gear = 'M' + Array.from({ length: 32 }, (_, i) => { const a = (i + .5) / 32 * 2 * Math.PI, r = i % 4 < 2 ? 40 : 30; return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`; }).join(' L') + ' Z';
const PJ = new Map(), ukur = d => { if (!PJ.has(d)) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); PJ.set(d, { e, L: e.getTotalLength(), p: new Path2D(d) }); } return PJ.get(d); };

// ---------- benda: kotak ±50, tapak pada y = +50 untuk benda berdiri. [laluan, warna, {garis: warna, tebal}] ----------
const BENDA = {
  rumah: [[kot(-38, -8, 76, 58), 'terang'], ['M-48,-6 L0,-46 L48,-6 Z', 'a'], [kot(-10, 14, 20, 36), 'a-25'], [kot(-32, 4, 16, 16), 'c+30'], [kot(16, 4, 16, 16), 'c+30']],
  rumahkampung: [[ulang(4, i => kot(-37 + i * 22, 24, 6, 26)), 'coklat-20'], [kot(-42, -8, 84, 34), 'coklat'], ['M-52,-8 L-24,-44 L24,-44 L52,-8 Z', 'a'], [kot(-9, 0, 18, 26), 'coklat-35'], [kot(-34, 0, 15, 14), 'kuning+20'], [kot(19, 0, 15, 14), 'kuning+20']],
  kedai: [[kot(-44, -20, 88, 70), 'terang'], [kot(-38, 2, 42, 32), 'c+35'], [kot(14, 2, 22, 48), 'b-15'], [ulang(4, i => `M${-48 + i * 24},-22 L${-24 + i * 24},-22 L${-24 + i * 24},-6 Q${-36 + i * 24},6 ${-48 + i * 24},-6 Z`), 'a'], [ulang(2, i => `M${-24 + i * 48},-22 L${i * 48},-22 L${i * 48},-6 Q${-12 + i * 48},6 ${-24 + i * 48},-6 Z`), 'terang'], [kot(-40, -44, 80, 20, 4), 'b']],
  gerai: [[kot(-40, 6, 80, 44), 'coklat'], [kot(-44, 2, 88, 9), 'coklat+20'], [kot(-38, -30, 4, 34), 'dakwat'], [kot(34, -30, 4, 34), 'dakwat'], ['M-52,-24 L-36,-48 L36,-48 L52,-24 Z', 'a'], ['M-26,-24 L-18,-48 L0,-48 L0,-24 Z M26,-24 L18,-48 L36,-48 L52,-24 Z', 'terang']],
  bank: [['M-48,-18 L0,-48 L48,-18 Z', 'b'], [ulang(4, i => kot(-40 + i * 23, -14, 11, 46)), 'terang'], [kot(-46, -20, 92, 7), 'b-15'], [kot(-48, 32, 96, 18), 'b-15'], [bul(0, -30, 7), 'kuning']],
  kilang: [[kot(-48, 0, 96, 50), 'b'], ['M-48,0 L-48,-22 L-20,0 L-20,-22 L8,0 L8,-22 L36,0 Z', 'b-15'], [kot(30, -46, 14, 50), 'a'], [ulang(3, i => kot(-40 + i * 26, 14, 16, 14)), 'kuning+15'], [kot(18, 34, 0.1, .1), 'b']],
  menara: [[kot(-26, -50, 52, 100), 'b'], [ulang(12, i => kot(-18 + (i % 3) * 14, -42 + Math.floor(i / 3) * 20, 8, 11)), 'kuning+25'], [kot(-6, 36, 12, 14), 'b-30']],
  gudang: [['M-50,50 L-50,-14 L0,-44 L50,-14 L50,50 Z', 'b'], [kot(-32, 2, 64, 48), 'b-30'], [ulang(4, i => kot(-32, 6 + i * 11, 64, 2)), 'b-10']],
  pokok: [[kot(-6, 10, 12, 40), 'coklat'], [bul(0, -16, 32) + ' ' + bul(-22, 0, 20) + ' ' + bul(22, 0, 20), 'hijau'], [bul(-10, -26, 9), 'hijau+15']],
  kelapa: [['M-4,50 Q-12,0 6,-24 L12,-22 Q0,4 6,50 Z', 'coklat'], ['M8,-24 Q-20,-46 -40,-18 Q-16,-30 8,-22 Z M8,-24 Q-8,-56 -30,-42 Q-6,-42 8,-22 Z M8,-24 Q20,-56 42,-40 Q18,-42 8,-22 Z M8,-24 Q38,-42 48,-12 Q28,-28 8,-22 Z', 'hijau'], [bul(4, -19, 5) + ' ' + bul(13, -17, 5), 'coklat-20']],
  pisang: [[kot(-5, -6, 10, 56), 'hijau-15'], ['M0,-6 Q-50,-20 -44,14 Q-24,-8 0,-6 Z M0,-6 Q-36,-54 -16,-50 Q4,-34 0,-6 Z M0,-6 Q38,-52 20,-50 Q-2,-34 0,-6 Z M0,-6 Q50,-20 44,14 Q24,-8 0,-6 Z', 'hijau']],
  tunas: [['M-3,50 L-2,6 L2,6 L3,50 Z', 'hijau-15'], ['M0,12 Q-36,12 -34,-18 Q-4,-16 0,12 Z M0,4 Q34,2 34,-28 Q4,-26 0,4 Z', 'hijau']],
  rumput: [['M-40,50 Q-36,20 -44,4 Q-26,20 -26,50 Z M-18,50 Q-14,10 -22,-6 Q-4,14 -4,50 Z M4,50 Q10,14 22,-2 Q18,24 20,50 Z M26,50 Q34,26 46,14 Q40,32 40,50 Z', 'hijau']],
  kereta: [['M-48,26 L-48,8 Q-46,0 -34,-2 L-20,-22 Q-17,-26 -10,-26 L14,-26 Q20,-26 24,-21 L36,-3 Q48,0 48,10 L48,26 Z', 'a'], ['M-26,-3 L-14,-19 L-1,-19 L-1,-3 Z M4,-3 L4,-19 L15,-19 L28,-3 Z', 'c+40'], [bul(-26, 28, 12) + ' ' + bul(26, 28, 12), 'gelap'], [bul(-26, 28, 5) + ' ' + bul(26, 28, 5), 'terang']],
  lori: [[kot(-50, -30, 62, 54, 3), 'terang'], ['M14,-14 L34,-14 L48,4 L48,24 L14,24 Z', 'a'], ['M20,-8 L32,-8 L40,4 L20,4 Z', 'c+40'], [bul(-32, 28, 11) + ' ' + bul(-6, 28, 11) + ' ' + bul(32, 28, 11), 'gelap'], [bul(-32, 28, 4) + ' ' + bul(-6, 28, 4) + ' ' + bul(32, 28, 4), 'terang']],
  bas: [[kot(-50, -30, 100, 56, 9), 'a'], [ulang(4, i => kot(-43 + i * 22, -22, 17, 19, 2)), 'c+40'], [bul(-28, 28, 11) + ' ' + bul(28, 28, 11), 'gelap'], [kot(-50, 6, 100, 5), 'terang']],
  motor: [[bul(-28, 28, 17) + ' ' + bul(30, 28, 17), 'gelap'], [bul(-28, 28, 7) + ' ' + bul(30, 28, 7), 'terang'], ['M-36,10 Q-20,-4 -2,8 L14,8 L22,-18 L16,-22 L18,-26 L30,-22 L34,22 L26,24 L20,20 L-12,24 Z', 'a'], [kot(-40, -2, 32, 9, 4), 'dakwat']],
  basikal: [[bul(-26, 24, 20) + ' ' + bul(26, 24, 20), null, { garis: 'dakwat', tebal: 5 }], ['M-26,24 L-8,-8 L18,-8 L26,24 M-8,-8 L4,24 L-26,24 M4,24 L18,-8 L14,-22 L24,-24 M-12,-16 L-4,-16', null, { garis: 'a', tebal: 5 }]],
  keretapi: [[kot(-50, -20, 58, 44, 4), 'a'], [kot(8, -36, 40, 60, 4), 'b'], [kot(14, -28, 26, 20, 2), 'c+40'], [kot(-40, -38, 12, 20), 'dakwat'], [bul(-34, 28, 12) + ' ' + bul(-6, 28, 12) + ' ' + bul(28, 26, 15), 'gelap'], ['M-50,24 L-62,34 L-50,34 Z', 'gelap']],
  gerabak: [[kot(-48, -26, 96, 48, 5), 'b'], [ulang(3, i => kot(-40 + i * 28, -16, 22, 20, 2)), 'c+40'], [bul(-30, 28, 10) + ' ' + bul(30, 28, 10), 'gelap']],
  kapal: [['M-50,14 L50,14 L38,42 L-38,42 Z', 'a'], [kot(-44, -6, 24, 20), 'b'], [kot(-18, -6, 24, 20), 'kuning'], [kot(-18, -28, 24, 20), 'c'], [kot(-44, -28, 24, 20), 'hijau'], [kot(14, -34, 20, 48), 'terang'], [kot(18, -28, 12, 8), 'c+35'], [kot(-38, 30, 76, 5), 'terang']],
  perahu: [['M-48,20 Q0,30 48,20 Q36,46 0,46 Q-36,46 -48,20 Z', 'coklat'], [kot(-2, -44, 4, 66), 'coklat-25'], ['M4,-42 L40,12 L4,12 Z', 'terang'], ['M-4,-30 L-30,12 L-4,12 Z', 'a']],
  kapalterbang: [['M-48,0 Q-40,-12 20,-12 Q46,-10 50,2 Q46,10 20,10 L-34,10 Z', 'terang'], ['M-4,2 L-26,34 L-12,34 L18,4 Z', 'a'], ['M-46,-2 L-52,-26 L-40,-26 L-28,-6 Z', 'a'], [ulang(4, i => bul(-14 + i * 12, -3, 3)), 'c']],
  roket: [['M0,-50 Q24,-24 20,24 L-20,24 Q-24,-24 0,-50 Z', 'terang'], ['M-20,2 L-38,32 L-18,24 Z M20,2 L38,32 L18,24 Z', 'a'], [bul(0, -10, 9), 'c'], ['M-12,26 L12,26 L0,50 Z', 'kuning']],
  belonudara: [[bul(0, -14, 34, 36), 'a'], ['M-12,-48 Q-22,-14 -10,20 L10,20 Q22,-14 12,-48 Z', 'terang'], ['M-18,16 L-9,34 M18,16 L9,34', null, { garis: 'dakwat', tebal: 2 }], [kot(-11, 34, 22, 16, 3), 'coklat']],
  kontena: [[kot(-50, -22, 100, 46), 'a'], [ulang(9, i => kot(-44 + i * 11, -17, 4, 36)), 'a-18']],
  not: [[kot(-46, -24, 92, 48, 4), 'hijau'], [kot(-40, -18, 80, 36, 3), 'hijau+30'], [bul(0, 0, 12), 'hijau-15'], [bul(-30, 0, 4) + ' ' + bul(30, 0, 4), 'hijau-15']],
  notkosong: [[kot(-46, -24, 92, 48, 4), 'hijau'], [kot(-40, -18, 80, 36, 3), 'hijau+30']],
  syiling: [[bul(0, 0, 40), 'kuning-15'], [bul(0, -2, 34), 'kuning'], [bul(0, -2, 25), 'kuning+18']],
  jongkong: [['M-34,20 L-22,-16 L22,-16 L34,20 Z', 'kuning'], ['M-22,-16 L-14,-24 L30,-24 L22,-16 Z', 'kuning+30'], ['M22,-16 L30,-24 L42,12 L34,20 Z', 'kuning-20']],
  peti: [[kot(-42, -40, 84, 84, 6), 'b'], [kot(-32, -30, 64, 64, 4), 'b-20'], [bul(0, 2, 18), 'terang'], ['M0,-16 L0,20 M-18,2 L18,2', null, { garis: 'dakwat', tebal: 4 }], [kot(-36, 44, 12, 6) + ' ' + kot(24, 44, 12, 6), 'gelap']],
  dompet: [[kot(-42, -26, 84, 58, 7), 'coklat'], [kot(-42, -26, 84, 14, 7), 'coklat+15'], [kot(14, -4, 32, 20, 5), 'coklat-20'], [bul(26, 6, 4), 'kuning']],
  tabung: [[bul(0, 6, 38, 28), 'a'], ['M-24,28 L-24,46 L-12,46 L-12,32 Z M12,32 L12,46 L24,46 L24,28 Z', 'a-15'], [bul(38, 6, 10, 12), 'a-15'], ['M-12,-18 L-4,-34 L8,-20 Z', 'a-15'], [kot(-10, -21, 20, 4, 2), 'gelap'], [bul(22, -2, 3), 'gelap']],
  guni: [['M-16,-28 Q-46,-6 -40,34 Q-36,50 0,50 Q36,50 40,34 Q46,-6 16,-28 Z', 'coklat+28'], ['M-18,-28 L-22,-46 Q0,-38 22,-46 L18,-28 Z', 'coklat+12'], [kot(-19, -31, 38, 6, 3), 'a']],
  bakul: [['M-46,-8 L46,-8 L34,44 L-34,44 Z', 'coklat+10'], ['M-41,8 L41,8 M-37,24 L37,24 M-18,-8 L-14,44 M18,-8 L14,44 M0,-8 L0,44', null, { garis: 'coklat-15', tebal: 3 }], ['M-34,-8 Q0,-60 34,-8', null, { garis: 'coklat-15', tebal: 6 }]],
  troli: [['M-50,-34 L-34,-34 L-20,16 L32,16', null, { garis: 'dakwat', tebal: 5 }], ['M-30,-22 L46,-22 L34,8 L-22,8 Z', 'c+20'], [bul(-14, 32, 8) + ' ' + bul(28, 32, 8), 'gelap']],
  kotak: [[kot(-38, -30, 76, 70, 2), 'coklat+15'], [kot(-8, -30, 16, 70), 'coklat+32'], [kot(-38, -30, 76, 12, 2), 'coklat']],
  hadiah: [[kot(-36, -14, 72, 60, 3), 'a'], [kot(-42, -24, 84, 18, 3), 'a+12'], [kot(-8, -24, 16, 70), 'kuning'], ['M0,-24 Q-34,-54 -30,-28 Z M0,-24 Q34,-54 30,-28 Z', 'kuning']],
  begbeli: [['M-34,-16 L34,-16 L40,48 L-40,48 Z', 'a'], ['M-16,-6 L-16,-22 C-16,-46 16,-46 16,-22 L16,-6', null, { garis: 'dakwat', tebal: 5 }]],
  begduit: [['M-14,-26 Q-46,0 -38,34 Q-32,48 0,48 Q32,48 38,34 Q46,0 14,-26 Z', 'coklat+15'], ['M-16,-26 L-22,-44 L22,-44 L16,-26 Z', 'coklat'], [bul(0, 14, 16), 'kuning']],
  beg: [[kot(-42, -18, 84, 62, 7), 'coklat'], ['M-16,-18 L-16,-32 L16,-32 L16,-18', null, { garis: 'coklat-25', tebal: 6 }], [kot(-42, 6, 84, 6), 'coklat-20'], [kot(-7, 2, 14, 14, 2), 'kuning']],
  telefon: [[kot(-25, -48, 50, 96, 8), 'gelap'], [kot(-20, -40, 40, 78, 3), 'c+35'], [bul(0, 43, 2.5), 'terang']],
  komputer: [[kot(-48, -40, 96, 64, 5), 'gelap'], [kot(-42, -34, 84, 50, 2), 'c+35'], ['M-10,24 L10,24 L14,42 L-14,42 Z', 'b-15'], [kot(-26, 42, 52, 7, 3), 'b-15']],
  atm: [[kot(-34, -50, 68, 100, 6), 'b'], [kot(-24, -40, 48, 32, 3), 'c+35'], [ulang(9, i => kot(-14 + (i % 3) * 10, 0 + Math.floor(i / 3) * 8, 7, 5)), 'terang'], [kot(-24, 30, 48, 6, 2), 'gelap']],
  kad: [[kot(-46, -29, 92, 58, 7), 'b'], [kot(-46, -17, 92, 11), 'gelap'], [kot(-36, 6, 18, 13, 2), 'kuning'], [kot(8, 12, 28, 5, 2), 'terang']],
  resit: [['M-28,-48 L28,-48 L28,42 L21,48 L14,42 L7,48 L0,42 L-7,48 L-14,42 L-21,48 L-28,42 Z', 'terang'], [ulang(5, i => kot(-20, -36 + i * 13, i % 2 ? 26 : 34, 4)), 'kelabu'], [kot(-20, 28, 40, 6), 'a']],
  dokumen: [['M-32,-46 L16,-46 L32,-30 L32,46 L-32,46 Z', 'terang'], ['M16,-46 L16,-30 L32,-30 Z', 'kelabu'], [ulang(5, i => kot(-22, -20 + i * 12, i === 4 ? 24 : 44, 4)), 'kelabu']],
  buku: [['M0,-28 Q-24,-42 -48,-32 L-48,32 Q-24,24 0,36 Z', 'terang'], ['M0,-28 Q24,-42 48,-32 L48,32 Q24,24 0,36 Z', 'terang-8'], ['M-48,32 Q-24,24 0,36 Q24,24 48,32 L48,39 Q24,32 0,44 Q-24,32 -48,39 Z', 'a'], [ulang(3, i => kot(-38, -18 + i * 13, 28, 3) + ' ' + kot(10, -18 + i * 13, 28, 3)), 'kelabu']],
  kalendar: [[kot(-40, -36, 80, 82, 5), 'terang'], [kot(-40, -36, 80, 22, 5), 'a'], [kot(-24, -46, 6, 18, 3) + ' ' + kot(18, -46, 6, 18, 3), 'dakwat'], [ulang(12, i => kot(-31 + (i % 4) * 17, -4 + Math.floor(i / 4) * 15, 10, 9, 1)), 'kelabu']],
  jam: [[bul(0, 0, 44), 'a'], [bul(0, 0, 36), 'terang'], [ulang(12, i => bul(30 * Math.sin(i * Math.PI / 6), -30 * Math.cos(i * Math.PI / 6), 2)), 'dakwat']],
  jampasir: [[kot(-32, -50, 64, 9, 3) + ' ' + kot(-32, 41, 64, 9, 3), 'coklat'], ['M-25,-41 L25,-41 Q24,-14 5,0 Q24,14 25,41 L-25,41 Q-24,14 -5,0 Q-24,-14 -25,-41 Z', 'c+42'], ['M-18,-22 L18,-22 Q12,-8 0,0 Q-12,-8 -18,-22 Z M-25,41 Q-20,20 0,18 Q20,20 25,41 Z', 'kuning']],
  neraca: [[kot(-4, -42, 8, 84), 'dakwat'], [kot(-26, 42, 52, 8, 3), 'dakwat'], [kot(-46, -38, 92, 6, 3), 'coklat'], ['M-44,-34 L-58,2 L-30,2 Z M44,-34 L30,2 L58,2 Z', null, { garis: 'dakwat', tebal: 2 }], ['M-60,2 L-28,2 Q-32,16 -44,16 Q-56,16 -60,2 Z M28,2 L60,2 Q56,16 44,16 Q32,16 28,2 Z', 'kuning']],
  penimbang: [['M-38,50 L-30,0 L30,0 L38,50 Z', 'a'], [kot(-46, -10, 92, 10, 4), 'terang'], [bul(0, 26, 17), 'terang'], ['M0,26 L8,15', null, { garis: 'dakwat', tebal: 3 }]],
  kunci: [[bul(-26, 0, 18), 'kuning'], [bul(-26, 0, 7), 'latar'], [kot(-9, -5, 54, 10, 2) + ' ' + kot(26, 4, 7, 14) + ' ' + kot(38, 4, 7, 11), 'kuning']],
  mangga: [['M-20,-6 L-20,-20 C-20,-50 20,-50 20,-20 L20,-6', null, { garis: 'kelabu', tebal: 8 }], [kot(-30, -8, 60, 52, 6), 'kuning'], [bul(0, 13, 6) + ' ' + kot(-3, 14, 6, 16), 'gelap']],
  perisai: [['M0,-46 L38,-32 C38,6 28,30 0,46 C-28,30 -38,6 -38,-32 Z', 'b'], ['M0,-36 L29,-25 C28,4 21,24 0,36 Z', 'b+18']],
  payung: [['M-48,0 Q-44,-46 0,-46 Q44,-46 48,0 Q36,-10 24,0 Q12,-10 0,0 Q-12,-10 -24,0 Q-36,-10 -48,0 Z', 'a'], ['M-24,0 Q-20,-40 0,-46 Q20,-40 24,0 Q12,-10 0,0 Q-12,-10 -24,0 Z', 'a+20'], ['M0,-6 L0,38 Q0,48 10,48 Q18,48 18,38', null, { garis: 'dakwat', tebal: 5 }]],
  mentol: [['M-14,20 C-14,6 -32,0 -32,-18 C-32,-56 32,-56 32,-18 C32,0 14,6 14,20 Z', 'kuning'], [kot(-13, 22, 26, 18, 4), 'kelabu'], [kot(-7, 40, 14, 7, 3), 'dakwat']],
  lampujalan: [[kot(-3, -36, 6, 86), 'dakwat'], ['M-3,-36 Q0,-50 26,-46 L26,-41 Q6,-42 3,-34 Z', 'dakwat'], ['M16,-44 L40,-44 L34,-34 L22,-34 Z', 'kuning']],
  gear: [[gear, 'b'], [bul(0, 0, 12), 'latar']],
  mesin: [[kot(-44, -20, 88, 70, 5), 'b'], [kot(-30, -44, 40, 26, 3), 'b-18'], [kot(-34, -8, 38, 24, 3), 'c+35'], [bul(24, 2, 9), 'a'], [kot(-34, 28, 68, 10, 2), 'gelap']],
  robot: [[kot(-28, -14, 56, 42, 7), 'b'], [kot(-22, -46, 44, 30, 8), 'b+20'], [bul(-9, -31, 5) + ' ' + bul(9, -31, 5), 'c'], [kot(-40, -10, 10, 30, 5) + ' ' + kot(30, -10, 10, 30, 5), 'b-15'], [kot(-20, 28, 14, 22, 4) + ' ' + kot(6, 28, 14, 22, 4), 'b-15'], [kot(-12, -2, 24, 12, 3), 'kuning']],
  mesinjahit: [['M-44,24 L44,24 L44,36 L-44,36 Z', 'coklat'], ['M-34,-8 L-34,-26 Q-34,-34 -26,-34 L40,-34 L40,24 L22,24 L22,-12 L-20,-12 L-20,-4 Z', 'a'], [kot(-29, -4, 4, 22), 'dakwat'], [bul(42, -14, 10), 'kelabu']],
  tangki: [[kot(-32, -36, 64, 80, 12), 'b'], [kot(-32, -14, 64, 6) + ' ' + kot(-32, 16, 64, 6), 'b-20']],
  tong: [['M-28,-40 L28,-40 Q38,0 28,46 L-28,46 Q-38,0 -28,-40 Z', 'a'], [kot(-32, -22, 64, 7) + ' ' + kot(-32, 18, 64, 7), 'a-25']],
  paip: [[kot(-50, -12, 100, 24, 2), 'kelabu'], [kot(-50, -16, 10, 32, 2) + ' ' + kot(40, -16, 10, 32, 2), 'kelabu-20']],
  cawan: [['M-28,-26 L28,-26 L22,40 L-22,40 Z', 'terang'], ['M-26,-12 L26,-12 L22,30 L-22,30 Z', 'a'], [kot(-32, -34, 64, 10, 4), 'coklat']],
  mug: [['M26,-18 Q50,-18 46,8 Q42,26 22,24', null, { garis: 'a', tebal: 8 }], [kot(-34, -28, 62, 66, 8), 'a'], [bul(-3, -26, 28, 6), 'coklat']],
  gelas: [['M-24,-40 L24,-40 L18,44 L-18,44 Z', 'c+42'], ['M-22,-22 L22,-22 L18,44 L-18,44 Z', 'teh'], [kot(6, -56, 5, 50, 2), 'a']],
  botol: [['M-9,-48 L9,-48 L9,-28 Q22,-20 22,-4 L22,42 Q22,48 14,48 L-14,48 Q-22,48 -22,42 L-22,-4 Q-22,-20 -9,-28 Z', 'c+25'], [kot(-11, -52, 22, 9, 2), 'a'], [kot(-22, 2, 44, 24), 'terang']],
  pinggan: [[bul(0, 12, 48, 17), 'terang'], [bul(0, 10, 34, 10), 'terang-10']],
  mangkuk: [['M-46,-8 L46,-8 Q42,36 14,38 L-14,38 Q-42,36 -46,-8 Z', 'a'], [bul(0, -8, 46, 9), 'terang']],
  nasilemak: [['M-46,34 L0,-40 L46,34 Z', 'hijau'], ['M-28,30 L0,-14 L28,30 Z', 'terang'], [bul(-8, 20, 8), 'merah'], [bul(10, 19, 8), 'terang-10'], [bul(10, 19, 4), 'kuning']],
  roti: [['M-42,-6 Q-52,-32 -26,-34 L26,-34 Q52,-32 42,-6 L42,36 L-42,36 Z', 'coklat+15'], ['M-34,-8 Q-42,-26 -24,-27 L24,-27 Q42,-26 34,-8 L34,29 L-34,29 Z', 'coklat+45']],
  piza: [['M0,46 L-40,-30 Q0,-52 40,-30 Z', 'kuning'], ['M-40,-30 Q0,-52 40,-30 L36,-21 Q0,-42 -36,-21 Z', 'coklat'], [bul(-8, -14, 7) + ' ' + bul(13, -10, 7) + ' ' + bul(1, 13, 7), 'merah']],
  kek: [[kot(-44, -2, 88, 44, 6), 'a+30'], ['M-44,4 Q-44,-14 -34,-14 L34,-14 Q44,-14 44,4 Q33,18 22,4 Q11,18 0,4 Q-11,18 -22,4 Q-33,18 -44,4 Z', 'terang'], [bul(0, -24, 9), 'merah']],
  aiskrim: [['M-20,0 L20,0 L0,50 Z', 'coklat+20'], [bul(0, -14, 23), 'a+20'], [bul(-12, -4, 11) + ' ' + bul(12, -4, 11), 'a+20']],
  telur: [['M0,-34 C22,-34 32,2 28,18 C22,44 -22,44 -28,18 C-32,2 -22,-34 0,-34 Z', 'terang']],
  ayam: [['M-30,8 Q-28,-30 6,-26 Q38,-20 28,10 Q20,34 -6,30 Q-26,28 -30,8 Z', 'coklat+10'], ['M22,18 L42,36 L36,42 L16,26 Z', 'coklat+10'], [bul(42, 40, 6) + ' ' + bul(36, 45, 6), 'terang']],
  durian: [[bintang(18, 44, 34), 'hijau'], [bul(-8, 0, 13, 22), 'kuning'], [bul(14, 2, 11, 20), 'kuning'], [kot(-4, -52, 8, 12), 'coklat']],
  epal: [['M0,-22 Q-40,-36 -38,6 Q-32,44 -8,42 Q0,38 8,42 Q32,44 38,6 Q40,-36 0,-22 Z', 'merah'], ['M0,-22 L4,-42', null, { garis: 'coklat', tebal: 5 }], ['M4,-34 Q22,-50 28,-34 Q14,-26 4,-34 Z', 'hijau']],
  sayur: [[bul(-20, -10, 22) + ' ' + bul(20, -10, 22) + ' ' + bul(0, -26, 22), 'hijau'], ['M-14,4 L14,4 L9,46 L-9,46 Z', 'hijau+35']],
  jagung: [[bul(0, -8, 16, 38), 'kuning'], ['M0,46 Q-36,24 -22,-18 Q-12,8 0,20 Q12,8 22,-18 Q36,24 0,46 Z', 'hijau']],
  padi: [['M0,50 Q2,0 16,-40', null, { garis: 'hijau', tebal: 4 }], [ulang(7, i => bul(3 + i * 2.2, 0 - i * 7, 0.1) + ' ' + bul(-4 + i * 2.6, 2 - i * 7, 6, 3.5) + ' ' + bul(13 + i * 2.2, -3 - i * 7, 6, 3.5)), 'kuning']],
  sawit: [[bul(0, 0, 36, 40), 'jingga'], [ulang(9, i => bul(-18 + (i % 3) * 18, -20 + Math.floor(i / 3) * 20, 8)), 'merah'], [kot(-6, -52, 12, 16), 'hijau']],
  gula: [[bul(0, -14, 26), 'a+10'], [bul(0, -14, 15), 'terang'], [bul(0, -14, 7), 'a+10'], [kot(-2.5, 12, 5, 38), 'terang']],
  ubat: [[kot(-26, -28, 52, 74, 6), 'terang'], [kot(-30, -44, 60, 18, 4), 'b'], [kot(-26, -6, 52, 26), 'b'], [kot(-4, -4, 8, 22) + ' ' + kot(-11, 3, 22, 8), 'terang']],
  sabun: [[kot(-38, -18, 76, 42, 14), 'a+25'], [bul(-20, -26, 9) + ' ' + bul(2, -34, 6) + ' ' + bul(20, -28, 11), 'terang']],
  tayar: [[bul(0, 0, 44), 'gelap'], [bul(0, 0, 25), 'kelabu'], [bul(0, 0, 8), 'gelap']],
  kasut: [['M-44,-20 L-18,-24 Q-6,-2 24,2 Q46,6 46,24 L-44,24 Z', 'a'], [kot(-46, 22, 94, 10, 4), 'terang']],
  baju: [['M-20,-38 Q0,-26 20,-38 L48,-20 L36,2 L26,-4 L26,42 L-26,42 L-26,-4 L-36,2 L-48,-20 Z', 'a']],
  topi: [['M-26,12 Q-28,-30 0,-30 Q28,-30 26,12 Z', 'a'], [bul(0, 14, 48, 9), 'a-15']],
  kerusi: [[kot(-26, -48, 8, 98), 'coklat'], [kot(-26, 0, 52, 9, 3), 'coklat+12'], [kot(18, 6, 8, 44), 'coklat'], [kot(-26, -40, 14, 26, 4), 'coklat+12']],
  meja: [[kot(-50, -8, 100, 10, 3), 'coklat+12'], [kot(-42, 2, 8, 48) + ' ' + kot(34, 2, 8, 48), 'coklat']],
  rak: [[kot(-46, -50, 92, 100, 3), 'coklat'], [ulang(3, i => kot(-40, -44 + i * 32, 80, 26)), 'coklat-25']],
  pintu: [[kot(-30, -50, 60, 100, 3), 'coklat'], [kot(-24, -44, 48, 40, 2) + ' ' + kot(-24, 4, 48, 40, 2), 'coklat+12'], [bul(20, 2, 4), 'kuning']],
  tangga: [['M-22,50 L-14,-50 M22,50 L14,-50', null, { garis: 'coklat', tebal: 7 }], [ulang(6, i => `M${-20 + i * 1.3},${36 - i * 15} L${20 - i * 1.3},${36 - i * 15}`), null, { garis: 'coklat', tebal: 5 }]],
  papantanda: [[kot(-4, -10, 8, 60), 'coklat-15'], [kot(-46, -44, 92, 40, 5), 'a'], [kot(-40, -38, 80, 28, 3), 'terang']],
  bendera: [[kot(-32, -48, 5, 98), 'dakwat'], ['M-27,-46 Q-4,-56 12,-44 Q28,-36 42,-44 L42,-12 Q26,-4 10,-14 Q-6,-22 -27,-14 Z', 'a']],
  megafon: [['M-36,-12 L-10,-14 L34,-38 L34,36 L-10,12 L-36,12 Z', 'a'], [bul(34, -1, 8, 37), 'terang'], ['M-26,12 L-18,40 L-6,40 L-10,12 Z', 'a-20']],
  sasaran: [[bul(0, 0, 44), 'a'], [bul(0, 0, 33), 'terang'], [bul(0, 0, 22), 'a'], [bul(0, 0, 10), 'terang']],
  piala: [['M-24,-34 Q-50,-34 -40,-8 Q-34,4 -18,2 M24,-34 Q50,-34 40,-8 Q34,4 18,2', null, { garis: 'kuning-15', tebal: 6 }], ['M-28,-42 L28,-42 C28,-2 16,12 0,14 C-16,12 -28,-2 -28,-42 Z', 'kuning'], [kot(-5, 12, 10, 20), 'kuning-15'], [kot(-24, 32, 48, 14, 3), 'coklat']],
  magnet: [['M-40,-36 L-16,-36 L-16,6 A16,16 0 0 0 16,6 L16,-36 L40,-36 L40,6 A40,40 0 0 1 -40,6 Z', 'a'], [kot(-40, -40, 24, 18) + ' ' + kot(16, -40, 24, 18), 'terang']],
  kanta: [['M20,20 L42,42', null, { garis: 'coklat', tebal: 12 }], [bul(-6, -6, 34), 'dakwat'], [bul(-6, -6, 27), 'c+42']],
  suluh: [['M-48,-10 L4,-10 L20,-22 L34,-22 L34,22 L20,22 L4,10 L-48,10 Z', 'b'], [kot(32, -24, 9, 48, 3), 'kuning'], [kot(-26, -14, 14, 6, 2), 'a']],
  sauh: [[bul(0, -36, 9), null, { garis: 'b', tebal: 7 }], ['M0,-28 L0,38 M-20,-16 L20,-16 M-38,8 Q-34,38 0,40 Q34,38 38,8 M-46,16 L-38,6 L-28,14 M46,16 L38,6 L28,14', null, { garis: 'b', tebal: 8 }]],
  cangkul: [['M-34,44 L26,-36', null, { garis: 'coklat', tebal: 8 }], ['M16,-46 L46,-26 L30,2 Q18,-14 8,-34 Z', 'kelabu']],
  tukul: [[kot(-5, -20, 10, 70, 3), 'coklat'], [kot(-34, -44, 68, 26, 5), 'b']],
  gunting: [['M-20,-46 L14,18 M20,-46 L-14,18', null, { garis: 'kelabu', tebal: 7 }], [bul(-18, 32, 12) + ' ' + bul(18, 32, 12), null, { garis: 'a', tebal: 7 }]],
  pen: [['M-40,40 L-32,14 L28,-46 L46,-28 L-14,32 Z', 'a'], ['M-40,40 L-32,14 L-14,32 Z', 'coklat+35'], ['M-40,40 L-36,28 L-28,36 Z', 'gelap']],
  cap: [[bul(0, -30, 14), 'coklat'], ['M-8,-20 L8,-20 L14,14 L-14,14 Z', 'coklat'], [kot(-34, 14, 68, 20, 4), 'coklat-20'], [kot(-30, 36, 60, 6), 'a']],
  dadu: [[kot(-34, -34, 68, 68, 12), 'terang'], [bul(-16, -16, 6) + ' ' + bul(16, -16, 6) + ' ' + bul(0, 0, 6) + ' ' + bul(-16, 16, 6) + ' ' + bul(16, 16, 6), 'a']],
  bola: [[bul(0, 0, 40), 'terang'], [bintang(5, 16, 13), 'gelap'], [ulang(5, i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return bul(33 * Math.cos(a), 33 * Math.sin(a), 7); }), 'gelap']],
  bidak: [[bul(0, -28, 16), 'a'], ['M-10,-14 L10,-14 Q12,14 28,36 L-28,36 Q-12,14 -10,-14 Z', 'a'], [kot(-32, 34, 64, 14, 5), 'a-15']],
  mikrofon: [[bul(0, -26, 18, 22), 'kelabu'], ['M-28,-22 Q-28,14 0,14 Q28,14 28,-22 M0,14 L0,40', null, { garis: 'dakwat', tebal: 5 }], [kot(-20, 40, 40, 8, 3), 'dakwat']],
  kamera: [[kot(-46, -24, 92, 62, 8), 'gelap'], [kot(-18, -38, 36, 16, 4), 'gelap'], [bul(0, 7, 23), 'kelabu'], [bul(0, 7, 15), 'c'], [kot(26, -16, 12, 8, 2), 'kuning']],
  piring: [[bul(0, 0, 46), 'gelap'], [bul(0, 0, 17), 'a'], [bul(0, 0, 4), 'terang']],
  tv: [[kot(-48, -36, 96, 66, 6), 'gelap'], [kot(-41, -29, 82, 52, 3), 'c+30'], ['M-18,30 L-26,46 M18,30 L26,46', null, { garis: 'gelap', tebal: 6 }]],
  panel: [['M-40,-26 L40,-26 L50,24 L-50,24 Z', 'b'], ['M-20,-26 L-25,24 M0,-26 L0,24 M20,-26 L25,24 M-45,-1 L45,-1', null, { garis: 'terang', tebal: 2 }], [kot(-4, 24, 8, 26), 'kelabu']],
  tongsampah: [['M-32,-26 L32,-26 L26,48 L-26,48 Z', 'b'], [kot(-38, -38, 76, 12, 4), 'b-15'], [ulang(3, i => kot(-16 + i * 13, -16, 6, 54, 2)), 'b-15']],
  khemah: [['M0,-40 L48,44 L-48,44 Z', 'a'], ['M0,-40 L16,44 L-16,44 Z', 'a-30']],
  gunung: [['M-50,50 L-14,-34 L10,14 L24,-10 L50,50 Z', 'b'], ['M-14,-34 L-24,-10 L-14,-16 L-6,-8 L-3,-12 Z', 'terang']],
  awan: [[bul(-24, 8, 20) + ' ' + bul(0, -6, 26) + ' ' + bul(26, 8, 19) + ' ' + kot(-26, 6, 54, 21, 8), 'terang']],
  matahari: [[bintang(14, 48, 36), 'kuning+15'], [bul(0, 0, 30), 'kuning']],
  bulan: [['M10,-40 A42,42 0 1 0 36,24 A34,34 0 1 1 10,-40 Z', 'kuning+20']],
  bintang: [[bintang(5, 44, 19), 'kuning']],
  hati: [['M0,38 C-54,2 -40,-42 -15,-35 C-5,-33 0,-22 0,-18 C0,-22 5,-33 15,-35 C40,-42 54,2 0,38 Z', 'merah']],
  api: [['M0,46 C-38,44 -38,8 -17,-9 C-15,2 -9,5 -6,2 C-15,-22 2,-38 9,-46 C7,-24 36,-9 33,18 C31,38 18,46 0,46 Z', 'jingga'], ['M0,44 C-18,42 -18,20 -4,8 C4,18 18,22 14,32 C12,40 6,44 0,44 Z', 'kuning']],
  titis: [['M0,-42 C12,-16 30,0 30,16 C30,52 -30,52 -30,16 C-30,0 -12,-16 0,-42 Z', 'air']],
  petir: [['M8,-48 L-28,8 L-4,8 L-12,48 L28,-10 L4,-10 Z', 'kuning']],
  glob: [[bul(0, 0, 44), 'air'], ['M-30,-26 Q-8,-40 2,-24 Q8,-8 -10,-4 Q-14,12 -26,4 Q-42,-6 -30,-26 Z M10,2 Q30,-8 36,8 Q32,30 16,32 Q4,18 10,2 Z M12,-34 Q28,-32 32,-20 Q20,-16 12,-34 Z', 'hijau']],
  surat: [[kot(-46, -30, 92, 60, 4), 'terang'], ['M-46,-28 L0,8 L46,-28', null, { garis: 'a', tebal: 5 }]],
  kepingan: [['M-40,-40 L-12,-40 Q-16,-22 0,-22 Q16,-22 12,-40 L40,-40 L40,-12 Q22,-16 22,0 Q22,16 40,12 L40,40 L-40,40 Z', 'a']],
  belon: [[bul(0, -12, 32, 36), 'a'], ['M-6,22 L6,22 L0,30 Z', 'a-15'], ['M0,30 Q-8,40 2,52', null, { garis: 'dakwat', tebal: 2 }], [bul(-11, -26, 6, 10), 'a+35']],
  batubata: [[kot(-48, -20, 96, 40, 2), 'a'], [kot(-48, -20, 96, 8, 2), 'a+15']],
  loceng: [['M-36,26 C-22,14 -28,-34 0,-38 C28,-34 22,14 36,26 Z', 'kuning'], [bul(0, 32, 9), 'kuning-20'], [bul(0, -42, 5), 'kuning-20']],
};
const TETAP = { merah: '#E2453C', jingga: '#F28A2E', kuning: '#F7BE38', hijau: '#3FA66B', air: '#3E9BDC', coklat: '#A56B3F', kelabu: '#B9B6AE', gelap: '#2A2B33', teh: '#C8823F', kulit: '#C98A5B' };
const KULIT = ['#F0BE94', '#D99B68', '#B97A4B', '#8A5535'];

// ---------- cara setiap gaya mewarna satu bentuk ----------
const GAYA = {
  kertas: { bayang: [0, 5, 9, .3], butir: .10, tajuk: 'Tajuk' }, pelan: { garis: 'dakwat', tebal: 2, tipis: .16, tajuk: 'Biasa' }, mini: { bayang: [0, 3, 4, .14], tajuk: 'Tajuk' },
  poster: { lari: 3.5, butir: .16, titik: 1, tajuk: 'Tajuk' }, resit: { garis: 'dakwat', tebal: 2.2, tajuk: 'Biasa' }, siluet: { gelap: .86, tajuk: 'Tajuk' }, peta: { garis: 'terang', tebal: 4.5, luar: 1, bayang: [0, 2, 4, .22], tajuk: 'Tajuk' },
  meja: { bayang: [5, 9, 14, .34], tajuk: 'Tajuk' }, neon: { neon: 1, tajuk: 'Tajuk' }, keratan: { garis: 'dakwat', tebal: 2.8, tajuk: 'Tajuk' }, permainan: { tinggi: 6, tajuk: 'Tajuk' },
};

window.WARNA = async (cfg) => {
  const LEAD = cfg.lead ?? .15, GAP = .45, TAIL = cfg.ekor ?? 2, ORDER = Object.keys(cfg.vo), START = {}, KATA = [];
  const g0 = GAYA[cfg.gaya]; if (!g0) return beri(`gaya "${cfg.gaya}" tiada`);
  const P = { ...TETAP, dakwat: '#22252E', terang: '#FFFDF6', a: '#E4573D', b: '#3C6FB4', c: '#58B7C9', d: '#F3B33E', kunci: null, ...cfg.palet };
  if (typeof P.latar === 'string') P.latar = [P.latar, P.latar]; const DASAR = P.latar[0]; P.kunci ??= [P.a, P.b, P.kuning, P.dakwat].find(x => kontras(x, DASAR) >= 3) || P.dakwat;
  const GELAPLATAR = terangnya(DASAR) < .2;
  const warnaCache = new Map();
  const c = (s) => { if (s == null) return null; if (warnaCache.has(s)) return warnaCache.get(s); const m = /^([a-z#0-9A-F]+?)([+-]\d+)?$/i.exec(s); let h = s[0] === '#' ? s : m[1] === 'latar' ? DASAR : P[m[1]]; if (!h) { beri(`warna "${s}" tiada`); h = P.a; } if (s[0] !== '#' && m[2]) h = gaul(h, +m[2] > 0 ? '#FFFFFF' : '#000000', Math.abs(+m[2]) / 100); warnaCache.set(s, h); return h; };
  // ---------- kanvas + fon ----------
  const bing = document.getElementById('frame'), S = RENDER ? Math.max(1, devicePixelRatio) : 2, utama = document.createElement('canvas'); utama.width = W * S; utama.height = H * S; let G = utama.getContext('2d'); utama.style.cssText = 'width:100%;height:100%;display:block'; bing.appendChild(utama);
  const fon = (n, f, o) => { const x = new FontFace(n, `url("${FON}${f}")`, o); document.fonts.add(x); return x.load(); };
  await Promise.all([fon('Tajuk', 'Anton-Regular.ttf'), fon('Tulis', 'PatrickHand-Regular.ttf'), fon('Biasa', 'Figtree.ttf', { weight: '300 900' })]);
  // ---------- masa perkataan ----------
  let TT = LEAD; const DRAF = [];
  for (const k of ORDER) {
    START[k] = +TT.toFixed(3); let ws = null; try { const r = await fetch(`scribe/${k}.json`); if (r.ok) { const j = await r.json(); ws = (j.words || j).filter(w => (w.type || 'word') === 'word').map(w => ({ w: w.text, s: w.start, e: w.end })); } } catch {}
    const skrip = cfg.vo[k].trim().split(/\s+/);
    if (!ws) { DRAF.push(k); let u = 0; ws = skrip.map(w => { const d = .17 + w.length * .043, o = { w, s: u, e: u + d }; u += d + (/[.?!]$/.test(w) ? .45 : /,$/.test(w) ? .2 : .03); return o; }); }
    else if (ws.length !== skrip.length || ws.some((x, i) => bersih(x.w) !== bersih(skrip[i]))) { const i = skrip.findIndex((x, i) => !ws[i] || bersih(ws[i].w) !== bersih(x)); beri(`${k}: Scribe tidak sama dengan skrip mulai perkataan ${i + 1} ("${skrip[i]}" lawan "${ws[i]?.w}")`); }
    ws.forEach((x, i) => KATA.push({ w: ws.length === skrip.length ? skrip[i] : x.w, k, s: TT + x.s, e: TT + x.e, awal: i === 0 })); TT += ws.at(-1).e + GAP;
  }
  const TOTAL = +(TT - GAP + TAIL).toFixed(3), BAB = [];
  // sauh: 'kata', 'kata#2', 'kata+0.3', 'b3:kata' (dalam babak 3, kiraan dari 1)
  const cari = (sauh, dari = 0, hingga = 1e9) => { const m = /^(?:b(\d+):)?(.+?)(?:#(\d+))?([+-]\d*\.?\d+)?$/.exec(sauh); let n = +(m[3] || 1); if (m[1]) { const b = BAB[m[1] - 1]; if (!b) { beri(`babak ${m[1]} tiada`); return 0; } dari = b.a; hingga = b.z ?? 1e9; }
    for (const x of KATA) if (x.s >= dari - .3 && x.s < hingga && bersih(x.w) === bersih(m[2]) && --n === 0) return x.s + +(m[4] || 0); beri(`tiada perkataan "${sauh}" antara ${dari.toFixed(1)} dan ${Math.min(hingga, TOTAL).toFixed(1)} s`); return dari; };
  for (const b of cfg.babak) { const q = BAB.at(-1); BAB.push({ ...b, a: q ? Math.max(q.a + .5, cari(b.mula, q.a + .6) - .22) : 0 }); }
  BAB.forEach((b, i) => b.z = BAB[i + 1]?.a ?? TOTAL + 1);
  const KUNCI = new Set((cfg.kunci || []).map(bersih)), CAP = []; let kini = [];
  KATA.forEach((x, i) => { kini.push(x); const n = KATA[i + 1], baki = n ? KATA.slice(i + 1).findIndex(y => /[.?!,]$/.test(y.w)) + 1 : 0; if (!n || n.awal || /[.?!]$/.test(x.w) || (/,$/.test(x.w) && (kini.length >= 3 || /-/.test(x.w))) || (kini.length >= 7 && baki > 2)) { CAP.push(kini); kini = []; } });
  // ---------- latar gaya ----------
  const latar = document.createElement('canvas'); latar.width = W * S; latar.height = H * S; const L = latar.getContext('2d'); L.scale(S, S);
  { const r = rng(17), gr = L.createLinearGradient(0, 0, 0, H); P.latar.forEach((x, i) => gr.addColorStop(i / Math.max(1, P.latar.length - 1), x)); L.fillStyle = gr; L.fillRect(0, 0, W, H); const gs = (x1, y1, x2, y2, w, a, t) => { L.globalAlpha = a; L.strokeStyle = w; L.lineWidth = t; L.beginPath(); L.moveTo(x1, y1); L.lineTo(x2, y2); L.stroke(); L.globalAlpha = 1; };
    if (cfg.gaya === 'pelan') { for (let x = 0; x <= W; x += 18) gs(x, 0, x, H, P.dakwat, x % 90 ? .07 : .15, 1); for (let y = 6; y <= H; y += 18) gs(0, y, W, y, P.dakwat, (y - 6) % 90 ? .07 : .15, 1); }
    if (cfg.gaya === 'poster' && cfg.sinar !== false) { const [sx, sy] = cfg.sinar || [270, 480]; L.fillStyle = P.sinar || gaul(DASAR, GELAPLATAR ? '#ffffff' : P.d, .16); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * Math.PI; L.beginPath(); L.moveTo(sx, sy); L.lineTo(sx + 1200 * Math.cos(a), sy + 1200 * Math.sin(a)); L.lineTo(sx + 1200 * Math.cos(a + .2), sy + 1200 * Math.sin(a + .2)); L.fill(); } }
    if (cfg.gaya === 'meja') { for (let i = 0; i < 9; i++) gs(0, i * 118 + 30, W, i * 118 + 30, '#000', .06, 2.5); for (let i = 0; i < 90; i++) { const y = r() * H, x = r() * W; gs(x, y, x + 40 + r() * 120, y + r() * 2, r() < .5 ? '#000' : '#fff', .045, 1.5); } }
    if (cfg.gaya === 'permainan') { L.fillStyle = gaul(DASAR, '#ffffff', .13); for (let y = 0; y < 17; y++) for (let x = 0; x < 9; x++) if ((x + y) % 2) L.fillRect(x * 60, y * 60, 60, 60); }
    if (cfg.gaya === 'neon') for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H, q = 14 + r() * 60, gg = L.createRadialGradient(x, y, 0, x, y, q), w = [P.a, P.b, P.c, P.d][i % 4]; gg.addColorStop(0, w + '38'); gg.addColorStop(.75, w + '14'); gg.addColorStop(1, w + '00'); L.fillStyle = gg; L.fillRect(x - q, y - q, 2 * q, 2 * q); }
    if (cfg.gaya === 'peta') { for (let i = 0; i < 12; i++) { L.fillStyle = i % 3 ? gaul(DASAR, '#ffffff', .22) : gaul(DASAR, P.hijau, .18); const x = r() * W, y = r() * H; L.save(); L.translate(x, y); L.rotate(-.35); L.fillRect(-60, -45, 60 + r() * 110, 50 + r() * 80); L.restore(); } }
    if (cfg.gaya === 'mini') for (let i = -20; i < 40; i++) { gs(-20, i * 40, W + 20, i * 40 + 323, '#ffffff', .14, 1.5); gs(-20, i * 40 + 323, W + 20, i * 40, '#ffffff', .14, 1.5); }
    for (let i = 0; i < 2600; i++) { L.fillStyle = r() < .5 ? '#000' : '#fff'; L.globalAlpha = r() * (g0.butir ?? .05); L.fillRect(r() * W, r() * H, 1 + r() * 1.3, 1 + r()); } L.globalAlpha = 1; }
  const titikan = document.createElement('canvas'); titikan.width = titikan.height = 12; { const q = titikan.getContext('2d'); q.fillStyle = '#000'; for (const [x, y] of [[3, 3], [9, 9]]) { q.beginPath(); q.arc(x, y, 1.5, 0, 7); q.fill(); } }
  const TITIK = G.createPattern(titikan, 'repeat');

  // ---------- pena ----------
  let REK = null, ALFA = 1, ZON = null, LAPIS = '', KIRAAN = new Map(); const LABEL = new Map();
  // kotak pada skrin (unit 540x960) bagi satu kotak tempatan, ikut kedudukan sebenar semasa dilukis
  // kunci tetap bagi satu label dalam babaknya (teks + giliran dilukis), dan kedudukan selepas pembetulan zon
  const label = (p, s, x, y) => { const a = `${LAPIS === 'lama' ? 'L' : ''}${p.babak}|${s}`, n = (KIRAAN.get(a) || 0) + 1; KIRAAN.set(a, n); const kunci = `${p.babak}|${s}|${n}`, q = LABEL.get(kunci); if (!q) return [kunci, x, y, 1]; const M = G.getTransform(), d = M.a * M.d - M.b * M.c || 1, X = q[0] * S, Y = q[1] * S; return [kunci, x + (M.d * X - M.c * Y) / d, y + (M.a * Y - M.b * X) / d, q[2]]; };
  const skrin = (x0, y0, x1, y1) => { const M = G.getTransform(), q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => [(M.a * x + M.c * y + M.e) / S, (M.b * x + M.d * y + M.f) / S]), a = q.map(z => z[0]), b = q.map(z => z[1]); return { x0: Math.min(...a), x1: Math.max(...a), y0: Math.min(...b), y1: Math.max(...b) }; };
  const catatZon = (jenis, s, ...k) => { if (ZON && ALFA > .2) ZON.push({ jenis, s, lapis: LAPIS, ...skrin(...k) }); return ZON?.at(-1); };
  const kotakTeks = (jenis, s, str, kunci) => { if (!ZON || !str) return; const q = G.measureText(str); const r = ALFA > .2 && catatZon(jenis, s, -q.actualBoundingBoxLeft, -q.actualBoundingBoxAscent, q.actualBoundingBoxRight, q.actualBoundingBoxDescent); if (r) r.kunci = kunci; };
  const HAD = new Map(), hadLaluan = d => { const bl = /^M(\S+),(\S+) A(\S+),(\S+) 0 1 1 (\S+),\S+ A\S+ 0 1 1 \S+ Z$/.exec(d); if (bl) { const [, x0, y, , ry, x1] = bl.map(Number); return [x0, y - ry, x1, y + ry]; } /* bulatan: terus, tanpa cache */ if (!HAD.has(d) && /^[MLQCZ\d\s,.e-]+$/.test(d)) { const n = d.match(/-?\d*\.?\d+(?:e-?\d+)?/g).map(Number), x = n.filter((_, i) => i % 2 === 0), y = n.filter((_, i) => i % 2); HAD.set(d, [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]); } // garis lurus dan lengkung: titik kawalan sudah tepat
    if (!HAD.has(d)) { const q = ukur(d), x = [], y = []; for (let i = 0; i <= 48; i++) { const z = q.e.getPointAtLength(q.L * i / 48); x.push(z.x); y.push(z.y); } HAD.set(d, [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]); } return HAD.get(d); };
  function pena(b, t, kosong) {
    const p = { t, lama: b.z - b.a, W, H, P, c, gaul, camp, dua, licin, lompat, jepit, bul, kot, bintang, rng, thumb: !!b.thumb, pi: Math.PI };
    const m = p.m = s => s == null ? 0 : typeof s === 'number' ? s : cari(s, b.a, b.z) - b.a;
    p.k = (mula, lama = .45, e = licin) => e(jepit((t - m(mula)) / lama));
    p.ayun = (laju = 1, fasa = 0) => Math.sin((b.a + t) * laju * 2 * Math.PI + fasa);
    p.aras = ks => { let v = ks[0]; for (const [a, n, l] of ks.slice(1)) v = camp(v, n, p.k(a, l ?? .9, dua)); return v; };
    p.kira = (a, z, mula, lama = .8) => Math.round(camp(a, z, p.k(mula, lama)));
    const catat = (o, x = {}) => { if (REK && !o.senyap) REK.push({ jenis: 'benda', pada: m(o.pada), hilang: o.hilang != null ? m(o.hilang) : 1e9, ...x }); };
    // jalankan fn dengan alih/skala/putar + cara masuk
    const kump = p.kump = (o, fn) => {
      catat(o); const u = o.pada == null ? 1 : jepit((t - m(o.pada)) / (o.lama ?? .42)), h = o.hilang != null ? 1 - jepit((t - m(o.hilang)) / .25) : 1; if (u <= 0 || h <= 0) return;
      const cara = o.cara || 'pop', lama = ALFA, e = licin(u); let dx = 0, dy = 0, z = 1, r = 0, a = h * (o.alfa ?? 1);
      if (u < 1) { if (cara === 'pop') { z = Math.max(.01, lompat(u)); a *= jepit(u * 5); } else if (cara === 'naik') { dy = 70 * (1 - lompat(u)); a *= jepit(u * 3); } else if (cara === 'turun') { dy = -(o.dari ?? 160) * (1 - Math.min(1, u * u * 1.7)); a *= jepit(u * 5); } else if (cara === 'kiri') { dx = -(o.dari ?? 420) * (1 - e); } else if (cara === 'kanan') { dx = (o.dari ?? 420) * (1 - e); } else if (cara === 'pusing') { r = -100 * (1 - e); z = Math.max(.01, e); a *= e; } else a *= e; }
      if (h < 1 && o.keluar !== 'pudar') z *= camp(.8, 1, h);
      G.save(); ALFA *= a; G.translate((o.x || 0) + dx, (o.y || 0) + dy); if (o.rot || r) G.rotate(((o.rot || 0) + r) * Math.PI / 180); const s = (o.s ?? 1) * z; G.scale(s * (o.sx ?? 1) * (o.balik ? -1 : 1), s * (o.sy ?? 1)); try { fn(p); } finally { G.restore(); ALFA = lama; }
    };
    const mentah = (path, isi, garis, tebal, o) => { // satu bentuk, ikut gaya
      const g = g0, skala = Math.hypot(G.getTransform().a, G.getTransform().b) / S, by = o.bayang !== false && g.bayang && (isi || o.bayang) ? g.bayang : null; G.globalAlpha = ALFA * (o.isiAlfa ?? 1); let fi = c(isi), st = c(garis);
      if (g.gelap && !o.nyala) { const T = x => x && gaul(x, P.dakwat, g.gelap); fi = T(fi); st = T(st); }
      if (fi) {
        if (g.neon && !o.nyala) { G.fillStyle = gaul(DASAR, fi, .2); G.fill(path); if (!o.tanpaGaris) { G.save(); G.shadowColor = fi; G.shadowBlur = 13 * S; G.strokeStyle = gaul(fi, '#ffffff', .22); G.lineWidth = 2.6 / Math.max(.4, skala); G.lineJoin = 'round'; G.stroke(path); G.restore(); } }
        else {
          if (g.tinggi && o.tebalBawah !== false && !o.dalam) { G.save(); G.translate(0, g.tinggi / Math.max(.5, skala)); G.fillStyle = gaul(fi, '#000000', .34); G.fill(path); G.restore(); }
          G.save(); if (by && !o.dalam) { G.shadowColor = `rgba(20,18,30,${by[3] * ALFA})`; G.shadowOffsetX = by[0] * S; G.shadowOffsetY = by[1] * S; G.shadowBlur = by[2] * S; }
          if (g.tipis && !o.nyala) { G.fillStyle = gaul(DASAR, fi, .3); } else G.fillStyle = fi; if (g.lari && !o.dalam) { G.save(); G.translate(g.lari / Math.max(.5, skala), g.lari / Math.max(.5, skala)); G.fillStyle = gaul(fi, P.dakwat, .55); G.fill(path); G.restore(); } G.fill(path); G.restore();
          if (g.titik && !o.dalam && terangnya(fi) > .08) { G.save(); G.globalAlpha *= .1; G.clip(path); G.scale(1 / Math.max(.3, skala), 1 / Math.max(.3, skala)); G.fillStyle = TITIK; G.fillRect(-900, -900, 1800, 1800); G.restore(); }
        }
        if (g.garis && !st && !o.tanpaGaris) { G.strokeStyle = c(g.garis); G.lineWidth = (o.tebalGaris ?? g.tebal) / Math.max(.45, skala); G.lineJoin = 'round'; if (!(g.luar && o.dalam)) { if (g.luar) { G.save(); G.stroke(path); G.restore(); G.fillStyle = fi; G.fill(path); } else G.stroke(path); } }
      }
      if (st) { G.save(); if (g.neon) { G.shadowColor = st; G.shadowBlur = 12 * S; st = gaul(st, '#ffffff', .2); } G.strokeStyle = st; G.lineWidth = tebal ?? 4; G.lineCap = G.lineJoin = 'round'; if (o.putus) G.setLineDash(o.putus === true ? [12, 11] : o.putus); if (o.jalan) G.lineDashOffset = -o.jalan; if (o.u != null && o.u < 1 && !o.putus) { G.setLineDash([o.L * o.u, o.L + 9]); } G.stroke(path); G.restore(); }
      G.globalAlpha = 1;
    };
    // bentuk bebas. isi/garis = warna; cara 'lukis' = garis dilukis dahulu
    p.bentuk = (d, o = {}) => { const q = ukur(d), luk = o.cara === 'lukis' || (!o.isi && !o.cara); if (luk && o.pada != null) { const u = dua(jepit((t - m(o.pada)) / (o.lama ?? .5))); catat(o); if (u <= 0) return; kump({ ...o, pada: null, senyap: 1 }, () => { if (o.isi && u > .6) { const a = ALFA; ALFA *= (u - .6) / .4; mentah(q.p, o.isi, null, 0, o); ALFA = a; } if (o.putus && u < 1) { /* garisan putus: potong ikut kemajuan */ const n = 40; let s = ''; for (let i = 0; i <= n * u; i++) { const z = q.e.getPointAtLength(q.L * i / n); s += (i ? 'L' : 'M') + z.x.toFixed(1) + ',' + z.y.toFixed(1); } if (s.length > 12) mentah(new Path2D(s), null, o.garis || 'dakwat', o.tebal, o); } else mentah(q.p, null, o.garis || 'dakwat', o.tebal, { ...o, u, L: q.L }); }); } else kump(o, () => { mentah(q.p, o.isi, o.garis, o.tebal, o); if (ZON) catatZon('bentuk', '', ...hadLaluan(d)); }); };
    p.bulat = (x, y, r, o = {}) => p.bentuk(bul(0, 0, r, o.ry ?? r), { isi: o.garis ? null : 'a', cara: 'pop', ...o, x, y });
    p.kotak = (x, y, w, h, o = {}) => p.bentuk(kot(-w / 2, -h / 2, w, h, o.bucu ?? 0), { isi: o.garis ? null : 'a', cara: 'pop', ...o, x, y });
    p.poli = (pts, o = {}) => p.bentuk('M' + pts.map(z => z.map(v => (+v).toFixed(1)).join(',')).join(' L') + (o.buka ? '' : ' Z'), { isi: o.garis ? null : 'a', cara: 'pudar', ...o });
    p.garis = (x1, y1, x2, y2, o = {}) => p.bentuk(`M0,0 L${(x2 - x1).toFixed(1)},${(y2 - y1).toFixed(1)}`, { garis: o.warna || 'dakwat', ...o, x: x1, y: y1 });
    p.benda = (n, x, y, s = 1, o = {}) => { const B = BENDA[n] || cfg.benda?.[n]; if (!B) return beri(`benda "${n}" tiada`); kump({ ...o, x, y, s }, () => { if (ZON) { const k = B.map(z => hadLaluan(z[0])); catatZon('benda', n, ...[0, 1].map(i => Math.min(...k.map(z => z[i]))), ...[2, 3].map(i => Math.max(...k.map(z => z[i])))); } B.forEach(([d, w, q = {}], i) => { const ganti = o.warna && { a: o.warna, b: o.warna, ...(typeof o.warna === 'object' ? o.warna : {}) }, W2 = z => { if (!z || !ganti) return z; const e = /^([a-z]+)([+-]\d+)?$/i.exec(z), g = e && (typeof o.warna === 'object' ? o.warna[e[1]] : ganti[e[1]]); return g ? (g[0] === '#' ? g : g.replace(/[+-]\d+$/, '') + (e[2] || '')) : z; }; mentah(ukur(d).p, W2(w), W2(q.garis), q.tebal, { nyala: o.nyala, dalam: i > 0 && !q.garis, bayang: i > 0 ? false : undefined }); }); }); };
    // tiba satu demi satu: p.banyak(n, i => [x,y], (i,x,y,pada) => ...)
    p.banyak = (n, letak, fn, pada = 0, jarak = .06) => { const m0 = m(pada); for (let i = 0; i < n; i++) { const [x, y] = letak(i); fn(i, x, y, m0 + i * jarak); } };
    p.duit = (x, y, s = 1, o = {}) => { p.benda(o.nilai ? 'notkosong' : 'not', x, y, s, o); if (o.nilai) p.teks(o.nilai, x, y + 8 * s, { fon: 'biasa', saiz: 25 * s, warna: g0.neon || g0.tipis ? 'terang' : '#1B4A30', ...o, cara: 'pudar', s: 1, ikon: 1, rot: o.rot }); };
    p.syiling = (x, y, r = 16, o = {}) => { p.benda('syiling', x, y, r / 40, o); p.teks(o.nilai ?? 'RM', x, y + r * .3, { fon: 'biasa', saiz: r * .85, warna: g0.neon || g0.tipis ? 'kuning' : 'coklat-30', ...o, s: 1, cara: 'pudar', ikon: 1 }); };
    p.silang = (x, y, r = 24, o = {}) => { for (const q of [0, 1]) p.bentuk(q ? `M${r},${-r} L${-r},${r}` : `M${-r},${-r} L${r},${r}`, { garis: 'merah', tebal: r * .36, lama: .2, ...o, nyala: 1, cara: 'lukis', x, y, pada: m(o.pada) + q * .14 }); };
    p.betul = (x, y, r = 22, o = {}) => p.bentuk(`M${-r},0 L${-r * .25},${r * .7} L${r},${-r * .8}`, { garis: 'hijau', tebal: r * .36, lama: .3, ...o, nyala: 1, cara: 'lukis', x, y });
    p.panah = (x1, y1, x2, y2, o = {}) => { const l = o.lengkung || 0, mx = (x1 + x2) / 2 - (y2 - y1) * l, my = (y1 + y2) / 2 + (x2 - x1) * l, w = o.warna || 'a', tb = o.tebal ?? 7, la = o.lama ?? .4, a = Math.atan2(y2 - my, x2 - mx), h = tb * 2; const ex = x2 - Math.cos(a) * h * .9, ey = y2 - Math.sin(a) * h * .9;
      p.bentuk(`M0,0 Q${(mx - x1).toFixed(1)},${(my - y1).toFixed(1)} ${(ex - x1).toFixed(1)},${(ey - y1).toFixed(1)}`, { garis: w, tebal: tb, lama: la, ...o, warna: null, nyala: 1, pada: m(o.pada), cara: 'lukis', x: x1, y: y1 }); p.bentuk(`M0,0 L${-h * 1.35},${-h * .85} L${-h * 1.35},${h * .85} Z`, { isi: w, ...o, warna: null, putus: null, nyala: 1, cara: 'pop', x: x2, y: y2, rot: a * 180 / Math.PI, pada: m(o.pada) + la * .75, lama: .2 }); };
    p.ikut = (d, k) => { const q = ukur(d), z = q.e.getPointAtLength(q.L * jepit(k)), z2 = q.e.getPointAtLength(Math.min(q.L, q.L * jepit(k) + 1)), z1 = q.e.getPointAtLength(Math.max(0, q.L * jepit(k) - 1)); return [z.x, z.y, Math.atan2(z2.y - z1.y, z2.x - z1.x) * 180 / Math.PI]; };
    p.cahaya = (x, y, r, o = {}) => { catat(o); const u = p.k(o.pada, .5) * (o.hilang != null ? 1 - p.k(o.hilang, .25) : 1) * (o.alfa ?? 1); if (u <= 0) return; const w = c(o.warna || 'kuning'), gg = G.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, w); gg.addColorStop(.35, w + '88'); gg.addColorStop(1, w + '00'); G.save(); G.globalAlpha = jepit(u * (o.kuat ?? .5) * (1 + .1 * Math.sin((b.a + t) * 3))); G.fillStyle = gg; G.fillRect(x - r, y - r, 2 * r, 2 * r); G.restore(); };
    p.air = (x1, x2, y, y2, o = {}) => { const n = 26, a = o.alun ?? 5; let s = ''; for (let i = 0; i <= n; i++) s += `${i ? 'L' : 'M'}${camp(x1, x2, i / n).toFixed(1)},${(y + Math.sin(i * .9 + (b.a + t) * 2.6) * a).toFixed(1)} `; const q = new Path2D(s + `L${x2},${y2} L${x1},${y2} Z`); kump({ ...o, cara: 'pudar' }, () => mentah(q, o.isi || 'air', null, 0, { ...o, bayang: false, tebalBawah: false, tanpaGaris: o.tanpaGaris ?? true })); };
    // isometrik: 1 petak = u unit; x ke kanan bawah, y ke kiri bawah, z ke atas
    p.isoPusat = [270, 330, 30]; p.iso = (x, y, z = 0) => { const [ox, oy, u] = p.isoPusat; return [ox + (x - y) * u * .866, oy + (x + y) * u * .5 - z * u]; };
    p.blok = (x, y, z, w, d, h, warna = 'a', o = {}) => { if (h <= 0) return; const I = (a, b2, c2) => p.iso(a, b2, c2), f = (pts, w2) => mentah(new Path2D('M' + pts.map(q => q.map(v => v.toFixed(1)).join(',')).join('L') + 'Z'), w2, null, 0, { ...o, dalam: 1, bayang: false }); const ws = c(warna); kump({ cara: 'naik', ...o, x: 0, y: 0 }, () => { f([I(x, y + d, z), I(x + w, y + d, z), I(x + w, y + d, z + h), I(x, y + d, z + h)], o.nyala ? ws : gaul(ws, '#000000', .1)); f([I(x + w, y, z), I(x + w, y + d, z), I(x + w, y + d, z + h), I(x + w, y, z + h)], gaul(ws, '#000000', .27)); f([I(x, y, z + h), I(x + w, y, z + h), I(x + w, y + d, z + h), I(x, y + d, z + h)], gaul(ws, '#ffffff', .2));
      if (o.tingkap) { const tw = o.tingkap === true ? c('kuning+25') : c(o.tingkap); for (let r = 0; r < Math.floor(h / .8); r++) { const zz = z + .35 + r * .8; for (let i = 0; i < Math.floor(w / .6); i++) { const xx = x + .2 + i * .6; f([I(xx, y + d, zz), I(xx + .32, y + d, zz), I(xx + .32, y + d, zz + .4), I(xx, y + d, zz + .4)], tw); } for (let i = 0; i < Math.floor(d / .6); i++) { const yy = y + .2 + i * .6; f([I(x + w, yy, zz), I(x + w, yy + .32, zz), I(x + w, yy + .32, zz + .4), I(x + w, yy, zz + .4)], gaul(tw, '#000000', .16)); } } }
      if (o.bumbung) { const bw = c(o.bumbung), q = I(x + w / 2, y + d / 2, z + h + .8), e = .15, A1 = I(x - e, y + d + e, z + h), B1 = I(x + w + e, y + d + e, z + h), C1 = I(x + w + e, y - e, z + h); f([A1, B1, q], bw); f([B1, C1, q], gaul(bw, '#000000', .22)); } }); };
    p.jubin = (x, y, w, d, warna = 'hijau', o = {}) => p.poli([p.iso(x, y), p.iso(x + w, y), p.iso(x + w, y + d), p.iso(x, y + d)], { isi: warna, bayang: false, tebalBawah: false, ...o });
    p.teks = (s, x, y, o = {}) => {
      s = String(s); let kunci, kc = 1; if (!o.atas && !o.ikon) [kunci, x, y, kc] = label(p, s, x, y); const z = (o.saiz ?? 28) * kc, ff = o.fon === 'biasa' ? 'Biasa' : o.fon === 'tajuk' ? 'Tajuk' : 'Tulis', al = o.sauh || 'center'; G.save(); G.font = `${ff === 'Biasa' ? 800 : 400} ${z}px ${ff}`; const lb = G.measureText(s).width; G.restore();
      if (REK && !o.ikon) { const M = G.getTransform(), k = M.a / S, X = (M.a * x + M.c * y + M.e) / S, Y = (M.b * x + M.d * y + M.f) / S, x0 = al === 'center' ? X - lb * k / 2 : al === 'right' ? X - lb * k : X; catat(o, { jenis: 'teks', s, x0, x1: x0 + lb * k, y0: Y - z * k * .78, y1: Y + z * k * .12, z: z * k, atas: o.atas }); }
      kump({ cara: 'pop', ...o, x, y, senyap: 1 }, () => { let str = o.cara === 'taip' ? s.slice(0, Math.ceil(s.length * jepit((t - m(o.pada)) / (s.length * .04)))) : s; G.font = `${ff === 'Biasa' ? 800 : 400} ${z}px ${ff}`; G.textAlign = al; G.textBaseline = 'alphabetic'; G.globalAlpha = ALFA; const w = c(o.warna || (g0.gelap && !GELAPLATAR ? 'dakwat' : 'dakwat'));
        const lg = o.luar === undefined ? null : c(o.luar); if (lg) { G.strokeStyle = lg; G.lineWidth = z * .2; G.lineJoin = 'round'; G.strokeText(str, 0, 0); } if (g0.neon) { G.shadowColor = w; G.shadowBlur = z * .35 * S; } G.fillStyle = w; G.fillText(str, 0, 0); G.globalAlpha = 1; kotakTeks(o.atas ? 'tajuk' : o.ikon ? 'ikon' : 'teks', s, str, kunci); });
    };
    p.harga = (s, x, y, o = {}) => { let kunci, kc; [kunci, x, y, kc] = label(p, s, x, y); const z = (o.saiz ?? 34) * kc; G.save(); G.font = `400 ${z}px Tajuk`; const lb = G.measureText(s).width; G.restore(); kump({ cara: 'pop', ...o, x, y }, () => { mentah(ukur(`M${(-lb / 2 - z * .9).toFixed(0)},0 L${(-lb / 2 - z * .3).toFixed(0)},${(-z * .75).toFixed(0)} L${(lb / 2 + z * .4).toFixed(0)},${(-z * .75).toFixed(0)} L${(lb / 2 + z * .4).toFixed(0)},${(z * .75).toFixed(0)} L${(-lb / 2 - z * .3).toFixed(0)},${(z * .75).toFixed(0)} Z`).p, o.isi || 'kuning', null, 0, { nyala: 1 }); mentah(ukur(bul(-lb / 2 - z * .42, 0, z * .11)).p, 'latar', null, 0, { nyala: 1, dalam: 1, bayang: false }); G.font = `400 ${z}px Tajuk`; G.textAlign = 'center'; G.globalAlpha = ALFA; G.fillStyle = kontras(c(o.isi || 'kuning'), '#22252E') > 4 ? '#22252E' : '#FFFFFF'; G.fillText(s, z * .04, z * .37); G.globalAlpha = 1; const r = ALFA > .2 && catatZon('harga', s, -lb / 2, -z * .5, lb / 2, z * .42); if (r) r.kunci = kunci; }); };
    // watak: kaki di (x,y), tinggi ±190. lengan [atas, bawah] darjah: 0 ke bawah, 90 ke sisi, 180 ke atas
    p.orang = (x, y, o = {}) => {
      const R = {}, T = b.a + t, naf = Math.sin(T * 2.2 + x) * 1.1, ks = o.kulit?.[0] === '#' ? o.kulit : KULIT[o.kulit ?? 1], baju = o.baju || 'a', sel = o.seluar || 'b-20', kasut = o.kasut || 'gelap', dk = o.duduk, pg = -72, bh = -122 + naf, s = o.s ?? 1, aw = o.warnaAlat || 'kuning';
      const lg = (d, w, tb, q = {}) => { if (g0.tipis || g0.neon) { mentah(ukur2(d), null, g0.neon ? w : 'dakwat', tb + 1, q); G.save(); G.globalAlpha = ALFA; G.strokeStyle = gaul(DASAR, c(w), g0.neon ? .2 : .3); G.lineWidth = tb - 4; G.lineCap = G.lineJoin = 'round'; G.stroke(ukur2(d)); G.restore(); return; } if (g0.garis === 'dakwat') mentah(ukur2(d), null, 'dakwat', tb + 5, q); mentah(ukur2(d), null, w, tb, q); }, bt = (d, w, q = {}) => mentah(ukur2(d), w, null, 0, { nyala: o.nyala, ...q }), ukur2 = d => new Path2D(d);
      kump({ cara: 'naik', ...o, x, y, s, balik: o.arah === -1 }, () => {
        const st = o.jalan != null ? Math.sin(o.jalan * 2 * Math.PI) * 24 : 13, a2 = o.jalan != null ? Math.max(0, Math.cos(o.jalan * 2 * Math.PI)) * 9 : 0;
        const kaki = dk ? [[`M-9,${pg} L22,${pg + 4} L24,-6`, 24], [`M9,${pg} L34,${pg + 4} L36,-6`, 36]] : [[`M-9,${pg} Q${-9 - st * .4},-38 ${-st},${-11 - a2}`, -st, -a2], [`M9,${pg} Q${9 + st * .4},-38 ${st},${-11 - (o.jalan != null ? 9 - a2 : 0) * .6}`, st, 0]];
        for (const [d, fx, fy = 0] of kaki) { lg(d, sel, 17); bt(`M${fx - 9},${fy - 9} L${fx + 5},${fy - 9} Q${fx + 19},${fy - 6} ${fx + 19},${fy} L${fx - 9},${fy} Z`, kasut, { dalam: 1 }); }
        const L2 = (n, q) => { const [a1, a3] = (o[n] || [14, 8]).map(v => v * Math.PI / 180), sx = q * 23, ex = sx + q * Math.sin(a1) * 30, ey = bh + 8 + Math.cos(a1) * 30, hx = ex + q * Math.sin(a3) * 29, hy = ey + Math.cos(a3) * 29; R[n] = [x + (o.arah === -1 ? -1 : 1) * hx * s, y + hy * s]; return [sx, ex, ey, hx, hy]; };
        const lengan = (n, q) => { const [sx, ex, ey, hx, hy] = L2(n, q); lg(`M${sx},${bh + 8} L${ex},${ey} L${hx},${hy}`, o.lengan === 'pendek' ? ks : baju + '', 14); if (o.lengan === 'pendek') lg(`M${sx},${bh + 8} L${camp(sx, ex, .55)},${camp(bh + 8, ey, .55)}`, baju, 16); bt(bul(hx, hy, 8.5), ks, { dalam: 1 }); };
        if (o.belakang) o.belakang(p); lengan('kiri', -1);
        if (o.skirt) bt(`M-20,${pg - 6} L20,${pg - 6} L30,-14 L-30,-14 Z`, sel);
        bt(`M-24,${bh - 4} Q0,${bh - 14} 24,${bh - 4} Q32,${bh + 2} 29,${bh + 20} L24,${pg + 8} L-24,${pg + 8} L-29,${bh + 20} Q-32,${bh + 2} -24,${bh - 4} Z`, baju);
        if (o.apron) bt(`M-15,${bh + 12} L15,${bh + 12} L21,${pg + 20} L-21,${pg + 20} Z`, o.apron === true ? 'terang' : o.apron, { dalam: 1 }); if (o.tali) lg(`M0,${bh - 6} L-4,${bh + 18} L0,${bh + 38} L4,${bh + 18} Z`, o.tali, 4); if (o.jaket) { lg(`M-14,${bh - 4} L-10,${pg + 4} M14,${bh - 4} L10,${pg + 4}`, o.jaket, 7); }
        lengan('kanan', 1);
        G.save(); G.translate(0, bh - 36); G.rotate(((o.senget || 0) + Math.sin(T * 1.3 + x) * 1.5) * Math.PI / 180);
        catatZon('muka', '', -26, -28, 26, 28); lg('M0,18 L0,30', ks, 13); const rb = o.rambut || '#2B211D', al = o.alat;
        if (al === 'tudung') bt('M-32,-6 Q-34,-38 0,-38 Q34,-38 32,-6 Q38,30 26,46 Q0,56 -26,46 Q-38,30 -32,-6 Z', aw); if (o.gaya === 'panjang') bt('M-32,-4 Q-34,-40 0,-40 Q34,-40 32,-4 L34,30 Q26,36 20,26 L-20,26 Q-26,36 -34,30 Z', rb);
        bt(bul(0, 0, 27, 29), ks, { bayang: false }); if (al !== 'tudung') bt(bul(-27, 3, 5) + ' ' + bul(27, 3, 5), ks, { dalam: 1 });
        if (al !== 'tudung' && o.gaya !== 'botak') bt(o.gaya === 'panjang' ? 'M-28,-4 Q-26,-34 0,-34 Q26,-34 28,-4 Q18,-20 -2,-20 Q-20,-18 -28,-4 Z' : o.gaya === 'uban' ? 'M-29,2 Q-32,-24 -18,-27 Q-24,-10 -29,2 Z M29,2 Q32,-24 18,-27 Q24,-10 29,2 Z' : 'M-28,-4 Q-32,-36 4,-36 Q32,-34 28,-4 Q22,-18 8,-18 Q-14,-16 -20,-20 Q-26,-14 -28,-4 Z', rb, { dalam: 1 });
        const A = { songkok: ['M-27,-14 L-24,-42 Q0,-48 24,-42 L27,-14 Q0,-22 -27,-14 Z'], topi: ['M-29,-12 Q-28,-42 0,-42 Q28,-42 29,-12 Z', 'M4,-14 L44,-12 Q44,-6 30,-7 L4,-8 Z'], helmet: ['M-32,-8 Q-32,-44 0,-44 Q32,-44 32,-8 Z', 'M-36,-11 L36,-11 L36,-5 L-36,-5 Z'], chef: ['M-24,-20 L-26,-36 Q-42,-54 -18,-58 Q0,-72 18,-58 Q42,-54 26,-36 L24,-20 Z'], caping: ['M-50,-8 L0,-50 L50,-8 Q0,-20 -50,-8 Z'], tudung: ['M-30,2 Q-30,-32 0,-32 Q30,-32 30,2 Q24,-22 0,-22 Q-24,-22 -30,2 Z'], pegawai: ['M-30,-16 Q-34,-40 0,-44 Q34,-40 30,-16 Z', 'M-28,-17 L28,-17 L32,-8 L-32,-8 Z'], tinggi: ['M-22,-22 L-20,-64 L20,-64 L22,-22 Z', 'M-36,-24 L36,-24 L36,-17 L-36,-17 Z'], lampu: ['M-30,-10 Q-30,-42 0,-42 Q30,-42 30,-10 Z', bul(0, -30, 8)] }[al];
        if (A) A.forEach((d, i) => bt(d, al === 'songkok' ? 'gelap' : al === 'chef' ? 'terang' : i ? (al === 'lampu' ? 'terang' : aw + (/[+-]|#/.test(aw) ? '' : '-20')) : aw, { dalam: 1 }));
        if (!g0.gelap || o.nyala) { const kl = (T * .37 + x * .013) % 1 < .035 ? .15 : 1, ru = ["tenang","gembira","runsing","terkejut","marah"].includes(o.rupa) ? o.rupa : o.rupa ? "runsing" : "tenang", ink = g0.neon ? '#FFFFFF' : '#22222A'; G.globalAlpha = ALFA; G.fillStyle = ink; for (const q of [-1, 1]) { G.beginPath(); G.ellipse(q * 10 + 2, 0, ru === 'terkejut' ? 4.4 : 3.3, (ru === 'terkejut' ? 5.4 : 4.2) * kl, 0, 0, 7); G.fill(); } G.strokeStyle = ink; G.lineWidth = 2.6; G.lineCap = 'round'; const br = { runsing: [-10, -14], terkejut: [-14, -14], gembira: [-11, -11], tenang: [-10, -10], marah: [-13, -7] }[ru]; for (const q of [-1, 1]) { G.beginPath(); G.moveTo(2 + q * 15, br[0] + (ru === 'runsing' ? 3 : 0)); G.lineTo(2 + q * 6, br[1] + (ru === 'runsing' ? 1 : ru === 'marah' ? 3 : 0)); G.stroke(); }
          G.beginPath(); if (ru === 'gembira') { G.arc(2, 9, 8.5, .1, Math.PI - .1); G.closePath(); G.fillStyle = g0.neon ? ink : '#8C2F2B'; G.fill(); } else if (ru === 'terkejut') { G.ellipse(2, 15, 5, 6.5, 0, 0, 7); G.fillStyle = g0.neon ? ink : '#8C2F2B'; G.fill(); } else { if (ru === 'tenang') G.arc(2, 9, 7, .5, Math.PI - .5); else G.arc(2, 21, 7, Math.PI + .5, -.5); G.stroke(); }
          if (o.misai) { G.lineWidth = 5; G.beginPath(); G.moveTo(-8, 9.5); G.quadraticCurveTo(2, 5, 12, 9.5); G.strokeStyle = rb; G.stroke(); } if (o.cermin) { G.lineWidth = 2.2; G.strokeStyle = ink; for (const q of [-1, 1]) { G.beginPath(); G.arc(q * 10 + 2, 0, 8.5, 0, 7); G.stroke(); } } G.globalAlpha = 1; }
        G.restore();
      }); return R.kanan ? { ...R, kepala: [x, y + (bh - 36) * s] } : null;
    };
    return p;
  }
  // ---------- kamera: [x, y, zum] = titik dunia di tengah skrin gambar (270, 440) ----------
  // b.geser [dx, dy, k] = alihan kecil pada skrin supaya label masuk zon selamat bersama objeknya (dikira oleh susunZon)
  const geser = (k, b) => { if (!b.geser) return k; const [dx, dy, q] = b.geser, z = k[2] * q; return [k[0] - dx / z, k[1] - dy / z, z]; };
  const KAM = b => geser(b.kam || [270, 440, 1], b);
  function kamera(i, T) { const n = KAM(BAB[i]), o = KAM(BAB[i - 1] || BAB[i]), k = dua((T - BAB[i].a) / (BAB[i].kamLama ?? .8)), v = n.map((x, j) => camp(o[j], x, k)), b = BAB[i]; if (b.kamAkhir) { const q = dua((T - b.a - .8) / Math.max(.5, b.z - b.a - .8)); const e = geser(b.kamAkhir, b); return v.map((x, j) => camp(x, e[j], q)); } const h = b.hanyut ?? .025; v[2] *= 1 + h * jepit((T - b.a) / (b.z - b.a)); return v; }
  const LTK = { tanda: 112, kanan: 510, tajuk: 168, sari: 700, lebar: 345 }; // garis dasar dan tepi, unit 540x960
  function lukisTajuk(b, p, A) {
    if (!b.tajuk) return; const ff = g0.tajuk, berat = ff === 'Biasa' ? 900 : 400; let z = ff === 'Biasa' ? 46 : 58; G.save(); G.font = `${berat} ${z}px ${ff}`; const lb = G.measureText(b.tajuk).width; if (lb > 440) z *= 440 / lb; if (270 + lb * .5 > 376) z = Math.min(z, ff === 'Biasa' ? 46 : 53); /* beri ruang di bawah nama channel */ G.font = '800 23px Biasa'; const zs = 23 * Math.min(1, 460 / Math.max(1, G.measureText(b.sub || '').width)); G.restore();
    const ke = b === BAB[0] ? -1 : .05, lat = c('latar'), w = b.warnaTajuk || 'dakwat', o = { fon: ff === 'Biasa' ? 'biasa' : 'tajuk', luar: lat, pada: b.tajukPada ?? (ke < 0 ? ke : .22), lama: .3, atas: 1 }; ALFA = A; p.teks(b.tajuk, 270, LTK.tajuk, { ...o, saiz: z, warna: w }); if (b.sub) p.teks(b.sub, 270, LTK.tajuk + 39, { ...o, fon: 'biasa', saiz: zs, warna: 'kunci', pada: b.subPada ?? (b === BAB[0] ? -1 : .35) }); ALFA = 1;
  }
  // ---------- letak teks: satu fail untuk Shorts, Reels dan TikTok (rujukan/enjin.md "Zon selamat") ----------
  // sari kata: paling banyak dua baris, selebar LTK.lebar; ayat panjang disambung pada halaman seterusnya. Baris terakhir sentiasa di aras yang sama sepanjang ayat.
  const lebarKata = (G.save(), G.font = '800 28px Biasa', new Map(KATA.map(x => [x, G.measureText(x.w).width]))); G.restore(); const SP = 8, lebarBaris = ks => ks.reduce((a, x) => a + lebarKata.get(x) + SP, -SP);
  const duaBaris = ks => { if (lebarBaris(ks) <= LTK.lebar) return [ks]; let r = null, w = 1e9; for (let i = 1; i < ks.length; i++) { const z = Math.max(lebarBaris(ks.slice(0, i)), lebarBaris(ks.slice(i))); if (z < w) { w = z; r = [ks.slice(0, i), ks.slice(i)]; } } return w <= LTK.lebar ? r : null; };
  const halaman = ks => { if (ks.length < 2 || duaBaris(ks)) return [ks]; let r = 1, w = 1e9; for (let i = 1; i < ks.length; i++) { const z = Math.abs(lebarBaris(ks.slice(0, i)) - lebarBaris(ks.slice(i))) - (/,$/.test(ks[i - 1].w) ? 90 : 0); if (z < w) { w = z; r = i; } } return [...halaman(ks.slice(0, r)), ...halaman(ks.slice(r))]; };
  CAP.splice(0, CAP.length, ...CAP.flatMap(halaman)); const BRS = CAP.map(k => duaBaris(k) || [k]), AYAT = []; { let n = 0; CAP.forEach((k, i) => { AYAT[i] = n; if (/[.?!]$/.test(k.at(-1).w)) n++; }); } const ARAS = [];
  const kotakCap = (i, y) => { const l = Math.max(...BRS[i].map(lebarBaris)) / 2; return { x0: 270 - l, x1: 270 + l, y0: y - (BRS[i].length - 1) * 37 - 22, y1: y + 7 }; };
  const capPada = T => { let i = 0; CAP.forEach((k, n) => { if (T >= k[0].s - .14) i = n; }); return T > CAP[i].at(-1).e + 1.1 ? -1 : i; };
  function caption(T) {
    const i = capPada(T); if (i < 0) return; const y0 = (ARAS[AYAT[i]] ?? LTK.sari) - (BRS[i].length - 1) * 37, [teks, luar, kunci] = KAPSYEN[i] || [c('dakwat'), c('latar'), c('kunci')];
    G.save(); G.font = '800 28px Biasa'; G.textBaseline = 'alphabetic'; G.lineJoin = 'round';
    BRS[i].forEach((br, r) => { let x = 270 - lebarBaris(br) / 2; if (ZON) catatZon('sari', br.map(q => q.w).join(' '), x, y0 + r * 37 - 22, x + lebarBaris(br), y0 + r * 37 + 7); for (const q of br) { const u = jepit((T - q.s + .06) / .14); G.globalAlpha = 1; G.strokeStyle = luar; G.lineWidth = 10; G.strokeText(q.w, x, y0 + r * 37); G.fillStyle = u > 0 && KUNCI.has(bersih(q.w)) ? kunci : teks; G.globalAlpha = camp(.5, 1, u); G.fillText(q.w, x, y0 + r * 37); x += lebarKata.get(q) + SP; } }); G.restore();
  }
  const KAPSYEN = [];
  // nama channel: cfg menang; jika tiada, baca jenama.json di akar repo (fail PC pengguna). '' = memang tiada jenama
  const channelKonsep = slug => { let v; try { const x = new XMLHttpRequest(); x.open('GET', '/jenama.json', false); x.send(); if (x.status === 200) v = JSON.parse(x.responseText)[slug]; } catch { } if (typeof v !== 'string') console.warn(`tiada nama channel untuk "${slug}": isi jenama.json (SKILL.md bahagian 0)`); return typeof v === 'string' ? v : ''; };
  const JENAMA = (cfg.jenama ?? channelKonsep('ilustrasi-warna')).toUpperCase();
  function jenama() { if (!JENAMA) return; G.save(); G.font = '26px Tajuk'; G.letterSpacing = '4px'; const x = LTK.kanan - (G.measureText(JENAMA).width - 4); G.lineJoin = 'round'; G.strokeStyle = c('latar'); G.lineWidth = 8; G.strokeText(JENAMA, x, LTK.tanda); G.fillStyle = c('kunci'); G.fillText(JENAMA, x, LTK.tanda); if (ZON) { const q = G.measureText(JENAMA); catatZon('tanda', JENAMA, x, LTK.tanda - q.actualBoundingBoxAscent, x + q.width - 4, LTK.tanda); } G.restore(); } // watermark atas kanan (user 23 Dis 2026)
  function lukis(T, paksa) {
    KIRAAN.clear(); T = Math.max(0, T); let i = paksa ?? 0; if (paksa == null) BAB.forEach((b, n) => { if (T >= b.a) i = n; }); const b = BAB[i], A = 1, q = paksa == null ? BAB[i - 1] : null, Q0 = q ? 1 - jepit((T - b.a - .08) / .34) : 0, t = T - b.a, K = kamera(i, T);
    G.setTransform(S, 0, 0, S, 0, 0); G.globalAlpha = 1; G.drawImage(latar, 0, 0, W, H); ALFA = 1;
    const masuk = (px = 1) => { G.save(); const z = camp(1, K[2], px); G.translate(270, 440); G.scale(z, z); G.translate(-camp(270, K[0], px), -camp(440, K[1], px)); };
    const D = { a: 0, z: TOTAL + 1 }, pd = pena(D, T); pd.babak = i + 1; pd.kBab = jepit(t / .6); pd.mula = n => BAB[n - 1]?.a ?? 0;
    LAPIS = 'dunia'; if (cfg.jauh) { masuk(.35); const r = REK; REK = null; cfg.jauh(pd); REK = r; G.restore(); } // latar jauh bergerak perlahan
    if (cfg.dunia) { masuk(); const r = REK; REK = null; cfg.dunia(pd); REK = r; G.restore(); }
    LAPIS = 'lama'; const pq = Q0 > 0 && pena(q, T - q.a); if (pq) { pq.babak = i; masuk(); ALFA = Q0; q.lukis?.(pq); G.restore(); } // babak lama kekal sekejap di bawah babak baharu supaya skrin tidak kosong
    LAPIS = ''; const p = pena(b, t); p.babak = i + 1; masuk(); ALFA = A; b.lukis?.(p); G.restore(); if (pq) { LAPIS = 'lama'; ALFA = Q0; q.depan?.(pq); } LAPIS = 'depan'; ALFA = A; b.depan?.(p); LAPIS = ''; ALFA = 1; if (Q0 > .5 && q.tajuk !== b.tajuk) { LAPIS = 'lama'; lukisTajuk(q, pq, Q0 * 2 - 1); LAPIS = ''; } lukisTajuk(b, p, A);
  }
  const seek = T => { T = jepit(T, 0, TOTAL); lukis(T); jenama(); caption(T); };
  const zon = T => { ZON = []; seek(T); const r = ZON; ZON = null; return r; };
  // ---------- susun ikut zon selamat: gerakkan kamera babak sedikit, kemudian naikkan sari kata satu ayat penuh jika masih menutup muka ----------
  const tindih = (a, b, m = 2) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > m && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > m;
  const litup = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)) / Math.max(1, (b.x1 - b.x0) * (b.y1 - b.y0));
  const MULA = b => b.kamLama ?? .8;
  const HIASAN = /^(awan|pokok|kelapa|pisang|rumput|semak|bintang|bulan|matahari|daun)$/; // hiasan latar: tidak mengubah kamera atau sari kata
  function susunZon() {
    const G0 = G, kecil = document.createElement('canvas'); kecil.width = kecil.height = 4; G = kecil.getContext('2d'); G.setTransform(S, 0, 0, S, 0, 0); // lukis ke kanvas kecil: kedudukan sahaja, tanpa kos piksel
    const ukurPada = (T, i) => { ZON = []; lukis(T, i); const r = ZON; ZON = null; return r; }, tulis = z => z.jenis === 'teks' || z.jenis === 'harga', nampak = z => !HIASAN.test(z.s) && (z.x0 + z.x1) / 2 > 0 && (z.x0 + z.x1) / 2 < W && z.y1 > 0 && z.y0 < 760;
    BAB.forEach((b, i) => { if (b.zon === false) return;
      for (let pusing = 0; pusing < 2; pusing++) {
        const K = [], ada1 = new Map(), masukK = (z, w, sr) => { const kunci = [w, z.x0, z.y0, z.x1, z.y1, sr?.x0 ?? 0, sr?.y0 ?? 0].map(v => Math.round(v / 3)).join(); if (ada1.has(kunci)) ada1.get(kunci)[3]++; else { const q = [z, w, sr, 1]; ada1.set(kunci, q); K.push(q); } }; let nK = 0; for (let T = b.a + (i ? (b.kamLama ?? .8) : 0) + .05; T < Math.min(b.z, TOTAL); T += .35) { const n = capPada(T), sr = n < 0 ? null : kotakCap(n, LTK.sari); for (const z of ukurPada(T, i)) if ((z.lapis === '' || z.lapis === 'dunia') && z.jenis !== 'tajuk' && nampak(z)) { nK++; if (tulis(z) || z.jenis === 'ikon') masukK(z, 0, sr); else if (z.jenis === 'muka') masukK(z, 1, sr); else if (z.jenis === 'benda' && (z.y0 >= 214 || (sr && litup(sr, z) > .25))) masukK(z, 2, sr); else if (z.jenis === 'bentuk' && z.x1 - z.x0 > 26) masukK(z, 3, sr); } }
        const kos = ([dx, dy, k]) => { let jum = 0; const PT = new Map(); for (const [z, w, sr, bil] of K) { let j = 0; const q = { x0: 270 + (z.x0 - 270) * k + dx, x1: 270 + (z.x1 - 270) * k + dx, y0: 440 + (z.y0 - 440) * k + dy, y1: 440 + (z.y1 - 440) * k + dy }, lebih = (v, asal) => Math.max(0, v) + (v > 0 && asal <= 0 ? 4 : 0);
            if (w === 0) { j += 6 * (Math.max(0, 22 - q.x0) + Math.max(0, q.x1 - (q.y1 > 418 ? 448 : 518)) + Math.max(0, 215 - q.y0)); if (sr && q.x1 > sr.x0 - 4 && q.x0 < sr.x1 + 4 && q.y1 > sr.y0 - 4 && q.y0 < sr.y1) j += 6 * (q.y1 - sr.y0 + 4); else if (q.y1 > 723) j += 6 * (q.y1 - 723); PT.set(z.s, Math.max(PT.get(z.s) || 0, j)); j = 0; }
            else if (w === 3) { const lebar3 = z.x1 - z.x0 > 300; let e2 = 0; // latar lebar mesti terus menutup tepi skrin
              if (lebar3 && z.y1 >= 955) e2 = Math.max(e2, 962 - q.y1); if (lebar3 && z.y0 <= 4) e2 = Math.max(e2, q.y0); if (lebar3 && z.x0 <= 2) e2 = Math.max(e2, q.x0); else j += .3 * lebih(2 - q.x0, 2 - z.x0); if (lebar3 && z.x1 >= 538) e2 = Math.max(e2, 540 - q.x1); else j += .3 * lebih(q.x1 - 538, z.x1 - 538); PT.set('', Math.max(PT.get('') || 0, 4 * e2)); }
            else if (w === 1) { j += lebih(12 - q.x0, 12 - z.x0) + lebih(q.x1 - 528, z.x1 - 528) + 3 * lebih(212 - q.y0, 212 - z.y0); if (sr) j += 120 * Math.max(0, litup(sr, q) - .03); if (z.y1 - z.y0 < 140 && z.y1 > 160) PT.set('m', Math.max(PT.get('m') || 0, 3 * Math.max(0, 212 - q.y0))); }
            else { j += .3 * (lebih(4 - q.x0, 4 - z.x0) + lebih(q.x1 - 536, z.x1 - 536) + lebih(210 - q.y0, 210 - z.y0)); if (sr) j += 25 * Math.max(0, litup(sr, q) - .2); } jum += j * bil; }
          return jum / Math.max(1, nK) * 30 + [...PT.values()].reduce((a, v) => a + v, 0) * .12 + (Math.abs(dx) + Math.abs(dy)) * .035 + (1 - k) * 45; };
        let r = [0, 0, 1], v = kos(r); if (v < .02) break; const k0 = .74 / (b.geser?.[2] ?? 1); for (const k of [1, .95, .9, .85]) if (k >= k0) for (let dy = -56; dy <= 28; dy += 14) for (let dx = -72; dx <= 72; dx += 12) { const q = [dx, dy, k], y = kos(q); if (y < v - 1e-6) { v = y; r = q; } } for (const l of [6, 3, 1]) for (let ada = true; ada;) { ada = false; for (const d of [[l, 0], [-l, 0], [0, l], [0, -l], [0, 0, l / 200], [0, 0, -l / 200]]) { const q = [r[0] + d[0], r[1] + d[1], Math.max(k0, Math.min(1, r[2] + (d[2] || 0)))], y = kos(q); if (y < v - 1e-6) { v = y; r = q; ada = true; } } }
        if (!r[0] && !r[1] && r[2] === 1) break; const [a, c2, e] = b.geser || [0, 0, 1]; b.geser = [a * r[2] + r[0], c2 * r[2] + r[1], e * r[2]];
      } });
    // baki kecil selepas kamera: alihan tetap bagi satu label sepanjang babaknya; dikecilkan hanya jika lebih lebar daripada zon
    BAB.forEach((b, i) => { if (b.zon === false) return; const L = new Map(); for (let T = b.a + (i ? MULA(b) : 0) + .05; T < Math.min(b.z, TOTAL); T += .2) for (const z of ukurPada(T, i)) if (tulis(z) && z.lapis !== 'lama' && z.kunci && nampak(z)) { if (!L.has(z.kunci)) L.set(z.kunci, []); L.get(z.kunci).push(z); }
      for (const [k, zs] of L) { // kedudukan rehat = median; label yang sentiasa bergerak merentas skrin tidak dialih, kerana ia akan terpisah daripada objeknya
        const tengah = zs.map(z => (z.x0 + z.x1) / 2).sort((a, c2) => a - c2)[zs.length >> 1], R = zs.filter(z => Math.abs((z.x0 + z.x1) / 2 - tengah) < 12); if (R.length < zs.length * .5) continue;
        const q = { x0: Math.min(...R.map(z => z.x0)), x1: Math.max(...R.map(z => z.x1)), y0: Math.min(...R.map(z => z.y0)), y1: Math.max(...R.map(z => z.y1)) }; const naik = q.y1 > 418 && q.y1 < 457 && q.x1 > 448 && q.x1 <= 518 /* hanya tersentuh lajur butang: naikkan sedikit, jangan tolak ke tepi */, kanan = q.y1 > 418 && !naik ? 448 : 518, dy = naik ? 418 - q.y1 : q.y0 < 91 ? 91 - q.y0 : q.y1 > 723 ? 723 - q.y1 : 0, c4 = (q.x0 + q.x1) / 2, h = (q.x1 - q.x0) / 2, lebih = Math.max(0, c4 + h - kanan, 22 - c4 + h); if (!lebih && !dy) continue;
        const kc2 = Math.min(1, Math.max(.74, (h - Math.max(0, lebih - 10)) / h), (kanan - 22) / 2 / h), h2 = h * kc2, dx = Math.min(0, kanan - c4 - h2) || Math.max(0, 22 - c4 + h2); if (Math.abs(dx) < 60 && Math.abs(dy) < 40) LABEL.set(k, [dx, dy, kc2]); } });
    const nA = AYAT.at(-1) + 1; for (let n = 0; n < nA; n++) { const hal = CAP.map((k, i) => i).filter(i => AYAT[i] === n), sampel = []; for (const i of hal) for (let T = CAP[i][0].s - .1, hujung = Math.min(TOTAL, CAP[i + 1] ? CAP[i + 1][0].s - .16 : CAP[i].at(-1).e + 1, CAP[i].at(-1).e + 1.05); T < hujung; T += .3) sampel.push([i, ukurPada(T).filter(z => z.lapis !== 'lama' && nampak(z) && (z.jenis === 'muka' || z.jenis === 'benda' || tulis(z)))]);
      const kos = y => sampel.reduce((a, [i, zs]) => { const q = kotakCap(i, y); return a + zs.reduce((s2, z) => s2 + (z.jenis === 'muka' ? 6 * Math.max(0, litup(q, z) - .04) : z.jenis === 'benda' ? (y === LTK.sari ? Math.max(0, litup(q, z) - .5) : 1.5 * Math.max(0, litup(q, z) - .08)) : tindih(q, z) ? 2 : 0), 0); }, 0) / Math.max(1, sampel.length);
      let y = LTK.sari, v = kos(y); if (v > .1) for (let c3 = 690; c3 >= 440; c3 -= 10) { const k = kos(c3) + (LTK.sari - c3) * .002; if (k < v - .08) { v = k; y = c3; } } ARAS[n] = y; }
    G = G0;
  }
  { const m0 = performance.now(); if (W === 540 && cfg.zon !== false) susunZon(); window.__zonMs = Math.round(performance.now() - m0); }
  // warna sari kata ikut latar sebenar di bawahnya (sampel sekali bagi setiap baris, jadi hasil sama dalam semua bahagian render)
  { const m = document.createElement('canvas'); m.width = 14; m.height = 3; const q = m.getContext('2d', { willReadFrequently: true });
    CAP.forEach((k, i) => { lukis((k[0].s + k.at(-1).e) / 2); const kq = kotakCap(i, ARAS[AYAT[i]] ?? LTK.sari); q.drawImage(utama, kq.x0 * S, kq.y0 * S, (kq.x1 - kq.x0) * S, (kq.y1 - kq.y0) * S, 0, 0, 14, 3); const d = q.getImageData(0, 0, 14, 3).data; let a = [0, 0, 0]; for (let j = 0; j < d.length; j += 4) a = a.map((v, n) => v + d[j + n]); const h = '#' + a.map(v => Math.round(v / (d.length / 4)).toString(16).padStart(2, '0')).join(''), dk = c('dakwat'); if (kontras(dk, h) >= 4.5) { const lu = gaul(h, terangnya(dk) < terangnya(h) ? '#FFFFFF' : '#000000', .4); KAPSYEN[i] = [dk, lu, [c('kunci'), P.a, P.b].filter(Boolean).find(x => kontras(x, lu) >= 3.6) || dk]; return; }
      const cerah = terangnya(h) > .2, teks = cerah ? '#1E2230' : '#FFFFFF', luar = cerah ? '#FFFFFF' : gaul(h, '#000000', .55), kn = [c('kunci'), P.kuning, P.a, P.b].filter(Boolean).find(x => kontras(x, luar) >= 5 && kontras(x, h) >= 3) || (cerah ? '#A3201A' : '#FFD34E'); KAPSYEN[i] = [teks, luar, kn]; }); }
  // ---------- semakan automatik ----------
  if (kontras(c('dakwat'), DASAR) < 5) beri(`tulisan "dakwat" kurang jelas atas latar (${kontras(c('dakwat'), DASAR).toFixed(1)}, min 5)`); if (kontras(c('kunci'), DASAR) < 3) beri(`warna "kunci" kurang jelas atas latar (${kontras(c('kunci'), DASAR).toFixed(1)}, min 3)`);
  BAB.forEach((b, i) => { REK = []; const T = Math.min(b.z, TOTAL) - .3; lukis(T, i); const r = REK; REK = null; const nama = b.tajuk || 'babak ' + (i + 1), pj = Math.min(b.z, TOTAL) - b.a, ada = r.filter(x => x.jenis === 'teks' && x.hilang > T - b.a);
    for (const x of ada) { if (x.x0 < 20 || x.x1 > W - 20) beri(`[${nama}] "${x.s}" keluar tepi`); if (x.z < 19) beri(`[${nama}] "${x.s}" terlalu kecil (${x.z.toFixed(0)}, min 19)`); if (x.y1 > 668 && x.y0 < 760) beri(`[${nama}] "${x.s}" masuk zon caption`); if (!x.atas && x.y0 < 216) beri(`[${nama}] "${x.s}" masuk zon tajuk`); }
    ada.forEach((x, n) => ada.slice(n + 1).forEach(y => { if (Math.min(x.x1, y.x1) - Math.max(x.x0, y.x0) > 3 && Math.min(x.y1, y.y1) - Math.max(x.y0, y.y0) > 3) beri(`[${nama}] "${x.s}" bertindih dengan "${y.s}"`); })); if (ada.length > 6) beri(`[${nama}] ${ada.length} tulisan; kurangkan`);
    let l = 0; for (const x of [...new Set(r.map(x => x.pada))].sort((a, z) => a - z).concat(pj)) { if (x - l > 3) beri(`[${nama}] tiada benda baharu ${l.toFixed(1)}–${x.toFixed(1)} s`); l = Math.max(l, x); } });
  if (DRAF.length) document.title = 'DRAF (masa anggaran) · ' + document.title;
  window.ZOMEO = { TOTAL, START, ORDER, seek, zon, ARAS, BAB, KATA, DRAF, amaran };
  window.ZOMEO_THUMB = () => { const h = cfg.thumb || {}, b = BAB[h.babak ?? 0], T = h.masa ?? (h.pada ? cari(h.pada, b.a, b.z) : Math.min(b.z, TOTAL) - .3); for (const k of ['tajuk', 'sub']) if (h[k]) b[k] = h[k]; lukis(T, h.babak ?? 0); jenama(); };
  seek(+(Q.get('t') || 0)); window.__ready = true; if (THUMB) window.__thumb = true;
  // ---------- pemain pratonton ----------
  if (!RENDER) {
    const bar = document.createElement('div'); bar.id = 'bar'; bar.innerHTML = `<button id="main">▶ Main</button><input id="gelung" type="range" min="0" max="${TOTAL}" step="0.01" value="0"><span id="jam"></span><div id="bab"></div>`; document.body.appendChild(bar);
    const $ = s => bar.querySelector(s), audio = ORDER.map(k => { const a = new Audio(`../assets/vo/${k}.mp3`); a.preload = 'auto'; return [k, a]; }); let jalan = false, t0 = 0, T = +(Q.get('t') || 0);
    const set = x => { T = jepit(x, 0, TOTAL); seek(T); $('#gelung').value = T; $('#jam').textContent = `${T.toFixed(2)} / ${TOTAL.toFixed(1)} s${DRAF.length ? ' · masa anggaran, VO belum ada' : ''}`; }, henti = () => { jalan = false; audio.forEach(([, a]) => a.pause()); $('#main').textContent = '▶ Main'; }, mula = () => { if (T >= TOTAL - .05) T = 0; jalan = true; t0 = performance.now() - T * 1000; $('#main').textContent = '❚❚ Henti'; requestAnimationFrame(g); };
    const g = () => { if (!jalan) return; const x = (performance.now() - t0) / 1000; audio.forEach(([k, a]) => { const u = x - START[k]; if (u >= 0 && u < (a.duration || 0)) { if (a.paused) { a.currentTime = u; a.play().catch(() => {}); } else if (Math.abs(a.currentTime - u) > .12) a.currentTime = u; } else if (!a.paused) a.pause(); }); set(x); x >= TOTAL ? henti() : requestAnimationFrame(g); };
    $('#main').onclick = () => jalan ? henti() : mula(); $('#gelung').oninput = e => { henti(); set(+e.target.value); }; BAB.forEach((b, i) => { const k = document.createElement('button'); k.textContent = b.tajuk || i + 1; k.onclick = () => { henti(); set(b.a + .01); }; $('#bab').appendChild(k); }); set(T);
  }
};
window.WARNA.BENDA = BENDA; window.WARNA.GAYA = Object.keys(GAYA);
})();
