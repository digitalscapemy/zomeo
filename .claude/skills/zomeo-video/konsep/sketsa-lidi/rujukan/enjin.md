# Enjin `enjin/sketsa.js`

Contoh kod: `style-test/sketsa-lidi/scene/sketsa.js` (tiru cara menulis kod, bukan dialognya). Semua rupa dan tangan: `http://localhost:8780/style-test/sketsa-lidi/lembar/scene/index.html`. Unit 540x960; `y` watak = tapak kaki.

```js
SKETSA({
  tanda: '<Nama Channel>',                         // atas kanan dari frame pertama hingga akhir; lalai dari jenama.json, '' = tiada
  tajuk: '<TAJUK>',                                  // \n untuk dua baris
  tempat: { bilik: 'latar/bilik.png',               // pertama = tempat mula; lebihan lebar latar boleh disorot kamera
            kedai: { gambar: 'latar/kedai.png', depan: 'latar/kaunter.png', warna: '#8FA3D8' } }, // depan = di hadapan watak; warna = tona malam
  gambar: { payung: 'benda/payung.png' },           // benda tambahan untuk `pegang` atau `benda`
  benda: [{ gambar: 'payung', x: 400, y: 800, w: 90, dari: 0, hingga: 5, depan: true }],
  watak: { man: { x: 185, y: 742, s: .86, arah: 1, pose: 'duduk', rambut: 'cacak', baju: 'tshirt', warnaBaju: '#E0A63B', seluar: 'pelikat', rupa: 'bosan', tangan: 'rehat', warna: '#FFD83A' } },
  kamera: 'lebar',
  dialog: [
    { siapa: 'man', kata: 'Satu dua tiga empat.', rupa: 'yakin', tangan: 'terang', kamera: 'rapat:man', jeda: .5,
      lain: { zul: { rupa: 'hairan', pada: 'tiga' } },
      aksi: [{ pada: 'dua', siapa: 'man', tangan: 'tunjuk' }, { pada: 'empat', kamera: 'lebar>0.4' }] },
    { diam: .8, lain: { zul: { ke: [380, 780], lama: .8, pada: 0 } } },          // aksi tanpa suara
    { siapa: 'zul', kata: '<baris>', tempat: 'kedai', kad: 'ESOK PAGI', lain: { man: { letak: [150, 780], pose: 'berdiri' } } },
  ],
  bunyi: [{ fail: 'ketawa', pada: 'reaksi' }, { fail: 'ketuk', pada: 'c1-0.4' }],  // assets/vo/<fail>.mp3
});
```

| Medan watak | Nilai |
|---|---|
| `arah` | 1 menghadap kanan, -1 kiri |
| `rambut` + `warnaRambut` | botak, pendek, cacak, sikat, uban, panjang, tudung, songkok, kopiah, topi |
| `baju` + `warnaBaju` | tshirt, kemeja, hoodie, kurung, jaket (+ `dalam`), vest |
| `seluar` | hex, `lidi` (kaki garis hitam), `pelikat` |
| tempat duduk + kaki | `kerusi: true` atau hex (kerusi plastik untuk `duduk`); kaki = siluet hitam; `kasut`: hex hanya bila cerita perlukan kasut |
| tambahan | `misai`, `kaca`, `kulit`, `s` (saiz), `lapis` (susunan), `nampak: false` |

**pose:** `berdiri`, `duduk` (birai katil atau kerusi; `y` = tapak kaki di lantai, punggung ±130 × `s` di atasnya, lutut ±123 × `s` ke arah `arah`), `bersila` (`y` = permukaan lantai atau pangkin), `baring` (`x` = kepala atas bantal, badan ke arah `arah`, `y` = permukaan tilam; `selimut`: hex; bila bangun, selimut tinggal di tilam).
**rupa:** tenang, senyum, sinis, bosan, hairan, risau, marah, sedih, yakin, beku, terkejut, ketawa, tidur (mata terpejam, mulut masih boleh bercakap).
**tangan:** rehat, buka, terang, tunjuk, marah, peluk, pinggang, telefon, telefon2 (telefon + tangan sebelah memeluk benda di riba), telefonkejut, tengok, dagu, angkat, pegang, hulur, kejut, pipi, riba; atau `[xB, yB, 'g', xD, yD, 'b']` (`r` longgar, `g` genggam, `b` buka, `t` tunjuk; bahu di ±39, -340; jangkauan 150; siku dikira sendiri).
**pegang:** mikrofon, cawan, kertas, beg, bantal, telefon, atau nama dalam `gambar`; `null` = jatuh ke lantai dan kekal di situ; `false` = diserahkan atau disimpan (tidak jatuh), guna pada saat kamera memotong.
**Dalam `lain` / `aksi`:** rupa, tangan, pegang, pandang (-1..1), arah, pose, nampak, `ke` (berjalan, + `lama`), `letak` (terus). `pada` = perkataan (`'kipas'`, `'kipas-0.1'`) atau saat dari mula baris.
**kamera:** `kumpul` (zoom muat semua yang kelihatan), `dua:nama` (zoom pada nama, pendengar masih kelihatan di tepi), `dada:nama`, `rapat:nama`, `lebar`, `{ x, y, z, lama, kabur, susun }`. `susun: { nama: { x, y, s }, lain: false }` = kedudukan + saiz untuk syot itu sahaja; `>0.45` = bergerak, tanpanya = potong.
**Thumbnail (automatik):** orang dan tempat ikut saat `thumb`, muka ikut reaksi akhir, zoom dekat, tajuk besar dua baris tanpa caption. Timpa bila tangan atau benda menutup muka: `poster: { hero, gaya: 'rapat' | 'depan' | 'zoom', susun, kamera, watak: { nama: { rupa, tangan } }, tajuk: [..] }`.

