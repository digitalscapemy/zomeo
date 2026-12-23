# Konsep: Sketsa Lidi

**Slug:** `sketsa-lidi` · **Status:** draf (rupa ikut teguran user 22 Dis 2026, menunggu kelulusan akhir) · **Contoh teknikal:** `style-test/sketsa-lidi/` (kod dan rupa sahaja; jangan guna lawaknya)
**Channel:** `<CHANNEL>` daripada user (`SKILL.md` bahagian 0). Tanda atas kanan, teks penutup, thumbnail dan social.md guna nama itu; enjin membacanya daripada `jenama.json`.
**Rupa:** orang lidi berkepala bulat putih, lengan batang hitam dengan tangan siluet ringkas, rambut dan pakaian bersih; bercakap antara satu sama lain di satu atau dua tempat yang dilukis penuh. Satu kejutan, satu jeritan, penonton ketawa, tamat.
**Sesuai untuk:** situasi harian yang semua orang kenal: kawan, pejabat, kedai, keluarga, duit, telefon, jalan raya. **Kurang sesuai untuk:** topik yang perlu penerangan, nombor atau proses (guna Whiteboard atau Toon 3D).

## Konsep ini ada aliran sendiri
Menggantikan bahagian 2–8 dalam `SKILL.md`. **Jangan campur** dengan Toon 3D, Stickman Cream Paper atau Whiteboard: tiada pencerita, tiada skrip 7 klip, tiada "Itulah ___", tiada "Nombor satu", tiada peta, tiada kertas krim.

Beza yang disengajakan, hanya untuk konsep ini:
- **Lawak dibenarkan** dan manusia (orang lidi) dibenarkan. Itulah konsepnya.
- Bercakap = watak, bukan pencerita. Ajakan follow ialah **teks** semasa penonton ketawa, bukan suara, supaya punchline tidak rosak.
- Potongan terus antara muka dua orang yang sedang berbual dibenarkan. Tukar tempat atau masa mesti guna `tempat` + `kad` (sorong + "ESOK PAGI").

Yang kekal dari `SKILL.md`: Bahasa Melayu Malaysia, kelulusan user sebelum suara dijana, tiada jenama orang lain, nama channel sendiri di atas kanan sepanjang video, tiada kotak di belakang teks, social.md dan rekod. Jika sketsa menyebut fakta, ia mesti bersumber.

Laluan `rujukan/`, `enjin/`, `templat/` bermula dari folder konsep ini.

## Lima perkara yang menjadikan konsep ini
1. **Satu situasi, satu kejutan.** Semua baris hanya wujud untuk menyediakan baris terakhir.
2. **Konteks dahulu** (user 22 Dis 2026: "setiap skrip kena ada konteks, kalau tak jalan cerita nampak tergantung"). Baris pembuka mesti memberitahu **siapa, di mana, siapa nak apa**, sebelum soalan atau lawak bermula. Biasanya 1–2 baris: "<panggilan>, saya nak <benda>. <sebab sekarang>." Latar sahaja tidak cukup. Frame pertama sudah ada ayat atau aksi.
3. **Baris pendek, bergilir.** 3–8 perkataan. Tiada siapa berucap.
4. **Muka yang melawak, bukan badan.** Seorang tenang, seorang lagi pecah. Mata bertukar daripada titik kepada bulat besar tepat selepas punchline.
5. **Berhenti.** Selepas perkataan akhir tiada penjelasan.

## Aliran
User beri tajuk → langkah 1–2, kemudian **tunjuk dan tunggu lulus**. "Buat terus" = pilih sendiri sampai preview.

1. **Idea:** ikut `rujukan/idea.md`. Tunjuk 3 sketsa (atau bilangan yang user minta) daripada mekanisme berbeza (skrip penuh, sebab ia pendek), cadangkan satu. Semak `idea/terpakai/sketsa-lidi.md` (akar repo, jika ada).
2. **Skrip** `vo.md` (jadual di bawah).
3. **Latar** dengan Codex CLI: `rujukan/codex.md`. Biasanya satu gambar sahaja.
4. **Scene** `scene/sketsa.js`: `rujukan/enjin.md`. Tanpa suara pun boleh dimainkan (masa anggaran), jadi user boleh lulus animatik dahulu.
5. **Suara** selepas lulus.
6. **Semak → preview → render → social.md → rekod**, tambah baris dalam `idea/terpakai/sketsa-lidi.md`.

