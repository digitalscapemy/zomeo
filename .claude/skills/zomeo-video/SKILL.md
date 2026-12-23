---
name: zomeo-video
description: Buat video pendek 9:16 (haiwan, sejarah, fakta, pembinaan, duit dan kerja, VO Bahasa Melayu) untuk channel atau brand user sendiri, dari idea sampai siap, dengan pilihan konsep / gaya visual (Toon 3D, Stickman Cream Paper orang lidi atas kertas krim, Whiteboard papan hitam bergaris kapur, Sketsa Lidi sketsa lawak orang lidi berdialog, Sains Senget animasi 3D sains serius yang hujungnya mengarut). Guna bila user minta video pendek, tajuk atau topik baharu, skrip, storyboard, VO, scene, render, thumbnail atau social.md untuk video itu, atau nak tambah / tukar konsep video. Juga bila user sebut whiteboard, papan hitam, papan kapur atau video penerangan yang dilukis, atau minta sketsa / dialog lawak pendek orang lidi, atau sebut Toon 3D, Cream Paper, Ilustrasi Warna, Sketsa Lidi atau Sains Senget, atau minta idea lawak luar kotak yang bermula dengan sains betul.
---

# Pipeline video pendek (wajib ikut untuk setiap video)

Skill ini mengajar **cara membuat**. Ia tidak mengandungi topik, tajuk atau skrip siap. Semua laluan bermula dari akar repo.

**Topik datang daripada user.**
- Jika user beri topik, guna topik itu. Jika user minta idea, hasilkan yang baharu; jangan ambil dari fail lain dalam repo.
- `videos/`, `style-test/`, `idea/` dan entri video dalam `CLAUDE.local.md` ialah kerja pemilik repo. Buka hanya untuk (1) menyambung atau membaiki video yang user sebut, (2) menyemak supaya topik baharu **tidak berulang** (`ls videos/*`), atau (3) menyalin **kod** teknikal. Jangan cadangkan tajuk di situ dan jangan tiru skrip, cerita, peta atau babaknya.
- Contoh dalam fail skill ini ialah pola berisi `<ruang kosong>`. Isi daripada topik user.

**Windows dan Mac:** semua arahan `bash` di bawah berjalan dalam Git Bash (Windows) atau Terminal (Mac). Di Mac guna `python3` jika `python` tiada. Komputer baharu: ikut `README.md`, kemudian `npm run semak`. Jangan tulis laluan tetap (`C:\...`, `/Users/...`) dalam kod atau arahan; guna laluan dari akar repo.

## 0. Pilih konsep, jenama dan suara (langkah pertama, wajib)
### Konsep
Konsep = gaya visual video. Satu folder setiap konsep dalam `konsep/`; senarai dan nama dalam `konsep/README.md`.
1. Baca `konsep/README.md`.
2. **Tanya user nak konsep mana** sebelum tulis skrip, guna AskUserQuestion: satu pilihan setiap konsep berstatus "sedia" (nama + satu ayat rupa), dan pilihan akhir "Konsep baharu". Lebih 4 pilihan: tunjuk senarai penuh dalam mesej dan minta user sebut nama.
3. Jangan tanya jika user sudah sebut nama konsep, atau sedang menyambung / membaiki video sedia ada (guna konsep video itu; vo.md tanpa baris `Konsep:` = Toon 3D). Untuk beberapa video serentak, tanya sekali sahaja.
4. Baca `konsep/<slug>/KONSEP.md` dan tulis `**Konsep:** <Nama>` dalam vo.md.
5. Jika user pilih "Konsep baharu", ikut "Tambah konsep" dalam `konsep/README.md`.

### Jenama
Skill ini tidak mengandungi jenama. `<CHANNEL>` = nama channel atau brand **user** untuk konsep yang dipilih. Ia dipakai dalam ajakan follow (VO dan skrin), tanda atas kanan, thumbnail, social.md dan hashtag.
1. Baca `jenama.json` di akar repo (fail PC user, gitignore). Kunci = slug konsep, nilai = nama channel. Satu konsep untuk beberapa channel: nilai ikut kategori.
   ```json
   { "<slug-konsep>": "<Nama Channel>", "toon-3d": { "<kategori>": "<Nama Channel>" } }
   ```
