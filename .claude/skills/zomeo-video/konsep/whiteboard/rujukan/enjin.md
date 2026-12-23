# Enjin `enjin/papan.js`

Canvas 2D, unit 540x960, tiada CDN. Setiap video hanya ada `scene/index.html` (salin `templat/index.html`, tukar tajuk) dan `scene/babak.js`. Contoh kod: `style-test/whiteboard/scene/babak.js` (tiru cara menulis kod, bukan topik atau peta).

`lukis(p)` dipanggil **setiap frame**. Jangan simpan keadaan, jangan guna `Math.random()` atau jam sebenar: semuanya mesti dikira dari `p.t`, supaya render serentak memberi frame yang sama.

```js
PAPAN({
  vo: { c1: `Skrip penuh klip 1…`, c2: `…` },   // teks tepat seperti VO; caption guna ejaan ini
  kunci: ['<kata>', '<kata>'],                    // perkataan kuning dalam caption (1–2 setiap ayat)
  watak: ['adam', 'sara'],
  letakPeta: { besar: [x, y, skala], kecil: [270, 272, .26], kanan: [...] },   // nama bebas
  peta(g) { … },                                 // gambar induk, lihat bawah
  babak: [ { mula: 'Nombor', tajuk: '<NAMA ISI>', sub: '<bahagian> 1', letak: 'kecil', aktif: 1, lukis(p) { … } }, … ],
  thumb: { babak: 1, masa: 3.6, tajuk: '<TAJUK>?', sub: '<N bahagian>' }, // masa mutlak, tajuk dan sub khas thumbnail (semua pilihan)
});
```
Pilihan atas: `lead` .35, `jarak` antara klip .45, `ekor` 1.6 s. Pilihan babak: `tajukPada`, `subPada`, `petaPada`, `warnaTajuk`.

## Masa = perkataan
Semua `pada`, `hilang`, `p.k()`, `p.m()` menerima **sauh**: `'habis'`, `'habis+0.3'`, `'habis#2'` (kali kedua dalam babak itu), `'c2:habis'`, atau nombor (saat sejak babak bermula). `mula` babak dicari selepas babak sebelumnya, jadi `mula: 'Nombor'` boleh diulang.
Tiada `scene/scribe/cN.json` = masa **anggaran** daripada teks. Animatik boleh ditonton sebelum VO dijana.

## Alat dalam `p`
| Fungsi | Kegunaan |
|---|---|
| `p.k(sauh, lama, ease)` | kemajuan 0..1; ease `p.licin` (lalai), `p.dua`, `p.lompat` |
| `p.camp(a, b, k)` · `p.kira(a, b, sauh, lama)` | campur dua nilai · nombor mengira |
| `p.aras([v0, ['kata', v1, lama], …])` | satu nilai yang berubah pada beberapa perkataan |
| `p.garis(x1,y1,x2,y2)` `p.lantai(y)` `p.kotak(cx,cy,w,h)` `p.bulat(x,y,r)` | bentuk asas yang dilukis |
| `p.laluan('M… L… C…', {x,y,s,rot})` | apa-apa bentuk. Guna `M`, `L`, `C`, `Q`, `A`, `Z` huruf besar sahaja |
| `p.ikon(nama, x, y, skala)` | ikon garisan 100x100 (senarai bawah) |
| `p.orang(x, y, {siapa, rupa, kiri:[a,b], kanan:[a,b], jalan, arah, senget, s})` | kaki di (x,y), tinggi ±185. Rupa: tenang, runsing, terkejut, gembira. Sudut lengan: 0 bawah, 90 ke sisi, 180 atas. `jalan` = fasa langkah; `duduk: true` = duduk menghadap `arah`, tempat duduk pada y − 46s |
| `p.panah(x1,y1,x2,y2,{lengkung,putus})` `p.silang` `p.betul` | hubungan, salah, betul |
| `p.syiling(x,y,{r})` · `p.bidang([[x,y]…])` | syiling RM · isian warna (air, bar) |
| `p.ikut(laluan, k)` | titik pada laluan, untuk benda yang bergerak di sepanjangnya |
| `p.cahaya(x,y,r,{warna,kuat})` | cahaya di belakang benda yang sedang disebut |
| `p.teks(s,x,y,{fon,saiz,cara,rot,coret})` | fon `tulis`/`tajuk`/`biasa`; cara `cop`/`taip`; `coret: sauh` memotong perkataan |

Pilihan bersama: `pada`, `lama`, `hilang`, `alfa`, `warna` (`putih kelabu kuning jingga hijau arang`), `tebal`, `putus`, `isi`, `isiAlfa`, `kemajuan` (0..1, ganti `pada`).

Ikon: rumah kedai bangunan kereta telefon dompet tabung balang dokumen buku kad kalendar jam mentol mata kanta kunci mangga gear loceng hati bintang titis api daun pokok awan beg troli megafon sasaran baldi neraca api_lilin piala perisai.
Tiada ikon yang sesuai: lukis dengan `p.laluan` dalam video itu; jika ia berguna semula, tambah dalam `IKON`.

## Peta
`peta(g)` melukis di sekitar (0,0) pada saiz penuh (±130 unit); enjin mengalih dan mengecilkannya. `g` ada semua alat `p`, tetapi **hanya** `g.garis(d, op)`, `g.bidang`, `g.teks`, `g.cahaya` yang guna koordinat peta. `g.aktif`/`g.siap` datang dari babak, `g.T` masa mutlak, `g.kLukis` 0..1 semasa mula dilukis.
Keadaan peta di akhir babak mesti sama dengan awal babak seterusnya (paras, warna), kalau tidak ia melompat.

## Zon
| y | Isi |
|---|---|
| 90–112 | watermark channel, atas kanan (enjin; tukar dengan `jenama:`) |
| 118–212 | tajuk (168) + sub (206) |
| 235–315 | peta kecil |
| 330–605 | gambar babak (tanpa peta kecil: dari 235) |
| 640–707 | caption dua baris (dilukis enjin; baris terakhir 700) |
| 725+ | kosong, ditutup nama channel dan description aplikasi |

x 40–500; di bawah y 420 label tidak melepasi x 450 (lajur butang).

## Amaran `SEMAK:`
Konsol (dan output `still.mjs`) melaporkan: sauh tiada, Scribe berbeza daripada skrip, teks keluar tepi / bertindih / terlalu kecil / masuk zon caption, terlalu banyak tulisan, tiada benda baharu > 2.6 s. Yang terakhir hanya mengira `pada`; jika ada gerakan berterusan (paras air, syiling jatuh), ia boleh diabaikan selepas dilihat sendiri.
