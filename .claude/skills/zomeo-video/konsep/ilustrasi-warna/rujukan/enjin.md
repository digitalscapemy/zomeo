# Enjin `enjin/warna.js`

Canvas 2D, unit 540x960. Setiap video: `scene/index.html` (salin `templat/index.html`, tukar TAJUK), `scene/babak.js`, `data.json`. `lukis(p)` dipanggil **setiap frame**: jangan simpan keadaan, jangan guna `Math.random()` atau jam; semuanya dikira daripada `p.t`.

```js
WARNA({
  gaya: 'kertas',                     // kertas pelan mini poster resit siluet peta meja neon keratan permainan
  palet: { latar: ['#..', '#..'], dakwat: '#..', a: '#..', b: '#..', c: '#..', d: '#..', kunci: '#..' },  // mula daripada rujukan/palet.js
  vo: { c1: `perenggan 1\n\nperenggan 2 …` }, kunci: ['kata', …],
  jauh(p) {}, dunia(p) {},            // latar jauh (bergerak perlahan) dan dunia kekal; p.t = masa seluruh video; sauh 'b3:kata' = dalam babak 3; p.mula(3) = saat babak 3 bermula; p.babak = nombor babak kini
  babak: [{ mula: 'Kata', tajuk: 'NAMA', sub: 'pendek', kam: [x, y, zum], kamAkhir: [..], lukis(p) {}, depan(p) {} }],
  thumb: { babak: 0, pada: 'kata' /* atau masa: 5.6 */, tajuk: 'TAJUK?', sub: '…' },
  benda: { nama: [[laluan, warna, { garis, tebal }], …] },   // prop khas video ini, kotak ±50; guna seperti prop lain
});
```
- **Kamera:** `kam` = titik dunia di tengah gambar (270, 440) dan zum. Ia meluncur sendiri daripada babak sebelum, jadi letak setiap tempat pada x berlainan dalam `dunia` dan bergerak ke situ. `lukis` guna koordinat dunia; `depan` guna koordinat skrin (untuk panel dekat).
- **Sauh** (`pada`, `hilang`, `p.k`, `p.m`): `'habis'`, `'habis-0.3'`, `'habis#2'` (kali kedua dalam babak itu), atau saat sejak babak bermula. Perkataan mesti ada **dalam babak itu**. `mula` babak: jika perkataan yang sama muncul lebih awal dalam babak sebelumnya, tulis `'Jadi#2'`. Pilih perkataan mula yang unik.

## Alat
| Alat | Kegunaan |
|---|---|
| `p.k(sauh, lama, ease)` | 0→1. ease: `p.licin` (lalai) `p.dua` `p.lompat` |
| `p.camp(a,b,k)` `p.kira(a,b,sauh,lama)` `p.aras([v0,['kata',v1,lama],…])` `p.ayun(laju,fasa)` | nilai bergerak |
| `p.benda(nama,x,y,s,{warna,rot,pada,cara,hilang,balik,alfa})` | prop siap warna, ±50 unit, tapak pada y+50s. `warna:'b'` tukar warna a/b; `warna:{a:'#..',terang:'..'}` |
| `p.orang(x,y,{…})` | kaki di (x,y), tinggi ±190s. `alat`: songkok topi helmet chef caping tudung pegawai tinggi lampu; `warnaAlat`, `baju`, `seluar`, `skirt:1`, `apron`, `jaket`, `tali`, `lengan:'pendek'`, `kulit` 0–3, `gaya`: panjang uban botak, `misai`, `cermin`; `rupa`: tenang gembira runsing terkejut marah; `kiri/kanan:[atas,bawah]` darjah (0 bawah, 90 sisi, 180 atas); `jalan` fasa, `duduk`, `arah:-1`. Pulang `{kiri:[x,y],kanan:[x,y],kepala}` = letak benda di tangan |
| `p.bentuk(d,{isi,garis,tebal,x,y,s,rot,cara,putus})` `p.bulat` `p.kotak(cx,cy,w,h,{bucu})` `p.poli(pts)` `p.garis(x1,y1,x2,y2)` | bentuk bebas |
| `p.kump({x,y,s,rot,pada,cara}, () => {…})` | kumpulan; lukis di sekitar (0,0) |
| `p.duit(x,y,s,{nilai:'RM10'})` `p.syiling(x,y,r)` `p.harga('RM8',x,y,{saiz,isi})` | duit dan tag harga |
| `p.panah(x1,y1,x2,y2,{lengkung,warna,tebal})` (lengkung = pecahan panjang, cth -0.3) `p.betul` `p.silang` `p.cahaya(x,y,r)` | penunjuk |
| `p.teks(s,x,y,{saiz,fon,warna,luar,pada,cara})` | fon: `tulis` (lalai) `tajuk` `biasa` |
| `p.air(x1,x2,yAtas,yBawah,{isi})` `p.ikut(laluan,k)` → [x,y,sudut] | air beralun; gerak di sepanjang laluan |
| `p.banyak(n,i=>[x,y],(i,x,y,pada)=>…,sauh,jarak)` | tiba satu demi satu |
| gaya `mini`: `p.isoPusat=[270,380,34]`; `p.jubin(x,y,w,d,warna)`; `p.blok(x,y,z,w,d,h,warna,{tingkap:true,bumbung:'a',pada})`; `p.iso(x,y,z)`→[px,py] | dunia isometrik. Lukis blok dari belakang ke depan (x+y kecil dahulu) |

