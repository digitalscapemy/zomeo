# Konsep: Ilustrasi Warna

**Slug:** `ilustrasi-warna` · **Channel:** `<CHANNEL>` dari `jenama.json` · **Status:** draf (user belum menilai rupa) · **Asal:** user 23 Dis 2026: "konsep, animasi, watak prop, kena berbeza2 supaya x nampak bosan… background cerah, atau warna berbeza2 mengikut kesesuaian tajuk"
**Rupa:** ilustrasi warna penuh dalam 11 gaya (kertas potong, pelan biru, bandar mini, poster cetak, resit panjang, siluet, peta laluan, meja dari atas, neon malam, keratan, papan permainan). Setiap video ada gaya, warna, watak, prop dan bentuk cerita sendiri. Yang kekal: tanda nama channel, sari kata, suara pilihan user (`suara.json`), ajakan follow.

Aliran sendiri; tidak bercampur dengan Whiteboard. Fakta bersumber, bahasa dan kelulusan ikut `SKILL.md`. Tiada lawak, tiada muzik, tiada ikan (user), tiada jenama sebenar.

## Skrip: 110–170 perkataan, 45–75 saat
- Ayat pertama menamakan topik dan pelik atau konkrit. Ayat 4–10 perkataan; satu gambar setiap ayat.
- **Bentuk cerita ikut topik**: misteri, banding dua, jejak benda, undur masa, eksperimen, satu hari, mitos, bina langkah, rantaian sebab, kalau…. Senarai bernombor hanya bila topik memang ada senarai. Jangan guna ayat pembuka, ayat penyambung dan ayat follow yang sama antara video.
- Ada orang atau tempat tertentu (nama, kerja, tempat), satu kejadian, sebab, akibat, kemudian apa yang boleh dibuat dengan ilmu itu. Jangan habis tergantung.
- Istilah ekonomi disebut selepas maksudnya diterangkan. Perkataan harian, "korang", nombor dieja. Angka contoh mesti konsisten dan dicatat "Contoh rekaan".
- Penutup: satu soalan, kemudian "Follow <CHANNEL> …" dengan ayat yang berbeza.
- Tepat: bezakan prinsip dengan fakta khusus; guna "selalunya" atau "boleh" bila tidak mutlak; bukan nasihat pelaburan. Jangan reka angka, tahun, undang-undang atau kajian.

## Gambar
- 6–9 babak, setiap satu susun atur berlainan. Satu dunia berterusan; kamera bergerak antara tempat.
- Setiap babak ada satu gerakan yang membawa maksud. Sesuatu berubah setiap ±1–2 s. Benda besar: hero 200–350 unit.
- Tulisan dalam gambar ≤ 3 setiap babak (selain tajuk). Gambar mesti difahami tanpa bunyi.
- Watak memegang benda pada tangan sebenar (`p.orang` pulangkan kedudukan tangan); benda berdiri atas tanah; tiada yang terapung tanpa sebab.

## Zon selamat: satu fail untuk YouTube Shorts, Reels dan TikTok
Jangan buat versi berasingan. Semua ukuran pada 1080x1920 (enjin memakai separuhnya, 540x960).
- Semua teks antara y 180 dan 1450, x 40 dan 1040. Di bawah y 840, teks tidak melepasi x 900 (lajur butang).
- Watermark channel: kanan atas, garis dasar y ±224, tepi kanan x 1020, dari frame pertama hingga akhir. Tajuk: garis dasar pertama y ±336, dikecilkan jika lebar.
- Sari kata: tengah, baris terakhir y 1400, lebar maksimum 690, paling banyak dua baris; baris tambahan naik ke atas. Ayat panjang disambung pada halaman seterusnya.
- Label, nombor, tag harga dan "Follow" ikut zon yang sama. Teks tidak menutup muka atau objek utama.

Enjin menyusunnya sendiri (`susunZon()`): kamera setiap babak dialih atau dikecilkan sedikit supaya label masuk zon **bersama** objeknya, kemudian baki kecil label dibetulkan dengan alihan tetap, dan sari kata naik satu ayat penuh jika masih menutup muka. Matikan bagi satu babak dengan `zon: false`. Letak gambar penting di x 60–880 dan y 440–1260 supaya enjin tidak perlu mengalih jauh.

Wajib sebelum render, setiap video mesti **lulus**:
`node .claude/skills/zomeo-video/konsep/ilustrasi-warna/skrip/semak-teks.mjs videos/<folder> …`
Kemudian tengok sendiri dengan kawasan aplikasi ditanda merah: `skrip/lembar.mjs <keluaran> videos/<folder> --ui` (dalam `konsep/ilustrasi-warna/`). Semakan mengukur teks, muka dan `p.benda`; bentuk bebas perlu dilihat dengan mata.

## Alat
`rujukan/enjin.md` (semua fungsi), `rujukan/palet.js`, `skrip/lembar.mjs` (helaian frame, amaran, thumbnail), `skrip/semak-teks.mjs` (zon selamat), `skrip/siap.mjs` (vo.md, storyboard.md, social.md daripada `data.json`).