2. Tiada fail, atau tiada nama untuk konsep (dan kategori) itu: **tanya "Video konsep <Nama Konsep> ini untuk channel atau brand apa?"** sebelum menulis skrip. Boleh ditanya bersama soalan konsep. Pilihan: nama yang sudah ada dalam `jenama.json`, dan "Tanpa jenama"; user boleh menaip nama lain. Jangan teka dan jangan ambil nama daripada contoh, nama repo atau akaun user.
3. Tulis jawapan dalam `jenama.json` (kekalkan kunci lain) supaya tidak ditanya lagi untuk konsep itu. "Tanpa jenama" = `""`: tiada tanda, dan ajakan menjadi "Follow untuk lebih banyak …".
4. Enjin konsep membaca fail itu sendiri. Toon 3D: isi `JENAMA` dalam `scene/src/d-babak.js`.
5. User mahu nama lain untuk satu video sahaja: tetapkan dalam video itu (`jenama`, `tanda` atau `tera`, lihat `KONSEP.md`), bukan dalam `jenama.json`.

### Suara
Skill ini tidak menetapkan suara. User memilih suara ElevenLabs sendiri.
1. Baca `suara.json` di akar repo (fail PC user, gitignore). Guna kunci slug konsep; jika tiada, guna `lalai`. Nilai = satu suara, atau senarai suara untuk konsep berbilang watak.
   ```json
   { "lalai": { "nama": "<Nama Suara>", "voice_id": "<id>" }, "<slug-konsep>": [{ "nama": "<Nama Suara>", "voice_id": "<id>", "sesuai": "<watak>" }] }
   ```
2. Tiada fail, atau tiada suara untuk konsep itu: panggil `creative_list_voices` (suara user sendiri, dan `languages: ["ms"]` atau `["en"]` ikut bahasa video), kemudian **tanya user nak suara mana** guna AskUserQuestion: 3–4 pilihan dengan nama, jantina dan nada. User boleh menyebut nama atau ID suara lain, termasuk suara klon miliknya. Jangan pilih sendiri dan jangan ambil ID daripada contoh dalam repo.
3. Tanya sebelum menjana VO (boleh bersama soalan konsep dan jenama), kemudian simpan jawapan dalam `suara.json` supaya tidak ditanya lagi.

Peraturan dalam fail ini terpakai untuk semua konsep. `KONSEP.md` menentukan rupa; jika ia sengaja menetapkan sesuatu yang berbeza tentang rupa, `KONSEP.md` yang menang. Jika `KONSEP.md` ada bahagian "Konsep ini ada aliran sendiri", ikut aliran itu sebagai ganti bahagian 2–8. Peraturan fakta, bahasa dan kelulusan tidak boleh diubah oleh konsep.