`cara` masuk: pop naik turun kiri kanan pusing pudar lukis (garis dilukis) taip.
Warna: `a b c d dakwat terang latar kunci merah jingga kuning hijau air coklat kelabu gelap teh kulit`, `'a-20'` lebih gelap, `'a+30'` lebih cerah, `'#hex'`. `nyala:1` = kekal warna penuh dalam siluet/neon/pelan (guna untuk benda utama).

**Prop:** rumah rumahkampung kedai gerai bank kilang menara gudang pokok kelapa pisang tunas rumput kereta lori bas motor basikal keretapi gerabak kapal perahu kapalterbang roket belonudara kontena not syiling jongkong peti dompet tabung guni bakul troli kotak hadiah begbeli begduit beg telefon komputer atm kad resit dokumen buku kalendar jam jampasir neraca penimbang kunci mangga perisai payung mentol lampujalan gear mesin robot mesinjahit tangki tong paip cawan mug gelas botol pinggan mangkuk nasilemak roti piza kek aiskrim telur ayam durian epal sayur jagung padi sawit gula ubat sabun tayar kasut baju topi kerusi meja rak pintu tangga papantanda bendera megafon sasaran piala magnet kanta suluh sauh cangkul tukul gunting pen cap dadu bola bidak mikrofon kamera piring tv panel tongsampah khemah gunung awan matahari bulan bintang hati api titis petir glob surat kepingan belon batubata loceng.

## Zon skrin
90–112 watermark channel atas kanan (enjin) · 118–212 tajuk + sub · **220–630 gambar utama** (di bawah y 420, label tidak melepasi x 450) · 640–707 sari kata dua baris (enjin) · 725+ ditutup description aplikasi: isi dengan latar atau hiasan sahaja, jangan biarkan kosong rata.

## Petua mengikut gaya
kertas: lapisan bukit, awan, bayang. pelan: garis ukur, benda dipasang bahagian demi bahagian. mini: satu bandar, kamera beralih blok. poster: 1–2 bentuk sangat besar. resit: satu kertas panjang dalam `dunia`, kamera turun (kam y bertambah), baris dicetak. siluet: langit bertingkat warna + tanah `nyala` gelap, benda utama `nyala`. peta: jalan tebal berliku dalam `dunia`, kamera ikut benda. meja: benda dilihat dari atas, tangan/benda digerakkan. neon: hitam bercahaya, benda sedikit dan besar. keratan: lapisan tanah/tingkat, kamera turun. permainan: petak, bidak melompat, kad dibalikkan.

Amaran `tiada benda baharu` boleh diabaikan jika ada gerakan berterusan. Amaran lain mesti dibaiki.

## Perangkap biasa
**Sauh (perkataan)**
- `'kata#2'` dikira dari permulaan babak sebelumnya, tanpa perkataan pertamanya. Perkataan yang sama dalam babak sebelumnya boleh merosakkan `mula` dan sauh selepasnya: guna `#2` atau perkataan lain.
- Perkataan bersempang (`dua-dua`) = satu perkataan.
- `thumb.babak` dikira dari 0, tetapi `bN:` dan `p.babak` dari 1. `p.mula` hanya ada dalam `dunia`.

**Lukisan**
- `p.ikut` pulangkan tiga nilai: guna `.slice(0, 2)` sebelum disebar ke dalam `x, y`.
- `p.duit` dan `p.syiling`: teks pendek sahaja. Jangan beri objek `warna` ganjil bersama `nilai:'!'`.
- `p.kump` dengan `pop` membesar dari titik (0,0) kumpulan; jika isinya jauh dari situ, guna `cara:'pudar'`.
- `cara:'turun'` dan kamera menegak boleh melintasi tajuk atau sari kata. Pastikan garis latar dan lapisan tanah tidak lalu pada y 665–745.
- `dunia` mesti sampai x ≥ 9,600 untuk 10 babak.
- Baju, tudung atau tangan putih hilang di atas panel cerah: guna warna lembut.
- `rupa` rambut `uban` nampak hampir botak; jangan guna untuk wanita. `alat` yang tidak wujud diabaikan tanpa amaran.
- `benda` sendiri dengan nama prop sedia ada diabaikan. `bola` = bola sepak, `ayam` = peha ayam. Tiada prop cili, timun, beras, lilin, susu, kalkulator.

**Gaya**
- `keratan` dan `neon`: jarum `jam` tidak kelihatan. `neon`: isi lut cahaya. `pelan`: isi warna pudar.
- Gaya bergaris: `awan` menunjukkan garis dalam. `peta` atas latar gelap: blok kelabu rawak muncul di latar.
