# Brief ejen: kelompok video Ilustrasi Warna

Hasil setiap video: `videos/<slug-channel>/<NN-slug>/scene/{index.html,babak.js}` + `data.json`, kemudian `siap.mjs` menjana vo.md, storyboard.md dan social.md. User sudah beri arahan "buat terus sampai siap": jangan tunggu kelulusan.

## Baca dahulu (sekali)
`KONSEP.md`, `rujukan/enjin.md`, `rujukan/palet.js`, `../../gaya-bahasa.md`, satu contoh lengkap yang diberi dalam arahan (`scene/babak.js` + `data.json` video yang sudah lulus) (tiru mutu dan kaedah, bukan susunan, ayat atau warna), dan baris idea kamu dalam fail idea yang diberi (No, tajuk, ilmu, gambar, watak, gaya, warna, bentuk cerita, tanda P/S).

## Langkah bagi setiap video
1. **Fakta.** Cari sumber dengan WebSearch (muat dengan ToolSearch `select:WebSearch`). Tanda S: sumber rasmi, institusi atau kajian asal diutamakan, ≥ 2 kenyataan bersumber. Tanda P: ≥ 1 sumber. Jika idea bercanggah dengan sumber, betulkan skrip dan catat dalam `nota`. Hanya URL yang benar-benar muncul dalam hasil carian. Sebut dalam VO hanya apa yang disokong.
2. **Skrip** 110–160 perkataan, satu perenggan setiap babak, dalam `vo.c1`. Bentuk cerita ikut lajur idea. Baca kuat dalam kepala: natural, Bahasa Melayu Malaysia, tiada angka digit, tiada perkataan Indonesia, tiada simbol atau tanda petik. Singkatan dieja ikut bunyi jika perlu ("K W S P").
3. **babak.js** 6–9 babak. Bina gambar utama dalam idea, bukan sekadar menyusun ikon. Gunakan watak yang ditetapkan, prop khas melalui `benda:` bila prop sedia ada tidak tepat, dan palet ikut warna idea.
4. `node .claude/skills/zomeo-video/konsep/ilustrasi-warna/skrip/lembar.mjs <scratchpad kamu> videos/<slug-channel>/<folder>…` lalu **Read gambar `<NN>.jpg`** dan lihat betul-betul. Betulkan: gambar kosong, benda bertindih dengan tajuk/sari kata, tangan tak sampai, benda terapung, objek terpotong, warna tenggelam, babak yang serupa. Ulang sampai elok (selalunya 1–2 pusingan). Boleh semak beberapa video dalam satu panggilan; `--masa 12,13,14` untuk lihat satu saat dengan dekat.
5. `node …/skrip/siap.mjs videos/<slug-channel>/<folder>…` mesti kata OK, dan `node tools/semak_social.mjs …` LENGKAP.

## data.json
Kunci: tajuk, sasaran (ayat, berakhir titik), soalan, teras, gambar, fakta [[kenyataan, URL | "Contoh rekaan" | "Kiraan sendiri: …"]], nota, hook, isi [2–4 perenggan pendek], poin [3–5 baris beremoji], ig, cover (≤ 60 aksara), yt (≤ 100 aksara, berakhir #shorts), ytIsi, bab [[indeks babak, label]] (mula 0), tag [4–6, tanpa ruang; 3 pertama jadi hashtag].

## Larangan
Jangan jana suara, jangan render, jangan git, jangan ubah enjin, skrip, KONSEP, `CLAUDE*.md` atau folder nombor lain. Jika enjin ada pepijat, cari jalan dalam babak.js dan laporkan. Tiada ikan, tiada jenama atau logo sebenar, tiada lawak, tiada gambar not sebenar. Hentikan hanya proses yang kamu mulakan. Satu `lembar.mjs` pada satu masa.

## Laporan (pendek)
Satu baris setiap video: folder, perkataan, saat, status. Kemudian fakta yang dibetulkan atau masih lemah, dan pepijat enjin.