## 1. Peraturan kandungan (tak boleh langgar)
- **Jenama.** `<CHANNEL>` ikut bahagian 0, sama di semua tempat dalam satu video. Tanda nama channel di atas kanan dari frame pertama hingga akhir. Jangan sebut jenama lain.
- **Kategori.** Toon 3D: `videos/<kategori>/` (cth `haiwan`, `sejarah`, `fakta`, `pembinaan`). Konsep lain: `videos/<slug-channel>/`. `<folder>` dalam semua arahan = `<kategori atau slug-channel>/NN-<slug>`.
- **Kategori haiwan: haiwan sahaja, fakta sahaja.** VO terus sebut fakta; jangan sebut kajian, artikel, pengkaji, universiti, tahun atau sejarah. Sumber tetap disemak dan ditulis dalam "Semakan fakta".
- **Haiwan topik sahaja.** Tiada haiwan lain sebagai pemangsa, mangsa, penonton atau kawan, dalam gambar, VO dan bunyi latar. Konflik datang daripada haiwan topik sendiri atau benda. Video tema (satu fakta, beberapa haiwan): hanya haiwan dalam senarai tema.
- **Tiada lawak**: nada tenang dan informatif. Kecuali konsep yang `KONSEP.md`-nya membenarkan lawak.
- **Mudah untuk semua, terutama kanak-kanak 7–12 tahun**: perkataan harian, tiada istilah sains atau Latin tanpa penerangan, nombor sedikit dan bulat.
- **Jangan terlalu umum atau mutlak**: tulis macam orang yang kenal benda itu. "Makanan X ialah Y" ✕ → "makanan kegemaran X kebiasaannya Y" ✓. Tambah butiran pengalaman sebenar bila ada. Label dalam scene pun sama.
- **Bahasa**: Bahasa Melayu Malaysia (atau English jika user minta). **Bahasa Indonesia diharamkan** di mana-mana: boleh (bukan "bisa"), kerana ("karena"), bahawa ("bahwa"), pejabat ("kantor"), kereta ("mobil"), duit ("uang"), percuma ("gratis"), bangunan ("gedung"), elektrik ("listrik"), esok ("besok"), akaun ("akun"), kualiti ("kualitas"). **Baca `gaya-bahasa.md` sebelum menulis skrip.**
- **Sasaran penonton sendiri** setiap video; soalan komen dan pesanan ikut sasaran itu.
- **Peralihan lancar, bukan tiba-tiba**: bila cerita bertukar tempat, masa atau topik, (1) VO mula dengan ayat penyambung pendek, dan (2) kamera bergerak terus dari kedudukan akhir syot lama sambil dunia lama bertukar jadi dunia baharu di depan mata. Objek, cahaya dan jam sama di kedua-dua belah sempadan. Potongan terus hanya untuk makro, selepas kamera menolak masuk.
- **Sorotan grafik, bukan tulisan**: kekalkan caption, cop "Itulah ___", soalan hook c1 dan ajakan c7. Label dalam scene maksimum satu setiap klip; jangan ulang apa yang VO sebut. Tunjuk dengan garis luar menyala, warna berdenyut, latar dimalapkan, kamera mara, anak panah, keratan atau x-ray, dan kiraan guna benda 3D.
- **Watak dan benda mesti logik, detail sederhana**: anatomi, cara duduk dan memegang betul; tiada yang terapung atau hilang. Lihat dari dekat pada saiz penuh sebelum tunjuk kepada user.
- **Kesan bunyi bila perlu**: tanda detiknya dalam storyboard, lebih perlahan daripada VO, tepat pada gerak. Tiada muzik; jangan ambil daripada video orang lain. Cara jana: `konsep/sketsa-lidi/KONSEP.md` bahagian Suara. `tools/render.mjs` mencampur setiap nama dalam `ORDER` pada masa `START`.
- **Penutup: ajak follow** selepas soalan komen: "Follow <CHANNEL> untuk lebih banyak fakta <kategori> yang menarik!". Teks bergaris yang sama muncul pada perkataan "follow", hero menghadap kamera.
- **Tiada bahan rujukan orang lain dalam repo.** Ambil kaedah, jangan salin.
- **Tunjuk draf skrip + storyboard dahulu, tunggu "lulus"** sebelum jana VO atau scene. Lepas lulus, buat terus sampai preview; **render hanya bila user minta** (atau user kata "render terus").

## 2. Struktur skrip (vo.md)
7 klip `c1–c7`, ±250–310 perkataan (±2:00–2:20). Format fail: lihat `templates/vo.md`.
- **c1 Hook = 3–5 saat pertama**, ibarat tajuk: penonton mesti terus tahu video ini tentang apa.
  1. **Sebut tajuk dahulu:** nama penuh topik disebut dalam ±2.5 s pertama. "Benda ini ada …" ✕ → "<Nama topik> ada …" ✓.
  2. Ayat pertama = fakta atau soalan mengejutkan ≤ 10 perkataan, siap dalam ±3 s; kemudian tanda tanya pendek; kemudian "Sebenarnya, …" yang memberi separuh jawapan. Jangan mula dengan "Kalau korang sangka…". Tiada "Hah!" atau reaksi terkejut.
  3. **Tulisan besar di skrin sejak frame 0 = tajuk:** baris 1 NAMA TOPIK (kuning), baris 2 pancingan pendek (putih), jumlah ≤ 7 perkataan, kekal ±3.5 s.
  4. Suara mula pada 0.15 s. Frame 0 = gambar paling kuat dan sedang bergerak; satu kejadian besar siap sebelum ±3 s; sesuatu berubah setiap ±1 s.
  5. Bunyi pendek pada saat 0 jika video ada kesan bunyi. Konsep yang ada aliran sendiri ikut `KONSEP.md` masing-masing.
