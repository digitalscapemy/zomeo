SKETSA({
  tajuk: 'DAH ATAS JALAN!',
  tempat: { bilik: 'latar/bilik.png' },
  watak: {
    man:  { x: 178, y: 738, s: .86, pose: 'duduk', arah: 1, rambut: 'cacak', baju: 'tshirt', warnaBaju: '#E0A63B', seluar: 'pelikat', kasut: false, rupa: 'bosan', tangan: 'telefon2', pegang: 'bantal', warna: '#FFD83A' },
    zul:  { x: 428, y: 772, s: .86, arah: -1, rambut: 'pendek', baju: 'hoodie', warnaBaju: '#3E7CB1', kasut: false, rupa: 'tenang', tangan: 'telefon', warna: '#7FD4FF', nampak: false },
  },
  kamera: 'dada:man',
  dialog: [
    { siapa: 'zul', kata: 'Kau kat mana?', lain: { man: { rupa: 'beku' } } },
    { siapa: 'man', kata: 'Dah atas jalan ni. Jem teruk!', rupa: 'yakin' },
    { siapa: 'zul', kata: 'Bunyi kipas tu apa?', lain: { man: { rupa: 'beku', pada: 'kipas' } }, kamera: 'rapat:man>0.5' },
    { siapa: 'man', kata: 'Angin. Tingkap kereta aku buka.', rupa: 'sinis' },
    { siapa: 'zul', kata: 'Bantal tu pun dalam kereta?', jeda: .55, nampak: true, rupa: 'bosan', kamera: { x: 280, y: 478, z: 1.1, lama: .45 } },
    { diam: .1, lain: { man: { rupa: 'terkejut', tangan: 'telefonkejut', pegang: null, pada: .05 }, zul: { rupa: 'sinis' } } },
  ],
  bunyi: [
    { fail: 'kipas', pada: 0 },                 // penonton dengar kipas sebelum Zul bertanya
    { fail: 'jerit', pada: 'terkejut' },        // tepat bila mulut ternganga
    { fail: 'jatuh', pada: 'terkejut+0.14' },   // bantal mendarat di atas tilam
    { fail: 'ketawa', pada: 'reaksi' },
  ],
});
