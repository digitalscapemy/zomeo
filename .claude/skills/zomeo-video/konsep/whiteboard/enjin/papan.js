// Enjin "Whiteboard": papan hitam, garis kapur dilukis serentak dengan suara. Canvas 2D, tiada pustaka luar.
// Deterministik: seek(t) yang sama memberi frame yang sama. Unit = 540x960.
// Video memanggil PAPAN({...}) dalam scene/babak.js. Rujukan penuh: rujukan/enjin.md
(() => {
const W = 540, H = 960, SKILL = '/.claude/skills/zomeo-video/konsep/whiteboard/';
const WARNA = { putih: '#E4DFD5', kelabu: '#8D887E', kuning: '#F4B41C', jingga: '#F0592A', hijau: '#7CC47F', arang: '#0F0E0C' };
const Q = new URLSearchParams(location.search), RENDER = Q.has('render'), THUMB = Q.has('thumb');
const jepit = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const licin = x => 1 - Math.pow(1 - jepit(x), 3);
const dua = x => { x = jepit(x); return x * x * (3 - 2 * x); };
const lompat = x => { x = jepit(x); return x === 1 ? 1 : 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2); };
const camp = (a, b, k) => a + (b - a) * k;
const c = s => WARNA[s] || s;
const bersih = s => s.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, '');
const rng = n => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = s => { let h = 7; for (const x of s) h = Math.imul(h, 31) + x.charCodeAt(0) | 0; return h; };
const amaran = new Set(), beri = m => { if (!amaran.has(m)) { amaran.add(m); console.warn('SEMAK: ' + m); } };

// ---------- laluan SVG -> titik bergoyang macam tangan ----------
const simpan = new Map();
function titik(d) {
  if (simpan.has(d)) return simpan.get(d);
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'), r = rng(hash(d)), subs = [];
  let jum = 0;
  for (const bah of d.match(/M[^M]*/g) || []) {
    el.setAttribute('d', bah);
    const L = el.getTotalLength(), n = Math.max(2, Math.ceil(L / 4)), p = [];
    let gx = 0, gy = 0, tx = 0, ty = 0;
    for (let i = 0; i <= n; i++) {
      if (i % 5 === 0) { tx = (r() - .5) * 1.7; ty = (r() - .5) * 1.7; }
      gx += (tx - gx) * .3; gy += (ty - gy) * .3;
      const q = el.getPointAtLength(L * i / n); p.push([q.x, q.y, gx, gy]);
    }
    subs.push({ L, p, mula: jum }); jum += L;
  }
  const o = { subs, jum }; simpan.set(d, o); return o;
}
const alih = (q, o) => {
  const s = o.s ?? 1, a = (o.rot || 0) * Math.PI / 180, x = q[0] * s, y = q[1] * s;
  return [(o.x || 0) + x * Math.cos(a) - y * Math.sin(a) + q[2], (o.y || 0) + x * Math.sin(a) + y * Math.cos(a) + q[3]];
};

