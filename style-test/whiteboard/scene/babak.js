// Contoh Whiteboard: "Baldi gaji". Peta = baldi dengan 5 lubang; setiap sebab membuka satu lubang, penutup menampalnya.
const LUBANG = [[-68, -46], [62, -30], [-52, 30], [50, 54], [0, 84]];
const sisi = y => 118 - (y + 120) * .13;                    // separuh lebar baldi pada ketinggian y
const RM = (p, x, y, o) => p.syiling(x, y, o);

PAPAN({
  vo: { c1: `Baru gaji, tapi duit dah habis? Ini lima sebabnya. Nombor satu, tiada bajet. Duit keluar, tapi korang tak tahu ke mana. Nombor dua, bayar semua orang dulu. Simpanan cuma dapat baki. Nombor tiga, ansuran kecil. Sikit-sikit, lama-lama jadi bukit hutang. Nombor empat, gaji naik, gaya hidup pun naik. Nombor lima, tiada duit kecemasan. Kereta rosak, terus berhutang. Gaji besar pun boleh habis. Jadi bila gaji masuk, simpan dulu, baru belanja.` },
  kunci: ['habis', 'lima', 'satu', 'dua', 'tiga', 'empat', 'bajet', 'baki', 'bukit', 'hutang', 'naik', 'kecemasan', 'berhutang', 'simpan', 'dulu'],
  ekor: 2.2,
  letakPeta: { besar: [270, 440, .95], kecil: [270, 281, .27], kanan: [345, 420, .8] },

  peta(g) {
    const { T, bab, p } = g, n = bab.aktif || 0, tampal = bab.tampal ? g.k(bab.tampal, .8) : 0;
    const aras = g.aras(bab.aras), y0 = 118 - 226 * aras, om = Math.sin(T * 3) * 2.5;
    g.bidang([[-sisi(y0) + 5, y0 + om], [sisi(y0) - 5, y0 - om], [86, 116], [-86, 116]], { warna: 'kuning', isiAlfa: .42 });
    g.garis('M-118,-120 L-87,120 L87,120 L118,-120'); g.garis('M-118,-120 C-90,-96 90,-96 118,-120 C90,-144 -90,-144 -118,-120'); g.garis('M-116,-122 C-100,-232 100,-232 116,-122', { warna: 'kelabu' });
    g.teks('GAJI', 0, -2, { fon: 'tajuk', saiz: 52 });
    LUBANG.forEach(([x, y], i) => {
      const k = bab.semua ? g.k(g.m(bab.semua) + i * .13, .3) : 1; if (!k || (!bab.semua && i >= n)) return;
      const hidup = bab.semua || bab.bocor || i === n - 1;
      if (tampal < 1) g.garis('M-11,-3 L-5,-10 L4,-8 L11,-2 L8,8 L-2,11 L-9,6 Z', { x, y, warna: 'jingga', kemajuan: k, isi: 'arang', isiAlfa: 1 });
      if (tampal) { const z = g.k(g.m(bab.tampal) + i * .12, .25); g.garis('M-20,-8 L20,-8 L20,8 L-20,8 Z M-6,-3 L-5,-3 M5,-3 L6,-3 M-6,3 L-5,3 M5,3 L6,3', { x, y, rot: i % 2 ? 24 : -24, warna: 'hijau', kemajuan: z, isi: 'arang', isiAlfa: .85 }); }
      else if (hidup && k === 1) { g.cahaya(x, y, 60, { warna: 'jingga', kuat: .3 }); for (let q = 0; q < 3; q++) { const f = (T * 1.1 + q / 3 + i * .17) % 1; g.garis('M0,-6 L0,6', { x: x + Math.sign(x || 1) * 4, y: y + 12 + f * (150 - y), warna: 'kuning', alfa: 1 - f }); } }
    });
  },

  babak: [
    { tajuk: 'GAJI HABIS', sub: 'baru masuk, dah kosong?', letak: 'kanan', petaPada: 0, aras: [.05, [.2, .9, .8], ['duit', .12, .9]],
      lukis(p) {
        p.lantai(520, { lama: .3 }); const h = p.k('habis', .3);
        p.orang(130, 520, { rupa: h > .3 ? 'terkejut' : 'gembira', pada: -.3, kanan: [p.camp(60, 100, h), p.camp(100, 150, h)], kiri: [p.camp(20, 100, h), p.camp(30, 150, h)] });
        for (let i = 0; i < 4; i++) { const k = p.jepit((p.t - .1 - i * .16) / .5); if (k > 0 && k < 1) p.syiling(300 + i * 28, 250 + 130 * k * k, { r: 14 }); }
      } },
    { mula: 'Ini', tajuk: '5 LUBANG', sub: 'yang buat gaji bocor', letak: 'besar', semua: 'lima-0.25', aras: [.12, ['Ini', .88, .8]] },
    { mula: 'Nombor', tajuk: 'TIADA BAJET', sub: 'lubang 1', letak: 'kecil', aktif: 1, aras: [.88, ['Duit', .72, 2]],
      lukis(p) {
        p.lantai(600); const c = 'M0,0 C70,-70 120,-120 210,-150', d = 'M0,0 C90,-20 150,-20 250,-10', e = 'M0,0 C80,10 140,40 220,96';
        const s = p.k('tak', .3); p.ikon('dokumen', 330, 470, 1.3, { pada: 'satu-0.3', hilang: 'Duit-0.2' }); p.silang(330, 470, 46, { pada: 'tiada', hilang: 'Duit-0.2' }); p.orang(120, 600, { rupa: s > .5 ? 'runsing' : 'tenang', kanan: [70, 105], kiri: [p.camp(20, 60, s), p.camp(15, 165, s)] });
        [c, d, e].forEach((q, i) => { p.laluan(q, { x: 190, y: 478, putus: true, tebal: 2.2, warna: 'kelabu', pada: p.m('Duit') + i * .18, lama: .5 });
          const f = (p.t - p.m('Duit') - .3 - i * .18) * .8; for (let n = 0; n < 2; n++) { const k = (f - n * .5) % 1; if (f - n * .5 > 0) { const [x, y] = p.ikut(q, k); p.syiling(190 + x, 478 + y, { r: 12, alfa: 1 - p.jepit((k - .8) * 5) }); } } });
        [[418, 335], [462, 470], [432, 578]].forEach(([x, y], i) => p.teks('?', x, y, { fon: 'tajuk', saiz: 52, warna: 'jingga', cara: 'cop', pada: p.m('ke') + i * .16 }));
      } },
    { mula: 'Nombor', tajuk: 'SIMPAN BAKI', sub: 'lubang 2', letak: 'kecil', aktif: 2, aras: [.72, ['bayar', .56, 2]],
      lukis(p) {
        const y = 400, it = [['rumah', 110], ['telefon', 218], ['kedai', 324]]; p.lantai(455, { x1: 50, x2: 490, pada: 0 });
        it.forEach(([n, x], i) => { const m = [p.m('dua') - .3, p.m('bayar'), p.m('semua')][i]; p.ikon(n, x, y, .85, { pada: m, lama: .4 }); [0, 1, 2].forEach(j => p.syiling(x - 26 + j * 26, 488, { r: 11.5, pada: m + .3 + j * .06 })); });
        p.ikon('tabung', 432, y, .85, { pada: 'orang', lama: .5, warna: p.k('Simpanan') ? 'kuning' : 'kelabu' }); p.cahaya(432, y, 90, { pada: 'Simpanan' });
        p.syiling(432, 488, { r: 8, pada: 'baki' }); p.teks('tinggal ini saja', 415, 540, { pada: 'baki', warna: 'jingga', saiz: 27 }); p.panah(424, 520, 430, 502, { pada: 'baki+0.2', lama: .2 });
      } },
    { mula: 'Nombor', tajuk: 'ANSURAN KECIL', sub: 'lubang 3', letak: 'kecil', aktif: 3, aras: [.56, ['Sikit-sikit', .4, 2]],
      lukis(p) {
        p.lantai(600, { x1: 40, x2: 505 }); const naik = p.k('lama-lama', 1.2, p.dua), ox = p.camp(120, 78, p.k('Sikit-sikit', .5));
        const G = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [.5, 1], [1.5, 1], [2.5, 1], [3.5, 1], [1, 2], [2, 2], [3, 2], [1.5, 3], [2.5, 3], [2, 4]];
        G.forEach(([x, y], i) => { const m = i < 3 ? p.m('ansuran') + i * .22 : p.m('Sikit-sikit') + (i - 3) * .19, k = p.k(m, .3, p.licin); if (!k) return;
          p.kotak(232 + x * 56, 580 - y * 38 - (1 - k) * 70, 51, 33, { warna: i < 3 ? 'putih' : 'jingga', pada: m, lama: .05, alfa: k, tebal: 2.4, isi: i < 3 ? null : 'jingga', isiAlfa: .16 }); p.teks('RM39', 232 + x * 56, 587 - y * 38 - (1 - k) * 70, { saiz: 18, fon: 'biasa', ikon: true, pada: m, alfa: k, warna: i < 3 ? 'putih' : 'jingga' }); });
        p.orang(ox, 600, { rupa: naik > .4 ? 'runsing' : 'tenang', kanan: [p.camp(50, 70, naik), p.camp(80, 30, naik)], kiri: [p.camp(20, 100, naik), p.camp(15, 172, naik)], senget: naik * 5 });
        p.laluan('M162,602 L344,352 L512,602', { warna: 'jingga', pada: 'bukit', lama: .5, tebal: 3.4 }); p.cahaya(338, 470, 170, { warna: 'jingga', pada: 'hutang' });
      } },
    { mula: 'Nombor', tajuk: 'GAYA HIDUP', sub: 'lubang 4', letak: 'kecil', aktif: 4, aras: [.4, ['gaya', .26]],
      lukis(p) {
        p.laluan('M80,340 L80,590 L480,590', { warna: 'kelabu', lama: .5 });
        p.laluan('M80,545 L220,525 L330,455 L450,350', { pada: 'gaji', lama: 1, warna: 'kuning', tebal: 4.5 }); p.laluan('M80,570 L220,552 L330,480 L450,372', { pada: 'gaya', lama: 1, warna: 'jingga', tebal: 4.5 });
        p.teks('gaji', 398, 352, { pada: 'naik', warna: 'kuning', saiz: 30 }); p.teks('belanja', 440, 470, { pada: 'pun', warna: 'jingga', saiz: 30 });
        p.ikon('telefon', 150, 460, .5, { pada: 'gaya+0.1', lama: .3 }); p.ikon('kereta', 252, 400, .7, { pada: 'hidup', lama: .4 });
      } },
    { mula: 'Nombor', tajuk: 'TIADA KECEMASAN', sub: 'lubang 5', letak: 'kecil', aktif: 5, aras: [.26, ['rosak', .08]],
      lukis(p) {
        p.lantai(600); p.ikon('balang', 110, 545, 1.2, { pada: .1, lama: .7, hilang: 'terus' }); p.teks('kosong', 110, 485, { pada: 'kecemasan', warna: 'jingga', saiz: 27, hilang: 'terus' });
        const r = p.k('rosak', .3); p.ikon('kereta', 340, 550 + Math.sin(p.t * 40) * 2 * r * (1 - p.k('rosak+0.4', .4)), 1.6, { pada: 'Kereta-0.35', lama: .5 });
        [0, 1, 2].forEach(i => { const f = (p.t * .7 + i / 3) % 1; if (r) p.ikon('awan', 408 + f * 26, 500 - f * 95, .3 + f * .35, { kemajuan: 1, alfa: r * (1 - f), warna: 'kelabu' }); });
        p.orang(110, 600, { rupa: 'runsing', pada: 'terus-0.1', kanan: [60, 20], kiri: [140, 200] }); p.panah(300, 455, 150, 420, { pada: 'berhutang', lengkung: .25, putus: true }); p.teks('hutang', 236, 408, { pada: 'berhutang+0.15', warna: 'jingga', saiz: 38 });
      } },
    { mula: 'Gaji', tajuk: 'GAJI BESAR PUN', sub: 'habis, kalau lubangnya terbuka', letak: 'besar', aktif: 5, bocor: true, aras: [.08, [.1, .95, .7], ['boleh', .1, 1]] },
    { mula: 'Jadi', tajuk: 'SIMPAN DULU', sub: 'baru belanja', subPada: 'baru', letak: 'kanan', aktif: 5, tampal: 'simpan', aras: [.1, ['masuk', .88, 1.2]],
      lukis(p) {
        p.lantai(520); const s = p.k('dulu', .3), a = p.k('belanja+0.7', .4), w = Math.sin(p.t * 9) * 16;
        p.orang(108, 520, { rupa: s > .5 ? 'gembira' : 'tenang', kanan: [p.camp(50, 95, a), p.camp(60, 142 + w, a)] }); p.cahaya(345, 420, 170, { warna: 'hijau', pada: 'dulu', kuat: .22 });
        for (let i = 0; i < 6; i++) { const k = p.jepit((p.t - p.m('masuk') - i * .15) / .5); if (k > 0 && k < 1) p.syiling(290 + i * 22, 240 + 130 * k * k, { r: 13 }); }
        p.teks('Follow Ekonomik', 270, 606, { pada: 'belanja+0.7', saiz: 50, warna: 'kuning' }); p.laluan('M150,622 C220,612 330,614 392,620', { pada: 'belanja+1', lama: .35, warna: 'jingga', tebal: 4 });
      } },
  ],
  thumb: { babak: 1 },
});
