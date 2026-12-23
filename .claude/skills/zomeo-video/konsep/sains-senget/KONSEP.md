# Konsep: Sains Senget

**Slug:** `sains-senget` · **Status:** sedia (rupa diluluskan user 22 Dis 2026: "Lulus") · **Contoh teknikal:** `style-test/sains-senget/` (kod dan rupa sahaja; jangan guna idea atau skripnya)
**Channel:** `<CHANNEL>` daripada user (`SKILL.md` bahagian 0). Logo dalam scene, tera air, thumbnail, social.md, hashtag dan ajakan follow guna nama itu; enjin membacanya daripada `jenama.json`.
**Rupa:** animasi 3D lembut (Blender) yang nampak macam video sains serius. Pencerita sangat tenang. Sains di tengah **betul**, kemudian logik yang sama dibawa terlalu jauh, dan benda paling gila jatuh pada perkataan terakhir. Tamat serta-merta.
**Sesuai untuk:** soalan "kenapa" tentang benda harian: makanan, rumah, kenderaan, alat, cuaca, badan, duit. **Kurang sesuai untuk:** penyakit, ubat, bencana sebenar, nasihat kewangan sebenar.

## Konsep ini ada aliran sendiri
Menggantikan bahagian 2–8 dalam `SKILL.md`. **Jangan campur** dengan Toon 3D (tiada garis luar hitam, tiada 7 klip, tiada "Itulah ___"), Whiteboard, Stickman atau Sketsa Lidi (tiada dialog, tiada ketawa penonton).

Beza yang disengajakan, hanya untuk konsep ini:
- **Lawak dibenarkan**, dan ayat terakhir memang tidak benar. Itulah konsepnya.
- "Manusia" = **Mat Uji**, patung ujian kuning, atau **Pokai**, dompet kosong (untuk topik duit). Tiada manusia lain. Mereka tidak bercakap, tidak senyum, tidak terkejut.
- Potongan terus dibenarkan. Ayat penghubung ("Sebenarnya", "Maksudnya, kalau") yang menyambung cerita.
- Tiada ajakan follow dalam VO atau scene; ia merosakkan potongan akhir. Letak dalam description.

Yang kekal: Bahasa Melayu Malaysia, kelulusan sebelum suara dijana, tiada jenama orang lain, tiada kotak di belakang teks, setiap benda logik dan bersambung, social.md, rekod.

Laluan `rujukan/`, `enjin/`, `templat/` bermula dari folder konsep ini.

## Enam perkara yang menjadikan konsep ini
1. **Muka serius sampai habis.** Pencerita tidak tahu dia sedang melawak. Tiada "haha", tiada "bayangkan", tiada nada nakal.
2. **Fakta tengah mesti betul dan bersumber.** Kejutan hanya kuat jika 70% pertama dipercayai.
3. **Bijak, bukan rawak** (user 22 Dis 2026: "idea semua mengarut dan luar kotak… tapi bijak dan bernas, nampak lawak dan tak terlalu mengarut"). Ayat gila mesti **anak kepada fakta itu**: buang fakta, ayat gila tidak lagi bermakna.
4. **Punchline sentiasa di hujung**, pada satu atau dua perkataan terakhir.
5. **Gambar menunjukkan lebih daripada kata.** Yang terbaik: gambar **membantah** perkataan terakhir.
6. **Potong semasa aksi.** 0.5–0.9 s selepas perkataan akhir, kemudian habis.

## Aliran
User beri tajuk → langkah 1–2, kemudian **tunjuk dan tunggu lulus**. "Buat terus" = pilih sendiri sampai preview.
1. **Idea:** `rujukan/idea.md`. Tunjuk 3 skrip penuh daripada mekanisme berbeza, cadangkan satu.
2. **Skrip:** `vo.md` (jadual, sumber, kejutan) + `skrip.json` (ayat, caption merah, bunyi). Salin `templat/`.
3. **Animatik:** `adegan.py` ikut `rujukan/enjin.md`. Masa anggaran, jadi boleh ditonton tanpa suara. Gambar atau tekstur: `rujukan/codex.md`.
4. **Suara** selepas lulus, kemudian `suara.py`; semua gerak ikut perkataan sebenar secara automatik.
5. **Semak → render → thumbnail → social.md → rekod**, tambah baris dalam `idea/terpakai/sains-senget.md` (akar repo; cipta jika tiada).

Folder: `videos/<slug-channel>/NN-<slug>/{vo.md, skrip.json, adegan.py, vo/, bunyi/, gambar/, social.md, export/}`. Tulis `**Konsep:** Sains Senget` dalam vo.md.

## Skrip dan masa
**15–25 saat, 40–65 perkataan, 4–7 ayat.** Had keras 33 s (hanya jika ceritanya benar dan pelik).

