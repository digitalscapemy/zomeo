// Enjin "Sketsa Lidi": sketsa pendek orang lidi bercakap di satu tempat. Canvas 2D, tiada pustaka luar.
// Deterministik: seek(t) yang sama memberi frame yang sama. Unit dunia = 540x960. Rujukan: rujukan/enjin.md
(() => {
const W = 540, H = 960, SKILL = '/.claude/skills/zomeo-video/konsep/sketsa-lidi/', HIT = '#0E0E10';
const Q = new URLSearchParams(location.search), RENDER = Q.has('render'), THUMB = Q.has('thumb');
const jepit = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), camp = (a, b, k) => a + (b - a) * k;
const dua = x => { x = jepit(x); return x * x * (3 - 2 * x); };
const anjal = x => { x = jepit(x); return x === 1 ? 1 : 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2); };
const bersih = s => s.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, '');
const hash = s => { let h = 7; for (const x of s) h = Math.imul(h, 31) + x.charCodeAt(0) | 0; return Math.abs(h); };
const amaran = new Set(), beri = m => { if (!amaran.has(m)) { amaran.add(m); console.warn('SEMAK: ' + m); } };

// ---------- rupa muka ----------
// bul: 0 mata titik, 1 mata bulat, 2 mata ketawa, 3 mata terpejam | b: saiz mata | kel: kelopak atas 0 buka..1 tutup | anak: saiz anak mata
// ky/ks: tinggi & condong kening (+ = marah) | sen: senyum -1..1 | buka: mulut ternganga semasa diam | bengkok: kening sebelah naik
const RUPA = {
  tenang:   { bul: 0, b: 1,   kel: 0,   anak: 1,   ky: 0,   ks: 0,    sen: .25, buka: 0,  beng: 0 },
  senyum:   { bul: 1, b: .95, kel: .12, anak: 1,   ky: 3,   ks: -.05, sen: .8,  buka: 0,  beng: 0 },
  sinis:    { bul: 1, b: 1,   kel: .48, anak: 1,   ky: -1,  ks: .16,  sen: .75, buka: 0,  beng: 9 },
  bosan:    { bul: 1, b: 1,   kel: .52, anak: 1,   ky: 1,   ks: 0,    sen: -.1, buka: 0,  beng: 0 },
  hairan:   { bul: 1, b: 1,   kel: .1,  anak: .9,  ky: 3,   ks: .05,  sen: -.15, buka: 0, beng: 12 },
  risau:    { bul: 1, b: 1.05, kel: 0,  anak: .8,  ky: 5,   ks: -.34, sen: -.5, buka: 0,  beng: 0 },
  marah:    { bul: 1, b: 1,   kel: .3,  anak: .85, ky: -7,  ks: .42,  sen: -.7, buka: 0,  beng: 0 },
  sedih:    { bul: 0, b: 1,   kel: 0,   anak: 1,   ky: 3,   ks: -.4,  sen: -.8, buka: 0,  beng: 0 },
  yakin:    { bul: 0, b: 1.05, kel: 0,  anak: 1,   ky: 2,   ks: .1,   sen: .9,  buka: 0,  beng: 6 },
  tidur:    { bul: 3, b: 1,   kel: 0,   anak: 1,   ky: 1,   ks: 0,    sen: 0,   buka: 0,  beng: 0 },
  beku:     { bul: 1, b: 1.18, kel: 0,  anak: .55, ky: 11,  ks: -.1,  sen: -.2, buka: 0,  beng: 0 },
  terkejut: { bul: 1, b: 1.42, kel: 0,  anak: .5,  ky: 20,  ks: -.2,  sen: -.3, buka: 1,  beng: 0 },
  ketawa:   { bul: 2, b: 1,   kel: 0,   anak: 1,   ky: 7,   ks: -.15, sen: 1,   buka: .75, beng: 0 },
};
// ---------- tangan: [kiri x,y,jenis, kanan x,y,jenis], tempatan (menghadap +x), bahu di (±39,-340) ----------
// jenis: r longgar, g genggam, B buka = nampak BELAKANG tangan; b buka, t tunjuk, G genggam benda = nampak TAPAK. Sebelah ibu jari dikira sendiri.
// Siku dikira sendiri: sentiasa ke bawah / ke luar badan.
const TANGAN = {
  rehat:    [-58, -194, 'r', 60, -194, 'r'],
  buka:     [-122, -268, 'b', 124, -268, 'b'],
  terang:   [-58, -194, 'r', 122, -292, 'b'],
  tunjuk:   [-58, -194, 'r', 164, -318, 't'],
  marah:    [-72, -214, 'g', 160, -322, 't'],
  peluk:    [34, -262, 'g', -36, -278, 'g'],
  pinggang: [-50, -222, 'g', 52, -222, 'g'],
  telefon:  [-66, -392, 'g', 60, -194, 'r'],   // telefon di telinga, siku ke bawah
  telefon2: [-66, -392, 'g', -34, -246, 'r'],   // telefon + tangan sebelah memeluk benda di riba
  telefonkejut: [-66, -392, 'g', 116, -338, 'b'],
  tengok:   [-58, -194, 'r', 78, -296, 'g'],
  dagu:     [-2, -268, 'g', 28, -370, 'g'],
  angkat:   [-108, -436, 'b', 110, -436, 'b'],
  pegang:   [-58, -194, 'r', 94, -290, 'g'],
  hulur:    [-58, -194, 'r', 150, -300, 'g'],
  kejut:    [-112, -346, 'b', 114, -346, 'b'],
  pipi:     [-66, -384, 'B', 78, -384, 'B'],
  riba:     [-34, -178, 'r', 54, -176, 'r'],
};
const RENDAH = { berdiri: 0, duduk: 38, bersila: 172, baring: 341 };   // badan turun sebanyak ini; bersila: y = permukaan tempat duduk
const BAHU = [[-39, -340], [39, -340]], L1 = 62, L2 = 88;   // lengan atas, lengan bawah
// ---------- had badan manusia (diuji oleh uji-badan.mjs) ----------
// Sendi = [sudut lengan atas, sudut lengan bawah, panjang nampak atas, panjang nampak bawah]; 0 = lurus ke bawah, + = ke luar badan.
// Siku manusia tidak masuk melintang dada: ia di sisi badan atau ke luar. Bila tangan dekat dengan bahu (pegang mikrofon),
// siku kekal di bawah dan lengan bawah menghala ke arah penonton, jadi ia NAMPAK lebih pendek. Jangan sekali-kali lipat siku ke dalam.
const HAD = { siku: [.05, 1.75], atas: .8, bawah: .42, capai: L1 + L2 - 1.5 };
const sendi = (x, y, i) => {
  const o = i ? 1 : -1; let dx = (x - BAHU[i][0]) * o, dy = y - BAHU[i][1]; const d = Math.hypot(dx, dy) || 1, k = Math.min(1, HAD.capai / d); dx *= k; dy *= k;
  let m = null;
  const had = dy > -20 ? 1.05 : HAD.siku[1];   // tangan di bawah paras bahu: siku tidak perlu diangkat
  for (let q = HAD.siku[0]; q <= had; q += .02) for (const f of [1, .9, HAD.atas]) {
    const ex = L1 * f * Math.sin(q), ey = L1 * f * Math.cos(q), n = Math.hypot(dx - ex, dy - ey), l = Math.min(L2, Math.max(L2 * HAD.bawah, n));
    const nilai = Math.abs(q - .2) * 1.45 + (1 - f) * 4 + (1 - l / L2) * 4 + Math.abs(n - l) * 1.5;   // siku ke bawah, lengan tidak terlalu pendek, tangan sampai
    if (!m || nilai < m.nilai) m = { nilai, s: [q, Math.atan2(dx - ex, dy - ey), L1 * f, l], silap: Math.abs(n - l) + d * (1 - k) };
  }
  m.s.silap = m.silap; return m.s;
};
const lenganDari = ([q1, q2, l1, l2], i) => { const o = i ? 1 : -1, s = BAHU[i], e = [s[0] + o * l1 * Math.sin(q1), s[1] + l1 * Math.cos(q1)]; return [s, e, [e[0] + o * l2 * Math.sin(q2), e[1] + l2 * Math.cos(q2)]]; };
// pertukaran isyarat: semua sendi bergerak dalam had, jadi pertengahan gerakan pun mungkin
const sendiAntara = (a, b, k) => { const u = (x, y) => x + (y - x) * k, j = (v, r, z) => Math.min(z, Math.max(r, v)); return [j(u(a[0], b[0]), ...HAD.siku), a[1] + Math.atan2(Math.sin(b[1] - a[1]), Math.cos(b[1] - a[1])) * k, j(u(a[2], b[2]), L1 * HAD.atas, L1), j(u(a[3], b[3]), L2 * HAD.bawah, L2)]; };
// ---------- berjalan: tapak yang menampung badan terkunci di lantai ----------
// Disesuaikan daripada examples/b10-window/motion.cjs, stickman-video-director (MIT, lihat LESEN-PIHAK-KETIGA.md).
// Unit tempatan watak, arah +x = ke hadapan. Laluan badan dibina daripada langkah, jadi kaki tidak menggelongsor.
const KAKI = { paha: 98, betis: 98, pinggul: 202, buku: 10, buka: 25, tumit: -10, jari: 27, langkah: [55, 125], tempo: .3 };
const licin = x => (x = jepit(x), x * x * (3 - 2 * x)), naik = (t, a, b) => licin((t - a) / (b - a)), tetingkap = (t, a, b, c, d) => naik(t, a, b) * (1 - naik(t, c, d));
const binaJalan = (jarak, lama) => {   // jarak + lama -> langkah: kaki mana, bila angkat, bila pijak, di mana; bilangan genap supaya kaki depan yang berhenti di depan
  const b = KAKI.buka, akhir = Math.min(.16, lama * .16), had = Math.max(2, Math.floor((lama - akhir) / KAKI.tempo)), n0 = Math.min(had, Math.max(2, 1 + Math.round((jarak - 2 * b) / 72))), n = n0 % 2 ? (n0 < had ? n0 + 1 : n0 - 1) : n0, langkah = (jarak - 2 * b) / (n - 1);
  const T = Array.from({ length: n + 1 }, (_, j) => j * (lama - akhir) / n), xx = [-b, b], tapak = [[], []], pusat = [0];
  for (let j = 0; j < n; j++) { const f = j % 2; xx[f] = xx[1 - f] + (j === n - 1 ? 2 * b : langkah); tapak[f].push([T[j] + (j ? .018 : 0), T[j + 1], xx[f]]); pusat.push((xx[0] + xx[1]) / 2); }
  pusat[n] -= Math.min(13, Math.max(0, langkah) * .22); pusat.push(jarak);
  return { n, langkah, lama, T, masa: [...T, lama], pusat, tapak };
};
const guling = (x, sudut) => { const p = sudut > 0 ? KAKI.jari : KAKI.tumit, r = sudut * Math.PI / 180; return [x + p - p * Math.cos(r) + KAKI.buku * Math.sin(r), -p * Math.sin(r) - KAKI.buku * Math.cos(r), sudut]; };   // berpusing pada tumit atau hujung jari
const tapakPada = (x, t, tapak) => {
  for (const [l, h, nx] of tapak) {
    if (t < l) return [...guling(x, 0), true]; const lepas = l + .16 * (h - l); if (t < lepas) return [...guling(x, 24 * naik(t, l, lepas)), true];
    if (t < h) { const q = (t - lepas) / (h - lepas), u = licin(q), a = guling(x, 24), b = guling(nx, -14); return [camp(a[0], b[0], u), camp(a[1], b[1], u) - Math.sin(Math.PI * q) * 17, camp(a[2], b[2], u), false]; }
    if (t < h + .075) return [...guling(nx, -14 * (1 - naik(t, h, h + .075))), true]; x = nx;
  } return [...guling(x, 0), true];
};
const jalanPada = (J, t) => {
  t = jepit(t, 0, J.lama); const { masa: M, pusat: P, n } = J; let i = 0; while (i < M.length - 2 && M[i + 1] <= t) i++;
  const d = M[i + 1] - M[i], u = jepit((t - M[i]) / d), v = k => k === 0 || k === n + 1 ? 0 : (P[k + 1] - P[k - 1]) / (M[k + 1] - M[k - 1]);
  const x = camp(P[i], P[i + 1], licin(u)) + d * (v(i) * u * (1 - u) ** 2 - v(i + 1) * u * u * (1 - u)), berat = tetingkap(t, 0, .18, J.lama - .24, J.lama);
  const kaki = [tapakPada(-KAKI.buka, t, J.tapak[0]), tapakPada(KAKI.buka, t, J.tapak[1])], buka = camp(22, 7, berat), R = KAKI.paha + KAKI.betis - .65;
  let tinggi = KAKI.pinggul; kaki.forEach(([fx, fy], k) => { const h = Math.sqrt(Math.max(0, R * R - (x + (k ? buka : -buka) - fx) ** 2)) - fy; tinggi = Math.min(tinggi, h); });   // pinggul sentiasa dalam capaian kedua-dua kaki
  return { x, kaki: kaki.map(([a, b, c, d]) => [a - x, b, c, d]), buka, turun: KAKI.pinggul - tinggi, berat, ayun: Math.cos(Math.PI * (i + u)) * berat };
};
// isyarat tangan: sedia (undur sedikit), gerak, lajak sedikit, tenang. Siku mendahului, tangan menyusul.
const fasaTangan = x => x <= 0 ? 0 : x < .08 ? -.05 * Math.sin(Math.PI * x / .16) : x < .3 ? camp(-.05, 1.06, licin((x - .08) / .22)) : x < .46 ? camp(1.06, 1, licin((x - .3) / .16)) : 1;
// ---------- mulut ikut huruf: Bahasa Melayu dieja seperti disebut ----------
const BIB = { a: [30, 25], e: [31, 14], i: [35, 9], o: [19, 21], u: [12, 13], '-': [20, 0], k: [24, 7], f: [26, 4] };
const jenisHuruf = h => 'aeiou'.includes(h) ? h : 'mbp'.includes(h) ? '-' : 'fvsyjcz'.includes(h) ? 'f' : 'k';

