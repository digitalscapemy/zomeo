# Senarai konsep

Satu konsep = satu gaya visual, dalam folder sendiri. Nama dalam jadual ini yang ditunjuk kepada user bila skill bertanya.

| Nama | Folder | Rupa (satu ayat) | Status |
|---|---|---|---|
| **Toon 3D** | `toon-3d/` | Dunia 3D kartun bergaris hitam, warna pekat, kamera sentiasa bergerak | sedia |
| **Stickman Cream Paper** | `stickman-cream-paper/` | Kertas krim kosong, orang lidi hitam + stiker ikon, tajuk kata kunci merah, 30–40 saat | sedia |
| **Whiteboard** | `whiteboard/` | Papan hitam, garis kapur dilukis serentak dengan suara, satu gambar induk yang menyala bahagian demi bahagian, 60–90 saat | sedia |
| **Ilustrasi Warna** | `ilustrasi-warna/` | Ilustrasi warna penuh dalam 11 gaya berlainan (kertas potong, bandar mini, neon, peta dan lain-lain), warna dan watak ikut tajuk, 45–75 saat | draf |
| **Sketsa Lidi** | `sketsa-lidi/` | Sketsa lawak pendek: dua atau tiga orang lidi berkepala bulat berbual di satu atau dua tempat yang dilukis penuh, satu kejutan di hujung, 12–22 saat | draf |
| **Sains Senget** | `sains-senget/` | Animasi 3D Blender yang nampak macam video sains serius: fakta betul, kemudian logik yang sama dibawa sampai mustahil, letupan pada perkataan terakhir, 15–25 saat | sedia |

Status: **sedia** = boleh dipilih; **draf** = belum ada contoh yang user luluskan, jangan tawarkan melainkan user minta.

## Tambah konsep
1. Dapatkan nama daripada user (pendek, mudah disebut; mesti unik). Jika user tiada nama, cadangkan 2–3 dan biar user pilih. Slug = huruf kecil + sengkang.
2. Minta rujukan rupa: video / gambar contoh atau penerangan.
3. Salin `_templat/` → `<slug>/`, isi `KONSEP.md` dan `storyboard.md`. Jangan tinggalkan ruang `<...>`.
4. Tambah baris dalam jadual di atas dengan status **draf**.
5. Buat contoh pendek 8–10 s dalam `style-test/<slug>/` dan tunjuk kepada user.
6. Bila user lulus, tukar status kepada **sedia**.

Folder konsep hanya mengandungi kaedah, enjin dan templat kosong: tiada tajuk, skrip siap, senarai idea terpakai atau nama jenama. Enjin baharu membaca nama channel daripada `jenama.json`. Menambah konsep tidak mengubah konsep lain. Jangan edit `KONSEP.md` konsep lain semasa membuat yang baharu.

## Di mana video disimpan
`videos/<kategori>/NN-<slug>/` untuk Toon 3D; konsep lain `videos/<slug-channel>/NN-<slug>/` (nama channel dalam huruf kecil dan sengkang). Nombor setiap folder mula dari 01. Tiada konsep yang terikat dengan jenama tertentu: nama channel datang daripada user dan disimpan dalam `jenama.json` (`SKILL.md` bahagian 0). Konsep setiap video direkod dalam vo.md (`**Konsep:**`) dan entri `CLAUDE.local.md`.

## Kontrak alat render
Konsep boleh ada enjin dan aliran sendiri (cth Stickman Cream Paper: `video.json` + `scripts/render.py`; Sains Senget: Blender + `enjin/buat.py`); nyatakan dalam `KONSEP.md` bahagian mana dalam `SKILL.md` yang digantikan. Jika tidak, konsep guna alat bersama di bawah.

`still.mjs`, `thumb.mjs` dan `render.mjs` boleh merakam apa-apa gaya (3D, 2D, SVG, HTML) selagi `scene/index.html`:
- ada elemen `#frame` 540x960;
- tetapkan `window.__ready = true` bila sedia, dan dedahkan `window.ZOMEO` = `{ TOTAL, START, ORDER, seek(t) }`. `seek(t)` mesti melukis frame yang sama setiap kali untuk masa yang sama (tiada rawak, tiada jam sebenar);
- terima `?render=1` (sembunyikan butang dan player) dan `?thumb=1` (tetapkan `window.__thumb = true` dan sediakan `window.ZOMEO_THUMB()`);
- guna `assets/vo/cN.mp3` dan `scene/timings.json`.