- **c2**: silap/salah faham + setup cerita.
- **c3–c6**: satu fakta setiap klip: fakta → kenapa (nombor konkrit bila ada sumber) → contoh mudah → `Itulah [ISTILAH].` (stamp automatik dari perkataan selepas "Itulah").
- **c7 Penutup**: rumusan + soalan komen ikut sasaran + "Follow <CHANNEL> untuk lebih banyak fakta [kategori] yang menarik!".
- **Ayat penyambung** pendek di awal klip bila cerita bertukar tempat, masa atau topik.
- Nombor ditulis dalam perkataan dalam VO ("sembilan puluh tujuh"). Istilah asing dieja ikut bunyi untuk TTS bila perlu ("G P S").
- Jadual **Semakan fakta** (kenyataan | sumber URL) + Nota (dakwaan yang ditinggalkan + sebab).

### Belajar dari edit user (wajib)
1. Lepas tulis draf vo.md, salin ke `vo-draf.md` (draf asal Claude; jangan ubah lagi).
2. User edit `vo.md` terus (atau beri ayat ganti dalam chat).
3. Sebelum jana VO, `diff` `vo-draf.md` dengan `vo.md`; untuk setiap perubahan, tambah **satu peraturan umum** dalam `gaya-bahasa.md`, tanpa nama atau topik video. Jangan ulang kesilapan yang sama dalam skrip seterusnya.

## 3. Storyboard (storyboard.md)
Guna `storyboard.md` dalam folder konsep: lokasi tunggal, senarai pelakon (rupa + sifat), jadual klip (shot & kamera | aksi | grafik teks bergaris + dalam scene | bunyi), nota (tiada manusia, tiada jenama).

## 4. VO (ElevenLabs)
- Semak dahulu: `diff vo-draf.md vo.md` (edit user), tiada perkataan Indonesia, "dia" haiwan / "ia" objek, 7 klip, ±250–310 perkataan.
- Suara: `voice_id` pilihan user daripada `suara.json` (bahagian 0), model `eleven_v4`, `generations_count: 1`. Satu flow setiap video: `creative_create_flow` ("<CHANNEL> NN <tajuk> VO"), kemudian satu `creative_generate_speech` setiap klip dengan `flow_id` itu (teks tanpa tanda petik, nombor dalam perkataan). ±1,000 kredit setiap video.
- Setiap panggilan dicaj. Jangan jana semula "saja cuba"; hanya bila Scribe pun dengar perkataan yang salah, atau user tukar ayat (jana klip itu sahaja, simpan yang lama di `assets/vo/lama/`).
- **Scribe setiap klip** (0 kredit): `creative_transcribe_audio`, model `eleven_scribe_v1`, `connect_from` = id nod TTS klip itu. `creative_get_flow_run_status` beri URL audio + `words_download_url`.
- Muat turun dengan `curl` (petik URL penuh): audio → `assets/vo/cN.mp3`, perkataan → `scene/scribe/cN.json`. Tulis `assets/vo/vo-ids.txt`: baris 1 flow id, kemudian `cN <id generation> | <id nod TTS>`. Jangan simpan URL bertandatangan dalam repo.

## 5. Timing perkataan
`python tools/timings_scribe.py videos/<folder>` → `scene/timings.json` + `START` setiap klip. Beberapa saat sahaja, tanpa whisper. Ia gagal jika ada perkataan skrip yang tidak sepadan dengan apa yang Scribe dengar: itulah semakan sebutan.
(Cara lama `timing.py` + `retime_scribe.py` hanya untuk video lama; whisper tersasar sehingga 1.2 s.)

## 6. Scene
Ikut `konsep/<slug>/KONSEP.md` (gaya, rangka kod, model, teks, thumbnail). Untuk semua konsep:
- Format 9:16, canvas 540x960 (render 1080x1920). Objek penting di atas jalur caption (±25% bawah).
- Page `scene/index.html` mesti patuh kontrak alat render, lihat `konsep/README.md`.