**Lain:** `jeda` sebelum baris (lalai .2), `beku` selepas baris akhir (1.1), `reaksi: false` atau `{ lama, teks, teks2, watak }`, `thumb` (saat). `bunyi.pada`: saat, `reaksi`, `terkejut` atau `cN`, boleh ditambah `+0.3`.

**Saiz benda di tangan:** `gambar: { periuk: { gambar: 'benda/periuk.png', tinggi: 104, pusat: [.1, .7] } }` (`pusat` = titik yang digenggam). Benda yang memang lebih besar daripada badan (payung terbuka): tambah `besar: true` supaya semakan siluet tidak mengiranya. Tangan kanan dilukis cermin: gambar bernombor atau bertulisan mesti dibalikkan dahulu. `benda` dengan `lebar: true` hanya kelihatan semasa kamera lebar (cth nombor pada paparan).

**Benda bergerak di udara:** `benda` dengan `goyang: 16`. **Prop kejutan di tempat yang sama:** buat tempat kedua dengan gambar latar yang sama + `potong: true`, supaya pertukaran memotong terus tanpa seret; letak prop dengan `tempat` kedua.

**Benda dihulur:** kamera `dada` / `rapat` memotong benda di hujung tangan; guna `{ x, y, z }` yang beralih ±55 unit ke arah hulur. Titik genggam (`pusat`) di bahagian bawah benda supaya tangan tidak menutup tulisan.

**Watak bukan manusia (haiwan, mesin, benda):** lukis gambar dengan muka kosong; enjin menambah mata, kening dan mulut yang bergerak.
`imej: { gambar: 'benda/<nama>.png', tinggi: 330, muka: [.5, .3], saiz: 1 }` menggantikan rambut, baju dan pose. `muka` = pusat muka (0–1, dari kiri dan atas gambar), `false` = tiada muka. `saiz` = skala muka. `cermin: false` = jangan dibalikkan bila menghadap kiri (skrin, tulisan). `mulut: false` = mata sahaja (paruh sudah ada). `apung: true` = terbang atau berenang, tiada bayang. Muka gelap menenggelamkan garis hitam: guna warna sederhana atau cerah.

**Hiasan kepala:** `hias: [{ gambar: 'benda/<topi>.png', x: 8, y: -36, w: 160 }]` pada watak biasa (ruang kepala; `x` = tengah, `y` = tapak hiasan). Topi tidak boleh menutup mata; topeng dan hidung dilukis di atas muka.

**Masa benda:** `dari` / `hingga` boleh ditulis `'c4'`, `'c4+0.3'` atau `'reaksi'`.

**Duduk di belakang meja:** meja = `benda` `depan`, lebar ±370, tapak ±8 unit di bawah `y` watak; seluar baru kelihatan bila watak berjalan keluar dari meja. Bangun: potong kamera pada saat itu (`kamera: 'lebar'`, `pose` dengan `pada: -.06`), kemudian `ke` dengan `y` yang sama.

**Dalam kereta:** gambar kereta penuh di belakang watak + salinan dengan cermin depan dilutsinarkan sebagai `depan`.

**kad:** `\n` untuk dua baris. Sorok kejutan semasa kad: letak `tempat` + `kad` pada baris `{ diam: 1.4 }` dengan kamera dada, dan watak kejutan `nampak: false` sehingga kamera dibuka.

Mulut ikut ejaan: a, e, i, o, u ada bentuk sendiri; m, b, p menutup bibir. Sebab itu `kata` mesti ditulis seperti disebut; perkataan Inggeris masih boleh, cuma kurang tepat.
Masa perkataan dibaca dari `scene/scribe/cN.json`, ditulis oleh `enjin/suara.py`; tiada fail = masa anggaran.
**Isyarat, pakaian atau benda baharu:** tambah dalam `lembar/scene/sketsa.js`, kemudian lihat saiz penuh, berdiri dan duduk, sebelum guna dalam video.
Amaran `SEMAK:` untuk: Scribe berbeza daripada skrip, baris > 14 perkataan, video > 32 s, nama rupa / tangan / benda salah, gambar tiada.

## Saiz benda lawan badan

Orang ± 400 unit tinggi. Semak setiap benda dengan ukuran itu:
- Kaunter: permukaan separas pinggang penjual (± 190 unit dari lantai), penjual di belakangnya. Kaunter rendah menjadikan dia nampak berdiri atas meja.
- Motor dan basikal ± 330 lebar, kereta separuh badan ± 400, bas ± 540. Letak di belakang watak.
- Benda atas kaunter diletak pada permukaan, bukan pada panel depan.
- Benda besar di depan badan (pelampung, kotak) mesti bawah dagu.
- Penyamaran (kain hantu) menutup kepala sepenuhnya sehingga detik terdedah.
- Air banjir dilukis di depan kaki. Babak malam: tingkap kereta pun gelap.
- Garisan hitam pada latar dekat tangan (pengelap cermin, tiang) boleh nampak macam lengan tambahan; buang atau alih.
