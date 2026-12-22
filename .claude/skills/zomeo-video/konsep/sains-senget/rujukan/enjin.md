# Enjin (Blender 5, Cycles)

`buat.py` menjalankan Blender tanpa tetingkap; `adegan.py` setiap video mengandungi `bina(s, M)`. Contoh kod: `style-test/sains-senget/adegan.py` (tiru cara menulis kod, bukan ideanya). Fungsi penuh: `enjin/senget.py`.
Unit meter, z ke atas, **hadapan = -y**. Blender dicari sendiri; paksa dengan `ZOMEO_BLENDER`.

## Masa
`M.S('c2')` mula klip · `M.E('c2')` akhir klip · `M.T('c5', 'keluar', 2)` kali kedua perkataan itu disebut · `M.TAMAT`. Jangan tulis saat secara terus: masa berubah apabila suara dijana.

## Set
Setiap tempat berada pada x sendiri, **jarak lebih 60 m** (0, 100, 200, 500). Set yang jauh dari kamera dicabut semasa render; tanpa ini, satu frame mengambil 15 s dan bukan 1.2 s.

## Fungsi
| Kumpulan | Fungsi |
|---|---|
| Bahan | `bahan(warna, kasar, logam, nyala, corak='kayu'/'bintik'/'grid')`, `kaca()`, `jernih(warna, pekat, kasar, retak)` ais/x-ray, `air_laut()` |
| Bentuk | `kotak`, `silinder`, `bola`, `larik` (gelas, botol, periuk), `prisma` (bumbung, badan bot), `tiub`, `dawai`, `satah`, `teks`, `gambar`, `kosong` |
| Berubah bentuk | `kain(f, t0, t1, m, pos)` doh, kertas, kain: f(u, v, t) -> (x, y, z); `bahan_gambar(fail)` untuk teksturnya. |
| Dunia | `malam([(dari, hingga)])` langit malam, `studio(x)`, `bangku(pos)` (atas = z + 0.461), `logo(pos, saiz)`, `syiling`, `lampu` |
| Mat Uji | `MatUji(pos, putar, pose)`; pose `berdiri`, `duduk`, `lunjur`, `terbang`; `mu.pose({'leher': (24,0,0)}, saat)` |
| Pokai | `Pokai(pos, putar)` dompet kosong bermuka, 1.1 m; sendi sama seperti Mat Uji (tanpa `dada`, `leher`) + `kelopak` (0 separuh tutup, 55 pejam, -30 terbeliak); `pk.pandang((x, z), saat)` anak mata -1..1. Duduk: akar z = -0.30 atas lantai |
| Gerak | `gerak(o, 'pos'/'putar'/'skala'/'x'/'y'/'z', [(saat, nilai, cara)])`, `timbul(o, t)`, `nampak(o, dari, hingga)`, `sorot(bahan, t)`, `nilai(bahan, 'Alpha', …)` |
| Kamera | `syot(mula, [(saat, dari, pandang, cara)], kanta, goncang=[(saat, .02)], kabur=fstop)` |

Cara: `LICIN` (lalai), `LAJU` (cepat kemudian perlahan), `LURUS`, `LANTUN`, `TETAP`. Ia menerangkan gerak **menuju kunci berikutnya**.

## Perkara yang pernah silap
- Mat Uji duduk: akar z = tinggi tempat duduk − 0.80. Lengan mesti di atas permukaan meja; semak tangan dari dekat.
- Sesuatu yang bertukar (duduk → tercampak) = dua Mat Uji, `nampak(lama, hingga=t)` dan `nampak(baharu, t)` pada saat yang sama.
- Bangku atau meja berlogo: logo 1–4 mm di hadapan permukaan.
- `jernih` untuk ais dan benda yang isinya mesti nampak; `kaca` untuk gelas. Air dalam gelas = bahan legap.
- Potret 9:16 sangat sempit: pada kanta 35, lebar yang nampak ±0.58 × jarak kamera. Kira dahulu sebelum meletak papan tanda.
- Balistik: `z = z0 + v·u − 4.9·u²`, kunci setiap 0.1 s dengan `LURUS`.
- Bila PC sedang merender benda lain, masa boleh jadi 5 kali ganda; guna `--jobs 1` atau `2`.

## skrip.json
```json
{"tajuk": "…", "klip": {"c1": "…?", "c2": "…"}, "merah": ["c5:duit."], "ekor": 0.75,
 "bunyi": [{"fail": "plop.mp3", "pada": "c1:ais", "geser": -0.05, "db": -16}]}
```
`merah` = teks caption yang tepat (dengan tanda baca); `buat.py` memberi `SEMAK` jika tidak padan. `pada` = `klip:perkataan[:kali]` atau saat.
`gabung` menggabung semula tanpa merender (caption atau bunyi berubah). `render --sambung` menyambung render yang terhenti, tetapi hanya jika `adegan.py` tidak berubah.
