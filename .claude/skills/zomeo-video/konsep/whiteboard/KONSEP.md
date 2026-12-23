# Konsep: Whiteboard

**Slug:** `whiteboard` · **Status:** sedia (rupa diluluskan user 22 Dis 2026) · **Contoh teknikal:** `style-test/whiteboard/` (kod dan rupa sahaja; jangan guna topik atau petanya)
**Channel:** `<CHANNEL>` daripada user (`SKILL.md` bahagian 0): teks penutup, ayat follow dalam VO, thumbnail, social.md dan hashtag. **Watermark nama channel, kuning, di atas kanan pada setiap frame dan thumbnail**; enjin melukisnya sendiri (`jenama()`) daripada `jenama.json`, jangan padam dan jangan letak gambar di y < 115.
**Rupa:** papan **hitam**, garis kapur dilukis serentak dengan suara, satu gambar induk yang menyala bahagian demi bahagian, orang lidi berkepala kartun (Adam, Sara), caption karaoke. "Whiteboard" ialah nama gaya (lukisan sambil menerangkan); latarnya kekal hitam.
**Sesuai untuk:** beza dua benda, punca masalah, tahap, sebab dan akibat; duit, bisnes, kerja, tabiat, fakta. **Kurang sesuai untuk:** haiwan atau tempat yang perlu nampak rupa sebenar (guna Toon 3D).

## Konsep ini ada aliran sendiri
Bahagian ini menggantikan bahagian 2–8 dalam `SKILL.md`. Jangan campur dengan Toon 3D atau Stickman Cream Paper: jangan pinjam skrip 7 klip, cop "Itulah ___", hook "Kalau korang… Sebenarnya…", kanvas krim atau stiker ikon. Yang kekal dari `SKILL.md`: fakta bersumber, Bahasa Melayu Malaysia, ayat mudah untuk kanak-kanak, tiada lawak, tidak terlalu mutlak, peralihan lancar, ajakan follow, kelulusan user, social.md dan rekod.

Watak orang lidi **dibenarkan** dalam konsep ini. Laluan `rujukan/`, `enjin/`, `templat/`, `assets/` dan `skrip/` di bawah bermula dari folder konsep ini.

Ambil kaedahnya sahaja; jangan salin ayat, peta, watak atau urutan video orang lain.

**Lima perkara yang menjadikan konsep ini:**
1. **Satu peta untuk seluruh video.** Topik abstrak dijadikan satu benda yang ada bahagian. Peta muncul besar, mengecil ke atas sebagai penanda kemajuan, dan kembali besar di hujung dalam keadaan berubah.
2. **Gambar siap serentak dengan perkataan.** Tangan yang tidak kelihatan melukis apa yang sedang disebut.
3. **Gambar bergerak ikut makna**, bukan hiasan: air bocor turun, bukit bertambah, domino jatuh.
4. **Tiga warna, tiga makna.** Putih = benda. Kuning = yang penting. Jingga = masalah. (Hijau hanya apabila selesai.)
5. **Papan kosong dan tenang.** 1–4 benda pada satu masa; ±95% skrin gelap.

## Aliran
User beri tajuk → langkah 1–3, kemudian **tunjuk dan tunggu lulus**. Jika user kata "buat terus", pilih sendiri dan jalan sampai preview; render bila diminta atau termasuk dalam "terus".

1. **Idea**: ikut `rujukan/idea.md`. Tunjuk 3 peta daripada dunia berbeza, cadangkan satu. Semak `idea/terpakai/whiteboard.md` (akar repo, jika ada) supaya tidak berulang.
2. **Skrip** `vo.md` + jadual sumber jika ada fakta atau angka.
3. **Storyboard** `storyboard.md`: satu baris setiap babak (bawah). Boleh terus bina `babak.js` tanpa VO; enjin guna masa anggaran, jadi user boleh lulus animatik sebelum kredit suara digunakan.
4. **VO** selepas lulus.
5. **Scene** `scene/babak.js`: baca `rujukan/enjin.md`.
6. **Semak → betulkan → preview → render.**
7. **social.md** (templat dalam `templates/` skill ini), rekod dalam `CLAUDE.local.md`, tambah peta dalam `idea/terpakai/whiteboard.md`.

Folder: `videos/<slug-channel>/NN-<slug>/{vo.md, storyboard.md, social.md, assets/vo/, scene/{index.html, babak.js, scribe/}, export/}`. Tulis `**Konsep:** Whiteboard` dalam vo.md.