Folder: `videos/<slug-channel>/NN-<slug>/{vo.md, social.md, assets/vo/, scene/{index.html, sketsa.js, latar/, scribe/}, export/}`. Salin `templat/index.html` ke `scene/`. Tulis `**Konsep:** Sketsa Lidi` dalam vo.md.

## Skrip dan masa
**14–24 saat termasuk reaksi. 30–55 perkataan. 5–10 baris.** Had keras 32 saat.

| Bahagian | Masa | Isi |
|---|---|---|
| Konteks | 0–4 s | 1–2 baris: siapa, di mana, siapa nak apa |
| Naik | 4–10 s | 2–3 pusingan. Setiap jawapan menambah satu langkah pada arah yang sama |
| Tahan | 0.5–0.9 s | `jeda` sebelum punchline; watak saling pandang |
| Punchline | 1.5–3 s | Baris paling pendek yang mungkin; **perkataan kejutan paling akhir** |
| Pecah | ±1.1 s | Mangsa `terkejut`; yang seorang lagi `sinis` atau `tenang` |
| Penonton | 2.4 s | Ketawa + teks "Follow <CHANNEL>" (enjin buat sendiri) |

- **Had: 2 tempat berbeza dan 3 watak dalam satu video** (user 22 Dis 2026). Satu tempat sudah cukup jika lawaknya jadi; tempat kedua mesti membawa kejutan.
- vo.md: `| # | Siapa | Baris | Muka + tangan | Kamera |`, dan satu baris **"Kejutan:"** yang menerangkan lawaknya. Jika penerangan perlu lebih satu ayat, idea terlalu rumit.
- Bahasa bercakap sebenar: "kau/aku", "ni/tu", "je", "dah", "kat". Ikut hubungan: "encik", "bang", "mak", "bos".
- **Potong ujian:** buang satu baris. Jika punchline masih jadi, baris itu memang tidak perlu. Baris konteks dikecualikan: ujinya ialah **orang yang tidak nampak tajuk** masih tahu apa yang sedang berlaku.
- **Jangan tamat tergantung:** jika lawak bergantung pada benda yang penonton mesti teka, tambah satu baris pendek yang menunjukkan akibatnya.
- Tajuk di atas: 1–4 perkataan, menamakan situasi, **tidak membocorkan punchline**.

## Suara
- Satu baris = satu fail = `cN`, ikut turutan baris yang ada `kata`. Satu suara tetap setiap watak; dua suara mesti mudah dibezakan. Model `eleven_v4`, `generations_count: 1`.
- **Lebih daripada satu watak: boleh guna suara orang lain selain Mikhail** (user 22 Dis 2026). Pilih sendiri yang paling sesuai dengan umur dan sifat watak, dan sebut dalam draf skrip siapa guna suara apa.

| Suara (ElevenLabs) | ID | Sesuai untuk |
|---|---|---|
| Mikhail | `6olOdhsgLdwwt9DbIIyp` | watak utama lelaki |
| Ashraf | `NHFTLozDZneDWyQjRGAO` | lelaki muda, santai |
| Hadi | `J7ugyyiFOUHAEhlwZk7R` | bertenaga, kartun |
| Haziq | `8Qm4VbPhXBhuIB0GJVYO` | lelaki pertengahan umur |
| Imran | `3jxi1CZwNEucz07D3nOw` | lelaki matang (bos, doktor) |
| Weng Honn | `lMNPzMVO3MrnMWvucOjg` | loghat Cina Malaysia |
| Aisyah | `qAJVXEQ6QgjOQ25KuoU8` | perempuan, ekspresif |
| Vyrantinie | `Iz6sgrDWkBkgxoO7eJ3r` | perempuan muda |
| Gierose | `oY2R1uwdLgzzd4CTREYh` | perempuan pertengahan umur (mak) |

  Suara lain: `creative_list_voices` (`languages: ["ms"]`).
- Nada ikut watak, dengan satu tag di depan ayat: `[casual]`, `[confident]`, `[suspicious]`, `[deadpan]`. Punchline disebut **paling tenang** (`[deadpan]`). `[smug]` pernah menambah lebih 1 s bunyi sebelum perkataan pertama; potong dengan `mula`.
- Simpan fail asal di `assets/vo/mentah/cN.mp3` dan ID dalam `assets/vo/vo-ids.txt`, kemudian:
  `tools/.venv/Scripts/python .claude/skills/zomeo-video/konsep/sketsa-lidi/enjin/suara.py videos/<folder>` (Mac: `tools/.venv/bin/python`)
  Ia memangkas senyap, menyamakan kuat suara, mendengar semula setiap klip dan menulis masa perkataan. Pilihan dalam `assets/vo/suara.json`: `telefon` (bunyi melalui telefon), `mula`, `akhir`, `buang`.
