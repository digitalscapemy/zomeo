# Format video.json

`x`, `y`, `lebar`, `tinggi` ialah pecahan kanvas susun atur (0–1) dan `x`,`y` ialah **pusat** item. Enjin memetakan kanvas ini ke dalam zon selamat (`KONSEP.md`): y 0.115 = baris tajuk, y 0.70 = tepi bawah gambar. `kata` ialah nombor perkataan VO bermula 0; dapatkan senarai dengan `render.py video.json --kata` (fail cukup ada `perkataan` dan `laju`).

```json
{
  "latar": "krim", "fps": 30, "laju": 1.0, "ekor": 0.9,
  "jeda": {"9": 0.5, "13": 0.2, "21": 0.5},
  "vo": "vo/mentah.mp3", "perkataan": "vo/words.json",
  "caption": "kata", "efek": 0,
  "beat": [
    {"kata": 9, "item": [
      {"jenis": "teks", "teks": "NO. 1", "y": 0.15, "saiz": 116},
      {"src": "aset/buku.png", "y": 0.42, "lebar": 0.6, "tinggi": 0.3, "kata": 11},
      {"jenis": "teks", "teks": "TIADA *PERKARA*", "y": 0.64, "saiz": 92, "kata": 11, "lewat": 0.1},
      {"jenis": "pangkah", "y": 0.42, "lebar": 0.56, "kata": 12}
    ]}
  ]
}
```

| Medan atas | Nilai |
|---|---|
| `latar` | `krim`, `tan`, `pasir`, `langit`, `pudina`, `mentega`, `pic`, `ros`, `lavender`, `kabus`, `epal`, `firus`, atau `[r,g,b]` cerah |
| `permukaan` | `kosong` (lalai), `bergaris`, `graf`, `titik`, `gabus`, `kadbod`, `lipatan`, `fabrik`, `jalur`, `bingkai` |
| `tera` | tera air jenama atas kanan, lalai nama channel dalam `jenama.json`; `""` = tiada |
| `caption` | `kata` (huruf besar), `asal` (ikut teks), `tiada` |
| `laju` | 1.0 lalai; jangan percepatkan VO Melayu |
| `jeda` | `{"nombor perkataan": saat}`: senyap tambahan **sebelum** perkataan itu. Gambar dan caption ikut beranjak sendiri |
| `ekor` | saat selepas perkataan terakhir |
| `efek` | kelantangan efek bunyi 0–1 |

**Beat** = satu idea. Beat baru mengosongkan skrin. Item yang ditulis **sama tepat** dalam beat seterusnya (cth "NO. 1") kekal tanpa masuk semula.

| `jenis` | Medan khas |
|---|---|
| `img` (lalai) | `src`, `balik: true` untuk cermin, `tulisan: true` jika gambar mengandungi tulisan (carta, papan tanda) |
| `teks` | `teks`, `saiz`, `\n` baris baru, `*MERAH*`, `_HIJAU_` (tanda pada setiap perkataan) |
| `bulat` | `teks`, `lebar`, `warna` |
| `pangkah` | `lebar`, `tinggi` pilihan |
| `panah` | `dari: [x,y]`, `ke: [x,y]`, `warna` |

`masuk`: `naik`, `sapu`, `jatuh`, `pudar`, `cop`, `taip` (teks sahaja), `terus`. `tempoh` dan `lewat` dalam saat. Tanpa `kata`, item masuk bersama beat.

## Susun atur yang berfungsi
- Satu hero: tajuk y 0.17, gambar y 0.47, lebar 0.72, tinggi 0.42.
- Nombor + label: "NO. X" y 0.12–0.15, gambar y 0.42, label y 0.64–0.67.
- Dua lajur: x 0.25 dan 0.73, label y 0.6.
- Rajah panah: duit di tengah y 0.445, benda di (0.22, 0.25), (0.78, 0.25), (0.5, 0.655).
- Jangan letak apa-apa di bawah y 0.70; lebih rendah daripada itu, seluruh susun atur dikecilkan supaya tidak menyentuh subtitle.
- Benda pertama mesti masuk pada perkataan pertama beat, kalau tidak skrin kosong terlalu lama. Pengecualian: "NO. X" boleh bersendirian ±0.7 s.
