# Konsep: Toon 3D

**Slug:** `toon-3d` · **Status:** sedia
**Rupa:** dunia 3D kartun yang dijana kod (Three.js): material toon 3 tona, garis luar hitam, warna pekat, kamera sentiasa bergerak.
**Sesuai untuk:** haiwan, objek, tempat dan pembinaan; cerita yang perlu tunjuk bahagian dalam (x-ray, keratan) atau perubahan skala.
**Rangka kod:** `templat/` (kosong, boleh terus dimainkan). **Storyboard:** `storyboard.md` dalam folder ini.

## Peraturan rupa
- **Tiada manusia** dalam visual. Manusia hanya tersirat (selipar di tangga, lampu menyala di tingkap).
- **Satu lokasi setempat** yang orang Malaysia kenal. Jangan lompat tempat.
- **Tiada kotak/pil/kad/skrin gelap di belakang tulisan.** Semua label, nombor, CTA = teks bergaris (isi cerah + garis luar gelap). Statistik/perbandingan **dianimasikan dalam scene 3D** (cth 10 benda kecil, 9 menyala, untuk 90%).
- Jangan lencana bulat putih atas kiri.

## Zon selamat teks (satu video untuk Shorts, Reels dan TikTok)
Piksel pada 1080x1920 (scene 540x960: bahagi dua). Satu fail video untuk semua platform; jangan buat versi berasingan.
- **Semua teks** antara y 180 dan 1450, x 40 hingga 1040. Di bawah y 840, teks tidak melepasi x 900 (lajur butang).
- **Subtitle:** di tengah, baris terakhir y ±1400, lebar ±690; baris tambahan naik ke atas. **Watermark:** kanan atas, y ±216, tepi kanan x ±1020, dari frame pertama hingga akhir. **Tajuk:** baris pertama y ±328 atau lebih rendah, dikecilkan jika terlalu lebar. Label, nombor, cop dan ajakan follow ikut zon yang sama.
- **Pasang:** dalam `scene/index.html`, sebelum `scene.js`: `<script src="/.claude/skills/zomeo-video/konsep/toon-3d/enjin/zon-teks.js"></script>`. Ia mengalihkan teks selepas setiap frame; font, warna, ayat, masa dan animasi tidak berubah. Thumbnail tidak disentuh.
- **Teks tidak menutup objek utama.** Jika subtitle menutupnya, tetapkan aras lain untuk **seluruh ayat** dalam `index.html`: `<script>window.ZON_ARAS = [[dari, hingga, 'atas']]</script>` (saat; `'atas'` = di bawah watermark, atau nombor y baris terakhir dalam unit 960). Jangan tukar aras di tengah ayat. Cop atau nombor: `window.ZON_BLOK = [[dari, hingga, y tengah]]`. Ini juga untuk tulisan dalam scene yang sedang diterangkan (nombor pada mesin, huruf pada papan); penyemak tidak mengesannya, jadi tengok sendiri.
- **Nama kelas teks:** `caption`, `num`, `stamp`, `title`, `ttl`, `label`, `brand` sahaja; penyemak gagal jika ada teks lain dalam `#ui`. Grafik SVG di atas skrin mesti di bawah watermark (y > 240).
- **Semak:** `node .claude/skills/zomeo-video/konsep/toon-3d/enjin/semak-teks.mjs videos/<folder>`, kemudian tengok sendiri frame dekat, jauh dan penutup. Semakan objek utama ialah anggaran daripada jarak kamera, bukan ganti mata.

## Scene (Three.js)
- **Rangka:** salin `templat/` ke `videos/<folder>/scene/`, kemudian `bash scene/src/build.sh`. `a-asas.js` util, garis luar, sorotan · `b-dunia.js` tempat · `c-pelakon.js` model · `d-babak.js` masa, caption, kamera, babak, thumbnail · `e-player.js`. Edit di `src` sahaja, bukan `scene.js`. Tukar `JENAMA` dan semua yang bertanda `GANTI`.
- **Preview sebelum VO:** tanpa `scene/timings.json`, masa dianggar daripada `vo.md`; tanpa mp3, ia senyap.
- three.js dan font dari CDN (perlu internet). Canvas 540x960. `LEAD` 0.15, `GAP` 0.6, `TAIL` 2.0.
- **Garis masa:** `TIM`, `START`, `WT('cN','perkataan')` (sauh perkataan; mesti wujud dalam skrip, konsol beri amaran "tiada perkataan"), `CAPS` caption, `KEY` perkataan berwarna. Cop muncul sendiri dari perkataan selepas "Itulah".
- **Sorotan:** `hring()` gelang kecil dan `rip()` riak (ikut piksel, pudar ±1.3 s), `arrowAt()`, ✕/✓ 3D `m3px(XM|CHK, …)`, garis luar kuning bila disebut, malapkan latar, `num()` untuk satu nombor utama.
- **Kamera bersambung:** `cam(sasaran, jarak, yaw, pitch)`; `BLEND` menyambung sempadan klip secara automatik (`JOINB`), atau guna satu laluan global. Kamera sentiasa bergerak.
- **Garis luar hitam:** `outlineMatU()` + `olFit()` setiap frame supaya lebar kekal ±3–4 px di skrin. Lebar tetap jadi tompok hitam tebal bila kamera dekat. Bahan garis luar mesti ada `customProgramCacheKey`.
- **Model:** bentuk diukir (lathe + ubah bucu), bukan bola bercantum; muka penuh; sendi betul; dua haiwan tidak bertembung. Bina dan semak model dari beberapa sudut sebelum membuat babak. Kod kongsi: `assets/watak/feline.js` (kucing dan harimau), `assets/pembinaan/rupa.js` (kaca, keluli, konkrit, bandar); guna hanya jika topik user memerlukannya.
- Potret 9:16: watak penuh perlu jarak kamera jauh. Watak dan objek penting di atas subtitle (y < 1290 daripada 1920) dan di bawah tajuk.
- Tulis koordinat dunia + nama fungsi utama dalam kepala fail.
- Thumbnail (`?thumb=1`, `thumbFrame()`): hero besar menghadap kamera + tajuk 2 baris bergaris (baris 2 kuning) + subtajuk mudah.