## 7. Semak (wajib sebelum lapor)
1. `node tools/still.mjs videos/<folder> <saat…> --sheet` → `export/_still/sheet.jpg` (10 frame sebaris). LIHAT dengan mata: sekurang-kurangnya 4 frame setiap klip, dan frame sebelum/selepas setiap sempadan klip.
2. **Sapu seluruh video setiap 0.25 s sebelum render**, 10 s setiap kali: `node tools/still.mjs videos/<folder> $(seq 0 0.25 9.75) --sheet`. Halangan singkat di depan kamera terlepas jika hanya frame terpilih dilihat.
3. Cari: kamera masuk objek, objek tembus, watak terpotong atau di bawah caption, teks bertindih, garis luar terlalu tebal, scene kosong, lompatan di sempadan.
4. Konsol tiada ralat atau amaran "tiada perkataan".
5. `node tools/thumb.mjs videos/<folder>` → `export/thumbnail.png`.
6. Preview untuk user: launch config `zomeo` → `http://localhost:8780/videos/<folder>/scene/index.html`.

## 8. Render (bila diminta, atau user dah beri kebenaran render terus)
- `bash tools/render_lock.sh videos/<folder> NN-Tajuk-60fps.mp4` di latar belakang (±7–22 min). Ia menunggu giliran dengan `tools/.renderlock`, jadi hanya satu render berjalan. Jangan buang kunci milik render lain.
- Sahkan: `bash tools/check_mp4.sh <mp4> <keluaran.jpg> <saat…>` (1080x1920, 60 fps, durasi = preview, VO max ±-4 dB) dan lihat ±20 frame.
- Buang `export/_still` selepas siap. `export/` tidak masuk git, jadi MP4 dan thumbnail hanya ada dalam PC ini.

### Banyak video serentak
Hanya bila user minta beberapa video atau beri kebenaran buat terus. Satu ejen = satu video, ikut `brief-ejen.md`. PC 8 teras: maksimum 3 ejen + 1 render; 4 ejen pernah menjadikan satu render 97 minit.

## 9. social.md (WAJIB untuk setiap video, semua konsep)
Video **belum siap** selagi ini belum ada; jangan tunggu diminta.
- Ikut `templates/social.md`: **Facebook, Instagram, TikTok, YouTube**, masing-masing ada **Tajuk + Description** siap untuk disalin (hook, isi, soalan komen, ajakan follow, hashtag). Ayat ditulis semula ikut platform, bukan disalin empat kali. Threads = tambahan.
- YouTube: tajuk ≤100 aksara, bab masa = `START[cN]` dibundar ke saat, tag. Instagram dan TikTok: maksimum 5 hashtag.
- Tulis semasa preview siap (sebelum atau semasa render), dan kemas kini bab masa jika VO berubah.
- `node tools/semak_social.mjs videos/<folder>` mesti kata **LENGKAP**. Dalam laporan akhir, beri pautan ke `social.md`.

## 10. Rekod
Tambah/kemas kini entri video dalam `CLAUDE.local.md` (bahagian Video): ringkasan cerita, sasaran, status lulus, VO (durasi + flow id), preview (URL + koordinat dunia + fungsi utama), render (fail, saiz, durasi, masa render), social.md. Rekod video **tidak** ditulis dalam skill ini. Konsep yang menyimpan senarai idea terpakai: `idea/terpakai/<slug>.md` (cipta jika tiada).
Tambah pelajaran bahasa baharu dalam `gaya-bahasa.md`. Lapor kepada user bila semua siap (jangan tunggu ditanya).

## 11. Fail dalam skill ini
- `gaya-bahasa.md`: peraturan bahasa. Baca sebelum setiap skrip.
- `konsep/`: satu folder setiap konsep + `README.md` (senarai) + `_templat/`.
- `templates/`: `vo.md`, `social.md` (dikongsi semua konsep).
- `brief-ejen.md`: arahan untuk ejen yang buat satu video penuh.

**Semasa menyunting skill ini:** hanya kaedah, peraturan, enjin dan templat kosong. Jangan masukkan tajuk video, skrip siap, senarai idea terpakai, brief kelompok atau nama jenama; pengguna lain akan menghasilkan video yang sama. Semak: `node tools/semak_skill.mjs`.