| Bahagian | Masa | Isi |
|---|---|---|
| Soalan | 0–2.5 s | Terus soalan atau arahan. Tiada salam, tiada "tahukah anda". Jawapannya memang ramai tidak tahu |
| Sebab | 2.5–9 s | "Sebenarnya…" 2 ayat. Satu nombor. Penonton benar-benar belajar sesuatu |
| Simpang | 9–12 s | "Maksudnya, kalau korang…" / "Jadi…". Masih kedengaran munasabah |
| Senget | 3–5 s terakhir | Akibat yang mengikut logik tadi, tetapi mustahil. Perkataan terakhir = letupan |

- Kejutan bermula pada **65–80%** daripada panjang video. Lebih awal = penonton keluar; dua lawak = kedua-duanya lemah.
- Jangan beri amaran: tiada "yang lawaknya", tiada perubahan nada, thumbnail dan tajuk tidak membocorkannya.
- Satu lelucon kecil dalam gambar dibenarkan sebelum itu (Mat Uji merenung benda), tetapi bukan dalam VO.
- vo.md: `| Klip | VO | Tempat | Aksi | Kamera |`, **Semakan fakta** dengan pautan untuk setiap ayat benar, **Kejutan:** satu ayat, **Benang:** fakta mana yang melahirkannya.
- "korang", ayat lengkap, perkataan harian. Istilah sains palsu hanya untuk mekanisme "Istilah palsu", dan mesti jelas mengarut.

## Suara
- Pencerita tunggal: suara pilihan user (`suara.json`, `SKILL.md` bahagian 0), `eleven_v4`, `generations_count: 1`. **Satu penjanaan untuk seluruh skrip**, bukan satu setiap ayat, supaya nadanya bersambung.
- Tag di depan: `[deadpan]` atau `[matter-of-fact]`. Laju ±150–165 perkataan seminit, hampir tanpa jeda. Ayat gila disebut **sama tenang** dengan ayat sains. Jangan tekankan perkataan terakhir.
- Simpan di `vo/mentah.mp3` + ID dalam `vo/vo-ids.txt`, kemudian:
  `tools/.venv/Scripts/python <konsep>/enjin/suara.py videos/<slug-channel>/<folder>` (Mac: `tools/.venv/bin/python`). Ia memendekkan setiap senyap kepada ±0.13 s, menyamakan aras, mendengar semula dan menulis `vo/masa.json`. `SEMAK:` = dengar sendiri bahagian itu.
- **Kesan bunyi:** 4–8 bunyi kecil yang tepat pada gerak (plop, "ting" nombor, kaca, enjin, deru air), -9 hingga -14 dB; **satu bunyi besar** pada kejutan (-3 hingga +1 dB; semak gelombang: ia mesti sekuat suara atau lebih) yang terpotong bersama video. Tiada muzik. Jana sendiri (`creative_generate_in_flow`, `node_type: sfx`), simpan dalam `bunyi/mentah/`, kemaskan dengan `python <konsep>/enjin/bunyi.py <folder>` (puncak -3 dB, tiada senyap di depan; jadi nilai dB di atas sama untuk semua fail), senaraikan dalam `skrip.json`. Jangan ambil daripada video orang lain.

## Rupa
- **Tiga dunia:** (1) tempat Malaysia yang biasa → (2) **studio**: lantai jubin teal bergaris krim, langit senja pic, benda di atas **bangku plastik merah** → (3) dunia biasa semula, atau lebih besar. Kembali dari studio ke dunia = isyarat bahawa "teori" sedang diaplikasikan.
- **Mat Uji:** muka kosong ialah lawaknya. Dia hanya menoleh, merenung, atau tercampak. Dia tidak pernah cedera: tiada darah, tiada anggota tercabut.
- **Bahan:** plastik, kayu, kaca lembut. Bucu bulat. Tiada garis luar. Warna pekat pada benda utama, latar tenang.
- **Terangkan dengan benda, bukan tulisan:** rangka dawai diisi, keratan, penimbang, lapisan bertukar warna. Maksimum **satu** label (nombor) setiap video.
- **Sorotan:** benda bertukar warna 0.5 s tepat pada namanya (`sorot`).
- **Logo channel** (`logo`) dicetak pada benda dalam scene, 2–4 kali sevideo, kecil, tidak pada saat kejutan. Huruf terakhir kuning dan tersenget.
- **Tera air channel** di atas kanan setiap video, dari frame pertama sampai akhir. `buat.py` menambahnya sendiri semasa `gabung`; kosongkan sudut itu (x > 780, y 170–260 pada 1080x1920) daripada label dan muka.
- **Caption:** 1–3 perkataan, putih bergaris hitam, baris terakhir pada y 1400. Hanya perkataan kejutan merah dan besar.