- `SEMAK:` daripada `suara.py` tidak semestinya sebutan salah: whisper kecil kerap silap ("tegur" → "teguh"). Dengar semula klip itu dengan `large-v3-turbo` (faster-whisper); jika betul, tulis `scene/scribe/cN.json` daripada masanya. Jangan render serentak dengan `suara.py`: fail bunyi belum siap ditulis.
- **Jangan guna Scribe untuk nod TTS di sini:** ia memulangkan teks skrip bersama tagnya, bukan apa yang didengar, dan masanya tersasar sehingga 0.4 s (22 Dis 2026).
- **Kesan bunyi wajib** (user 22 Dis 2026): **jeritan terkejut** tepat bila mulut ternganga (`pada: 'terkejut'`), ketawa penonton (`'reaksi'`), dan paling banyak dua lagi yang membantu cerita (benda jatuh, kipas yang disebut dalam dialog, ketuk pintu). Tiada muzik; jangan ambil bunyi daripada video orang lain.
  Jana dengan `creative_generate_in_flow`, `node_type: sfx`, `eleven_text_to_sound_v3` (±8 kredit setiap satu), simpan dalam `assets/vo/mentah/<nama>.mp3`, potong dan laras melalui `"bunyi"` dalam `suara.json`. Aras contoh (db): jerit -13, ketawa -15, jatuh -20, latar -35. Ukur dahulu: ketawa pertama yang dijana cuma satu "ha" diikuti nafas.

