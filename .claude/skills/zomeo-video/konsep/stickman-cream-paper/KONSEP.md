# Konsep: Stickman Cream Paper

**Slug:** `stickman-cream-paper` · **Status:** sedia
**Channel:** `<CHANNEL>` daripada user (`SKILL.md` bahagian 0): skrin, VO, social.md dan hashtag. Jika nama itu disebut lain daripada ejaannya, tulis ejaan bunyi dalam teks TTS dan betulkan perkataan itu dalam `vo/words.json` supaya caption guna ejaan sebenar. Setiap video ada tera air nama channel di atas kanan dari frame pertama hingga akhir (`tera` dalam spec, lalai dari `jenama.json`). Kedudukannya ditetapkan enjin (lihat "Zon selamat").
**Rupa:** kertas krim kosong, orang lidi dakwat hitam + stiker ikon berwarna, tajuk hitam dengan satu kata kunci merah, caption sepatah-sepatah. Tiada muzik.
**Sesuai untuk:** duit, gaji, hutang, simpanan, bisnes, kerja, tabiat dan keputusan harian. **Kurang sesuai untuk:** topik yang perlu tunjuk ruang, bahagian dalam atau gerakan sebenar (guna Toon 3D).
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

### Pilih bentuk dahulu
User 23 Dis 2026: "kenapa semua video, flow sama? xde unik setiap video?" Setiap video mesti ada bentuk sendiri yang **datang daripada topiknya**. Senarai "Nombor satu, dua, tiga" ialah satu daripada lapan bentuk, bukan acuan lalai.

| Bentuk | Bila sesuai | Cara di skrin |
|---|---|---|
| **Beban bertambah** | banyak perkara kecil jadi besar bila dicampur | satu benda kekal di tengah; setiap isi menambah sesuatu padanya |
| **Satu hari, dua kali** | tabiat dan cara kerja | jam atau kalendar kekal; hari yang sama diulang dengan satu perubahan |
| **Simpang** | keputusan ya/tidak | jalan bercabang kekal; setiap jawapan membuka cabang lain |
| **Bina sampai siap** | persediaan sebelum bertindak | sesuatu dipasang sekeping demi sekeping, dan hanya berfungsi di hujung |
| **Kitaran** | masalah yang berulang | satu benda diikut sampai kembali ke mula, kemudian putaran itu diputuskan |
| **Satu soalan dikupas** | satu salah faham besar | satu soalan kekal; jawapan biasa dipangkah satu demi satu |
| **Dua orang** | membandingkan dua pilihan | skrin dua lajur, mula sama dan berakhir berbeza |
| **Senarai bernombor** | isi yang memang berasingan dan setara | "NO. X" kekal di atas. Beri kelainan: kira menurun ke kemuncak sebenar, setiap isi berakhir dengan soalan, atau semua isi bergabung jadi satu rajah di hujung |

Peraturan:
- Dua video berturut-turut tidak boleh guna bentuk yang sama. Dalam satu kelompok, setiap video bentuk lain.
- **Campur video bernombor dan tanpa nombor** (user 23 Dis 2026: "kena campur2 ada video ada nombor ada video takde nombor... kena kreatif setiap video"). Dalam setiap lima video, kira-kira dua ada nombor dan tiga tiada. Nombor boleh digabung dengan mana-mana bentuk dan cara kiraannya berbeza setiap kali: kira naik, kira menurun, baki yang tinggal, nombor dicop pada benda.
- Baca bentuk video sebelum ini (baris `**Bentuk:**` dalam `skrip.md`) sebelum memilih. Tulis baris itu dalam skrip baharu.
- Uji: buang topiknya, tinggal ayat rangka. Kalau rangkanya sama dengan video lain, pilih bentuk lain.
- Hook pun berbeza: jangan semua bermula dengan soalan "[X]? Ini lima …".
- Ajakan follow disambung kepada topik ("Follow <CHANNEL> sebelum …"), bukan ayat sama setiap kali.
- Benda yang kekal di skrin: tulis item itu sama tepat dalam setiap beat (lihat `spec.md`), supaya ia tidak masuk semula.

### Kelainan rupa
User 23 Dis 2026: "prop berbeza dan warna background berbeza, supaya listing 1000 video pun x nampak bosan". Dalam grid profil, video bersebelahan mesti nampak lain sekali pandang.
- **Tulis tiga baris dalam `skrip.md`**: `**Bentuk:**`, `**Prop utama:**`, `**Latar:** <warna> + <permukaan>`. Semak lima video sebelum ini dahulu.
- **Warna** tidak berulang dalam enam video berturut-turut; **permukaan** tidak sama dengan video sebelumnya.
- **Prop utama** ialah satu benda yang membawa cerita dari mula sampai habis. Satu prop, satu video; jangan pakai semula prop utama video lain. Telefon, dompet dan duit boleh jadi benda sampingan sahaja.
- **Thumbnail** menunjukkan prop utama besar, bukan orang berdiri di sebelah tajuk setiap kali.
- Rekod gabungan yang sudah dipakai dalam `idea/terpakai/stickman-cream-paper.md` (dalam PC sahaja).

