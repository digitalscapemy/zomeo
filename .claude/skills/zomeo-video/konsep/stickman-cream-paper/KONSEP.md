# Konsep: Stickman Cream Paper

**Slug:** `stickman-cream-paper` · **Status:** sedia
**Channel:** **Berdooit** (user 22 Dis 2026: "konsep cream paper semua guna brand Berdooit"), bukan Zomeo, dalam semua kategori. Skrin, VO, social.md dan hashtag guna Berdooit. Teks TTS dieja "Berduit" (cara sebut); caption dan skrin dieja "Berdooit", jadi tukar perkataan itu dalam `vo/words.json`.
**Rupa:** kertas krim kosong, orang lidi dakwat hitam + stiker ikon berwarna, tajuk hitam dengan satu kata kunci merah, caption sepatah-sepatah. Tiada muzik.
**Sesuai untuk:** duit, gaji, hutang, simpanan, bisnes, kerja, tabiat; senarai "5 sebab", "3 kos", "5 kesilapan". **Kurang sesuai untuk:** topik yang perlu tunjuk ruang, bahagian dalam atau gerakan sebenar (guna Toon 3D).
**Contoh teknikal:** `style-test/stickman-cream-paper/` (`video.json`, `lembar.jpg`): untuk format fail dan rupa sahaja, jangan guna topik atau skripnya.

Setiap ayat VO ada gambarnya sendiri, dan gambar muncul tepat pada perkataan yang menyebutnya. Mata dapat benda baru setiap 0.6 hingga 1.1 saat, sedangkan kanvasnya kosong dan tenang. Itulah yang menahan penonton.

## Konsep ini ada aliran sendiri
Bahagian ini menggantikan bahagian 2–8 dalam `SKILL.md` (7 klip, `cN.mp3`, `timings_scribe.py`, `scene/`, `still.mjs`, `thumb.mjs`, `render.mjs` **tidak** dipakai). Yang kekal dari `SKILL.md`: fakta bersumber, Bahasa Melayu Malaysia, bahasa mudah, tiada lawak, tidak terlalu mutlak, ajakan follow, kelulusan user, social.md dan rekod.

Beza yang disengajakan:
- Watak orang lidi **dibenarkan**.
- Satu kanvas tanpa gerakan kamera. Antara idea, skrin kosong 3 frame; itu rentak gaya ini, bukan lompatan babak. Ayat VO masih mesti bersambung.
- Pendek: 30–40 saat, 30 fps.

Langkah:
1. **Skrip** → `skrip.md` (+ jadual sumber jika ada fakta atau angka sebenar). Tunjuk kepada user, tunggu "lulus" (kecuali user kata "buat terus").
2. **VO** seluruh skrip sekali → `vo/mentah.mp3`; Scribe → `vo/words.json`.
3. **Gambar** dengan Codex CLI: baca `gambar.md`.
4. **Storyboard** = `video.json`: baca `spec.md`.
5. **Lembar semak → betulkan → tunjuk user → render → semak MP4.**
6. **Thumbnail**: frame hook dari MP4, `ffmpeg -ss 0.9 -i <mp4> -frames:v 1 export/thumbnail.png`.

Projek: `videos/<kategori>/NN-<slug>/{skrip.md, video.json, social.md, vo/, aset/, aset/mentah/, export/}`. Topik duit, kerja dan bisnes masuk kategori `videos/duit/`.
Perlu: Python dengan Pillow + numpy, ffmpeg, dan Codex CLI (untuk gambar baharu sahaja).

## Skrip

Sasaran: **55 hingga 70 perkataan, 30 hingga 40 saat, 105 hingga 125 perkataan seminit (termasuk jeda).** Ini rentak Bahasa Melayu. Video berbahasa Inggeris mencapai 150 hingga 210, tetapi perkataan Melayu lebih panjang, jadi laju yang sama terasa berkejar (user, 22 Dis 2026: "kenapa laju sangat", "jangan paksa ikut english, ikut bahasa melayu"). Kalau video terlalu panjang, buang ayat; jangan percepatkan suara.

Tulis terus dalam Bahasa Melayu, bukan terjemahan ayat Inggeris.

| Bahagian | Masa | Isi |
|---|---|---|
| Hook | 0 – 3 s | Sakit atau janji yang penonton kenal, dalam satu nafas |
| Janji nombor | 1 – 1.5 s | "Ini lima sebabnya." Penonton tahu berapa lama perlu tunggu |
| Isi × 3 atau 5 | 4.5 – 6 s setiap satu | "Nombor X, [label 2–3 perkataan]." + satu ayat akibat atau bukti |
| Penutup | 5 – 8 s | Pusingkan masalah jadi satu tindakan atau ayat yang boleh diingat, kemudian "Follow <CHANNEL>" pendek |

Bentuk hook yang ditemui (pilih ikut topik):
- **Soalan sakit**: "Baru [X], tapi dah [Y]?"
- **Amaran sebelum bertindak**: "Sebelum [buat X], semak tiga benda ni."
- **Kebenaran pahit**: "5 hakikat pahit pasal [X]."
- **Kalau aku mula semula**: "Kalau aku mula dari kosong hari ini, ini yang aku buat."
- **Dakwaan mutlak**: "5 [benda] yang takkan [akibat]." Guna hanya bila boleh dipertahankan.
- **Cerita kitaran** (tiada nombor): ikut satu benda dari mula sampai berulang.

Kenapa ia berkesan: ayat pendek dengan kata benda yang boleh dilukis. Uji setiap ayat: "apa gambarnya?" Kalau jawapannya abstrak ("kestabilan kewangan"), tukar jadi benda ("balang duit kosong").