## Skrip
**110–170 perkataan, 60–90 saat.** Topik kecil: 65–80 perkataan, 35–40 saat. Bukan lebih 2 minit.

| Bahagian | Masa | Isi |
|---|---|---|
| Hook | 0–4 s | Dakwaan pendek atau soalan yang menamakan masalah. Tajuk sudah ada pada frame pertama |
| Harga silap | 4–8 s | Apa jadi kalau tersilap, dalam satu gambar |
| Peta dibuka | 2–4 s | "Ada empat celah." Peta besar, bahagiannya dikira |
| Isi × 3–5 | 8–14 s setiap satu | Nama bahagian → maksud dengan perkataan biasa → **contoh yang boleh dilihat** → akibat |
| Peta kembali | 4–8 s | Semua bahagian serentak; tunjuk hubungannya |
| Tindakan | 6–12 s | Setiap bahagian dibaiki, ikut susunan yang sama |
| Penutup | 4–6 s | Satu soalan pilihan + "Follow <CHANNEL> untuk…" |

- Ayat 4–10 perkataan, satu gambar setiap ayat. Uji: "apa yang tangan lukis semasa ayat ini?" Tiada jawapan bermakna ayat itu perlu ditukar kepada benda, orang atau nombor.
- **Takrif, kemudian contoh, setiap kali.** Contoh mesti kerja sebenar: "sepuluh rumah sehari", bukan "tingkatkan usaha".
- **Ayat selari** untuk perkara yang setara ("X jawab apa. Y jawab bagaimana."). Telinga nampak strukturnya.
- Hook tidak bermula dengan salam, nama atau "dalam video ini".
- Sapa "korang". Nombor dieja dalam perkataan.
- Duit dan bisnes: tabiat umum, bukan nasihat pelaburan. Jangan reka angka.

## Storyboard
| Babak | Ayat VO | Tajuk (≤ 3 perkataan) + sub | Peta (letak, aktif, keadaan mula → akhir) | Yang dilukis + sauh perkataan | Gerakan bermakna |
|---|---|---|---|---|---|

Setiap babak mesti ada **satu gerakan bermakna**. Tukar jenis gambar setiap babak (orang, carta, aliran, timbunan, perbandingan dua sisi); jangan dua babak berturut-turut dengan susun atur sama.

## VO
- ElevenLabs `creative_generate_speech`: voice_id pilihan user (`suara.json`, `SKILL.md` bahagian 0), model `eleven_v4`, `generations_count: 1`. Hantar **seluruh skrip sekali**, satu perenggan setiap babak, supaya nada bersambung → `assets/vo/c1.mp3`. Jangan jana semula tanpa sebab; setiap jana dicaj.
- Nada: tenang dan yakin, seperti menerangkan kepada seorang kawan. Sasaran 110–125 perkataan seminit termasuk jeda. Kekalkan rentak semula jadi suara; jangan percepatkan.
- `creative_transcribe_audio` (`eleven_scribe_v1`, 0 kredit) → `scene/scribe/c1.json`. Enjin membandingkannya dengan skrip dan memberi amaran jika ada perkataan berbeza (= salah sebut).
- Simpan asal sebagai `assets/vo/mentah.mp3`, kemudian kuatkan (VO mentah selalunya ±−21 LUFS, terlalu perlahan untuk telefon). Masa perkataan tidak berubah:
  `ffmpeg -y -i mentah.mp3 -af loudnorm=I=-15:TP=-1.5:LRA=7 -ar 44100 -b:a 192k c1.mp3` (MP4 akhir ±−17 LUFS)
- Tiada muzik. Kesan bunyi hanya bila perlu (user 22 Dis 2026; lihat `SKILL.md`).

## Rupa
- **Tajuk** huruf besar, 1–3 perkataan, menamakan babak. **Sub** jingga: sudut atau nombor bahagian. Kekal sepanjang babak.
- **Tulisan dalam gambar**: hanya yang gambar tidak boleh cakap (nama garis carta, nombor, "?"). Maksimum 2–3 setiap babak. Jangan ulang caption.
- **Caption**: enjin buat sendiri. Seluruh frasa nampak kabur dahulu, setiap perkataan menjadi terang apabila disebut.
- **Watak** untuk emosi dan perbuatan. Tukar `rupa` tepat pada perkataan yang mengubah perasaan. Tidak semua babak perlukan orang.
- **Cahaya** pada satu benda sahaja: yang sedang menjadi pokok ayat.