// ---------- ikon garisan, kotak 100x100 berpusat (0,0) ----------
const bul = (x, y, r) => `M${x - r},${y} A${r},${r} 0 1 1 ${x + r},${y} A${r},${r} 0 1 1 ${x - r},${y}`;
const kot = (x, y, w, h) => `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;
const IKON = {
  rumah: 'M-42,2 L0,-40 L42,2 M-32,-6 L-32,40 L32,40 L32,-6 M-9,40 L-9,14 L9,14 L9,40',
  kedai: 'M-40,-14 L-32,-38 L32,-38 L40,-14 Z M-34,-14 L-34,38 L34,38 L34,-14 M-22,38 L-22,4 L-2,4 L-2,38 M8,4 L26,4 L26,20 L8,20 Z',
  bangunan: 'M-28,42 L-28,-42 L28,-42 L28,42 Z ' + [-28, -8, 12].map(y => [-17, 5].map(x => kot(x, y, 12, 10)).join(' ')).join(' '),
  kereta: 'M-46,18 L-46,0 L-28,-4 L-16,-24 L18,-24 L32,-4 L46,2 L46,18 Z M-20,-4 L26,-4 M4,-24 L4,-4 ' + bul(-26, 20, 10) + ' ' + bul(26, 20, 10),
  telefon: 'M-22,-42 L22,-42 L22,42 L-22,42 Z M-22,-30 L22,-30 M-22,28 L22,28 ' + bul(0, 35, 3),
  dompet: 'M-40,-24 L32,-24 L32,28 L-40,28 Z M-40,-24 L20,-36 L20,-24 M42,-8 L14,-8 L14,12 L42,12 Z ' + bul(24, 2, 3),
  tabung: 'M-34,6 C-34,-22 28,-26 32,2 L42,4 L40,16 L30,18 C28,24 24,28 20,30 L20,40 L10,40 L8,33 L-12,33 L-14,40 L-24,40 L-25,27 C-32,22 -34,14 -34,6 M-10,-19 L12,-20 M-34,2 C-42,0 -44,-8 -38,-10 M16,-16 L26,-24 L28,-10 ' + bul(22, 1, 1.5),
  balang: 'M-22,-34 L22,-34 L22,-26 L-22,-26 Z M-20,-26 C-34,-18 -32,-8 -32,2 L-32,34 C-32,42 32,42 32,34 L32,2 C32,-8 34,-18 20,-26',
  dokumen: 'M-28,-40 L14,-40 L28,-26 L28,40 L-28,40 Z M14,-40 L14,-26 L28,-26 M-16,-12 L16,-12 M-16,4 L16,4 M-16,20 L6,20',
  buku: 'M0,-28 C-12,-38 -34,-36 -42,-30 L-42,30 C-34,24 -12,24 0,32 C12,24 34,24 42,30 L42,-30 C34,-36 12,-38 0,-28 Z M0,-28 L0,32',
  kad: kot(-42, -26, 84, 52) + ' M-42,-12 L42,-12 M-32,12 L-10,12',
  kalendar: kot(-36, -32, 72, 70) + ' M-36,-14 L36,-14 M-18,-42 L-18,-24 M18,-42 L18,-24',
  jam: bul(0, 0, 38) + ' M0,0 L0,-24 M0,0 L16,10',
  mentol: 'M-12,22 C-12,8 -28,2 -28,-16 C-28,-50 28,-50 28,-16 C28,2 12,8 12,22 Z M-10,30 L10,30 M-6,38 L6,38',
  mata: 'M-42,0 C-20,-30 20,-30 42,0 C20,30 -20,30 -42,0 Z ' + bul(0, 0, 11),
  kanta: bul(-8, -8, 26) + ' M11,11 L38,38',
  kunci: bul(-26, 0, 15) + ' M-11,0 L42,0 M30,0 L30,14 M40,0 L40,12',
  mangga: kot(-28, -6, 56, 44) + ' M-18,-6 L-18,-20 C-18,-46 18,-46 18,-20 L18,-6 M0,10 L0,22',
  gear: 'M' + Array.from({ length: 32 }, (_, i) => { const a = (i + .5) / 32 * 2 * Math.PI, r = i % 4 < 2 ? 38 : 28; return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`; }).join(' L') + ' Z ' + bul(0, 0, 11),
  loceng: 'M-30,24 C-20,14 -24,-30 0,-34 C24,-30 20,14 30,24 Z M-8,24 C-8,36 8,36 8,24 M0,-34 L0,-42',
  hati: 'M0,34 C-50,0 -36,-38 -14,-32 C-4,-30 0,-20 0,-16 C0,-20 4,-30 14,-32 C36,-38 50,0 0,34 Z',
  bintang: 'M' + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 17 : 40; return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`; }).join(' L') + ' Z',
  titis: 'M0,-36 C10,-14 26,0 26,14 C26,46 -26,46 -26,14 C-26,0 -10,-14 0,-36 Z',
  api: 'M0,42 C-34,40 -34,8 -16,-8 C-14,2 -8,4 -6,2 C-14,-20 2,-34 8,-42 C6,-22 32,-8 30,16 C28,34 16,42 0,42 Z',
  daun: 'M-34,34 C-44,-20 0,-42 40,-38 C44,4 20,44 -34,34 Z M-34,34 L18,-16',
  pokok: 'M0,42 L0,-4 M0,18 L-16,4 M0,8 L14,-4 M-6,-2 C-40,0 -40,-34 -16,-32 C-10,-50 22,-46 20,-30 C42,-30 38,2 8,-2',
  awan: 'M-32,22 C-50,20 -48,-6 -28,-4 C-26,-30 14,-32 18,-10 C44,-14 48,20 28,22 Z',
  beg: 'M-32,-14 L32,-14 L38,40 L-38,40 Z M-16,-2 L-16,-22 C-16,-42 16,-42 16,-22 L16,-2',
  troli: 'M-46,-32 L-32,-32 L-20,14 L30,14 L40,-20 L-29,-20 ' + bul(-14, 28, 6) + ' ' + bul(24, 28, 6),
  megafon: 'M-38,-10 L-14,-10 L26,-32 L26,30 L-14,10 L-38,10 Z M-26,10 L-20,32 L-10,32 L-13,10 M36,-14 C44,-6 44,6 36,12',
  sasaran: bul(0, 0, 38) + ' ' + bul(0, 0, 24) + ' ' + bul(0, 0, 9),
  baldi: 'M-40,-34 L-30,40 L30,40 L40,-34 Z M-40,-34 C-30,-26 30,-26 40,-34 C30,-42 -30,-42 -40,-34',
  neraca: 'M0,-38 L0,38 M-18,38 L18,38 M-36,-26 L36,-26 M-36,-26 L-48,4 L-24,4 Z M36,-26 L24,4 L48,4 Z',
  api_lilin: 'M-10,40 L-10,-4 L10,-4 L10,40 Z M0,-4 L0,-12 M0,-12 C-12,-22 -2,-34 0,-42 C4,-34 12,-22 0,-12',
  piala: 'M-22,-38 L22,-38 C22,-2 12,8 0,10 C-12,8 -22,-2 -22,-38 M-22,-30 C-44,-32 -38,-6 -18,-8 M22,-30 C44,-32 38,-6 18,-8 M0,10 L0,28 M-18,38 L-14,28 L14,28 L18,38 Z',
  perisai: 'M0,-42 L34,-28 C34,6 26,28 0,42 C-26,28 -34,6 -34,-28 Z',
};

window.PAPAN = async (cfg) => {
  const LEAD = cfg.lead ?? .35, GAP = cfg.jarak ?? .45, TAIL = cfg.ekor ?? 1.6;
  const ORDER = Object.keys(cfg.vo), START = {}, KATA = [];
  // ---------- kanvas ----------
  const bing = document.getElementById('frame'), S = RENDER ? Math.max(1, devicePixelRatio) : 2;
  const baru = () => { const k = document.createElement('canvas'); k.width = W * S; k.height = H * S; const g = k.getContext('2d'); g.scale(S, S); return [k, g]; };
  let [utama, G] = baru(), [dakwat, D] = baru(); const [latar, L] = baru();
  utama.style.cssText = 'width:100%;height:100%;display:block'; bing.appendChild(utama);
  // fon + kepala
  const fon = (n, f, o) => { const x = new FontFace(n, `url("${SKILL}assets/fon/${f}")`, o); document.fonts.add(x); return x.load(); };
  await Promise.all([fon('Tajuk', 'Anton-Regular.ttf'), fon('Tulis', 'PatrickHand-Regular.ttf'), fon('Biasa', 'Figtree.ttf', { weight: '300 900' })]);
  const KEPALA = {};
  await Promise.all((cfg.watak || ['adam', 'sara']).flatMap(n => ['tenang', 'runsing', 'terkejut', 'gembira'].map(async r => {
    const i = new Image(); i.src = `${SKILL}assets/kepala/${n}-${r}.png`;
    try { await i.decode(); KEPALA[n + '-' + r] = i; } catch { beri(`kepala ${n}-${r} tiada`); }
  })));
  // masa perkataan: Scribe (scene/scribe/cN.json); jika VO belum ada, anggaran 118 perkataan seminit
  let T = LEAD; const DRAF = [];
  for (const k of ORDER) {
    START[k] = +T.toFixed(3); let ws = null;
    try { const r = await fetch(`scribe/${k}.json`); if (r.ok) { const j = await r.json(); ws = (j.words || j).filter(w => (w.type || 'word') === 'word').map(w => ({ w: w.text, s: w.start, e: w.end })); } } catch {}
    const skrip = cfg.vo[k].trim().split(/\s+/);
    if (!ws) { DRAF.push(k); let u = 0; ws = skrip.map(w => { const d = .2 + w.length * .05, o = { w, s: u, e: u + d }; u += d + (/[.?!]$/.test(w) ? .5 : /,$/.test(w) ? .22 : .03); return o; }); }
    else if (ws.length !== skrip.length || ws.some((x, i) => bersih(x.w) !== bersih(skrip[i]))) {
      const i = skrip.findIndex((x, i) => !ws[i] || bersih(ws[i].w) !== bersih(x)); beri(`${k}: Scribe tidak sama dengan skrip mulai perkataan ${i + 1} ("${skrip[i]}" lawan "${ws[i]?.w}")`);
    }
    // teks caption ikut skrip (ejaan kita), masa ikut Scribe
    ws.forEach((x, i) => KATA.push({ w: ws.length === skrip.length ? skrip[i] : x.w, k, s: T + x.s, e: T + x.e, awal: i === 0 }));
    T += ws.at(-1).e + GAP;
  }
  const TOTAL = +(T - GAP + TAIL).toFixed(3);
  // sauh: 'kata', 'kata#2', 'kata+0.3', 'c2:kata'
  const cari = (sauh, dari = 0, hingga = 1e9) => {
    const m = /^(?:(c\d+):)?(.+?)(?:#(\d+))?([+-]\d*\.?\d+)?$/.exec(sauh); let n = +(m[3] || 1);
    for (const x of KATA) if (x.s >= dari - .3 && x.s < hingga && (!m[1] || x.k === m[1]) && bersih(x.w) === bersih(m[2]) && --n === 0) return x.s + +(m[4] || 0);
    beri(`tiada perkataan "${sauh}" antara ${dari.toFixed(1)} dan ${Math.min(hingga, TOTAL).toFixed(1)} s`); return dari;
  };
  const BAB = []; // 'mula' dicari SELEPAS mula babak sebelumnya, jadi 'Nombor' boleh diulang tanpa #n
  for (const b of cfg.babak) { const q = BAB.at(-1); BAB.push({ ...b, a: q ? Math.max(q.a + .5, cari(b.mula, q.a + .6) - .22) : 0 }); }
  BAB.forEach((b, i) => b.z = BAB[i + 1]?.a ?? TOTAL + 1);
  // ---------- caption: pecah ikut tanda baca, 3–8 perkataan ----------
  const KUNCI = new Set((cfg.kunci || []).map(bersih)), CAP = []; let kini = [];
  KATA.forEach((x, i) => {
    kini.push(x); const n = KATA[i + 1], baki = n ? KATA.slice(i + 1).findIndex(y => /[.?!,]$/.test(y.w)) + 1 : 0;
    if (!n || n.awal || /[.?!]$/.test(x.w) || (/,$/.test(x.w) && (kini.length >= 3 || /-/.test(x.w))) || (kini.length >= 7 && baki > 2)) { CAP.push(kini); kini = []; }
  });
  // ---------- latar + butir kapur ----------
  { const r = rng(11), g = L.createRadialGradient(270, 400, 60, 270, 470, 640);
    g.addColorStop(0, '#1B1A17'); g.addColorStop(1, '#0B0A09'); L.fillStyle = g; L.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { L.save(); L.translate(r() * W, r() * H); L.rotate((r() - .5) * .5); L.scale(1, .16); const q = L.createRadialGradient(0, 0, 0, 0, 0, 170); q.addColorStop(0, `rgba(235,228,214,${.012 + r() * .022})`); q.addColorStop(1, 'rgba(235,228,214,0)'); L.fillStyle = q; L.fillRect(-170, -170, 340, 340); L.restore(); }
    for (let i = 0; i < 900; i++) { L.fillStyle = `rgba(240,235,225,${r() * .055})`; L.fillRect(r() * W, r() * H, r() * 1.6, r() * 1.2); } }
  const butir = document.createElement('canvas'); butir.width = butir.height = 512;
  { const g = butir.getContext('2d'), d = g.createImageData(512, 512), r = rng(5); for (let i = 0; i < d.data.length; i += 4) { const x = r(); d.data[i + 3] = x < .14 ? 140 : x < .4 ? 45 : 0; } g.putImageData(d, 0, 0); }
  const corak = D.createPattern(butir, 'repeat'); corak.setTransform(new DOMMatrix().scale(.62));

  // ---------- pena ----------
  let kepalaGilir = [], cahayaGilir = [], REK = null, ZON = null, LAPIS = '', KIRAAN = new Map(), AL = [0, 0, 1];
  // AL = alihan babak semasa pada skrin [dx, dy, k] di sekitar (270, 440); kotak dicatat selepas alihan
  const LABEL = new Map();
  const pindah = (x, y) => [270 + (x - 270) * AL[2] + AL[0], 440 + (y - 440) * AL[2] + AL[1]];
  const catatZon = (jenis, s, x0, y0, x1, y1) => { if (!ZON) return; const [a, b] = pindah(x0, y0), [c2, d] = pindah(x1, y1); ZON.push({ jenis, s, lapis: LAPIS, x0: a, y0: b, x1: c2, y1: d }); return ZON.at(-1); };
  function pena(b, t, A) {
    const p = { t, lama: b.z - b.a, W, H, WARNA, camp, dua, licin, lompat, jepit, thumb: !!b.thumb };
    const m = p.m = s => s == null ? 0 : typeof s === 'number' ? s : (b.masa?.[s] ?? cari(s, b.a, b.z) - b.a);
    p.k = (mula, lama = .45, e = licin) => e(jepit((t - m(mula)) / lama));
    const pudar = o => { const x = o.hilang != null ? 1 - jepit((t - m(o.hilang)) / .25) : 1; return A * x * (o.alfa ?? 1); };
    const catat = (o, jenis, x) => { if (REK) REK.push({ jenis, pada: m(o.pada), hilang: o.hilang != null ? m(o.hilang) : 1e9, ...x }); };
    p.laluan = (d, o = {}) => {
      catat(o, 'garis'); const u = o.kemajuan ?? dua((t - m(o.pada)) / (o.lama ?? .45)), al = pudar(o); if (u <= 0 || al <= 0) return;
      const q = titik(d); D.save(); D.globalAlpha = al; D.strokeStyle = c(o.warna || 'putih'); D.lineWidth = o.tebal ?? 2.8; D.lineCap = D.lineJoin = 'round'; if (o.putus) D.setLineDash(o.putus === true ? [9, 8] : o.putus);
      if (o.isi) { D.save(); D.globalAlpha = al * (o.isiAlfa ?? .3) * jepit((u - .5) * 2); D.fillStyle = c(o.isi); D.beginPath(); for (const s of q.subs) s.p.forEach((z, i) => { const w = alih(z, o); i ? D.lineTo(...w) : D.moveTo(...w); }); D.fill('evenodd'); D.restore(); }
      const had = q.jum * u;
      for (const s of q.subs) { const f = jepit((had - s.mula) / s.L); if (f <= 0) break; const n = (s.p.length - 1) * f; D.beginPath(); D.moveTo(...alih(s.p[0], o)); for (let i = 1; i <= Math.floor(n); i++) D.lineTo(...alih(s.p[i], o)); if (n % 1) { const a = s.p[Math.floor(n)], z = s.p[Math.ceil(n)], h = n % 1; D.lineTo(...alih(a.map((v, i) => camp(v, z[i], h)), o)); } D.stroke(); }
      D.restore();
    };
    p.garis = (x1, y1, x2, y2, o) => p.laluan(`M0,0 L${(x2 - x1).toFixed(1)},${(y2 - y1).toFixed(1)}`, { ...o, x: x1, y: y1 });
    p.lantai = (y, o = {}) => p.garis(o.x1 ?? 70, y, o.x2 ?? 470, y, { lama: .5, ...o });
    p.kotak = (x, y, w, h, o) => p.laluan(kot(-w / 2, -h / 2, w, h), { ...o, x, y });
    p.bulat = (x, y, r, o) => p.laluan(bul(0, 0, r), { ...o, x, y });
    p.ikon = (n, x, y, s = 1, o = {}) => IKON[n] ? (ZON && p.k(o.pada, .1) > 0 && pudar(o) > .35 && (() => { const q = titik(IKON[n]).subs.flatMap(z => z.p.map(v => alih(v, { ...o, x, y, s }))), a = q.map(v => v[0]), b2 = q.map(v => v[1]); catatZon('benda', n, Math.min(...a), Math.min(...b2), Math.max(...a), Math.max(...b2)); })(), p.laluan(IKON[n], { lama: .6, ...o, x, y, s })) : beri(`ikon "${n}" tiada`);
    p.silang = (x, y, r = 22, o = {}) => p.laluan(`M${-r},${-r} L${r},${r} M${r},${-r} L${-r},${r}`, { warna: 'jingga', tebal: 5, lama: .3, ...o, x, y });
    p.betul = (x, y, r = 18, o = {}) => p.laluan(`M${-r},0 L${-r * .25},${r * .7} L${r},${-r * .8}`, { warna: 'hijau', tebal: 5, lama: .3, ...o, x, y });
    p.panah = (x1, y1, x2, y2, o = {}) => {
      const l = o.lengkung || 0, mx = (x1 + x2) / 2 - (y2 - y1) * l, my = (y1 + y2) / 2 + (x2 - x1) * l, la = o.lama ?? .4;
      p.laluan(`M0,0 Q${(mx - x1).toFixed(1)},${(my - y1).toFixed(1)} ${(x2 - x1).toFixed(1)},${(y2 - y1).toFixed(1)}`, { warna: 'jingga', ...o, x: x1, y: y1, lama: la });
      p.laluan('M-12,-8 L0,0 L-12,8', { warna: 'jingga', ...o, putus: null, x: x2, y: y2, rot: Math.atan2(y2 - my, x2 - mx) * 180 / Math.PI, pada: m(o.pada) + la * .8, lama: .15 });
    };
    p.ikut = (d, k) => { const q = titik(d); let h = q.jum * jepit(k); for (const s of q.subs) { if (h <= s.L) { const z = s.p[Math.round((s.p.length - 1) * h / s.L)]; return [z[0], z[1]]; } h -= s.L; } const z = q.subs.at(-1).p.at(-1); return [z[0], z[1]]; };
    p.bidang = (pts, o = {}) => { const al = pudar(o) * p.k(o.pada, .3); if (al <= 0) return; D.save(); D.globalAlpha = al * (o.isiAlfa ?? .45); D.fillStyle = c(o.warna || 'kuning'); D.beginPath(); pts.forEach((z, i) => i ? D.lineTo(...z) : D.moveTo(...z)); D.closePath(); D.fill(); D.restore(); };
    p.syiling = (x, y, o = {}) => { const r = o.r ?? 13; p.bulat(x, y, r, { warna: 'kuning', tebal: 2.4, lama: .25, isi: 'kuning', isiAlfa: .16, ...o }); p.teks('RM', x, y + r * .33, { warna: 'kuning', fon: 'biasa', saiz: r * .92, ...o, ikon: true, sauh: 'center' }); };
    p.teks = (s, x, y, o = {}) => {
      let kunci; if (o.zon !== 'tajuk' && (!o.ikon || o.zon)) { const a = `${BAB.findIndex(q => q.a === b.a)}|${s}`, n = (KIRAAN.get(a) || 0) + 1; KIRAAN.set(a, n); kunci = `${a}|${n}`; const q = LABEL.get(kunci); if (q) { x += q[0] / AL[2]; y += q[1] / AL[2]; if (q[2] < 1) o = { ...o, saiz: (o.saiz ?? 24) * q[2] }; } }
      const f = { tajuk: 'Tajuk', tulis: 'Tulis', biasa: 'Biasa' }[o.fon || 'tulis'], z = o.saiz ?? 24, u = p.k(o.pada, o.cara === 'taip' ? s.length * .035 : .22), al = pudar(o);
      D.save(); D.font = `${o.fon === 'biasa' ? 700 : 400} ${z}px ${f}`; D.textAlign = o.sauh || 'center'; const lb = D.measureText(s).width;
      if (REK && !o.ikon) { const x0 = D.textAlign === 'center' ? x - lb / 2 : D.textAlign === 'right' ? x - lb : x; catat(o, 'teks', { s, x0, x1: x0 + lb, y0: y - z * .75, y1: y + z * .1, z }); }
      if (u > 0 && al > 0) {
        if (ZON && al * u > .35) { const q = D.measureText(o.cara === 'taip' ? s.slice(0, Math.ceil(s.length * jepit((t - m(o.pada)) / (s.length * .035)))) : s); const r = catatZon(o.zon || (o.ikon ? 'ikon' : 'teks'), s, x - q.actualBoundingBoxLeft, y - q.actualBoundingBoxAscent, x + q.actualBoundingBoxRight, y + q.actualBoundingBoxDescent); r.kunci = kunci; }
        D.globalAlpha = al * (o.cara ? 1 : u); D.fillStyle = c(o.warna || 'putih'); D.translate(x, y); if (o.rot) D.rotate(o.rot * Math.PI / 180);
        if (o.cara === 'cop') { const k = camp(1.7, 1, u); D.globalAlpha = al * u; D.scale(k, k); }
        D.fillText(o.cara === 'taip' ? s.slice(0, Math.ceil(s.length * jepit((t - m(o.pada)) / (s.length * .035)))) : s, 0, 0);
        if (o.coret != null) { const k = p.k(o.coret, .3); if (k > 0) { D.strokeStyle = c('jingga'); D.lineWidth = 4; D.beginPath(); D.moveTo(-lb / 2 - 6, -z * .3); D.lineTo(-lb / 2 - 6 + (lb + 12) * k, -z * .36); D.stroke(); } }
      }
      D.restore();
    };
    p.kira = (a, z, mula, lama = .8) => Math.round(camp(a, z, p.k(mula, lama)));
    p.cahaya = (x, y, r, o = {}) => { const u = p.k(o.pada, .5) * pudar(o); if (u > 0) cahayaGilir.push([x, y, r, c(o.warna || 'kuning'), u * (o.kuat ?? .34) * (1 + .1 * Math.sin((b.a + t) * 3))]); };
    // nilai berubah ikut sauh: p.aras([.1, ['masuk', .9], ['habis', .1, 1.5]]) = mula .1, naik ke .9 pada 'masuk', turun dalam 1.5 s
    p.aras = ks => { let v = ks[0]; for (const [a, n, l] of ks.slice(1)) v = camp(v, n, p.k(a, l ?? .9, dua)); return v; };
    // orang lidi: kaki di (x,y). lengan = [sudut atas, sudut bawah] darjah: 0 ke bawah, 90 mendatar ke luar, 180 ke atas
    p.orang = (x, y, o = {}) => {
      const s = o.s ?? 1, u = jepit((t - m(o.pada)) / .55), g = b.a + t, naf = Math.sin(g * 2.1 + x) * 1.2, bahu = y - 92 * s + naf * .4, pinggul = y - 46 * s, cr = 38 * s;
      if (REK) catat(o, 'garis'); if (u <= 0) return;
      const sg = (x1, y1, x2, y2, a) => { const k = jepit((u - a) / .3); if (k <= 0) return; D.beginPath(); D.moveTo(x1, y1); D.lineTo(camp(x1, x2, k), camp(y1, y2, k)); D.stroke(); };
      D.save(); D.globalAlpha = pudar(o); D.strokeStyle = c(o.warna || 'putih'); D.lineWidth = 3.4 * s; D.lineCap = D.lineJoin = 'round';
      sg(x, bahu - 10 * s, x, pinggul, .2);
      const lg = o.jalan != null ? Math.sin(o.jalan * Math.PI * 2) * 17 : 13;
      if (o.duduk) for (const q of [-1, 1]) { const ar = o.arah || 1, kx = x + ar * (25 + q * 4) * s, ky = pinggul + 2; sg(x, pinggul, kx, ky, .45); sg(kx, ky, kx + ar * 2 * s, y, .6); sg(kx + ar * 2 * s, y, kx + ar * 9 * s, y, .7); } // duduk: tempat duduk di y - 46s
      else for (const q of [-1, 1]) { const fx = x + q * lg * s; sg(x, pinggul, fx, y, .45); sg(fx, y, fx + (o.jalan != null ? (o.arah || 1) : q) * 7 * s, y, .65); }
      const tangan = {};
      for (const [n, q] of [['kiri', -1], ['kanan', 1]]) { const [a1, a2] = (o[n] || [22, 12]).map(v => v * Math.PI / 180), ex = x + q * Math.sin(a1) * 30 * s, ey = bahu + Math.cos(a1) * 30 * s, hx = ex + q * Math.sin(a2) * 30 * s, hy = ey + Math.cos(a2) * 30 * s; sg(x, bahu, ex, ey, .4); sg(ex, ey, hx, hy, .6); tangan[n] = [hx, hy]; }
      D.restore();
      const im = KEPALA[(o.siapa || 'adam') + '-' + (o.rupa || 'tenang')];
      if (im && ZON && pudar(o) * u > .35) { const hy = bahu - 8 * s - cr + naf; catatZon('muka', '', x - 27 * s, hy - 34 * s, x + 27 * s, hy + 34 * s); }
      if (im) kepalaGilir.push([im, x, bahu - 8 * s - cr + naf, cr * 2.15, (o.senget || 0) + Math.sin(g * 1.3 + x) * 1.6, pudar(o) * jepit(u / .35), .82 + .18 * lompat(u / .4)]);
      return tangan;
    };
    return p;
  }
  // ---------- peta: satu gambar induk yang kekal sepanjang video, mengecil ke atas ketika bab berjalan ----------
  const LETAK = { besar: [270, 420, 1], kecil: [270, 272, .26], tiada: [270, 272, 0], ...(cfg.letakPeta || {}) };
  function lukisPeta(i, T) {
    if (!cfg.peta) return; const b = BAB[i], q = BAB[i - 1], n = LETAK[b.letak || 'tiada'], o = LETAK[q?.letak || 'tiada'], k = dua((T - b.a) / .6);
    const mula = !q || !o[2], [x, y, s] = mula ? n : [camp(o[0], n[0], k), camp(o[1], n[1], k), camp(o[2], n[2], k)]; if (s < .02) return;
    const pertama = BAB.findIndex(z => z.letak && z.letak !== 'tiada'), p = pena({ ...b, a: b.a }, T - b.a, 1);
    const lukisK = mula && i === pertama ? dua((T - b.a - p.m(b.petaPada)) / .9) : 1, u = mula && i !== pertama ? jepit((T - b.a) / .3) : 1;
    // semua koordinat peta relatif pusat (0,0); pembantu mengalih dan mengecilkan
    const g = (d, op = {}) => p.laluan(d, { tebal: camp(1.7, 3, jepit(s)), ...op, kemajuan: (op.kemajuan ?? 1) * lukisK, alfa: (op.alfa ?? 1) * u, x: x + (op.x || 0) * s, y: y + (op.y || 0) * s, s: s * (op.s ?? 1) });
    cfg.peta({ ...p, garis: g, x, y, s, T, i, bab: b, aktif: b.aktif ?? 0, siap: b.siap ?? 0, kBab: k, kLukis: lukisK,
      teks: (z, tx, ty, op = {}) => (op.saiz ?? 24) * s < 11 ? 0 : p.teks(z, x + tx * s, y + ty * s, { pada: -9, ...op, ikon: true, zon: 'teks', saiz: (op.saiz ?? 24) * s, alfa: (op.alfa ?? 1) * u * jepit(lukisK * 2 - 1) }),
      bidang: (pts, op = {}) => p.bidang(pts.map(z => [x + z[0] * s, y + z[1] * s]), { pada: -9, ...op, alfa: (op.alfa ?? 1) * u * jepit(lukisK * 2 - 1) }),
      cahaya: (cx, cy, r, op = {}) => p.cahaya(x + cx * s, y + cy * s, Math.max(r * s, 24), { pada: -9, ...op }) });
  }
  const LTK = { tanda: 112, kanan: 510, tajuk: 168, sari: 700, lebar: 345 }; // garis dasar dan tepi, unit 540x960 (rujukan/enjin.md "Zon skrin")
  function lukisTajuk(b, p) {
    if (b.tajuk) p.teks(b.tajuk, 270, LTK.tajuk, { zon: 'tajuk', fon: 'tajuk', saiz: Math.min(lebar(b.tajuk, 58) > 212 ? 53 : 58, 58 * 440 / Math.max(440, lebar(b.tajuk, 58))), pada: b.tajukPada ?? (b === BAB[0] ? -.3 : .05), warna: b.warnaTajuk });
    if (b.sub) p.teks(b.sub, 270, LTK.tajuk + 38, { zon: 'tajuk', fon: 'biasa', saiz: 21, warna: 'jingga', pada: b.subPada ?? .3 });
  }
  const lebar = (s, z) => { D.save(); D.font = `${z}px Tajuk`; const w = D.measureText(s).width; D.restore(); return w; };
  // ---------- sari kata: paling banyak dua baris selebar LTK.lebar; ayat panjang disambung pada halaman seterusnya, baris terakhir di aras yang sama sepanjang ayat ----------
  const TB = 34, SP = 8, lebarKata = (G.save(), G.font = '700 26px Biasa', new Map(KATA.map(x => [x, G.measureText(x.w).width]))); G.restore(); const lebarBaris = ks => ks.reduce((a, x) => a + lebarKata.get(x) + SP, -SP);
  const duaBaris = ks => { if (lebarBaris(ks) <= LTK.lebar) return [ks]; let r = null, w = 1e9; for (let i = 1; i < ks.length; i++) { const z = Math.max(lebarBaris(ks.slice(0, i)), lebarBaris(ks.slice(i))); if (z < w) { w = z; r = [ks.slice(0, i), ks.slice(i)]; } } return w <= LTK.lebar ? r : null; };
  const halaman = ks => { if (ks.length < 2 || duaBaris(ks)) return [ks]; let r = 1, w = 1e9; for (let i = 1; i < ks.length; i++) { const z = Math.abs(lebarBaris(ks.slice(0, i)) - lebarBaris(ks.slice(i))) - (/,$/.test(ks[i - 1].w) ? 90 : 0); if (z < w) { w = z; r = i; } } return [...halaman(ks.slice(0, r)), ...halaman(ks.slice(r))]; };
  CAP.splice(0, CAP.length, ...CAP.flatMap(halaman)); const BRS = CAP.map(k => duaBaris(k) || [k]), AYAT = [], ARAS = []; { let n = 0; CAP.forEach((k, i) => { AYAT[i] = n; if (/[.?!]$/.test(k.at(-1).w)) n++; }); }
  const kotakCap = (i, y) => { const l = Math.max(...BRS[i].map(lebarBaris)) / 2; return { x0: 270 - l, x1: 270 + l, y0: y - (BRS[i].length - 1) * TB - 21, y1: y + 7 }; };
  const capPada = T => { let i = 0; CAP.forEach((k, n) => { if (T >= k[0].s - .14) i = n; }); return T > CAP[i].at(-1).e + 1.1 ? -1 : i; };
  function caption(T) {
    const i = capPada(T); if (i < 0) return; const y0 = (ARAS[AYAT[i]] ?? LTK.sari) - (BRS[i].length - 1) * TB; G.save(); G.font = '700 26px Biasa'; G.textBaseline = 'alphabetic'; AL = [0, 0, 1];
    BRS[i].forEach((br, r) => { let x = 270 - lebarBaris(br) / 2; catatZon('sari', br.map(q => q.w).join(' '), x, y0 + r * TB - 21, x + lebarBaris(br), y0 + r * TB + 7);
      for (const q of br) { const u = jepit((T - q.s + .06) / .14), kunci = KUNCI.has(bersih(q.w));
        G.save(); if (u < 1) G.filter = `blur(${((1 - u) * 3.2 * S).toFixed(2)}px)`; G.globalAlpha = camp(.26, 1, u); G.fillStyle = u > 0 && kunci ? WARNA.kuning : '#F6F2EA'; G.fillText(q.w, x, y0 + r * TB); G.restore(); x += lebarKata.get(q) + SP; } });
    G.restore();
  }
  function lukis(T, babPaksa) {
    KIRAAN.clear(); T = Math.max(0, T); let i = babPaksa ?? 0; if (babPaksa == null) BAB.forEach((b, n) => { if (T >= b.a) i = n; });
    const b = BAB[i], A = i === BAB.length - 1 ? 1 : 1 - jepit((T - b.z + .24) / .22), t = T - b.a;
    kepalaGilir = []; cahayaGilir = []; D.clearRect(0, 0, W, H);
    // gambar babak dialih sedikit ke dalam zon selamat; alihan bertukar perlahan pada mula babak supaya peta tidak melompat
    const g1 = b.geser || [0, 0, 1], g2 = BAB[i - 1]?.geser || (i ? [0, 0, 1] : g1), kg = babPaksa == null ? dua(t / .6) : 1, p = pena(b, t, A); AL = g1.map((v, j) => camp(g2[j], v, kg)); LAPIS = kg < 1 ? 'gerak' : '';
    D.save(); D.translate(270 + AL[0], 440 + AL[1]); D.scale(AL[2], AL[2]); D.translate(-270, -440); lukisPeta(i, T); b.lukis?.(p); D.restore();
    const alih2 = AL; kepalaGilir = kepalaGilir.map(z => { const [x, y] = pindah(z[1], z[2]); return [z[0], x, y, z[3] * alih2[2], ...z.slice(4)]; }); cahayaGilir = cahayaGilir.map(z => { const [x, y] = pindah(z[0], z[1]); return [x, y, z[2] * alih2[2], ...z.slice(3)]; });
    AL = [0, 0, 1]; LAPIS = ''; lukisTajuk(b, p);
    D.save(); D.globalCompositeOperation = 'destination-out'; D.fillStyle = corak; D.fillRect(0, 0, W, H); D.restore();
    G.globalAlpha = 1; G.filter = 'none'; G.drawImage(latar, 0, 0, W, H);
    G.save(); G.globalCompositeOperation = 'lighter';
    for (const [x, y, r, w, a] of cahayaGilir) { const g = G.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, w); g.addColorStop(1, w + '00'); G.globalAlpha = jepit(a); G.fillStyle = g; G.fillRect(x - r, y - r, 2 * r, 2 * r); } G.restore();
    G.drawImage(dakwat, 0, 0, W, H);
    for (const [im, x, y, z, rot, a, k] of kepalaGilir) { G.save(); G.globalAlpha = jepit(a); G.translate(x, y); G.rotate(rot * Math.PI / 180); G.scale(k, k); const h = z * im.height / im.width; G.drawImage(im, -z / 2, -h / 2, z, h); G.restore(); }
  }
  // ---------- jenama channel: watermark atas kanan, sentiasa kelihatan dalam video dan thumbnail (user 23 Dis 2026) ----------
  // nama channel: cfg menang; jika tiada, baca jenama.json di akar repo (fail PC pengguna). '' = memang tiada jenama
  const channelKonsep = slug => { let v; try { const x = new XMLHttpRequest(); x.open('GET', '/jenama.json', false); x.send(); if (x.status === 200) v = JSON.parse(x.responseText)[slug]; } catch { } if (typeof v !== 'string') console.warn(`tiada nama channel untuk "${slug}": isi jenama.json (SKILL.md bahagian 0)`); return typeof v === 'string' ? v : ''; };
  const JENAMA = (cfg.jenama ?? channelKonsep('whiteboard')).toUpperCase();
  function jenama() {
    if (!JENAMA) return; G.save(); G.font = '26px Tajuk'; G.textBaseline = 'alphabetic'; G.letterSpacing = '4px';
    const q = G.measureText(JENAMA), w = q.width - 4; G.fillStyle = WARNA.kuning; G.globalAlpha = .95; G.fillText(JENAMA, LTK.kanan - w, LTK.tanda); catatZon('tanda', JENAMA, LTK.kanan - w, LTK.tanda - q.actualBoundingBoxAscent, LTK.kanan, LTK.tanda); G.restore();
  }
  const seek = T => { T = jepit(T, 0, TOTAL); lukis(T); jenama(); caption(T); };
  const zon = T => { ZON = []; seek(T); const r = ZON; ZON = null; return r; };
  // ---------- susun ikut zon selamat: gerakkan kamera babak sedikit, kemudian naikkan sari kata satu ayat penuh jika masih menutup muka ----------
  const tindih = (a, b, m = 2) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > m && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > m;
  const litup = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)) / Math.max(1, (b.x1 - b.x0) * (b.y1 - b.y0));
  const MULA = () => .6;
  const HIASAN = /^(awan|pokok|kelapa|pisang|rumput|semak|bintang|bulan|matahari|daun)$/; // hiasan latar: tidak mengubah kamera atau sari kata
  function susunZon() {
    const G0 = G, D0 = D, k1 = () => { const k = document.createElement('canvas'); k.width = k.height = 4; return k.getContext('2d'); }; G = k1(); D = k1(); // lukis ke kanvas kecil: kedudukan sahaja, tanpa kos piksel
    const ukurPada = (T, i) => { ZON = []; lukis(T, i); const r = ZON; ZON = null; return r; }, tulis = z => z.jenis === 'teks' || z.jenis === 'harga', nampak = z => !HIASAN.test(z.s) && (z.x0 + z.x1) / 2 > 0 && (z.x0 + z.x1) / 2 < W && z.y1 > 0 && z.y0 < 760;
    BAB.forEach((b, i) => { if (b.zon === false) return;
      for (let pusing = 0; pusing < 2; pusing++) {
        const K = [], ada1 = new Map(), masukK = (z, w, sr) => { const kunci = [w, z.x0, z.y0, z.x1, z.y1, sr?.x0 ?? 0, sr?.y0 ?? 0].map(v => Math.round(v / 3)).join(); if (ada1.has(kunci)) ada1.get(kunci)[3]++; else { const q = [z, w, sr, 1]; ada1.set(kunci, q); K.push(q); } }; let nK = 0; for (let T = b.a + (i ? .6 : 0) + .05; T < Math.min(b.z, TOTAL); T += .35) { const n = capPada(T), sr = n < 0 ? null : kotakCap(n, LTK.sari); for (const z of ukurPada(T, i)) if ((z.lapis === '' || z.lapis === 'dunia') && z.jenis !== 'tajuk' && nampak(z)) { nK++; if (tulis(z) || z.jenis === 'ikon') masukK(z, 0, sr); else if (z.jenis === 'muka') masukK(z, 1, sr); else if (z.jenis === 'benda' && (z.y0 >= 214 || (sr && litup(sr, z) > .25))) masukK(z, 2, sr); else if (z.jenis === 'bentuk' && z.x1 - z.x0 > 26) masukK(z, 3, sr); } }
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
    G = G0; D = D0;
  }
  { const m0 = performance.now(); if (W === 540 && cfg.zon !== false) susunZon(); window.__zonMs = Math.round(performance.now() - m0); }
  // ---------- semakan automatik (amaran di konsol) ----------
  BAB.forEach((b, i) => { REK = []; const T = Math.min(b.z, TOTAL) - .3; lukis(T, i); const r = REK; REK = null; const nama = b.tajuk || 'babak ' + (i + 1), pj = Math.min(b.z, TOTAL) - b.a;
    const ada = r.filter(x => x.jenis === 'teks' && x.hilang > T - b.a);
    for (const x of ada) { if (x.x0 < 26 || x.x1 > W - 26) beri(`[${nama}] "${x.s}" keluar tepi`); if (x.z < 19) beri(`[${nama}] "${x.s}" terlalu kecil (${x.z.toFixed(0)}, min 19)`); if (x.y1 > 655) beri(`[${nama}] "${x.s}" masuk zon caption`); }
    ada.forEach((x, n) => ada.slice(n + 1).forEach(y => { if (Math.min(x.x1, y.x1) - Math.max(x.x0, y.x0) > 3 && Math.min(x.y1, y.y1) - Math.max(x.y0, y.y0) > 3) beri(`[${nama}] "${x.s}" bertindih dengan "${y.s}"`); }));
    if (ada.length > 6) beri(`[${nama}] ${ada.length} tulisan; kurangkan`);
    let l = 0; for (const x of [...new Set(r.map(x => x.pada))].sort((a, z) => a - z).concat(pj)) { if (x - l > 2.6) beri(`[${nama}] tiada benda baharu ${l.toFixed(1)}–${x.toFixed(1)} s`); l = Math.max(l, x); } });
  if (DRAF.length) document.title = 'DRAF (masa anggaran) · ' + document.title;
  window.ZOMEO = { TOTAL, START, ORDER, seek, zon, ARAS, BAB, KATA, DRAF, amaran };
  window.ZOMEO_THUMB = () => { const b = BAB[cfg.thumb?.babak ?? 0], T = cfg.thumb?.masa ?? Math.min(b.z, TOTAL) - .3; for (const k of ['tajuk', 'sub']) if (cfg.thumb?.[k]) b[k] = cfg.thumb[k]; lukis(T); jenama(); };
  seek(+(Q.get('t') || 0)); window.__ready = true; if (THUMB) window.__thumb = true;
  // ---------- pemain preview ----------
  if (!RENDER) {
    const bar = document.createElement('div'); bar.id = 'bar'; bar.innerHTML = `<button id="main">▶ Main</button><input id="gelung" type="range" min="0" max="${TOTAL}" step="0.01" value="0"><span id="jam"></span><div id="bab"></div>`; document.body.appendChild(bar);
    const $ = s => bar.querySelector(s), audio = ORDER.map(k => { const a = new Audio(`../assets/vo/${k}.mp3`); a.preload = 'auto'; return [k, a]; }); let jalan = false, t0 = 0, T = +(Q.get('t') || 0);
    const set = x => { T = jepit(x, 0, TOTAL); seek(T); $('#gelung').value = T; $('#jam').textContent = `${T.toFixed(2)} / ${TOTAL.toFixed(1)} s${DRAF.length ? ' · masa anggaran, VO belum ada' : ''}`; };
    const henti = () => { jalan = false; audio.forEach(([, a]) => a.pause()); $('#main').textContent = '▶ Main'; };
    const mula = () => { if (T >= TOTAL - .05) T = 0; jalan = true; t0 = performance.now() - T * 1000; $('#main').textContent = '❚❚ Henti'; requestAnimationFrame(g); };
    const g = () => { if (!jalan) return; const x = (performance.now() - t0) / 1000; audio.forEach(([k, a]) => { const u = x - START[k]; if (u >= 0 && u < (a.duration || 0)) { if (a.paused) { a.currentTime = u; a.play().catch(() => {}); } else if (Math.abs(a.currentTime - u) > .12) a.currentTime = u; } else if (!a.paused) a.pause(); }); set(x); x >= TOTAL ? henti() : requestAnimationFrame(g); };
    $('#main').onclick = () => jalan ? henti() : mula(); $('#gelung').oninput = e => { henti(); set(+e.target.value); };
    BAB.forEach((b, i) => { const k = document.createElement('button'); k.textContent = b.tajuk || i + 1; k.onclick = () => { henti(); set(b.a + .01); }; $('#bab').appendChild(k); }); set(T);
  }
};
})();