## Rupa dan animasi
- **Mesti logik** (user 22 Dis 2026: "tangan nampak tak betul, kedudukan kaki, bahu… sangat mengarut"). Semak setiap watak dari dekat: bahu bersambung dengan lengan, siku ke bawah atau ke luar, kedua-dua lengan sama panjang, ibu jari di sebelah yang betul (enjin kira sendiri), benda benar-benar digenggam, punggung atas tempat duduk, tapak kaki atas lantai. Orang duduk mesti ada tempat duduk (perabot dalam latar atau `kerusi: true`). Benda yang dilepaskan jatuh, bukan hilang. Kaki ayam di dalam rumah (`kasut: false`).
- **Posisi badan ikut situasi, bukan ikut kebiasaan** (user 22 Dis 2026: "kenapa semua mesti duduk bersila?", "fikir logik sentiasa"). Untuk setiap watak, tanya dahulu: orang sebenar buat apa di tempat dan masa ini? Pukul 2 pagi = baring atau duduk di birai katil; pejabat = kerusi; kedai = berdiri. Dua watak dalam satu tempat jangan guna pose yang sama tanpa sebab. Bersila hanya di lantai, tikar atau pangkin.
- **Siku manusia:** di sisi badan atau ke luar, tidak melintang dada. Tangan dekat dengan dada (mikrofon, telefon) = siku kekal di bawah, lengan bawah nampak lebih pendek. Enjin mengira ini sendiri (`HAD`, `sendi`); jangan lukis lengan dengan cara lain. Selepas mengubah enjin atau `TANGAN`, jalankan `node enjin/uji-badan.mjs` **dan** lihat helaian isyarat `style-test/sketsa-lidi/lembar` (ujian nombor pernah terlepas lengan baju yang memancut). Render berhenti sendiri jika ada amaran `BADAN`. `enjin/semak-rig.mjs <folder video>` memeriksa setiap frame dan berjalan sendiri sebelum setiap render: tapak kaki menggelongsor, kaki memanjang, lutut terbalik, tangan melompat, pinggang tidak bersambung, bahagian badan terpisah, bentuk memancut, pose bertukar di depan kamera. Selepas mengubah semakan itu, jalankan dengan `--uji style-test/sketsa-lidi/jalan` (rig dirosakkan dengan sengaja; semua mesti `ditangkap`). Satu teguran user = satu had baharu dalam enjin atau ujian, bukan pembetulan satu video sahaja.
- **Berjalan (`ke` + `lama`):** langkah dikira oleh enjin, tapak yang menampung badan terkunci di lantai, badan berhenti bersama langkah terakhir. Beri kira-kira 0.45 s setiap 60 unit; terlalu laju = amaran. **Tukar pose** hanya pada saat kamera memotong. **Tangan** ada fasa sedia, gerak, lajak dan tenang; siku mendahului.
- **Bila duduk:** lukis menyerong, bukan menghadap terus. Pinggang → pinggul → paha mendatar ke arah hadap → lutut bengkok → betis tegak ke lantai, sebagai satu bentuk bersambung. Paha yang menghala ke penonton nampak macam sosej atau seluar kembung (ditolak user 22 Dis 2026). Badan atas condong dengan paksi di pinggang (bukan tapak kaki), jadi hujung baju dan seluar tidak pernah berpisah; paha jauh dilukis di belakang badan. Punggung di atas permukaan tempat duduk, kaki sampai ke lantai, tangan di atas paha. Beri ruang ±125 × `s` di arah hadap untuk lutut.
- **Sebelum tunjuk kepada user**, semak setiap pose dari kepala ke kaki pada saiz penuh dan tanya "boleh ke orang buat macam ni?"
- **Detail sikit sahaja** (user 22 Dis 2026, selepas versi penuh butiran ditolak: "jangan detail sangat"): warna hampir rata, satu bayang, dua atau tiga lipatan kain, beberapa helaian rambut. Lengan = **satu batang hitam**, tangan = siluet hitam (tapak + ibu jari), tiada jari, garis tapak, atau kulit putih (user 22 Dis 2026: "tangan stick hitam je… ada shape, bukan detail sampai nampak tangan"). Baju **mesti ada lengan baju** (pendek: tshirt; panjang: hoodie, kemeja), dan batang hitam keluar dari tengah bukaannya. Kaki = siluet hitam kosong, tiada jari atau kulit putih (user: "kaki sepatutnya plain hitam"). Tiada jahitan putus-putus, gradien atau kilauan penuh. Tahap rujukan: contoh `style-test/sketsa-lidi`.
- **Kontras muka:** jangan beri dua watak rupa yang sama serentak. Pendengar mesti bertindak balas dalam 0.3 s (`lain`).
- **Jangan bocorkan kejutan:** semak tepi bingkai syot rapat sebelum punchline. Sorok watak itu dengan `nampak: false` sehingga kamera dibuka.
- **Isyarat ikut sasaran:** orang yang marahkan pihak di luar bingkai menggenggam tangan, bukan menunjuk ke arah rakannya.
- **Muka berubah pada perkataan**, bukan di antara baris: `lain: { man: { rupa: 'beku', pada: 'kipas' } }`.
- **Tangan:** satu isyarat setiap baris, kemudian tahan. Jangan tukar setiap perkataan.
- **Kamera (user 23 Dis 2026):** ubah **kedudukan watak dan zoom sahaja**; tiada kamera senget, tiada pandangan dari atas atau bawah. Jangan ulang dua orang berdiri jauh di kiri dan kanan. `kumpul` untuk situasi, `dua:` untuk yang bercakap, `dada:` sebagai selingan, `rapat:` untuk punchline, `kumpul` semula untuk reaksi. Kejutan boleh datang daripada zoom keluar.
- **Thumbnail:** muka besar dengan reaksi, orang rapat, barang utama kelihatan, tajuk besar. Semak semuanya dalam satu helaian: tiada tangan, benda atau tajuk menutup muka.
- **Kepala** 130–160 px pada syot lebar (`s` ±0.85–1). Kaki di atas lantai latar, y ±740–800. Ruang x 90–450.
- Warna baju dua watak jauh berbeza; `warna` caption setiap watak menunjukkan siapa bercakap.

## Had kandungan
Boleh ditonton bersama keluarga. Tiada: curang, seks, bentuk badan, mengejek jantina / kaum / agama / orang kurang upaya, politik, polis atau orang sebenar, memukul orang. Yang diketawakan ialah **alasan, tabiat atau logik**, bukan siapa orang itu.

## Semak dan render
```bash
node tools/still.mjs videos/<folder> $(seq 0 0.5 14) --sheet
node tools/thumb.mjs videos/<folder>        # lalai: saat jeritan (thumb: <saat> untuk ubah)
bash tools/render_lock.sh videos/<folder> NN-Tajuk-60fps.mp4   # selepas diminta; perlu semua cN.mp3
```
Baiki setiap `SEMAK:`. Kemudian: punchline faham tanpa bunyi? tangan melintang di muka? siku terpotong di tepi? kaki terapung atau tenggelam dalam perabot? rambut menutup tajuk semasa rapat? caption menutup benda penting? Preview: `http://localhost:8780/videos/<folder>/scene/index.html`.