| Makna | Cara |
|---|---|
| Benda disebut | dilukis (`pada` = perkataan itu, atau 0.2–0.3 s lebih awal supaya siap ketika disebut) |
| Ke mana ia pergi, sebab ke akibat | `panah` bergaris putus, kemudian benda bergerak di sepanjangnya (`ikut`) |
| Bertambah, terkumpul | benda sama jatuh dan bertimbun |
| Berkurang, hilang | paras turun (`aras` + `bidang`) |
| Masa berlalu | kalendar atau jam bertukar sementara benda lain berubah |
| Salah / dibuang | `silang`, `coret` |
| Kejutan, nombor utama | `teks` cara `cop` |
| Kesimpulan kena | `cahaya` membesar perlahan |

**Rentak:** garis siap dalam 0.3–0.6 s; babak keluar 0.22 s (pudar); benda atau gerakan baharu setiap ±1 s, jangan statik melebihi 2.6 s. Benda pertama setiap babak mula dilukis dalam 0.3 s (`pada: .1`), walaupun ayatnya baru bermula, dan peta yang kekal menyambung dua babak.

## Zon selamat: satu fail untuk YouTube Shorts, Reels dan TikTok
Jangan buat versi berasingan. Semua ukuran pada 1080x1920 (enjin memakai separuhnya, 540x960).
- Semua teks antara y 180 dan 1450, x 40 dan 1040. Di bawah y 840, teks tidak melepasi x 900 (lajur butang).
- Watermark channel: kanan atas, garis dasar y ±224, tepi kanan x 1020, dari frame pertama hingga akhir. Tajuk: garis dasar pertama y ±336, dikecilkan jika lebar.
- Sari kata: tengah, baris terakhir y 1400, lebar maksimum 690, paling banyak dua baris; baris tambahan naik ke atas. Ayat panjang disambung pada halaman seterusnya.
- Label, nombor, tag harga dan "Follow" ikut zon yang sama. Teks tidak menutup muka atau objek utama.

Enjin menyusunnya sendiri (`susunZon()`): kamera setiap babak dialih atau dikecilkan sedikit supaya label masuk zon **bersama** objeknya, kemudian baki kecil label dibetulkan dengan alihan tetap, dan sari kata naik satu ayat penuh jika masih menutup muka. Matikan bagi satu babak dengan `zon: false`. Letak gambar penting di x 60–880 dan y 440–1260 supaya enjin tidak perlu mengalih jauh.

Wajib sebelum render, setiap video mesti **lulus**:
`node .claude/skills/zomeo-video/konsep/ilustrasi-warna/skrip/semak-teks.mjs videos/<folder> …`
Kemudian tengok sendiri dengan kawasan aplikasi ditanda merah: `skrip/lembar.mjs <keluaran> videos/<folder> --ui` (dalam `konsep/ilustrasi-warna/`). Semakan mengukur teks, muka dan `p.ikon`; bentuk bebas perlu dilihat dengan mata.

## Gambar
Kod dahulu: garisan dilukis dengan `p.laluan` supaya boleh dilukis di depan mata. Codex CLI hanya untuk yang kod tidak boleh buat cantik, iaitu **kepala watak** baharu: `rujukan/codex.md`. Watak sedia ada: `assets/kepala/{adam,sara}-{tenang,runsing,terkejut,gembira}.png`.

## Semak dan render
```bash
node tools/still.mjs videos/<folder> $(seq 0 1 29) --sheet      # lihat export/_still/sheet.jpg; ulang untuk setiap 30 s
node tools/thumb.mjs videos/<folder>
bash tools/render_lock.sh videos/<folder> NN-Tajuk-60fps.mp4   # menunggu giliran; jalankan di latar belakang
```
Baiki setiap `SEMAK:`. Kemudian lihat dengan mata: gambar difahami tanpa bunyi? peta melompat di sempadan? tangan tersorok di belakang kepala (tangan ke atas: `[95, 140]`, bukan `[150, 170]`)? panah menunjuk benda yang betul? tulisan terbaca pada saiz telefon?
Preview: launch config `zomeo` → `http://localhost:8780/videos/<folder>/scene/index.html`.
Sahkan MP4 dengan `tools/check_mp4.sh` sebelum lapor.
