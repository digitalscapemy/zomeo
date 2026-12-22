// Ujian berjalan: seluar ke kanan, kain ke kiri, kemudian berhenti dan memberi isyarat
SKETSA({ tempat: { x: {} }, reaksi: false,
  watak: { a: { x: 90, y: 560, s: .8, rambut: 'cacak', baju: 'tshirt', warnaBaju: '#E0A63B' }, b: { x: 460, y: 900, s: .8, arah: -1, rambut: 'pendek', baju: 'kemeja', warnaBaju: '#5B8C6E', seluar: 'pelikat' } },
  dialog: [{ diam: 3, lain: { a: { ke: [430, 560], lama: 2.6, pada: .2 }, b: { ke: [140, 900], lama: 2.6, pada: .2 } } }, { siapa: 'a', kata: 'Dah sampai.', tangan: 'tunjuk', lain: { b: { tangan: 'angkat', pada: .1 } } }, { diam: 1 }] });