window.SKETSA = async (cfg) => {
  const LEAD = cfg.lead ?? .3, GAP = cfg.jarak ?? .2, BEKU = cfg.beku ?? 1.1, REAKSI = cfg.reaksi === false ? 0 : (cfg.reaksi?.lama ?? 2.4);
  const bing = document.getElementById('frame'), S = RENDER ? Math.max(1, devicePixelRatio) : 2;
  const kan = document.createElement('canvas'); kan.width = W * S; kan.height = H * S; kan.style.cssText = 'width:100%;height:100%;display:block'; bing.appendChild(kan);
  const G = kan.getContext('2d');
  const fon = new FontFace('Sketsa', `url("${SKILL}assets/fon/Figtree.ttf")`, { weight: '300 900' }); document.fonts.add(fon); await fon.load();
  const muat = async src => { const i = new Image(); i.src = src; try { await i.decode(); return i; } catch { beri(`gambar "${src}" tiada`); return null; } };
  // ---------- tempat: gambar latar memenuhi tinggi 960; lebihan lebar boleh disorot kamera ----------
  const TEMPAT = {};
  for (const [k, v] of Object.entries(cfg.tempat)) {
    const o = typeof v === 'string' ? { gambar: v } : { ...v }, im = o.gambar ? await muat(o.gambar) : null, t = { ...o, lebar: W };
    if (im) {
      const f = Math.max(W / im.width, H / im.height) * (o.besar || 1); t.lebar = im.width * f; t.tinggi = im.height * f;
      const buat = kab => { const c = document.createElement('canvas'); c.width = t.lebar * 2; c.height = t.tinggi * 2; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; if (kab) g.filter = `blur(${kab}px)`; g.drawImage(im, 0, 0, c.width, c.height); return c; };
      t.tajam = buat(0); t.kabur = buat(5);
    } else t.tinggi = H;
    if (o.depan) t.imDepan = await muat(o.depan);
    TEMPAT[k] = t;
  }
  const GAMBAR = {}; for (const [k, v] of Object.entries(cfg.gambar || {})) { GAMBAR[k] = await muat(v.gambar || v); if (GAMBAR[k] && v.gambar) Object.assign(GAMBAR[k], { tg: v.tinggi, pusat: v.pusat, besar: v.besar }); }   // tinggi = saiz di tangan, pusat = titik yang digenggam (0..1)
  const TPT0 = Object.keys(TEMPAT)[0];

  // ---------- garis masa: setiap baris bersuara = satu klip cN (satu suara, satu fail) ----------
  const ORDER = [], START = {}, BARIS = [], KATA = [], DRAF = []; let T = LEAD, n = 0;
  for (const b of cfg.dialog) {
    T += BARIS.length ? (b.jeda ?? GAP) : (b.jeda ?? 0);
    const o = { ...b, a: T, kata: [] };
    if (b.kata) {
      const k = 'c' + ++n; ORDER.push(k); START[k] = +T.toFixed(3); o.k = k;
      if (!cfg.watak[b.siapa]) beri(`${k}: watak "${b.siapa}" tiada`);
      let ws = null; try { const r = await fetch(`scribe/${k}.json`); if (r.ok) { const j = await r.json(); ws = (j.words || j).filter(w => (w.type || 'word') === 'word').map(w => ({ w: w.text, s: w.start, e: w.end })); } } catch {}
      const sk = b.kata.trim().split(/\s+/);
      if (!ws) { DRAF.push(k); let u = 0; ws = sk.map(w => { const d = .13 + w.length * .046, q = { w, s: u, e: u + d }; u += d + (/[.?!]$/.test(w) ? .3 : /,$/.test(w) ? .16 : .02); return q; }); }
      else if (ws.length !== sk.length || ws.some((x, i) => bersih(x.w) !== bersih(sk[i]))) { const i = sk.findIndex((x, i) => !ws[i] || bersih(ws[i].w) !== bersih(x)); beri(`${k}: Scribe tidak sama dengan skrip mulai perkataan ${i + 1} ("${sk[i]}" lawan "${ws[i]?.w}")`); }
      ws.forEach((x, i) => { const q = { w: ws.length === sk.length ? sk[i] : x.w, s: T + x.s, e: T + x.e, siapa: b.siapa, k }; o.kata.push(q); KATA.push(q); });
      T = o.kata.at(-1).e;
      if (o.kata.length > 14) beri(`${k}: ${o.kata.length} perkataan, terlalu panjang untuk satu baris (had 14)`);
    } else T += b.diam ?? .8;
    o.z = T; BARIS.push(o);
  }
  const TAMAT = T + BEKU, TOTAL = +(TAMAT + REAKSI).toFixed(3);
  if (TOTAL > 32) beri(`${TOTAL.toFixed(1)} s: sketsa melebihi 32 s, buang baris`);

  // benda: dari / hingga boleh ditulis 'c4' atau 'c4+0.3' (mula baris itu), atau 'reaksi'
  for (const b of cfg.benda || []) for (const p of ['dari', 'hingga']) if (typeof b[p] === 'string') { const m = /^(c\d+|reaksi)([+-]\d*\.?\d+)?$/.exec(b[p]), a = m && (m[1] === 'reaksi' ? TAMAT - BEKU : START[m[1]]); if (a === undefined || !m) beri(`benda "${b.gambar}": masa "${b[p]}" tidak difahami`); b[p] = (a ?? 0) + +(m?.[2] || 0); }

  // ---------- isyarat: keadaan setiap watak pada setiap masa ----------
  const ISY = {}, KAM = [], TPT = [{ t: -1, v: TPT0 }];
  for (const [nm, w] of Object.entries(cfg.watak)) ISY[nm] = {
    rupa: [{ t: -1, v: w.rupa || 'tenang' }], tangan: [{ t: -1, v: w.tangan || 'rehat' }], pegang: [{ t: -1, v: w.pegang || null }], pandang: [{ t: -1, v: w.pandang ?? 0 }],
    arah: [{ t: -1, v: w.arah ?? 1 }], tempat: [{ t: -1, v: [w.x ?? 270, w.y ?? 830], d: 0 }], pose: [{ t: -1, v: w.pose || 'berdiri' }], nampak: [{ t: -1, v: w.nampak ?? true }], s: w.s ?? 1 };
  const masaSauh = (b, s) => { if (typeof s === 'number') return b.a + s; const m = /^(.+?)([+-]\d*\.?\d+)?$/.exec(s), x = b.kata.find(q => bersih(q.w) === bersih(m[1])); if (!x) beri(`tiada perkataan "${s}" dalam "${b.kata.map(q => q.w).join(' ')}"`); return (x ? x.s : b.a) + +(m[2] || 0); };
  const letak = (nm, a, t) => { const q = ISY[nm]; if (!q) return beri(`watak "${nm}" tiada`);
    if (a.rupa && !RUPA[a.rupa]) beri(`rupa "${a.rupa}" tiada`); if (typeof a.tangan === 'string' && !TANGAN[a.tangan]) beri(`tangan "${a.tangan}" tiada`);
    for (const p of ['rupa', 'tangan', 'pegang', 'pandang', 'arah', 'pose', 'nampak']) if (a[p] !== undefined) q[p].push({ t, v: a[p] });
    if (a.ke) q.tempat.push({ t, v: a.ke, d: a.lama ?? .9 }); if (a.letak) q.tempat.push({ t, v: a.letak, d: 0 }); };
  for (const b of BARIS) {
    if (b.tempat) TPT.push({ t: b.a, v: b.tempat, kad: b.kad });
    if (b.siapa && b.k) { const { pose, letak: lt, nampak, ...lain } = b; letak(b.siapa, lain, b.a - .12); letak(b.siapa, { pose, letak: lt, nampak }, b.kamera ? (b.tempat ? b.a : b.a - .06) : b.a - .12); }   // tukar pose tepat pada saat kamera memotong
    for (const [nm, a] of Object.entries(b.lain || {})) letak(nm, a, a.pada !== undefined ? masaSauh(b, a.pada) : b.a + .08);
    for (const a of b.aksi || []) { const t = masaSauh(b, a.pada ?? 0); if (a.siapa) letak(a.siapa, a, t); if (a.kamera) KAM.push({ t, v: a.kamera }); }
    if (b.kamera) KAM.push({ t: b.tempat ? b.a : b.a - .06, v: b.kamera });
  }
  for (const q of Object.values(ISY)) for (const p in q) if (Array.isArray(q[p])) q[p].sort((a, b) => a.t - b.t);
  KAM.sort((a, b) => a.t - b.t); if (!KAM.length || KAM[0].t > 0) KAM.unshift({ t: -1, v: cfg.kamera || 'lebar' });
  const pada = (arr, t) => { let i = 0; while (i + 1 < arr.length && arr[i + 1].t <= t) i++; return [arr[i], arr[i - 1] || arr[i], t - arr[i].t]; };
  const kedudukan = (nm, t) => { let p = null, jalan = null; const sk = ISY[nm].s; for (const x of ISY[nm].tempat) { if (x.t > t) break; if (!p || !x.d) { p = [...x.v]; jalan = null; continue; }
    const dx = x.v[0] - p[0], o = Math.sign(dx) || 1; if (Math.abs(dx) < 4) { const k = licin((t - x.t) / x.d); p = [camp(p[0], x.v[0], k), camp(p[1], x.v[1], k)]; jalan = null; continue; }
    x.J ||= binaJalan(Math.abs(dx) / sk, x.d); const m = jalanPada(x.J, t - x.t), y0 = p[1]; p = [p[0] + o * m.x * sk, camp(y0, x.v[1], m.x * sk / Math.abs(dx))]; jalan = t - x.t < x.d ? { ...m, arah: o } : null; } return { x: p[0], y: p[1], jalan }; };

  // ---------- kamera: 'lebar' | 'rapat:nama' | 'dada:nama' | {x,y,z}; akhiran '>0.6' = bergerak 0.6 s, tanpa akhiran = potong ----------
  // 'kumpul' = zoom muat semua yang kelihatan; 'dua:nama' = zoom pada nama, pendengar terdekat masih kelihatan di tepi
  const atas = (nm, t) => { const q = kedudukan(nm, t), im = cfg.watak[nm].imej; return q.y - (im ? im.tinggi * (im.saiz || 1) : 520 - (RENDAH[pada(ISY[nm].pose, t)[0].v] || 0)) * ISY[nm].s; };
  const adaan = t => Object.keys(cfg.watak).filter(nm => pada(ISY[nm].nampak, t)[0].v);
  const kumpul = (t, had = 1.32, aras = 215) => { const V = adaan(t); if (!V.length) return { x: 270, y: 480, z: 1 }; const X = V.map(nm => kedudukan(nm, t).x), L = V.map(nm => { const im = cfg.watak[nm].imej, G0 = im && GAMBAR[im.gambar]; return (G0 ? im.tinggi * (im.saiz || 1) * G0.width / G0.height / 2 : 84) * ISY[nm].s; });
    const ki = Math.min(...X.map((x, i) => x - L[i])), ka = Math.max(...X.map((x, i) => x + L[i])), z = jepit(516 / (ka - ki), 1, had), a = Math.min(...V.map(nm => atas(nm, t))); return { x: (ki + ka) / 2, y: a + (480 - aras) / z, z }; };
  const fokus = (v, t) => {
    if (typeof v === 'object') return { x: 270, y: 480, z: 1, ...v }; const [m, nm] = v.split('>')[0].split(':');
    if (m === 'kumpul') return kumpul(t);
    if (m === 'lebar' || !m) return { x: cfg.pusat ?? 270, y: 480, z: 1 };
    if (!ISY[nm]) { beri(`kamera "${v}": watak tiada`); return { x: 270, y: 480, z: 1 }; }
    if (m === 'dua') { const q = kedudukan(nm, t), s = ISY[nm].s, lain = adaan(t).filter(k => k !== nm).map(k => kedudukan(k, t).x - q.x).sort((a, b) => Math.abs(a) - Math.abs(b))[0] || 0, z = 1.34 / s; return { x: q.x + jepit(lain * .42, -W * .2 / z, W * .2 / z), y: atas(nm, t) + 265 / z, z }; }
    const q = kedudukan(nm, t), s = ISY[nm].s, d = RENDAH[pada(ISY[nm].pose, t)[0].v] || 0, im = cfg.watak[nm].imej;
    if (im) { const G0 = GAMBAR[im.gambar], [u, v] = im.muka || [.5, .3], wd = G0 ? im.tinggi * G0.width / G0.height : 0; return { x: q.x + (im.cermin === false ? 1 : pada(ISY[nm].arah, t)[0].v) * (u - .5) * wd * s, y: q.y + ((v - 1) * im.tinggi + 34) * s, z: Math.min(m === 'rapat' ? 2.3 : 1.7, (m === 'rapat' ? 1.75 : 1.3) / s / (im.saiz || 1)) }; }
    return m === 'rapat' ? { x: q.x + 8 * pada(ISY[nm].arah, t)[0].v, y: q.y - (401 - d) * s, z: 2.1 / s } : { x: q.x, y: q.y - (367 - d) * s, z: 1.55 / s };
  };
  const kamera = t => {
    let c = null;
    for (const k of KAM) { if (k.t > t) break; const f = fokus(k.v, Math.max(k.t, Math.min(t, TAMAT))), d = typeof k.v === 'object' ? k.v.lama : +(k.v.split('>')[1] || 0); c = c && d ? (e => ({ x: camp(c.x, f.x, e), y: camp(c.y, f.y, e), z: camp(c.z, f.z, e), t: k.t }))(dua((t - k.t) / d)) : { ...f, t: k.t }; }
    const v = KAM.findLast(k => k.t <= t)?.v, o = typeof v === 'object' ? v : {};
    const z = c.z * (1 + .012 * jepit((t - c.t) / 4)), L = TEMPAT[pada(TPT, t)[0].v].lebar, hw = W / 2 / z, hh = H / 2 / z, ki = 270 - L / 2, ka = 270 + L / 2;
    return { x: jepit(c.x, Math.min(ki + hw, 270), Math.max(ka - hw, 270)), y: jepit(c.y, hh, H - hh), z, susun: o.susun, kabur: o.kabur };
  };

  // ---------- lukisan asas ----------
  let g = G;
  const garis = (p, w, c = HIT) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); };
  const bentuk = (d, isi, w = 4, c = HIT) => { const p = new Path2D(d); if (isi) { g.fillStyle = isi; g.fill(p); } if (w) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(p); } return p; };
  const bulat = (x, y, rx, ry, isi, w = 4, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, 7); if (isi) { g.fillStyle = isi; g.fill(); } if (w) { g.strokeStyle = HIT; g.lineWidth = w; g.stroke(); } };
  const gelap = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.round(jepit(v * k, 0, 255)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  const lutut = (a, b, l1, l2, arah) => { let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; const m = l1 + l2 - 1; if (d > m) { b = [a[0] + dx / d * m, a[1] + dy / d * m]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = m; } const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); return [[a[0] + dx / d * k - dy / d * h * arah, a[1] + dy / d * k + dx / d * h * arah], b]; };
  const jejariSiku = (p, r) => { if (!p[2]) return r; const u = [p[0][0] - p[1][0], p[0][1] - p[1][1]], v = [p[2][0] - p[1][0], p[2][1] - p[1][1]], a = Math.hypot(...u), b = Math.hypot(...v), k = Math.acos(jepit((u[0] * v[0] + u[1] * v[1]) / (a * b || 1), -1, 1)); return Math.min(r, .6 * Math.min(a, b) * Math.tan(k / 2)); };   // lipatan rapat: lengkung kecil, tidak memancut keluar
  const lengkung = (p, w, c, r = 3) => { r = jejariSiku(p, r); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...p[0]); if (p[2]) g.arcTo(...p[1], ...p[2], r); g.lineTo(...p.at(-1)); g.stroke(); };
  // tangan: tapak + ibu jari + empat jari. Arah jari = +x tempatan, ibu jari di sebelah -y (balik = cermin)
  // tangan orang lidi: siluet hitam ringkas (tapak + ibu jari), tiada jari, garis atau warna kulit
  const JARI = {
    r: { b: [[[-3, 0], [10, 1], 15]], ibu: [[-1, -3], [7, -11], 6.5] },
    g: { b: [[[-2, 0], [6, 0], 18]], ibu: [[-1, -5], [6, -10], 6.5] },
    B: { b: [[[-3, 0], [13, 1], 16]], ibu: [[-1, -4], [6, -17], 6.5] },
    b: { b: [[[-3, 0], [13, 1], 16]], ibu: [[-1, -4], [6, -17], 6.5] },
    G: { b: [[[-2, 0], [6, 0], 18]], ibu: [[-1, -5], [7, -11], 6.5] },
    t: { b: [[[-2, 1], [6, 1], 17], [[4, -4], [26, -6], 6.5]], ibu: [[-1, -4], [6, -12], 6] } };
  // sebelah ibu jari ikut anatomi: tapak menghadap kita = ibu jari ke arah badan / ke atas; belakang tangan = ke badan bila tergantung, ke atas bila melintang, ke luar bila tegak
  const sisiIbu = (jenis, arah, i) => { const o = i ? 1 : -1, d = 'bGt'.includes(jenis) ? [-o, -.9] : [-o * Math.sin(arah), -Math.abs(Math.cos(arah))]; return Math.sin(arah) * d[0] - Math.cos(arah) * d[1] >= 0 ? 1 : -1; };
  const tapak = (p, arah, jenis, sisi) => { const j = JARI[jenis] || JARI.r; g.save(); g.translate(...p); g.rotate(arah); g.scale(1, sisi); for (const [a, b, w] of j.b) garis([a, b], w); garis([j.ibu[0], j.ibu[1]], j.ibu[2]); g.restore(); };
  // memegang telefon: tapak hitam di belakang telefon, ibu jari di tepi sebelah muka
  const genggam = o => { g.save(); g.scale(o, 1); garis([[-4, 20], [-1, 7]], 20); garis([[4, 14], [13, -4]], 7); g.restore(); };
  // garis lipatan kain: hujung halus, tengah tebal
  const kedut = (arr, c, w = 3.4) => { for (const [a, k, b] of arr) helai(a, k, b, w, c); };
  const BENDA = {
    telefon: () => { // kita nampak belakang telefon; skrin menghadap pemegangnya
      bentuk('M-13,-29 Q-13,-33 -9,-33 L9,-33 Q13,-33 13,-29 L13,29 Q13,33 9,33 L-9,33 Q-13,33 -13,29 Z', '#3F6FA3', 4); bentuk('M-9,-28 Q-9,-30 -7,-30 L2,-30 Q4,-30 4,-28 L4,-14 Q4,-12 2,-12 L-7,-12 Q-9,-12 -9,-14 Z', '#2A4A70', 2);
      for (const y of [-25.5, -17]) { bulat(-2.5, y, 3.6, 3.6, '#12161F', 1.2); bulat(-3.6, y - 1, 1.1, 1.1, '#9CC4EC', 0); } bulat(9, -25, 1.6, 1.6, '#F6F0D0', 0); },
    mikrofon: () => { bentuk('M-8,-6 L8,-6 L5.5,40 Q0,44 -5.5,40 Z', '#3A3D47', 3.5); garis([[-3, 0], [-2, 34]], 2.4, '#737885'); bentuk('M-10,-10 L10,-10 L9,-3 L-9,-3 Z', '#C9A23E', 3); bulat(0, -23, 15, 16, '#9BA0AB', 4); g.save(); g.beginPath(); g.ellipse(0, -23, 13, 14, 0, 0, 7); g.clip(); for (let i = -40; i < 40; i += 6) { garis([[i, -40], [i + 24, -6]], 1.3, '#5E636E'); garis([[i + 24, -40], [i, -6]], 1.3, '#5E636E'); } g.restore(); bulat(-5, -29, 4, 5, 'rgba(255,255,255,.45)', 0); bentuk('M2,8 h4 v7 h-4 Z', '#D9534A', 1.5); },
    cawan: () => { bentuk('M15,-9 C32,-12 32,13 12,12', null, 9); bentuk('M15,-9 C32,-12 32,13 12,12', null, 3, '#F4F1E8'); bentuk('M-18,-18 L18,-18 C18,0 15,12 11,19 L-11,19 C-15,12 -18,0 -18,-18 Z', '#F4F1E8', 4); bulat(0, -18, 18, 5, '#7A4A2C', 3.5); bentuk('M-17,-4 L17,-4 L16,3 L-16,3 Z', '#D9534A', 0); garis([[-11, -8], [-9, 10]], 2.5, '#CFCABB'); for (const x of [-7, 5]) helai([x, -26], [x + 9, -36], [x - 1, -48], 3.4, 'rgba(255,255,255,.75)'); },
    kertas: () => { bentuk('M-24,-32 L13,-32 L24,-21 L24,32 L-24,32 Z', '#FBFAF4', 3.5); bentuk('M13,-32 L13,-21 L24,-21 Z', '#D8D4C6', 2.5); garis([[-16, -21], [4, -21]], 4, '#4A6FA5'); for (const [y, x] of [[-10, 16], [-3, 14], [4, 16], [11, 9]]) garis([[-16, y], [x, y]], 2, '#8B8F98'); helai([6, 25], [12, 14], [18, 24], 2.6, '#2B4A86'); },
    bantal: () => { const q = bentuk('M-64,-35 C-55,-43 -47,-39 -36,-38 C-12,-48 16,-48 38,-38 C48,-40 59,-43 66,-35 C63,-26 58,-20 59,-12 C62,2 62,10 58,20 C59,28 66,35 62,42 C53,46 46,41 36,41 C12,49 -14,49 -36,41 C-46,42 -57,46 -64,39 C-63,30 -57,24 -57,16 C-61,4 -61,-6 -57,-16 C-57,-22 -64,-26 -64,-35 Z', '#F2EFE6', 0); g.save(); g.clip(q);
      for (let x = -56; x < 64; x += 16) g.fillStyle = '#C9D9E6', g.fillRect(x, -50, 5, 100); const r = g.createLinearGradient(-50, 40, 30, -40); r.addColorStop(0, 'rgba(60,60,90,.3)'); r.addColorStop(.55, 'rgba(60,60,90,0)'); g.fillStyle = r; g.fillRect(-70, -50, 140, 100); g.restore();
      g.strokeStyle = HIT; g.lineWidth = 4.5; g.stroke(q); kedut([[[-50, -29], [-38, -24], [-26, -12]], [[52, -29], [42, -22], [36, -10]], [[-50, 32], [-38, 26], [-30, 14]], [[50, 34], [40, 28], [34, 16]]], '#9D978A', 3); },
    beg: () => { bentuk('M-13,-20 C-13,-44 13,-44 13,-20', null, 9); bentuk('M-13,-20 C-13,-44 13,-44 13,-20', null, 3.5, '#A93B34'); bentuk('M-27,-20 Q0,-26 27,-20 L32,26 Q0,34 -32,26 Z', '#D9534A', 4); bentuk('M-20,0 L20,0 L22,23 Q0,28 -22,23 Z', '#C4463E', 3); garis([[-24, -10], [24, -10]], 3, '#7E2722'); garis([[14, -10], [16, -3]], 3, '#E9C96A'); garis([[-16, 5], [16, 5]], 1.6, '#F0A29C'); bulat(0, 0, 3, 3, '#E9C96A', 1.6); },
  };
  const lukisBenda = k => { if (BENDA[k]) return BENDA[k](); const im = GAMBAR[k]; if (im?.besar && TANPA_JATUH) return; if (im) { const h = im.tg || 80, w = im.width / im.height * h, [u, v] = im.pusat || [.5, .5]; g.drawImage(im, -w * u, -h * v, w, h); } else beri(`benda "${k}" tiada`); };

  // ---------- mulut: ikut suku kata semasa bercakap ----------
  let SENYAP = false;   // poster: mulut ikut rupa, bukan suara
  const bibir = (nm, t) => { if (SENYAP) return null;
    const u = Math.floor(t * 15) / 15 + .001, x = KATA.find(q => q.siapa === nm && u >= q.s && u < q.e); if (!x) return null;
    const h = bersih(x.w).replace(/ng|ny/g, 'k'), b = [...h].map(c => 'aeiou'.includes(c) ? 1.5 : .7), jum = b.reduce((a, c) => a + c, 0); let k = (u - x.s) / (x.e - x.s) * jum, i = 0;
    while (i < h.length - 1 && k > b[i]) k -= b[i++]; return BIB[jenisHuruf(h[i] || 'a')];
  };
  const RAMBUT0 = '#2A262D', warnaCampurHex = h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .78).toString(16).padStart(2, '0')).join('');
  // ---------- rambut: helaian tumbuh dari pusat P ke setiap hujung, dengan bayang, alur gelap dan kilauan ----------
  const helai = (a, k, b, w, c, m = 0, n = 1) => { const q = u => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * k[0] + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * k[1] + u * u * b[1]], A = [], B = [];
    for (let i = 0; i <= 10; i++) { const u = m + (n - m) * i / 10, [x, y] = q(u), [x2, y2] = q(u + .01), L = Math.hypot(x2 - x, y2 - y) || 1, l = w / 2 * Math.sin(Math.PI * i / 10); A.push([x - (y2 - y) / L * l, y + (x2 - x) / L * l]); B.unshift([x + (y2 - y) / L * l, y - (x2 - x) / L * l]); }
    g.fillStyle = c; g.beginPath(); [...A, ...B].forEach((v, i) => i ? g.lineTo(...v) : g.moveTo(...v)); g.fill(); };
  const warnaCampur = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.round(k > 0 ? camp(v, 255, k) : v * (1 + k)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  // hujung: [x, y, lengkung] ; kilau = julat [mula, tamat] sepanjang helaian yang bercahaya
  const rambutKena = (d, c, P, hujung, kilau = [.3, .62]) => {
    const q = bentuk(d, c, 0), kw = (a, b, l) => [(a[0] + b[0]) / 2 - (b[1] - a[1]) * l, (a[1] + b[1]) / 2 + (b[0] - a[0]) * l]; g.save(); g.clip(q);
    g.fillStyle = c; g.fillRect(-120, -130, 240, 270);
    hujung.forEach((h, i) => { const n = hujung[i + 1]; if (!n) return; const a = [P[0] + (i % 3 - 1) * 3, P[1]], m = [(h[0] + n[0]) / 2, (h[1] + n[1]) / 2], l = ((h[2] || 0) + (n[2] || 0)) / 2;
      if (i % 2) helai(a, kw(a, m, l), m, 5, warnaCampur(c, .26), kilau[0], kilau[1]); else helai(a, kw(a, h, h[2] || 0), h, 3, warnaCampur(c, -.55), .4, 1); });
    g.restore(); g.strokeStyle = HIT; g.lineWidth = 4; g.lineJoin = g.lineCap = 'round'; g.stroke(q); };
  const RAMBUT = {
    botak: () => {},
    pendek: c => { rambutKena('M-70,10 C-68,2 -68,-2 -69,-8 C-84,-24 -80,-56 -63,-68 C-62,-80 -46,-90 -32,-89 C-27,-99 -8,-103 3,-96 C17,-105 40,-99 47,-88 C64,-85 77,-64 74,-47 C78,-38 74,-28 67,-18 C65,-29 61,-38 55,-45 C53,-40 49,-37 44,-35 C44,-42 41,-49 36,-53 C31,-46 24,-41 15,-38 C17,-45 15,-51 11,-56 C4,-47 -6,-41 -17,-38 C-15,-45 -16,-50 -19,-55 C-26,-46 -36,-38 -44,-30 C-50,-21 -51,-9 -53,5 L-60,17 Z', c, [-18, -88],
        [[-66, 6, .2], [-74, -36, .22], [-54, -8, .12], [-44, -31, .1], [-18, -39, .03], [-3, -46, -.05], [14, -39, -.12], [27, -45, -.16], [44, -36, -.2], [56, -44, -.24], [67, -20, -.3], [74, -46, -.34]]);
      garis([[-20, -92], [-27, -105]], 3); garis([[-14, -94], [-13, -107]], 3); },
    cacak: c => rambutKena('M-70,0 C-74,-12 -80,-20 -90,-26 C-82,-31 -76,-33 -70,-33 C-75,-45 -83,-53 -92,-60 C-79,-63 -68,-61 -60,-57 C-61,-71 -65,-82 -72,-92 C-56,-90 -44,-82 -36,-72 C-35,-87 -30,-99 -21,-111 C-13,-101 -8,-90 -6,-79 C2,-92 13,-103 28,-111 C27,-98 26,-88 23,-78 C36,-87 49,-93 65,-95 C58,-84 54,-75 51,-66 C62,-69 75,-69 88,-62 C77,-57 70,-49 66,-40 C74,-36 79,-29 81,-20 C73,-24 67,-29 61,-36 C52,-49 38,-56 25,-57 L16,-47 L6,-58 L-6,-48 L-15,-56 C-30,-48 -42,-34 -47,-18 C-51,-7 -52,0 -53,7 L-62,15 Z', c, [0, -42],
      [[-88, -27, .1], [-68, -34, .06], [-90, -60, .08], [-60, -57, .05], [-71, -91, .08], [-36, -72, .02], [-21, -109, .06], [-6, -80, 0], [27, -109, -.05], [23, -78, 0], [63, -94, -.08], [51, -66, -.04], [86, -62, -.1], [66, -41, -.05], [80, -21, -.12]], [.5, .8]),
    sikat: c => rambutKena('M-69,10 C-70,2 -70,-4 -70,-10 C-84,-34 -72,-70 -44,-80 C-20,-104 34,-108 58,-86 C78,-78 82,-52 72,-34 C71,-28 69,-22 65,-16 C64,-28 60,-38 53,-45 C36,-42 14,-44 -4,-50 C-18,-54 -30,-58 -40,-64 C-46,-50 -51,-24 -53,6 L-60,17 Z', c, [-42, -76],
      [[-62, 12, .12], [-72, -28, .16], [-53, 0, .06], [-46, -44, 0], [-20, -55, -.06], [8, -47, -.14], [34, -43, -.2], [54, -44, -.26], [66, -20, -.34], [74, -38, -.38], [76, -60, -.4]], [.35, .7]),
    uban: () => { rambutKena('M-66,-26 C-76,-30 -86,-22 -84,-12 C-92,-6 -92,6 -85,10 C-86,20 -76,27 -65,24 C-56,14 -57,-14 -66,-26 Z', '#A9ACB2', [-62, 0], [[-70, -26, .1], [-84, -14, .05], [-90, 0, 0], [-85, 12, -.05], [-70, 24, -.1]], [.3, .8]); for (const [x, y, k] of [[-18, -94, -8], [0, -98, 4], [16, -94, 14]]) helai([x * .6, -68], [x * .6 + k, -84], [x + k, y], 3.4, '#8E9198'); },
    panjang: c => rambutKena('M-62,84 C-70,66 -80,52 -80,30 C-94,-14 -84,-70 -46,-84 C-24,-102 30,-102 50,-82 C76,-72 82,-36 68,-4 C66,-20 60,-34 50,-44 C40,-42 28,-44 18,-50 C14,-56 10,-60 8,-64 C0,-50 -16,-36 -34,-28 C-46,-12 -48,6 -46,24 C-46,46 -42,62 -36,88 C-44,86 -48,82 -51,76 C-53,82 -57,85 -62,84 Z', c, [6, -92],
      [[-61, 82, .2], [-78, 34, .24], [-51, 76, .16], [-38, 84, .12], [-46, 20, .12], [-34, -30, .1], [-10, -44, .06], [8, -62, 0], [28, -46, -.08], [50, -45, -.14], [68, -8, -.24], [74, -44, -.28]], [.25, .5]),
    tudung: c => { const p = new Path2D(); p.addPath(new Path2D('M4,-88 C-78,-90 -92,-20 -82,34 C-78,62 -86,92 -74,122 C-30,146 40,146 72,118 C80,84 70,72 72,40 C86,-26 74,-88 4,-88 Z')); p.addPath(new Path2D('M12,-58 C60,-58 66,-14 60,16 C54,48 34,62 12,62 C-22,62 -42,36 -42,4 C-42,-34 -24,-58 12,-58 Z')); g.fillStyle = c; g.fill(p, 'evenodd'); g.strokeStyle = HIT; g.lineWidth = 4; g.stroke(p); garis([[-34, 74], [-10, 92], [26, 96]], 3, gelap(c, .62)); garis([[-60, 66], [-52, 104]], 3, gelap(c, .62)); },
    songkok: () => { bentuk('M-62,-34 L-52,-92 C-20,-102 34,-102 58,-88 L66,-34 C30,-50 -24,-50 -62,-34 Z', '#1C1D24', 4); garis([[-50, -78], [54, -76]], 3, '#3A3C48'); },
    kopiah: () => bentuk('M-66,-26 C-64,-92 60,-96 66,-28 C30,-46 -30,-46 -66,-26 Z', '#F7F5EE', 4),
    topi: c => { bentuk('M-68,-20 C-74,-92 62,-100 66,-28 Z', c, 4); bentuk('M20,-38 C60,-44 100,-34 108,-20 C80,-14 40,-16 20,-22 Z', gelap(c.startsWith('#') ? c : '#333333', .75), 4); },
  };
  const rambutBelakang = w => {   // rambut panjang jatuh di BELAKANG badan, jadi dilukis sebelum badan
    if (w.rambut === 'panjang') rambutKena('M-60,-40 C-92,10 -86,86 -70,120 C-62,116 -56,112 -50,104 C-44,114 -34,118 -26,118 C-18,112 -12,108 -6,104 C4,114 14,118 24,118 C30,112 34,108 38,102 C44,112 50,118 58,120 C76,80 80,0 58,-40 Z', warnaCampurHex(w.warnaRambut || RAMBUT0), [0, -60], [[-70, 118, .1], [-50, 106, .07], [-26, 116, .03], [-6, 106, 0], [24, 116, -.03], [38, 104, -.06], [58, 118, -.1]], [.55, .8]);
  };
  function kepala(w, nm, t, f0, f1, k) {
    const f = {}; for (const p in f1) f[p] = p === 'bul' ? f1[p] : camp(f0[p], f1[p], k);
    const ck = bibir(nm, t), jerit = f.buka > .85 && !ck ? 1 : 0, kulit = w.kulit || '#FFFFFF', r = 70, reg = 1 + .1 * jerit * k, gx = ISY[nm] ? pada(ISY[nm].pandang, t)[0].v : 0;
    if (jerit) g.translate(Math.sin(t * 61) * 1.6, Math.cos(t * 53) * 1.3);
    if (MUKA) { const m = g.getTransform(); MUKA.push({ nm, x: m.e, y: m.f, r: r * Math.hypot(m.a, m.b) }); }
    const kep = () => { g.beginPath(); g.ellipse(0, (reg - 1) * r * .6, r, r * reg, 0, 0, 7); };
    if (!w.imej) { kep(); g.fillStyle = kulit; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(20,24,40,.13)'; g.beginPath(); g.ellipse(0, 0, 90, 90, 0, 0, 7); g.ellipse(17, -7, r + 4, (r + 5) * reg, 0, 0, 7); g.fill('evenodd'); g.restore(); kep(); g.strokeStyle = HIT; g.lineWidth = 5; g.stroke(); }
    // mata + kening
    const kelip = f1.bul < 2 && !jerit && ((t + hash(nm) % 17 * .31) % 3.3) < .11, mx = [-6, 37], my = -8;
    mx.forEach((x, i) => {
      const e = i ? .94 : 1;
      if (f.bul === 3) { g.beginPath(); g.moveTo(x - 14, my - 2); g.quadraticCurveTo(x, my + 13, x + 14, my - 2); g.strokeStyle = HIT; g.lineWidth = 5; g.stroke(); }
      else if (f.bul === 2) { g.beginPath(); g.moveTo(x - 14, my + 5); g.quadraticCurveTo(x, my - 15, x + 14, my + 5); g.strokeStyle = HIT; g.lineWidth = 5; g.stroke(); }
      else if (kelip) garis([[x - 13, my + 1], [x + 13, my + 1]], 4.5);
      else if (f.bul === 0) bulat(x + gx * 4, my, 6 * f.b, 9 * f.b, HIT, 0);
      else { const R = 18.5 * f.b * e; bulat(x, my, R, R, '#fff', 0); g.save(); g.beginPath(); g.ellipse(x, my, R, R, 0, 0, 7); g.clip();
        if (jerit) for (const [a, b, c, d] of [[-1, -.4, -.5, -.2], [-1, .3, -.55, .15], [1, -.3, .55, -.15], [.9, .5, .5, .25]]) garis([[x + a * R, my + b * R], [x + c * R, my + d * R]], 1.4, '#C8433C');
        bulat(x + (jerit ? 0 : 5 + gx * 7), my + 1, 7 * f.anak, 7.6 * f.anak, HIT, 0);
        if (f.kel > .02) { g.fillStyle = gelap(kulit, .84); g.fillRect(x - R, my - R, R * 2, R * 2 * f.kel); garis([[x - R, my - R + R * 2 * f.kel], [x + R, my - R + R * 2 * f.kel]], 3.4); } g.restore(); bulat(x, my, R, R, null, 3.6); }
      const s = i ? -1 : 1, by = my - (f.bul === 1 ? 24 * f.b : 24) - f.ky * .75 - (i ? f.beng : 0); garis([[x - 13, by - s * f.ks * 13], [x + 13, by + s * f.ks * 13]], 5);
    });
    if (w.misai) bentuk('M-8,24 C2,12 14,16 18,20 C24,14 38,14 44,24 C32,32 24,28 18,26 C12,30 2,32 -8,24 Z', w.misai === true ? '#17181D' : w.misai, 3);
    if (w.kaca) { bulat(-6, my, 23, 21, null, 4); bulat(37, my, 21, 21, null, 4); garis([[17, my], [16, my]], 4); garis([[-29, my - 3], [-62, my - 9]], 4); }
    // mulut
    const X = 19, Y = (w.misai ? 40 : 32) + (jerit ? 8 : 0);
    let [mw, mh] = ck || (f.buka ? [30, 30 * f.buka] : [0, 0]); if (jerit) { mw = 34 * k + 6; mh = 52 * k + 4; }
    if (w.imej?.mulut === false) { /* paruh atau mulut sudah ada dalam gambar */ }
    else if (mh < 2) { const l = ck ? 12 : 17; g.beginPath(); g.moveTo(X - l, Y - f.sen * 4); g.quadraticCurveTo(X + 2, Y + f.sen * 11, X + l, Y - f.sen * 5); g.strokeStyle = HIT; g.lineWidth = 4.5; g.stroke(); }
    else { const a = X - mw / 2, b = X + mw / 2, q = f.sen * (jerit ? 0 : 5), y0 = Y - mh * .42, d = jerit ? `M${a},${y0 + 6} Q${X},${y0 - 10} ${b},${y0 + 6} L${b + 5},${y0 + mh} Q${X},${y0 + mh + 16} ${a - 5},${y0 + mh} Z` : mw < 21 ? `M${X - mw / 2},${Y} A${mw / 2},${mh / 2} 0 1 1 ${X + mw / 2},${Y} A${mw / 2},${mh / 2} 0 1 1 ${X - mw / 2},${Y} Z` : `M${a},${y0 - q * .7} Q${X},${y0 + q * .6} ${b},${y0 - q} C${b + 1},${y0 + mh * 1.1} ${a - 1},${y0 + mh * 1.25} ${a},${y0 - q * .7} Z`;
      const p = new Path2D(d); g.fillStyle = '#3A0F12'; g.fill(p); g.save(); g.clip(p); if (mw >= 21) { g.fillStyle = '#fff'; g.fillRect(a - 8, y0 - 12, mw + 16, 12 + (jerit ? 9 : mh < 11 ? 7 : 6)); } if (mh > 12) { bulat(X + 1, y0 + mh * (jerit ? 1.05 : .95), mw * .36, mh * .3, '#D9606A', 0); } g.restore(); g.strokeStyle = HIT; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke(p); }
    if (jerit) { garis([[-34, 18], [-28, 24]], 3); }
    if (!w.imej) (RAMBUT[w.rambut || 'botak'] || RAMBUT.botak)(w.warnaRambut || (w.rambut === 'tudung' ? '#C96A7B' : RAMBUT0));
    for (const h of w.hias || []) { const im = GAMBAR[h.gambar]; if (im) { const hh = h.w * im.height / im.width; g.drawImage(im, h.x - h.w / 2, h.y - hh, h.w, hh); } }   // topi, mahkota, topeng: x tengah, y tapak, dalam ruang kepala
    if (f1.bul === 2) for (const s of [-1, 1]) { const u = (t * 1.6 + (s > 0 ? .4 : 0)) % 1; bulat(16 + s * (44 + u * 26), 4 + u * u * 60, 5, 7.5, '#69B8F0', 2.5); }
  }
  // ---------- badan ----------
  const BADAN = 'M-16,-368 C-30,-364 -47,-360 -52,-342 C-49,-320 -46,-300 -45,-260 C-44,-236 -45,-214 -46,-196 C-20,-188 22,-188 47,-196 C46,-214 45,-236 46,-260 C47,-300 50,-320 53,-342 C48,-360 32,-364 18,-368 Z';
  const BADANP = 'M-16,-368 C-30,-364 -47,-360 -52,-342 C-49,-320 -46,-300 -47,-250 C-50,-200 -55,-150 -58,-112 C-24,-102 26,-102 60,-112 C56,-150 51,-200 48,-250 C47,-300 50,-320 53,-342 C48,-360 32,-364 18,-368 Z';
  const PANJANG = ['kemeja', 'hoodie', 'kurung', 'jaket'];
  // satu lengan: kulit, lengan baju bersambung terus dengan bahu, jahitan bahu, lipatan siku, manset
  const lorek = (p, w, c, r) => { g.save(); g.translate(-5, 3); lengkung(p, w, c, r); g.restore(); };
  // lengan orang lidi: batang hitam yang keluar dari tengah bukaan lengan baju (pendek: tshirt, vest; panjang: PANJANG)
  function lukisLengan(w, i, sd, jenis, benda, sudutBenda = 0, sdAkhir = sd) {
    const [s, e, h] = lenganDari(sd, i), arah = Math.atan2(h[1] - e[1], h[0] - e[0]);
    const bj = w.warnaBaju || '#3E7CB1', c = i ? bj : gelap(bj, .9), tua = gelap(bj, .7), pj = PANJANG.includes(w.baju), m = i ? -1 : 1;
    // hujung lengan baju: pada lengan atas (pendek) atau dekat pergelangan (panjang)
    const a = pj ? e : s, b = pj ? h : e, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, pg = pj ? L * .8 : 34, lb = pj ? 11 : 15.5;
    const titik = (d, n) => [a[0] + ux * d - uy * n, a[1] + uy * d + ux * n], poli = pt => { g.beginPath(); pt.forEach((q, k) => g[k ? 'lineTo' : 'moveTo'](...q)); };
    if (pj) { // tiub mengikut siku, hujung rata
      g.save(); g.beginPath(); g.rect(-900, -900, 1800, 1800); const q = [titik(pg, -17), titik(pg, 17), titik(pg + 22, 17), titik(pg + 22, -17)]; g.moveTo(...q[0]); for (const k of q.slice(1)) g.lineTo(...k); g.closePath(); g.clip('evenodd');
      lengkung([s, e, titik(pg, 0)], 31, HIT, 9); lengkung([s, e, titik(pg, 0)], 22, c, 9); g.restore(); }
    else { bulat(...s, 13, 13, null, 9); bulat(...s, 13, 13, c, 0); poli([titik(0, 13), titik(pg, lb), titik(pg, -lb), titik(0, -13)]); g.strokeStyle = HIT; g.lineWidth = 9; g.lineJoin = 'round'; g.lineCap = 'butt'; g.stroke(); g.closePath(); g.fillStyle = c; g.fill(); }
    // bahu bercantum dengan badan: buang garis di sebelah dalam
    const W1 = pj ? 22 : 26; for (const [x0, lx, cc] of i ? [[-200, 400, c]] : [[-200, 170.5, c], [-30, 200, bj]]) { g.save(); g.beginPath(); g.rect(x0, -420, lx, 300); g.clip(); garis([[s[0], s[1] + 1], [s[0] + m * 13, s[1] + 6]], W1, cc); g.restore(); }
    // bukaan lengan baju: jalur tepi, kemudian batang hitam keluar dari tengahnya
    garis([titik(pg - 7, -lb + 2), titik(pg - 7, lb - 2)], 2, tua); garis([titik(pg, -lb - 2.2), titik(pg, lb + 2.2)], 4.5); garis([titik(pg + 3, 0), b], 10);
    if (!pj) lengkung([titik(pg + 3, 0), e, h], 10, HIT);
    if (benda) { g.save(); g.translate(h[0] + benda[1], h[1] + benda[2]); g.rotate(sudutBenda); if (i) g.scale(-1, 1); lukisBenda(benda[0]); if (benda[0] === 'telefon') genggam(1); g.restore(); if (benda[0] === 'telefon') { garis([h, [camp(h[0], e[0], pj ? .14 : .4), camp(h[1], e[1], pj ? .14 : .4)]], 10); return h; } }
    const [, e2, h2] = lenganDari(sdAkhir, i); if (benda) jenis = 'G'; tapak(h, arah, jenis, sisiIbu(jenis, Math.atan2(h2[1] - e2[1], h2[0] - e2[0]), i)); return h;
  }
  function badan(w, duduk) {
    const c = w.warnaBaju || '#3E7CB1', j = w.baju || 'tshirt', gl = gelap(c, .74), jh = gelap(c, .5), cr = warnaCampur(c, .16), pj = j === 'kurung' && !duduk, bw = pj ? -112 : -196;
    if (j === 'hoodie') { bentuk('M-34,-352 C-44,-384 -22,-396 4,-394 C32,-396 50,-382 40,-352 Z', gl, 4.5); }
    const p = bentuk(pj ? BADANP : BADAN, c, 0); g.save(); g.clip(p);
    g.fillStyle = 'rgba(10,14,40,.13)'; g.fillRect(-70, -376, 40, 290);
    kedut([[[-46, -304], [-32, -296], [-24, -278]], [[47, -304], [35, -295], [29, -276]], [[47, -226], [32, -217], [20, -222]]], gl, 3.6);
    if (j === 'vest') { for (const y of [-262, -222]) { g.fillStyle = '#E7ECEF'; g.fillRect(-60, y, 130, 13); g.fillStyle = '#B9C4CC'; g.fillRect(-60, y + 9, 130, 4); } garis([[9, -350], [9, -190]], 5, gl); for (let y = -346; y < -192; y += 6) garis([[7, y], [11, y]], 1.4, '#E7ECEF'); bentuk('M20,-306 h20 v24 h-20 Z', gelap(c, .9), 2.4, jh); }
    if (j === 'jaket') { g.fillStyle = w.dalam || '#F2F0EA'; g.beginPath(); g.moveTo(-10, -372); g.lineTo(30, -372); g.lineTo(18, -180); g.lineTo(5, -180); g.fill(); helai([10, -350], [12, -300], [11, -230], 2.4, '#C9C4B6'); garis([[-10, -368], [5, -186]], 3.5); garis([[30, -368], [18, -186]], 3.5); bentuk('M-12,-368 L-30,-340 L-20,-332 L-26,-322 L-2,-282 Z', cr, 3); bentuk('M31,-368 L44,-340 L36,-332 L40,-322 L24,-282 Z', cr, 3); garis([[-34, -232], [-14, -228]], 3, jh); bulat(-1, -238, 3, 3, jh, 1.2); bulat(24, -304, 0, 0, null, 0); garis([[34, -300], [46, -302]], 3, jh); }
    if (j === 'hoodie') { bentuk('M-50,-208 C-20,-200 22,-200 52,-208 L52,-186 L-50,-186 Z', gl, 2.6);  }
    if (j === 'kurung') for (const [x, y, z] of [[-28, -316, 1], [30, -326, .9], [-20, -262, .8], [26, -272, 1.1], [-32, -222, 1], [6, -230, .8], [38, -216, .9], [-14, -178, 1.1], [24, -166, 1], [-42, -146, .9], [4, -134, .9], [46, -134, .8]]) if (y < -200 || pj) { for (let k = 0; k < 5; k++) bulat(x + 5.4 * z * Math.cos(k * 1.257), y + 5.4 * z * Math.sin(k * 1.257), 3.8 * z, 3.8 * z, warnaCampur(c, .55), 0); bulat(x, y, 2.8 * z, 2.8 * z, '#F2C94C', 0); helai([x + 8 * z, y + 4], [x + 13 * z, y + 4], [x + 15 * z, y + 11], 3.6, warnaCampur(c, .3)); }
    g.restore(); g.strokeStyle = HIT; g.lineWidth = 4.5; g.lineJoin = 'round'; g.stroke(p);
    if (j === 'kemeja' || j === 'vest') { if (j === 'kemeja') { garis([[4, -340], [4, -193]], 1.8, jh); for (const y of [-322, -292, -262, -232, -206]) { bulat(11.5, y, 3, 3, '#F4F0E4', 1.4); } bentuk('M23,-318 L41,-318 L41,-296 L32,-289 L23,-296 Z', gelap(c, .94), 2.2, jh); garis([[23, -312], [41, -312]], 1.6, jh); }
      bentuk('M-15,-370 L10,-346 L-5,-328 L-27,-358 Z', cr, 3.4); bentuk('M20,-370 L12,-346 L25,-328 L36,-358 Z', cr, 3.4); }
    else if (j === 'hoodie') { bentuk('M-27,-364 C-20,-338 24,-338 32,-364 C24,-352 -16,-352 -27,-364 Z', cr, 3.6); for (const [x, d] of [[-4, -3], [15, 3]]) { garis([[x, -347], [x + d, -312]], 6); garis([[x, -347], [x + d, -312]], 2.8, '#F3F1EA'); garis([[x + d, -312], [x + d, -306]], 5, '#8A8D96'); } bentuk('M-27,-210 L-19,-248 L32,-248 L40,-210 Z', gelap(c, .94), 3); }
    else if (j === 'kurung') { bentuk('M-15,-367 C-8,-350 16,-350 21,-367', null, 7, '#F2C94C'); bentuk('M-15,-367 C-8,-350 16,-350 21,-367', null, 2, '#8C6A1B'); garis([[4, -353], [4, -318]], 3, '#8C6A1B'); bulat(4, -350, 3, 3, '#F2C94C', 1.4); }
    else if (j === 'tshirt') { bentuk('M-18,-368 C-10,-346 18,-346 23,-368', null, 11); bentuk('M-18,-368 C-10,-346 18,-346 23,-368', null, 6, cr); }
  }
  // baring di bawah selimut: kepala di x 0 atas bantal, badan ke +x, y = permukaan tilam; bila bangun, selimut tinggal rata di situ
  function baring(nm, w, q, t, ada) {
    const c = w.selimut || '#7C6BA8', n = ada ? Math.sin(t * 2.1) * 2 : 0;
    if (ada) { const [r1, r0, rt] = pada(q.rupa, t), k = r1.t < 0 ? 1 : anjal(rt / .16), f = v => RUPA[v] || RUPA.tenang; bentuk('M44,-62 C70,-84 118,-78 140,-52 L140,-4 L58,-4 Z', w.warnaBaju || '#3E7CB1', 4.5); g.save(); g.translate(0, -56); g.rotate(-1.32); kepala(w, nm, t, f(r0.v), f(r1.v), k); g.restore(); }
    const s = ada ? bentuk(`M96,2 C84,-24 88,-62 106,-${78 + n} C150,-${92 + n} 214,-66 268,-58 C300,-54 316,-74 338,-72 C362,-70 368,-30 366,2 Z`, c, 4.5) : bentuk('M104,2 C96,-14 120,-26 150,-20 C180,-34 214,-14 250,-22 C290,-30 330,-12 362,-18 C376,-10 372,0 368,2 Z', c, 4.5);
    g.save(); g.clip(s); g.strokeStyle = warnaCampur(c, .3); g.lineWidth = 9; for (const x of [150, 210, 270, 330]) { g.beginPath(); g.moveTo(x, 6); g.quadraticCurveTo(x - 10, -50, x + 6, -110); g.stroke(); } g.restore(); g.strokeStyle = HIT; g.lineWidth = 4.5; g.stroke(s);
    if (ada) for (const [x, y] of [[104, -66], [98, -34]]) { garis([[x - 4, y], [x + 8, y]], 17); garis([[x - 2, y - 5], [x + 4, y - 13]], 6.5); }   // tangan memegang tepi selimut
  }
  // watak bergambar: haiwan, mesin atau benda. imej: { gambar, tinggi, muka: [u, v] pusat muka (false = tiada muka), saiz: skala muka, cermin: false = jangan dibalikkan, mulut: false = mata sahaja, apung: true = terbang }
  function watakImej(nm, w, q, t) {
    const o = w.imej, im = GAMBAR[o.gambar]; if (!im) return beri(`gambar watak "${o.gambar}" tiada`);
    const { x, y } = kedudukan(nm, t), a = pada(q.arah, t)[0].v, fz = hash(nm) % 10, cakap = bibir(nm, t), [r1, r0, rt] = pada(q.rupa, t), rk = r1.t < 0 ? 1 : anjal(rt / .18), h = o.tinggi, wd = h * im.width / im.height, [u, v] = o.muka || [.5, .3];
    const lompat = r1.v === 'terkejut' && r1.t > 0 ? -34 * Math.sin(jepit(rt / .28) * Math.PI) : 0, kem = 1 + (cakap ? .02 * Math.sin(t * 13 + fz) : .008 * Math.sin(t * 2.2 + fz)), ap = o.apung ? 9 * Math.sin(t * 2.3 + fz) : 0, jl = q.tempat.some(z => z.d && t >= z.t && t < z.t + z.d);
    g.save(); g.translate(x, y); g.scale(q.s, q.s); if (!o.apung && o.bayang !== false) { g.fillStyle = 'rgba(15,15,30,.2)'; g.beginPath(); g.ellipse(0, 0, wd * .42, 11, 0, 0, 7); g.fill(); }
    g.translate(0, lompat + ap - (jl ? Math.abs(Math.sin(t * 9)) * 14 : 0)); g.rotate((cakap ? .03 : .012) * Math.sin(t * (cakap ? 5.5 : 1.3) + fz)); g.scale(1 / Math.sqrt(kem), kem);
    g.save(); if (o.cermin !== false) g.scale(a, 1); g.drawImage(im, -wd / 2, -h, wd, h); g.restore();
    if (o.muka === false) return g.restore();
    const ux = (o.cermin === false ? 1 : a) * (u - .5) * wd; g.translate(ux, (v - 1) * h); g.scale((o.saiz || 1) * a, o.saiz || 1); g.translate(-15.5, -4); kepala(w, nm, t, RUPA[r0.v] || RUPA.tenang, RUPA[r1.v] || RUPA.tenang, rk); g.restore();
  }
  function watak(nm, t) {
    const w = cfg.watak[nm], q = ISY[nm]; if (!pada(q.nampak, t)[0].v) return; if (w.imej) return watakImej(nm, w, q, t);
    const br = q.pose.findLast(o => o.v === 'baring' && o.t <= t);
    if (br && !(TANPA_JATUH && pada(q.pose, t)[0].v !== 'baring') && pada(TPT, t)[0].v === pada(TPT, Math.max(br.t, 0))[0].v) { const b = kedudukan(nm, Math.max(br.t, 0)); g.save(); g.translate(b.x, b.y); g.scale(q.s * pada(q.arah, br.t)[0].v, q.s); baring(nm, w, q, t, pada(q.pose, t)[0].v === 'baring'); g.restore(); if (pada(q.pose, t)[0].v === 'baring') return; }
    const { x, y, jalan } = kedudukan(nm, t), arah = jalan ? jalan.arah : pada(q.arah, t)[0].v, pose = pada(q.pose, t)[0].v, duduk = pose !== 'berdiri', cakap = bibir(nm, t), fz = hash(nm) % 10;
    const [r1, r0, rt] = pada(q.rupa, t), rk = r1.t < 0 ? 1 : anjal(rt / (r1.v === 'terkejut' ? .2 : .16)), [h1, h0, ht] = pada(q.tangan, t), hk = h1.t < 0 ? 1 : fasaTangan(ht), hw = h1.t < 0 ? 1 : fasaTangan(ht - .035), kejut = r1.v === 'terkejut' && r1.t > 0;
    const A = v => typeof v !== 'string' ? v : duduk && (v === 'rehat' || v === 'riba') ? (pose === 'bersila' ? [-76, -216, 'r', 78, -216, 'r'] : [12, -222, 'r', 74, -224, 'r']) : TANGAN[v] || TANGAN.rehat,   // duduk: tangan di atas lutut
      B = v => { const a = A(v); return jalan && v === 'rehat' ? [a[0] + jalan.ayun * 26, a[1] - Math.abs(jalan.ayun) * 5, 'r', a[3] + jalan.ayun * 26, a[4] - Math.abs(jalan.ayun) * 5, 'r'] : a; },
      a0 = B(h0.v), a1 = B(h1.v), nafas = Math.sin(t * 2.1 + fz) * 1.3, gerak = cakap ? Math.sin(t * 9 + fz) * 1.6 : 0, ay = (RENDAH[pose] || 0) + (jalan ? jalan.turun : 0), lon = kejut ? -26 * Math.sin(jepit(rt / .26) * Math.PI) : 0;
    g.save(); g.translate(x, y); g.scale(q.s, q.s);
    g.fillStyle = 'rgba(15,15,30,.2)'; g.beginPath(); g.ellipse(pose === 'duduk' ? arah * 74 : duduk ? arah * 10 : arah * 6, 2, pose === 'bersila' ? 112 : duduk ? 78 : 70, 11, 0, 0, 7); g.fill();
    g.scale(arah, 1); g.translate(0, lon);
    // kaki
    const lidi = w.seluar === 'lidi', pelikat = w.seluar === 'pelikat', kain = pelikat || w.baju === 'kurung', wk = pelikat ? '#6E3B4E' : gelap(w.warnaBaju || '#3E7CB1', .8), sc = lidi ? HIT : w.seluar || '#2B3240', ayam = !(typeof w.kasut === 'string' && w.kasut.startsWith('#'));
    const kulit = w.kulit || '#FFFFFF', jl = sc.startsWith('#') && !lidi ? sc : '#2B3240', tua = gelap(jl, .7), jh = warnaCampur(jl, .32);
    const tiub = (p, d) => { if (lidi) return garis(p, 13); garis(p, d + 9); garis(p, d, sc); g.save(); g.translate(-5, 2); garis(p, d - 13, tua); g.restore(); };
    const betis = (a, b) => garis([a, b], 11);   // kaki orang lidi: batang hitam
    // hujung seluar: kelim, jahitan sisi, kedut di buku lali dan lutut
    const kelim = (f, d, l) => { if (lidi) return; const [x, y] = f; bentuk(`M${x - d / 2 - 3},${y + 3} Q${x},${y + 9} ${x + d / 2 + 3},${y + 3} L${x + d / 2 + 2},${y + 13} Q${x},${y + 20} ${x - d / 2 - 2},${y + 13} Z`, jl, 3.6); kedut([[[x - d / 2 + 1, y - 8], [x - 2, y - 2], [x + 6, y - 6]], [[x + d / 2 - 2, y - 17], [x + 2, y - 12], [x - 5, y - 15]]], gelap(jl, .5), 3); };
    const kasut = p => { const [x, y] = p; if (ayam) { // kaki orang lidi: siluet hitam ringkas, tumit + tapak
        garis([[x, y - 18], [x, y - 7]], 11); g.fillStyle = HIT; g.beginPath(); g.moveTo(x - 11, y - 5); g.quadraticCurveTo(x - 8, y - 15, x + 4, y - 14); g.quadraticCurveTo(x + 32, y - 12, x + 33, y - 2); g.quadraticCurveTo(x + 33, y + 3, x + 27, y + 3); g.lineTo(x - 7, y + 3); g.quadraticCurveTo(x - 13, y + 3, x - 11, y - 5); g.fill(); return; }
      const ks = w.kasut; // kasut sukan: badan, hujung getah, tali, tapak tebal
      bentuk(`M${x - 15},${y - 4} C${x - 18},${y - 14} ${x - 15},${y - 22} ${x - 12},${y - 25} L${x + 10},${y - 25} C${x + 13},${y - 18} ${x + 20},${y - 16} ${x + 28},${y - 13} C${x + 37},${y - 11} ${x + 40},${y - 6} ${x + 39},${y - 3} Z`, ks, 3.8); bentuk(`M${x + 25},${y - 13.5} C${x + 36},${y - 12} ${x + 40},${y - 6} ${x + 39},${y - 3} L${x + 24},${y - 3} C${x + 22},${y - 7} ${x + 22},${y - 10} ${x + 25},${y - 13.5} Z`, '#EDEAE0', 2.4);
      for (const [a, b] of [[8, -20], [13, -17], [18, -14.5]]) garis([[x + a - 4, y + b + 4.5], [x + a + 3, y + b]], 2.6, '#F4F1E8'); bentuk(`M${x - 17},${y - 4} L${x + 40},${y - 4} Q${x + 42},${y + 3} ${x + 37},${y + 3} L${x - 14},${y + 3} Q${x - 18},${y + 2} ${x - 17},${y - 4} Z`, '#EDEAE0', 3.2); };
    const corak = (q, x0, x1, y0, y1) => { if (!pelikat) return; g.save(); g.clip(q); for (let i = x0; i < x1; i += 19) garis([[i, y0], [i + 3, y1]], 3, '#B98A98'); for (let i = y0 + 12; i < y1; i += 20) garis([[x0, i], [x1, i + 2]], 3, '#3D2230'); g.restore(); g.strokeStyle = HIT; g.lineWidth = 4.5; g.stroke(q); };
    if (pose === 'duduk' && w.kerusi) { g.save(); g.scale(1, 1.1); const k = typeof w.kerusi === 'string' ? w.kerusi : '#C8493F', kt = gelap(k, .7), kc = warnaCampur(k, .25); // kerusi plastik
      for (const [a, b] of [[-44, -52], [50, 58]]) { garis([[a, -92], [b, -14]], 15); garis([[a, -92], [b, -14]], 7.5, kt); }
      bentuk('M-58,-112 C-64,-170 -62,-214 -52,-232 C-20,-244 26,-244 56,-232 C66,-214 68,-170 62,-112 Z', k, 4.5); for (const x of [-34, -12, 12, 36]) bentuk(`M${x - 5},-216 h10 v84 h-10 Z`, kt, 2.4); garis([[-46, -224], [48, -225]], 3, kc);
      bentuk('M-66,-118 L70,-118 Q76,-104 68,-94 L-64,-94 Q-72,-104 -66,-118 Z', k, 4.5); garis([[-58, -112], [62, -112]], 3, kc); for (const [a, b] of [[-54, -62], [60, 68]]) { garis([[a, -92], [b, -2]], 17); garis([[a, -92], [b, -2]], 9, k); garis([[a - 1, -86], [b - 1, -8]], 2, kc); } g.restore(); }
    const kaki = (jauhSahaja) => {   // bila duduk, kaki dilukis SELEPAS badan: paha menutup hujung baju, jadi badan berhenti di pinggang
    if (pose === 'bersila') { // lutut ke kiri dan kanan, buku lali bersilang di hadapan
      const kakiSila = o => { g.save(); g.translate(o * 6, 5); g.scale(o, 1); g.rotate(.06); kasut([14, 0]); g.restore(); };
      if (kain) { kakiSila(-1); kakiSila(1); const kq = bentuk('M-46,-66 C-74,-66 -112,-48 -118,-26 C-121,-10 -106,-2 -84,-3 C-54,-3 -34,-12 0,-15 C36,-12 56,-3 86,-3 C108,-2 123,-10 120,-26 C114,-48 76,-66 48,-66 Z', wk, 4.5); corak(kq, -122, 126, -70, 2);
        kedut([[[-30, -40], [-62, -42], [-98, -24]], [[-22, -26], [-52, -26], [-84, -10]], [[32, -40], [64, -42], [100, -24]], [[24, -26], [54, -26], [86, -10]]], gelap(wk.startsWith('#') ? wk : '#4a4a55', .5), 4.5); }
      else { tiub([[92, -24], [-14, -10]], 30); tiub([[-92, -24], [16, -8]], 30); for (const o of [-1, 1]) tiub([[o * 20, -44], [o * 90, -26]], 40); for (const o of [-1, 1]) { garis([[o * 90, -24], [o * 60, -18]], 27, sc); kedut([[[o * 34, -58], [o * 44, -44], [o * 38, -30]], [[o * 80, -40], [o * 72, -28], [o * 78, -14]]], gelap(jl, .5), 3.6); } kakiSila(-1); kakiSila(1); } }
    else if (duduk) { // duduk menyerong: pinggul di bawah badan, paha mendatar ke arah hadap, lutut bengkok, betis tegak ke lantai
      const KAKI = 'M-47,-180 C-58,-166 -60,-142 -47,-132 C-20,-127 24,-130 52,-128 C58,-127 60,-122 60,-114 L60,-30 L95,-30 L99,-146 C99,-164 90,-175 74,-177 C64,-178 56,-179 47,-180 C20,-173 -20,-173 -47,-180 Z';
      const KAIN = 'M-47,-180 C-58,-166 -60,-142 -47,-132 C-20,-127 16,-130 40,-126 C46,-100 46,-62 42,-32 C66,-24 100,-24 126,-34 C122,-74 116,-110 112,-146 C110,-166 98,-176 80,-178 C68,-179 56,-179 47,-180 C20,-173 -20,-173 -47,-180 Z';
      const satu = (jauh) => { g.save(); if (jauh) g.translate(24, -5); const f = [76, -2];
        if (kain) { betis([f[0] - 4, -40], [f[0] - 4, -14]); kasut([f[0] - 4, f[1]]); }
        else if (lidi) { garis([[-6, -160], [80, -156], [f[0], -16]], 13); kasut(f); }
        else { kasut(f); const q = bentuk(KAKI, jauh ? tua : jl, 4.5); if (!jauh) { g.save(); g.clip(q); g.fillStyle = tua; g.beginPath(); g.moveTo(-70, -142); g.quadraticCurveTo(0, -136, 58, -142); g.quadraticCurveTo(72, -138, 72, -118); g.lineTo(73, -20); g.lineTo(40, -20); g.lineTo(40, -120); g.lineTo(-70, -120); g.fill(); g.restore(); g.strokeStyle = HIT; g.lineWidth = 4.5; g.stroke(q); kedut([[[60, -122], [70, -134], [80, -138]], [[-40, -160], [-28, -152], [-14, -152]], [[88, -62], [78, -56], [68, -60]]], gelap(jl, .5), 3.2); }
          kelim([f[0] + 1.5, f[1] - 31], 33, null); }
        g.restore(); };
      if (jauhSahaja) return satu(true); satu(false);
      if (kain) { const q = bentuk(KAIN, wk, 4.5); corak(q, -66, 136, -190, -20); g.save(); g.clip(q); g.fillStyle = 'rgba(12,8,24,.34)'; g.beginPath(); g.moveTo(-70, -144); g.quadraticCurveTo(10, -138, 60, -146); g.quadraticCurveTo(78, -120, 74, -20); g.lineTo(-70, -20); g.fill(); g.restore(); g.strokeStyle = HIT; g.lineWidth = 4.5; g.stroke(q); } }
    else { // berdiri atau berjalan: pinggul, lutut dan buku lali dikira, tapak mengikut lantai
      const K = [-1, 1].map((sd, k) => { const a = jalan ? jalan.kaki[k] : [sd * 25, -10, 0, true], h = [sd * (jalan ? jalan.buka : 22), -202 + (jalan ? jalan.turun : 0)], f = [a[0], a[1]], l = jalan ? lutut(h, f, KAKI.paha, KAKI.betis, -1)[0] : [(h[0] + f[0]) / 2 + 2, -106]; return { h, l, f, sudut: a[2] * Math.PI / 180, pijak: a[3] }; });
      const tapakKaki = k => { g.save(); g.translate(k.f[0], k.f[1]); g.rotate(k.sudut); kasut([0, 7]); g.restore(); };
      if (JEJAK) JEJAK.push({ nm, t, jenis: 'kaki', arah, kaki: K.map(k => ({ x: x + arah * q.s * k.f[0], y: y + q.s * k.f[1], sudut: k.sudut, pijak: k.pijak, paha: Math.hypot(k.h[0] - k.l[0], k.h[1] - k.l[1]), betis: Math.hypot(k.f[0] - k.l[0], k.f[1] - k.l[1]), lutut: k.l[0] - (k.h[0] + (k.f[0] - k.h[0]) * (k.l[1] - k.h[1]) / (k.f[1] - k.h[1])) })), jalan: !!jalan });
      if (kain) { const kr = Math.min(-52, ...K.map(k => k.f[0] - 16)), kn = Math.max(52, ...K.map(k => k.f[0] + 16)), a = -206 + (jalan ? jalan.turun : 0); for (const k of K) { betis([camp(k.l[0], k.f[0], .45), -60], [k.f[0], k.f[1] - 2]); tapakKaki(k); } corak(bentuk(`M-46,${a} L46,${a} L${kn},-34 C20,-28 -20,-28 ${kr},-34 Z`, wk, 4.5), kr, kn + 8, a, -28); }
      else for (const k of K) { const { h, l, f } = k, d = Math.hypot(f[0] - l[0], f[1] - l[1]) || 1, u = [(f[0] - l[0]) / d, (f[1] - l[1]) / d]; tapakKaki(k); tiub([h, l, lidi ? f : [f[0] - u[0] * 12, f[1] - u[1] * 12]], 32); if (!lidi) { kedut([[[l[0] - 14, l[1] - 6], [l[0], l[1] + 3], [l[0] + 12, l[1] - 4]], [[l[0] - 12, l[1] + 6], [l[0], l[1] + 13], [l[0] + 8, l[1] + 8]]], gelap(jl, .5), 3); g.save(); g.translate(f[0], f[1]); g.rotate(Math.atan2(u[1], u[0]) - Math.PI / 2); kelim([0, -21], 30, l); g.restore(); } } }
    };
    if (!duduk) kaki(); else if (pose === 'duduk') kaki(true);   // paha jauh di belakang badan
    // badan ke atas condong sedikit
    const condong = () => { g.save(); g.translate(0, ay - 194); g.rotate((r1.v === 'marah' ? .05 : 0) + (cakap ? .012 : 0) * Math.sin(t * 4 + fz) + (jalan ? .035 * jalan.berat : 0) + (h1.t > 0 && !duduk ? .02 * Math.sin(jepit((ht - .04) / .4) * Math.PI) : 0)); g.translate(0, 194); };   // paksi = pinggang, supaya baju sentiasa bersambung dengan seluar
    if (JEJAK) { const pt = (m, x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f], M0 = g.getTransform(), bw = [-46, 0, 46].map(u => pt(M0, u, -196 + ay)); condong(); const M1 = g.getTransform(); g.restore(); JEJAK.push({ nm, t, jenis: 'pinggang', pose, beza: [-46, 0, 46].map((u, i) => { const a = pt(M1, u, -196); return [(a[0] - bw[i][0]) / q.s, (a[1] - bw[i][1]) / q.s]; }) }); }
    condong();
    const [p1, p0, pt] = pada(q.pegang, t), peg = p1.v, tel = String(h1.v).startsWith('telefon'), J0 = [0, 1].map(i => sendi(a0[i * 3], a0[i * 3 + 1], i)), J1 = [0, 1].map(i => sendi(a1[i * 3], a1[i * 3 + 1], i));
    let luar = false; const lengan = i => { const longgar = a1[i * 3 + 2] === 'b' && cakap ? Math.sin(t * 7 + i) * .06 : 0, sd = sendiAntara(J0[i], J1[i], hk).map((v, n) => n === 1 ? sendiAntara(J0[i], J1[i], hw)[1] : v).map((v, n) => n === 0 ? Math.max(HAD.siku[0], v + nafas * .008) : n === 1 ? v + longgar : v), jn = (hk > .4 ? a1 : a0)[i * 3 + 2];
      const bd = !i && tel ? ['telefon', 7, -22] : i && peg && peg !== 'bantal' ? [peg, peg === 'telefon' ? -7 : 4, peg === 'beg' ? 34 : peg === 'telefon' ? -20 : -16] : null; if (JEJAK) { const [S, E, H] = lenganDari(sd, i); JEJAK.push({ nm, t, jenis: 'lengan', i, bahu: S, siku: E, tangan: H, tukar: ht < .5 }); } const by = BAHU[i][1], lu = () => lukisLengan(w, i, sd, jn, bd, !i ? .12 : peg === 'mikrofon' ? -.35 : 0, J1[i]);
      if (!luar && w.baju !== 'jaket') return lu();
      g.save(); g.beginPath(); g.rect(-900, -900, 1800, 1800); if (luar) { const H = lenganDari(sd, i)[2], ka = i && H[1] > -335 && H[1] < -250 ? Math.min(81, H[0] - 21) : 81; g.rect(-78, -370, 78 + ka, 70); } else g.rect(-40, by - 24, 80, 46); g.clip('evenodd'); lu(); g.restore(); };   // luar: bahagian selepas siku, di atas tudung (bahu kekal di bawah kain); jaket: sendi bahu tidak menutup baju dalam
    const lindung = w.rambut === 'tudung', dua2 = () => { if (h1.v === 'peluk') { lengan(0); lengan(1); } else { lengan(0); if (peg === 'bantal') { g.save(); g.translate(6, -232); g.rotate(-.07); lukisBenda('bantal'); g.restore(); } lengan(1); } };
    const letakKepala = () => { g.translate(6, -438 + nafas * .8 + gerak - (kejut ? 8 * rk : 0)); g.rotate((cakap ? Math.sin(t * 5.3 + fz) * .035 : Math.sin(t * 1.1 + fz) * .012) + (r1.v === 'hairan' ? -.09 * rk : 0)); }; g.save(); letakKepala(); rambutBelakang(w); g.restore();
    garis([[2, -360], [4, -384]], 24); garis([[2, -360], [4, -384]], 15, gelap(w.kulit || '#FFFFFF', .86)); badan(w, duduk); if (duduk) { g.restore(); kaki(); condong(); } if (lindung) dua2();
    g.save(); letakKepala(); kepala(w, nm, t, RUPA[r0.v] || RUPA.tenang, RUPA[r1.v] || RUPA.tenang, rk); g.restore();
    luar = lindung; dua2(); g.restore();
    // benda yang dilepaskan jatuh ke lantai dan kekal di situ (tidak hilang)
    if (!TANPA_JATUH && !peg && peg !== false && p0?.v && p1.t > 0) { const bn = p0.v === 'bantal', y0 = (bn ? -232 : -290) + ay, had = bn ? -20 : -4, y1 = Math.min(had, y0 + 1500 * pt * pt), k = (y1 - y0) / (had - y0); g.save(); g.translate(camp(bn ? 6 : 96, pose === 'bersila' ? 128 : duduk ? 152 : 118, k), y1); g.scale(1, camp(1, bn ? .72 : .38, k)); g.rotate((bn ? .1 : 1.15) * k); lukisBenda(p0.v); g.restore(); }
    g.restore();
  }
  // ---------- semakan rig (semak-rig.mjs): jejak sendi setiap frame + siluet watak ----------
  let JEJAK = null, TANPA_JATUH = false, MUKA = null, KOTAK = null;
  // muka dan kotak teks pada skrin (unit 540x960) pada saat t, untuk semak-teks.mjs
  const zon = t => { MUKA = []; KOTAK = []; lukis(t); const o = { muka: MUKA.map(m => ({ ...m, x: m.x / S, y: m.y / S, r: m.r / S })), teks: KOTAK }; MUKA = KOTAK = null; return o; };
  const rangka = t => { JEJAK = []; const c = document.createElement('canvas'), g0 = g; c.width = c.height = 4; g = c.getContext('2d'); for (const nm of Object.keys(cfg.watak)) watak(nm, t); g = g0; const j = JEJAK; JEJAK = null; return { jejak: j, kamera: kamera(t), tempat: pada(TPT, t)[0].v, pose: Object.fromEntries(Object.entries(ISY).map(([k, q]) => [k, pada(q.nampak, t)[0].v && !cfg.watak[k].imej ? pada(q.pose, t)[0].v : null])) }; };
  const siluet = (nm, t) => { const c = document.createElement('canvas'), g0 = g, w = 640, h = 760, { x, y } = kedudukan(nm, t), s = ISY[nm].s; c.width = w; c.height = h; g = c.getContext('2d', { willReadFrequently: true }); g.translate(w / 2, h - 90); g.scale(1 / s, 1 / s); g.translate(-x, -y); TANPA_JATUH = true; watak(nm, t); TANPA_JATUH = false; g = g0;
    const a = c.getContext('2d').getImageData(0, 0, w, h).data, L = new Uint8Array(w * h), out = []; for (let i = 0; i < w * h; i++) if (a[i * 4 + 3] > 150 && !L[i]) { let n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; const st = [i]; L[i] = 1; while (st.length) { const k = st.pop(), u = k % w, v = (k / w) | 0; n++; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); for (const m of [u ? k - 1 : -1, u < w - 1 ? k + 1 : -1, k - w, k + w]) if (m >= 0 && m < w * h && !L[m] && a[m * 4 + 3] > 150) { L[m] = 1; st.push(m); } } if (n > 260) out.push({ n, kotak: [x0 - w / 2, y0 - h + 90, x1 - w / 2, y1 - h + 90] }); } return out; };
  // ---------- dunia ----------
  const SUSUN = Object.keys(cfg.watak).sort((a, b) => (cfg.watak[a].lapis || 0) - (cfg.watak[b].lapis || 0));
  function dunia(t) {
    const nmT = pada(TPT, t)[0].v, L = TEMPAT[nmT], k = kamera(t); g.save(); g.translate(W / 2, H / 2); g.scale(k.z, k.z); g.translate(-k.x, -k.y);
    const lx = 270 - L.lebar / 2, ly = (H - L.tinggi) / 2;
    if (L.tajam) { g.drawImage(L.tajam, lx, ly, L.lebar, L.tinggi); const kb = k.kabur ?? jepit((k.z - 1.25) / .6); if (kb) { g.globalAlpha = kb; g.drawImage(L.kabur, lx, ly, L.lebar, L.tinggi); g.globalAlpha = 1; } } else { g.fillStyle = '#BFD3DA'; g.fillRect(-400, 0, 1340, H); }
    const P = k.susun || {}, orang = nm => { const p = P[nm]; if (p === false) return; if (!p) return watak(nm, t); const q = kedudukan(nm, t), r = (p.s || ISY[nm].s) / ISY[nm].s; g.save(); g.translate(p.x ?? q.x, p.y ?? q.y); g.scale(r, r); g.translate(-q.x, -q.y); watak(nm, t); g.restore(); };
    for (const b of cfg.benda || []) if (!b.depan && (b.tempat || TPT0) === nmT && !(P.benda && !b.kekal)) lukisB(b, t);
    // susun: orang jauh (s kecil) dahulu, orang dekat (s besar) terakhir
    const giliran = k.susun ? [...SUSUN.map(nm => ({ nm, s: P[nm]?.s || ISY[nm].s })), ...(P.benda || []).map(b => ({ b, s: b.s || 1 }))].sort((a, b) => a.s - b.s) : SUSUN.map(nm => ({ nm }));
    for (const o of giliran) { if (o.nm) { orang(o.nm); continue; } const im = GAMBAR[o.b.gambar]; if (!im) { beri(`susun: gambar "${o.b.gambar}" tiada`); continue; } const w = o.b.w, h = w * im.height / im.width; g.save(); g.translate(o.b.x, o.b.y - h / 2); g.rotate(o.b.pusing || 0); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }
    if (L.imDepan) g.drawImage(L.imDepan, lx, ly, L.lebar, L.tinggi);
    for (const b of cfg.benda || []) if (b.depan && (b.tempat || TPT0) === nmT && !P.benda) lukisB(b, t);
    g.restore(); if (L.warna) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = L.warna; g.fillRect(0, 0, W, H); g.restore(); }
  }
  function lukisB(b, t) { const im = GAMBAR[b.gambar]; if (!im || t < (b.dari ?? -1) || t > (b.hingga ?? 1e9) || (b.lebar && kamera(t).z > 1.15)) return; const w = b.w || 100, h = w * im.height / im.width; const gy = b.goyang || 0; g.drawImage(im, b.x - w / 2 + gy * Math.sin(t * 3.1), b.y - h + gy * .7 * Math.sin(t * 5.3 + 1), w, h); }   // goyang: benda terbang
  // ---------- teks bergaris (tiada kotak) ----------
  const teks = (s, x, y, z, isi, garisan = HIT, br = 900) => { g.font = `${br} ${z}px Sketsa`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if (KOTAK) { const w = g.measureText(s).width / 2, m = g.getTransform(), k = m.a / S; KOTAK.push({ s, x0: m.e / S + (x - w) * k, x1: m.e / S + (x + w) * k, y0: m.f / S + (y - z * .74) * k, y1: m.f / S + (y + z * .22) * k }); } g.lineJoin = 'round'; g.strokeStyle = garisan; g.lineWidth = z * .24; g.strokeText(s, x, y); g.fillStyle = isi; g.fillText(s, x, y); };
  // tanda channel di atas kanan, sepanjang video (cfg.tanda = '' untuk tiada)
  // nama channel: cfg menang; jika tiada, baca jenama.json di akar repo (fail PC pengguna). '' = memang tiada jenama
  const channelKonsep = slug => { let v; try { const x = new XMLHttpRequest(); x.open('GET', '/jenama.json', false); x.send(); if (x.status === 200) v = JSON.parse(x.responseText)[slug]; } catch { } if (typeof v !== 'string') console.warn(`tiada nama channel untuk "${slug}": isi jenama.json (SKILL.md bahagian 0)`); return typeof v === 'string' ? v : ''; };
  const CHANNEL = cfg.tanda ?? channelKonsep('sketsa-lidi');
  const tanda = () => { const s = CHANNEL; if (!s) return; g.save(); g.globalAlpha = .85; g.font = '900 24px Sketsa'; teks(s, 510 - g.measureText(s).width / 2, TND, 24, '#FFFFFF'); g.restore(); };
  // zon selamat satu video untuk Shorts + Reels + TikTok (1080x1920, post biasa): ±470 px bawah = nama channel + description, ±180 px kanan = butang, ±200 px atas = bar aplikasi
  const KAP = { bawah: 700, lebar: 344 }, TJ = 164, TND = 108;   // unit 540x960: garis dasar caption terakhir, lebar caption, garis dasar tajuk dan tanda
  const TAJUK = (cfg.tajuk || '').split('\n');
  const CAP = []; for (const b of BARIS) { let kini = []; b.kata.forEach((x, i) => { kini.push(x); const n = b.kata.slice(i + 1).findIndex(q => /[.?!]$/.test(q.w)) + 1; if (i === b.kata.length - 1 || /[.?!]$/.test(x.w) || (/,$/.test(x.w) && kini.length >= 2 && n >= 2) || (kini.length >= 5 && n >= 2)) { CAP.push(kini); kini = []; } }); }
  // aras teks yang tidak menutup muka: cuba setiap calon (garis dasar baris pertama), sekali sahaja setiap teks supaya tidak melompat
  const mukaPada = t => { const c = document.createElement('canvas'), g0 = g, M0 = MUKA, K0 = KOTAK; c.width = c.height = 4; g = c.getContext('2d'); g.setTransform(S, 0, 0, S, 0, 0); MUKA = []; KOTAK = null; latar(t); const o = MUKA.map(m => ({ x: m.x / S, y: m.y / S, r: m.r / S })); g = g0; MUKA = M0; KOTAK = K0; return o; };
  const ARAS = new Map(), aras = (kunci, saat, calon, tinggi, separuh, z) => { if (!ARAS.has(kunci)) { const M = saat.flatMap(mukaPada), kos = y => M.reduce((a, m) => { const dx = Math.max(270 - separuh - m.x, 0, m.x - 270 - separuh), dy = Math.max(y - z * .8 - m.y, 0, m.y - (y + tinggi + z * .25)); return a + Math.max(0, m.r * .85 - Math.hypot(dx, dy)); }, 0); let b = calon[0], kb = kos(b); for (const y of calon) { if (kb < 1) break; const k = kos(y); if (k < kb - 1) { b = y; kb = k; } } ARAS.set(kunci, b); } return ARAS.get(kunci); };
  function kapsyen(t) {
    const i = CAP.findLastIndex(c => c[0].s - .05 <= t); if (i < 0) return; const c = CAP[i], hab = Math.min(c.at(-1).e + .35, CAP[i + 1]?.[0].s - .05 || 1e9); if (t > hab) return;
    const z = 33, sp = 9; g.font = `800 ${z}px Sketsa`; const lb = c.map(x => g.measureText(x.w).width), jum = lb.reduce((a, b) => a + b + sp, -sp), brs = [[]]; let l = 0; let had = KAP.lebar;
    if (jum > had) { const pecah = m => { let n = 1, x = 0; lb.forEach(v => { if (x && x + v > m) { n++; x = 0; } x += v + sp; }); return n; }, n = pecah(had); for (let m = Math.max(...lb); m < had; m += 4) if (pecah(m) <= n) { had = m; break; } }   // bilangan baris paling sedikit, panjang seimbang
    c.forEach((x, j) => { if (l + lb[j] > had && brs.at(-1).length) { brs.push([]); l = 0; } brs.at(-1).push(j); l += lb[j] + sp; });
    const kn = c.findLastIndex(x => x.s - .03 <= t), tg = (brs.length - 1) * 42, mula = c[0].s, akhir = Math.min(hab, TAMAT) - .02, atasTeks = TJ + TAJUK.length * 50 + 6, y0 = aras('cap' + i, [0, .2, .4, .6, .8, 1].map(k => mula + (akhir - mula) * k), [700, 680, 660, 620, 580, 540, 500, 460, 420, 380, 340, 300, 260, atasTeks, 716].map(y => y - (y > 400 ? tg : 0)).filter(y => y >= atasTeks), tg, Math.max(...brs.map(b => b.reduce((a, j) => a + lb[j] + sp, -sp))) / 2, z);
    brs.forEach((br, r) => { let x = 270 - br.reduce((a, j) => a + lb[j] + sp, -sp) / 2; for (const j of br) { const on = j === kn; teks(c[j].w, x + lb[j] / 2, y0 + r * 42, on ? z * 1.05 : z, on ? cfg.watak[c[j].siapa].warna || '#FFD83A' : '#FFFFFF', HIT, 800); x += lb[j] + sp; } });
  }
  // ---------- penonton: reaksi ketawa milik sendiri (bukan klip orang sebenar) ----------
  const PEN = { kulit: '#FFFFFF', rambut: 'cacak', baju: 'hoodie', warnaBaju: '#2F80D6', ...(cfg.reaksi?.watak || {}) };
  function penonton(t) {
    const u = t - TAMAT, gg = Math.sin(u * 21), hentak = Math.abs(Math.sin(u * 7.2)), r = g.createRadialGradient(270, 420, 40, 270, 460, 620); r.addColorStop(0, '#4B3F7A'); r.addColorStop(1, '#151226'); g.fillStyle = r; g.fillRect(0, 0, W, H);
    bentuk('M34,250 L164,250 L164,420 L34,420 Z', '#2B2450', 4); bentuk('M48,264 L150,264 L150,406 L48,406 Z', '#6C5FB0', 0); bentuk('M370,340 L530,340', null, 9, '#241E44'); for (const [x, h, c] of [[372, 62, '#D9534A'], [394, 74, '#E8B23A'], [416, 56, '#4FA37A'], [440, 70, '#3E7CB1']]) bentuk(`M${x + 14},${336 - h} h18 v${h} h-18 Z`, c, 3);
    g.save(); g.translate(262, 960 + gg * 3); const z = 1.5 + .05 * anjal(u / .25); g.scale(z, z); g.rotate(-.07 + Math.sin(u * 3.4) * .1); g.translate(0, 176);
    badan(PEN, false); g.save(); g.translate(6, -436 + hentak * 9); g.rotate(Math.sin(u * 3.4 + .6) * .1);
    const f = { ...RUPA.ketawa, buka: .62 + .2 * gg }; bulat(-66, 0, 16, 26, '#D9534A', 4); kepala({ ...PEN }, '_penonton', t, f, f, 1); g.beginPath(); g.arc(0, -4, 84, Math.PI * 1.08, Math.PI * 1.82); g.strokeStyle = HIT; g.lineWidth = 15; g.stroke(); g.strokeStyle = '#D9534A'; g.lineWidth = 7; g.stroke(); g.restore();
    g.restore();
    bentuk('M-10,884 L550,884 L550,970 L-10,970 Z', '#7A4E32', 5); garis([[0, 902], [540, 902]], 4, '#99653F');
    g.save(); g.translate(262, 960 + gg * 3); g.scale(z, z); g.rotate(-.07 + Math.sin(u * 3.4) * .1); g.translate(0, 176);
    for (const i of [0, 1]) lukisLengan(PEN, i, sendi(i ? 104 : -104, -226 - (i ? hentak : 1 - hentak) * 46, i), 'r'); g.restore();
    if (cfg.reaksi?.teks !== '') { const k = anjal((u - .35) / .25); if (u > .35) { g.save(); g.translate(270, 172); g.scale(k, k); const f = cfg.reaksi?.teks || `Follow ${CHANNEL || 'kami'}`; g.font = '900 58px Sketsa'; teks(f, 0, 0, Math.min(54, 58 * 440 / g.measureText(f).width), '#FFFFFF'); teks(cfg.reaksi?.teks2 || 'untuk sketsa seterusnya', 0, 44, 30, '#FFD83A'); g.restore(); } }
  }
  const latar = t => { const tp = pada(TPT, t)[0], dt = t - tp.t;
    if (tp.t > 0 && dt < .4 && !(TEMPAT[tp.v].potong && !tp.kad)) { const k = dua(dt / .4); g.save(); g.translate(-W * k, 0); g.beginPath(); g.rect(0, 0, W, H); g.clip(); dunia(tp.t - .001); g.restore(); g.save(); g.translate(W * (1 - k), 0); g.beginPath(); g.rect(0, 0, W, H); g.clip(); dunia(t); g.restore(); } else dunia(t); };
  function lukis(t) {
    g = G; g.setTransform(S, 0, 0, S, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    if (t >= TAMAT && REAKSI) { penonton(t); return tanda(); }
    const [tp, , dt] = pada(TPT, t);
    latar(t);
    if (tp.kad && dt < 1.3) { const K = tp.kad.split('\n'), y1 = TJ + TAJUK.length * 50 + 16; g.font = '900 50px Sketsa'; const zk = Math.min(50, 50 * 356 / Math.max(...K.map(s => g.measureText(s).width))), sh = Math.max(...K.map(s => g.measureText(s).width)) * zk / 100, y = aras('kad' + tp.t, [.1, .2, .3, .4, .8, 1.28].map(d => tp.t + d), [y1, y1 + 50, 560, 530, 500, 590, 470, 440, 410, 380], (K.length - 1) * 54, sh, 50); K.forEach((s, i) => teks(s, 270, y + i * 54, zk * anjal(dt / .3), '#FFFFFF')); }   // kad boleh dua baris
    if (cfg.tajuk) TAJUK.forEach((s, i) => { g.font = '900 46px Sketsa'; const z = Math.min(46, 46 * 460 / Math.max(460, g.measureText(s).width)); teks(s, 270, TJ + i * 50, z, cfg.warnaTajuk || '#FFE14A'); });
    kapsyen(t); tanda();
  }
  // ---------- bunyi: fail assets/vo/<nama>.mp3; pada = saat, 'reaksi', atau 'cN' / 'cN+0.3' ----------
  for (const b of cfg.bunyi || []) { const m = /^(reaksi|terkejut|c\d+)([+-]\d*\.?\d+)?$/.exec(b.pada); ORDER.push(b.fail); START[b.fail] = +(typeof b.pada === 'number' ? b.pada : (m[1] === 'reaksi' ? TAMAT : m[1] === 'terkejut' ? Math.min(...Object.values(ISY).flatMap(q => q.rupa).filter(q => q.v === 'terkejut' && q.t > 0).map(q => q.t)) : START[m[1]]) + +(m[2] || 0)).toFixed(3); }
  // semakan sebelum render: tangan yang tidak sampai, dan semua orang duduk dalam posisi yang sama
  for (const [nm, q] of Object.entries(ISY)) for (const o of q.tangan) { const a = typeof o.v === 'string' ? TANGAN[o.v] : o.v; if (!a) { beri(`BADAN ${nm}: isyarat tangan "${o.v}" tidak wujud`); continue; }
    if (o.v !== 'riba') [0, 1].forEach(i => { const k = sendi(a[i * 3], a[i * 3 + 1], i).silap; if (k > 9) beri(`BADAN ${nm}: tangan ${i ? 'kanan' : 'kiri'} [${a[i * 3]}, ${a[i * 3 + 1]}] tidak boleh dicapai (lebih ${k.toFixed(0)} unit)`); }); }
  for (const [nm, q] of Object.entries(ISY)) { kedudukan(nm, TOTAL); for (const x of q.tempat) if (x.J && x.J.langkah > KAKI.langkah[1]) beri(`BADAN ${nm}: berjalan terlalu laju pada ${x.t.toFixed(1)} s (langkah ${x.J.langkah.toFixed(0)} unit); panjangkan lama`); }
  { const ps = Object.values(ISY).map(q => q.pose[0].v); if (ps.length > 1 && ps[0] === 'bersila' && ps.every(v => v === 'bersila')) beri('BADAN: semua watak bersila; pilih posisi ikut situasi'); }
  window.ZOMEO = { rangka, siluet, zon, WATAK: Object.keys(cfg.watak), TOTAL, START, ORDER, seek: t => lukis(jepit(t, 0, TOTAL - .001)), BARIS, KATA, DRAF, TAMAT, amaran, RUPA: Object.keys(RUPA), TANGAN: Object.keys(TANGAN), RAMBUT: Object.keys(RAMBUT) };
  window.ZOMEO_TANDA = () => { g = G; g.setTransform(S, 0, 0, S, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); tanda(); };   // tanda sahaja, latar lutsinar
  // poster (thumbnail): zoom + kedudukan sahaja. Orang dan tempat ikut saat `thumb` (kejutan tidak bocor), muka ikut reaksi akhir.
  // cfg.poster boleh menimpa: { hero, gaya: 'rapat' | 'depan' | 'zoom', watak: { nama: { rupa, tangan, … } }, susun, tajuk: [..], tajukY, besar, t }
  const posterAuto = () => {
    const p = { ...(cfg.poster || {}) }, t = p.t ?? cfg.thumb ?? .1, V = adaan(t).sort((a, b) => kedudukan(a, t).x - kedudukan(b, t).x), akhir = [...cfg.dialog].reverse().find(b => b.lain) || {}, ucap = [...cfg.dialog].reverse().find(b => b.siapa && V.includes(b.siapa));
    const kuat = ['terkejut', 'beku', 'marah', 'risau', 'sedih', 'ketawa'], R = Object.fromEntries(V.map(nm => [nm, akhir.lain?.[nm]?.rupa])), hero = p.hero || kuat.map(r => V.find(nm => R[nm] === r)).find(Boolean) || ucap?.siapa || V[0];
    const W2 = {}; for (const nm of V) { const o = W2[nm] = {}, r = R[nm] || (nm === ucap?.siapa ? ucap.rupa : null); if (r) o.rupa = r; const tg = pada(ISY[nm].tangan, t)[0].v, pg = pada(ISY[nm].pegang, t)[0].v; if (!cfg.watak[nm].imej && nm === hero && r === 'terkejut' && !pg && tg === 'rehat' && pada(ISY[nm].pose, t)[0].v === 'berdiri') o.tangan = 'pipi'; if (!pg && ['hulur', 'tunjuk', 'terang', 'buka', 'marah'].includes(tg)) o.tangan = 'rehat'; Object.assign(o, p.watak?.[nm]); }
    const nmT = p.tempat || pada(TPT, t)[0].v, prop = (cfg.benda || []).some(b => (b.tempat || TPT0) === nmT && !(t < (b.dari ?? -1) || t > (b.hingga ?? 1e9))), bebas = !prop && !TEMPAT[nmT].imDepan && V.every(nm => !cfg.watak[nm].imej && pada(ISY[nm].pose, t)[0].v === 'berdiri');
    let gaya = p.gaya || (bebas ? (hash(cfg.tajuk || '') % 2 ? 'rapat' : 'depan') : 'zoom'), susun = p.susun, kam = p.kamera;
    if (!susun && gaya !== 'zoom') { const n = V.length, i = V.indexOf(hero), X = n === 1 ? [270] : n === 2 ? (gaya === 'rapat' ? [140, 400] : i === 0 ? [168, 462] : [78, 372]) : n === 3 ? [95, 270, 445] : V.map((_, k) => 80 + 380 * k / (n - 1));
      const saiz = nm => ISY[nm].s / .84 * (n === 1 ? 1.75 : n === 2 ? (gaya === 'rapat' ? 1.4 : nm === hero ? 1.75 : 1.25) : nm === hero ? 1.3 : 1.05), aras = n === 1 || gaya === 'depan' ? 480 : 455;
      susun = Object.fromEntries(V.map((nm, k) => { const s = saiz(nm), penuh = s / ISY[nm].s * .84; return [nm, { x: X[k], y: aras + 436 * penuh, s }]; })); }
    if (!kam) kam = susun ? { kabur: .55 } : { ...kumpul(t, 1.7, 318), kabur: .4 };
    return { t, nmT, W2, susun, kam, p };
  };
  window.ZOMEO_THUMB = () => {
    if (window.__poster !== true) { const o = posterAuto(); window.__poster = true; SENYAP = true; for (const [nm, a] of Object.entries(o.W2)) for (const k in a) ISY[nm][k] = [{ t: -1, v: a[k] }]; TPT.splice(0, TPT.length, { t: 0, v: o.nmT }); KAM.splice(0, KAM.length, { t: o.t, v: { ...o.kam, susun: o.susun } }); window.__o = o; }
    const { t, p } = window.__o; g = G; g.setTransform(S, 0, 0, S, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H); dunia(t);
    // tajuk besar dalam zon 3:4 (y 120–840) supaya tidak dipotong dalam grid profil
    const kt = (cfg.tajuk || '').replace('\n', ' ').split(/ |(?<=\w-)/), bahagi = kt.slice(1).map((_, i) => [kt.slice(0, i + 1).join(' '), kt.slice(i + 1).join(' ')]).sort((a, b) => Math.max(a[0].length, a[1].length) - Math.max(b[0].length, b[1].length))[0], br = p.tajuk || ((cfg.tajuk || '').length <= 7 ? [kt.join(' ')] : bahagi || kt); let y = p.tajukY ?? 128;
    br.forEach(s => { g.font = '900 100px Sketsa'; const z = Math.min(p.besar || 84, 100 * 470 / g.measureText(s).width); y += z * .5; teks(s, 270, y + z * .3, z, cfg.warnaTajuk || '#FFE14A'); y += z * .5; }); tanda();
  };
  if (THUMB) { window.__thumb = true; window.ZOMEO_THUMB(); }
  else if (RENDER) lukis(0);
  else {
    const bar = document.createElement('div'); bar.id = 'bar'; bar.innerHTML = `<button id="main">▶ Main</button><input id="gelung" type="range" min="0" max="${TOTAL}" step="0.01" value="0"><span id="jam"></span><div id="bab"></div><small>${DRAF.length ? 'Tiada suara lagi: ' + DRAF.join(', ') + ' (masa anggaran)' : ''}</small>`; document.body.appendChild(bar);
    const $ = s => bar.querySelector(s), au = ORDER.filter(k => !DRAF.includes(k)).map(k => { const a = new Audio(`../assets/vo/${k}.mp3`); a.preload = 'auto'; return [k, a]; }); let jalan = false, t0 = 0, T = +(Q.get('t') || 0);
    const papar = () => { lukis(jepit(T, 0, TOTAL - .001)); $('#gelung').value = T; $('#jam').textContent = `${T.toFixed(1)} / ${TOTAL.toFixed(1)} s`; };
    const henti = () => { jalan = false; au.forEach(([, a]) => a.pause()); $('#main').textContent = '▶ Main'; };
    const mula = () => { if (T >= TOTAL - .05) T = 0; jalan = true; t0 = performance.now() - T * 1000; $('#main').textContent = '❚❚ Henti'; au.forEach(([, a]) => { a.pause(); a.dataset.on = ''; }); requestAnimationFrame(gelung); };
    const gelung = () => { if (!jalan) return; T = (performance.now() - t0) / 1000; for (const [k, a] of au) if (!a.dataset.on && T >= START[k]) { a.dataset.on = 1; const o = T - START[k]; if (!a.duration || o < a.duration) { a.currentTime = o; a.play().catch(() => {}); } } if (T >= TOTAL) { T = TOTAL; henti(); } papar(); if (jalan) requestAnimationFrame(gelung); };
    $('#main').onclick = () => jalan ? henti() : mula(); $('#gelung').oninput = e => { henti(); T = +e.target.value; papar(); };
    BARIS.forEach((b, i) => { const x = document.createElement('button'); x.textContent = b.k || '·'; x.title = b.kata.map(q => q.w).join(' '); x.onclick = () => { henti(); T = Math.max(0, b.a - .1); mula(); }; $('#bab').appendChild(x); });
    papar();
  }
  window.__ready = true;
};
})();