Semua bentuk: hook 0–3 s, sesuatu berubah setiap 4–6 s, dan penutup 5–8 s yang memusingkan masalah jadi satu tindakan.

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

- `creative_generate_speech`: voice_id pilihan user (`suara.json`, `SKILL.md` bahagian 0), model `eleven_v4`, `generations_count: 1`. Hantar **seluruh skrip sekali**, satu perenggan setiap bahagian, supaya nada bersambung. Jangan jana semula tanpa sebab; setiap kali guna kredit.
- `creative_get_generations` → muat turun ke `vo/mentah.mp3`.
- `creative_transcribe_audio` (`eleven_scribe_v1`, `connect_from` = node VO, 0 kredit) → muat turun `words_download_url` ke `vo/words.json`. Bandingkan teks dengan skrip: perkataan yang berbeza bermakna salah sebut.
- Jangan guna faster-whisper untuk timing: lambat pada CPU dan tersasar.
- Kekalkan `"laju": 1.0`. Biar suara bercakap pada rentak semula jadinya (sasaran ±110–130 perkataan seminit).
- Guna `"jeda"` dalam spec supaya penonton sempat hadam: ±0.5 s sebelum setiap "Nombor X" dan sebelum penutup, ±0.2 s antara ayat dalam sebab yang sama. TTS sendiri hanya memberi jeda ±0.4 s, terlalu rapat untuk senarai.

## Visual

- **Kanvas**: 12 warna kertas x 10 permukaan (lihat "Kelainan rupa"). Dakwat hitam, jadi latar mesti cerah. Satu latar sepanjang video, tiada potongan, tiada gerakan kamera.
- **Dua keluarga gambar**: *orang lidi* hitam untuk emosi dan situasi; *ikon berwarna* untuk benda. Campur kedua-duanya, sebab orang lidi sahaja nampak kosong dan ikon sahaja nampak macam slaid.
- **Tajuk**: Montserrat ExtraBold huruf besar, hitam, **satu** kata kunci merah tua. Hijau hanya untuk hal positif. Kalau semua merah, tiada yang menonjol.
- **Caption**: satu perkataan pada satu masa, merah tua, garis dasar y 1400. Kedudukannya sama sepanjang video.
- **Penanda nombor**: "NO. 1" kekal di atas sepanjang isi itu, atau ikon jari.
- **1 hingga 4 benda** setiap skrin. Selebihnya ruang kosong.

### Zon selamat
Satu fail untuk YouTube Shorts, Reels (Facebook + Instagram) dan TikTok; jangan buat versi berasingan. Piksel pada 1080x1920:

| Teks | Kedudukan |
|---|---|
| Semua teks | y 180–1450, x 40–1040; di bawah y 840, x tidak melebihi 900 (lajur butang aplikasi) |
| Nama channel | kanan atas, y 216, tepi kanan x 1020, dari frame pertama hingga akhir |
| Tajuk | baris pertama pada y 328, di bawah nama channel; tulisan dikecilkan jika terlalu lebar |
| Subtitle | tengah, garis dasar y 1400, lebar maksimum 690 |
| Label, nombor, carta, "Follow" | zon yang sama |

- `render.py` memetakan koordinat spec ke dalam zon ini sendiri (`ZON`, `zon_selamat()`), dengan satu skala untuk seluruh video. Gambar dan label tamat pada y 1304, jadi subtitle tidak perlu beralih. Tulis spec seperti biasa; ubah had dalam enjin, bukan dalam setiap video.
- Tajuk pembuka sentiasa di atas gambar. Label babak lain boleh berada di bawah gambar.
- Teks tidak boleh menutup muka atau benda utama. Gambar yang mengandungi tulisan (carta, papan tanda) mesti ada `"tulisan": true` supaya had teks terpakai padanya.
- Gambar tanpa tulisan boleh melepasi x 900, tetapi jangan letak bahagian penting di situ.
- **Wajib sebelum render:** `python ".claude/skills/zomeo-video/konsep/stickman-cream-paper/scripts/semak_teks.py" <projek>` mesti `lulus`; kemudian tengok helaian bertanda kawasan aplikasi dengan `<projek> --ui <projek>/export/zon.jpg`.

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
2. **Penonton nampak ke mana video ini pergi.** Nombor, jambatan separuh siap atau jam yang bergerak memberitahu baki yang tinggal.
3. **Kata = gambar.** Boleh difahami tanpa bunyi.
4. **Kanvas kosong** menarik mata dalam suapan yang sesak.
5. **Orang lidi = sesiapa sahaja**, jadi penonton letak diri sendiri.
6. **Penutup memusingkan makna**, yang orang suka simpan dan kongsi. Jangan tamat mengejut selepas nombor terakhir.