## Zon selamat: satu fail untuk Shorts, Reels dan TikTok
Aplikasi menutup bahagian atas, bawah dan lajur kanan video. Jangan buat versi berasingan. Piksel pada 1080x1920:
- **Semua teks** antara y 180 dan 1450, x 40 dan 1040. Di bawah y 840, jangan melepasi x 900 (butang like, komen, share).
- **Caption:** di tengah, baris terakhir y ±1400, lebar maksimum 690; baris tambahan naik ke atas. Jika menutup muka, tulisan atau objek tumpuan, enjin memilih aras kosong terdekat dan mengekalkannya sepanjang ayat itu. Paksa sendiri: `"aras": {"c3": 1180}` dalam `skrip.json`.
- **Tera air:** kanan atas, y 216, tepi kanan x 1020. **Tajuk thumbnail:** baris pertama y 328; mengecil sendiri jika terlalu lebar.
- **Tulisan 3D dalam scene** (label, nombor, papan tanda, tag harga) ikut zon yang sama sepanjang syot, termasuk semasa kamera mara. Pada dinding, letak papan tanda rendah: ia naik keluar bingkai apabila kamera mendekat.
- Hiasan tercetak yang bukan untuk dibaca (nombor kalendar, surat berterbangan): `teks(..., cetak=True)`; semakan melangkaunya, begitu juga `logo`. Jangan guna `cetak` untuk melepaskan label yang penonton perlu baca.
- Angka dan kedudukan ini hanya dalam `enjin/zon.py`. Semak: `buat.py <folder> zon` (Blender mengukur muka, tulisan 3D dan objek tumpuan setiap 4 frame, tiada render). Tulisan yang melintas tepi zon selama 0.5 s atau kurang diterima. Tulisan dalam gambar PNG tidak diukur: semak sendiri.

## Kamera dan gerak
- Kamera **tidak pernah berhenti**: meluncur laju (0.3–0.5 s) ke benda yang disebut, kemudian hanyut perlahan (`LAJU`).
- Satu syot = satu idea, 1.5–4 s. Mula rapat, buka luas untuk mendedahkan skala; atau sebaliknya.
- Aksi jatuh **pada** perkataan, bukan selepasnya: guna `T('c4', '<perkataan>')`, jangan tulis saat.
- Kejutan: hentian mengejut, goncang kamera 0.5 s, benda terbang ikut balistik sebenar (4.9·t²), kabur gerakan.
- Benda berat bergerak lambat dan melantun sedikit; benda kecil laju.

## Had kandungan
- Boleh ditonton bersama keluarga. Tiada senjata, bahan letupan, dadah, seks, bayi dalam bahaya, nahas atau bencana sebenar, orang sebenar, agama, kaum, politik.
- **Tidak boleh ditiru:** ayat gila mesti mustahil dibuat di rumah. Jangan ajar gabungan bahan pembersih, elektrik, api, ketuhar, ubat, atau haiwan yang dipaksa.
- **Tidak boleh mengelirukan:** jika seorang dewasa boleh percaya ayat gila itu, ia belum cukup gila. Jangan sekali-kali menipu tentang kesihatan, undang-undang atau pelaburan. Ayat duit mesti jelas jenaka, bukan janji untung.

## Semak dan render
```bash
python <konsep>/enjin/buat.py videos/<slug-channel>/<folder> still 0.5,2,4 --skala 60     # dari dekat: tangan, sentuhan, logo
python <konsep>/enjin/buat.py videos/<slug-channel>/<folder> zon                          # zon selamat + teks menutup muka; mesti LULUS
python <konsep>/enjin/buat.py videos/<slug-channel>/<folder> render --nama draf.mp4 --skala 50 --sampel 24
python <konsep>/enjin/buat.py videos/<slug-channel>/<folder> helaian                      # setiap 0.25 s
python <konsep>/enjin/buat.py videos/<slug-channel>/<folder> render --nama NN-Tajuk.mp4   # akhir: 1080x1920, 24 fps
python <konsep>/enjin/buat.py videos/<slug-channel>/<folder> thumb                        # soalan sahaja, jangan bocorkan hujung
```
Draf boleh dibuat bila-bila masa; render akhir bila user minta. 24 fps ialah rupa konsep ini.
Senarai semak:
- [ ] Faham tanpa bunyi? Kejutan nampak dalam gambar?
- [ ] Tutup dua ayat terakhir: adakah selebihnya video sains yang elok?
- [ ] Tangan, kaki dan benda bersentuhan, tidak menembusi atau terapung?
- [ ] Tepi bingkai tidak membocorkan kejutan?
- [ ] `buat.py zon` LULUS, dan benda penting tidak di bawah caption (y 68–76%)?
- [ ] `social.md` LENGKAP, tajuk tidak membocorkan.