Bahasa: Bahasa Melayu Malaysia santai tetapi betul, "korang" untuk penonton. Jangan guna perkataan Indonesia (bisa, karena, uang, mobil). Nombor dieja dalam perkataan untuk TTS. Jangan reka statistik; kalau perlu angka sebenar, semak sumber dulu dan catat dalam `skrip.md`. Harga dalam gambar hanyalah contoh. Untuk topik duit, beri tabiat umum, bukan nasihat pelaburan. Jangan salahkan orang bergaji kecil.

## VO

- `creative_generate_speech`: voice_id `6olOdhsgLdwwt9DbIIyp` (Mikhail), model `eleven_v4`, `generations_count: 1`. Hantar **seluruh skrip sekali**, satu perenggan setiap bahagian, supaya nada bersambung. Jangan jana semula tanpa sebab; setiap kali guna kredit.
- `creative_get_generations` → muat turun ke `vo/mentah.mp3`.
- `creative_transcribe_audio` (`eleven_scribe_v1`, `connect_from` = node VO, 0 kredit) → muat turun `words_download_url` ke `vo/words.json`. Bandingkan teks dengan skrip: perkataan yang berbeza bermakna salah sebut.
- Jangan guna faster-whisper untuk timing: lambat pada CPU dan tersasar.
- Kekalkan `"laju": 1.0`. Mikhail bercakap kira-kira 127 perkataan seminit, dan itu rentak semula jadinya.
- Guna `"jeda"` dalam spec supaya penonton sempat hadam: ±0.5 s sebelum setiap "Nombor X" dan sebelum penutup, ±0.2 s antara ayat dalam sebab yang sama. TTS sendiri hanya memberi jeda ±0.4 s, terlalu rapat untuk senarai.

## Visual

- **Kanvas**: krim `#F1EBDA` (lalai), tan `#E4C28A` untuk topik lebih berat. Satu latar sepanjang video, tiada potongan, tiada gerakan kamera.
- **Dua keluarga gambar**: *orang lidi* hitam untuk emosi dan situasi; *ikon berwarna* untuk benda. Campur kedua-duanya, sebab orang lidi sahaja nampak kosong dan ikon sahaja nampak macam slaid.
- **Tajuk**: Montserrat ExtraBold huruf besar, hitam, **satu** kata kunci merah tua. Hijau hanya untuk hal positif. Kalau semua merah, tiada yang menonjol.
- **Caption**: satu perkataan pada satu masa, merah tua, y ≈ 0.79. Duduk di atas butang Reels/TikTok.
- **Penanda nombor**: "NO. 1" kekal di atas sepanjang isi itu, atau ikon jari.
- **1 hingga 4 benda** setiap skrin. Selebihnya ruang kosong.

Pilih cara masuk ikut makna, bukan rawak:

| Makna dalam VO | Cara |
|---|---|
| Benda disebut | `naik` (timbul dari garis bawah) |
| Label atau tajuk | `jatuh` (setiap perkataan turun) atau `taip` |
| Senarai mendatar, orang berjalan | `sapu` (kiri ke kanan) |
| Kejutan, nombor besar, "GAGAL" | `cop` (hentam dari besar ke kecil) |
| Tidak, tiada, jangan | `pangkah` dilukis atas benda itu |
| Duit pergi ke mana, sebab ke akibat | `panah`, kemudian benda di hujungnya |

Antara satu idea dengan idea seterusnya, skrin dikosongkan 3 frame. Enjin render buat automatik.

## Render dan semak

```bash
python ".claude/skills/zomeo-video/konsep/stickman-cream-paper/scripts/render.py" <projek>/video.json --lembar <projek>/export/lembar.jpg
```
Buka `lembar.jpg` dan cari: benda bertindih, pangkah menutup tulisan, susunan baca terbalik (nombor mesti di atas "SEBAB"), tulisan terlalu kecil. Kemudian:
```bash
python ".claude/skills/zomeo-video/konsep/stickman-cream-paper/scripts/render.py" <projek>/video.json -o <projek>/export/NN-Tajuk.mp4
```
Render ±30–60 saat, jadi jangan render penuh hanya untuk semak susun atur. Baris `SEMAK:` menunjukkan item terlewat atau skrin statik melebihi 2.6 s; betulkan sebelum hantar.

Sebelum kata siap, pastikan: 1080x1920, suara −14 LUFS (±0.5), frame pertama sudah ada gambar dan tajuk, dan perkataan terakhir tidak terpotong. Ambil beberapa frame dari MP4 dan tengok sendiri.

Gaya ini tiada muzik. Kesan bunyi hanya bila perlu (user 22 Dis 2026); `"efek": 0` ialah lalai untuk desir automatik. Kalau user mahu desir dan letup halus, cuba `0.4`.

## Kenapa ia berkesan
1. **Hook = identiti + sakit atau janji.** Penonton tahu dalam 2 saat sama ada video ini untuk dia.
2. **Nombor buat janji yang boleh dikira.** "Lima" + "NO. 3" memberitahu baki yang tinggal.
3. **Kata = gambar.** Boleh difahami tanpa bunyi.
4. **Kanvas kosong** menarik mata dalam suapan yang sesak.
5. **Orang lidi = sesiapa sahaja**, jadi penonton letak diri sendiri.
6. **Penutup memusingkan makna**, yang orang suka simpan dan kongsi. Jangan tamat mengejut selepas nombor terakhir.
