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

## Scene (Three.js)
- **Rangka:** salin `templat/` ke `videos/<folder>/scene/`, kemudian `bash scene/src/build.sh`. `a-asas.js` util, garis luar, sorotan · `b-dunia.js` tempat · `c-pelakon.js` model · `d-babak.js` masa, caption, kamera, babak, thumbnail · `e-player.js`. Edit di `src` sahaja, bukan `scene.js`. Tukar `JENAMA` dan semua yang bertanda `GANTI`.
- **Preview sebelum VO:** tanpa `scene/timings.json`, masa dianggar daripada `vo.md`; tanpa mp3, ia senyap.
- three.js dan font dari CDN (perlu internet). Canvas 540x960. `LEAD` 0.15, `GAP` 0.6, `TAIL` 2.0.
- **Garis masa:** `TIM`, `START`, `WT('cN','perkataan')` (sauh perkataan; mesti wujud dalam skrip, konsol beri amaran "tiada perkataan"), `CAPS` caption, `KEY` perkataan berwarna. Cop muncul sendiri dari perkataan selepas "Itulah".
- **Sorotan:** `hring()` gelang kecil dan `rip()` riak (ikut piksel, pudar ±1.3 s), `arrowAt()`, ✕/✓ 3D `m3px(XM|CHK, …)`, garis luar kuning bila disebut, malapkan latar, `num()` untuk satu nombor utama.
- **Kamera bersambung:** `cam(sasaran, jarak, yaw, pitch)`; `BLEND` menyambung sempadan klip secara automatik (`JOINB`), atau guna satu laluan global. Kamera sentiasa bergerak.
- **Garis luar hitam:** `outlineMatU()` + `olFit()` setiap frame supaya lebar kekal ±3–4 px di skrin. Lebar tetap jadi tompok hitam tebal bila kamera dekat. Bahan garis luar mesti ada `customProgramCacheKey`.
- **Model:** bentuk diukir (lathe + ubah bucu), bukan bola bercantum; muka penuh; sendi betul; dua haiwan tidak bertembung. Bina dan semak model dari beberapa sudut sebelum membuat babak. Kod kongsi: `assets/watak/feline.js` (kucing dan harimau), `assets/pembinaan/rupa.js` (kaca, keluli, konkrit, bandar); guna hanya jika topik user memerlukannya.
- Potret 9:16: watak penuh perlu jarak kamera jauh. Watak dan objek penting di atas jalur caption (±25% bawah).
- Tulis koordinat dunia + nama fungsi utama dalam kepala fail.
- Thumbnail (`?thumb=1`, `thumbFrame()`): hero besar menghadap kamera + tajuk 2 baris bergaris (baris 2 kuning) + subtajuk mudah.
