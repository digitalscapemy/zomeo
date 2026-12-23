<p align="center">
  <img src="docs/zomeo.jpg" alt="Lima gaya visual Zomeo: Toon 3D, Stickman Cream Paper, Whiteboard, Sketsa Lidi dan Sains Senget" width="100%">
</p>

<p align="center">
  <a href="https://github.com/digitalscapemy/zomeo/actions/workflows/semak.yml"><img src="https://github.com/digitalscapemy/zomeo/actions/workflows/semak.yml/badge.svg" alt="Status ujian"></a>
  <img src="https://img.shields.io/badge/Node-20%2B-339933?logo=nodedotjs&logoColor=white" alt="Node 20+">
  <img src="https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white" alt="Python 3.10+">
  <img src="https://img.shields.io/badge/Windows%20%2B%20Mac-0b1526" alt="Windows dan Mac">
</p>

# Zomeo

Zomeo ialah skill [Claude Code](https://claude.com/claude-code) yang menghasilkan video pendek menegak (9:16) dalam Bahasa Melayu untuk TikTok, Reels dan Shorts. Beri satu topik, dan Claude menulis skrip, menjana suara, membina animasi dengan kod dan merender video, dengan kelulusan anda sebelum suara dijana dan sebelum render.

**Anda mendapat:** MP4 1080x1920, thumbnail, serta tajuk dan description untuk Facebook, Instagram, TikTok dan YouTube.

[Gaya visual](#gaya-visual) · [Pasang](#pasang) · [Buat video pertama](#buat-video-pertama) · [Cara ia berfungsi](#cara-ia-berfungsi) · [Arahan](#arahan) · [Masalah biasa](#masalah-biasa)

## Gaya visual

| Konsep | Sesuai untuk | Panjang | Perisian tambahan |
|---|---|---|---|
| [**Toon 3D**](.claude/skills/zomeo-video/konsep/toon-3d/KONSEP.md) | Fakta dan penerangan dalam dunia 3D kartun | ±2 minit | Tiada |
| [**Stickman Cream Paper**](.claude/skills/zomeo-video/konsep/stickman-cream-paper/KONSEP.md) | Tip ringkas dengan orang lidi dan ikon | 30–40 saat | Codex CLI, untuk gambar baharu |
| [**Whiteboard**](.claude/skills/zomeo-video/konsep/whiteboard/KONSEP.md) | Menerangkan satu idea dengan lukisan kapur | 60–90 saat | Codex CLI, untuk kepala watak baharu sahaja |
| [**Sketsa Lidi**](.claude/skills/zomeo-video/konsep/sketsa-lidi/KONSEP.md) *(draf)* | Sketsa lawak berdialog | 12–22 saat | Codex CLI, untuk latar |
| [**Sains Senget**](.claude/skills/zomeo-video/konsep/sains-senget/KONSEP.md) | Sains betul yang berakhir dengan kejutan lucu | 15–25 saat | Blender 5 |

Konsep *draf* tidak ditawarkan secara automatik; sebut namanya jika anda mahu menggunakannya. Anda juga boleh [menambah konsep sendiri](.claude/skills/zomeo-video/konsep/README.md#tambah-konsep).

## Pasang

**Anda perlukan**

- [Claude Code](https://claude.com/claude-code)
- Akaun [ElevenLabs](https://elevenlabs.io) yang disambungkan kepada Claude, untuk menjana suara (menggunakan kredit)
- Node 20+, Python 3.10+, ffmpeg, Git, dan Google Chrome atau Edge
- Internet semasa preview dan render, kerana three.js dan fon dimuat dari CDN

<details open>
<summary><b>Windows</b></summary>

Pasang perisian dalam PowerShell:

```powershell
winget install OpenJS.NodeJS.LTS Python.Python.3.12 Gyan.FFmpeg Google.Chrome Git.Git
```

Buka **Git Bash** yang baharu, kemudian:

```bash
git clone https://github.com/digitalscapemy/zomeo.git && cd zomeo
npm install
python -m pip install -r requirements.txt
npm run semak
```

</details>

<details>
<summary><b>Mac</b></summary>

Dalam Terminal, dengan [Homebrew](https://brew.sh):

```bash
brew install node python ffmpeg git
brew install --cask google-chrome
git clone https://github.com/digitalscapemy/zomeo.git && cd zomeo
npm install
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
npm run semak
```

Jalankan `source .venv/bin/activate` setiap kali anda membuka Terminal baharu.

</details>

`npm run semak` memeriksa komputer anda dan menyatakan cara memasang apa yang masih kurang. Pemasangan siap apabila ia memaparkan `Komputer ini sedia.`

## Buat video pertama

1. Buka folder `zomeo` dalam Claude Code.
2. Taip arahan ini dengan topik anda sendiri:

   ```text
   /zomeo-video <topik anda>
   ```

3. Pilih konsep, kemudian jawab channel atau brand apa yang akan menggunakannya. Nama itu dipakai dalam suara penutup, tanda atas kanan, thumbnail dan description. Setiap konsep boleh ada brand sendiri, dan Claude bertanya sekali sahaja bagi setiap konsep.
4. Semak skrip dan storyboard. Balas `lulus`, atau minta perubahan.
5. Tonton preview dalam pelayar, kemudian minta Claude merender.

> [!TIP]
> Anda memilih suara ElevenLabs sendiri. Claude menunjukkan beberapa pilihan pada kali pertama, atau beri nama suara anda, termasuk suara klon anda sendiri.

## Cara ia berfungsi

| Langkah | Apa yang berlaku | Hasil |
|---|---|---|
| 1. Skrip | Fakta disemak dan sumbernya dicatat | `vo.md` |
| 2. Storyboard | Babak, kamera dan grafik dirancang | `storyboard.md` |
| **Kelulusan anda** | Suara tidak dijana sebelum anda luluskan | |
| 3. Suara | ElevenLabs menjana suara, kemudian sebutan disemak | `assets/vo/` |
| 4. Animasi | Babak dibina dengan kod, mengikut masa setiap perkataan | `scene/` |
| 5. Semakan | Frame diperiksa sepanjang video | Preview dalam pelayar |
| **Kelulusan anda** | Video tidak dirender sebelum anda minta | |
| 6. Render | Frame dirakam satu demi satu dan digabung dengan suara | `export/*.mp4` |
| 7. Terbitan | Thumbnail dan teks untuk setiap platform | `export/thumbnail.png`, `social.md` |

Jadual ini menunjukkan aliran Toon 3D. Konsep lain mungkin menggunakan fail dan enjin sendiri, seperti diterangkan dalam `KONSEP.md` masing-masing.

## Arahan

Claude menjalankan arahan ini untuk anda. Gunakannya sendiri apabila perlu. Di Windows, jalankan dalam Git Bash.

| Tujuan | Arahan |
|---|---|
| Semak komputer | `npm run semak` |
| Buka preview | `npm run preview` |
| Ambil frame pada saat tertentu | `node tools/still.mjs videos/<kategori>/<folder> 1 5 10 --sheet` |
| Buat thumbnail | `node tools/thumb.mjs videos/<kategori>/<folder>` |
| Render video penuh | `bash tools/render_lock.sh videos/<kategori>/<folder> NN-Tajuk-60fps.mp4` |
| Semak teks platform | `node tools/semak_social.mjs videos/<kategori>/<folder>` |

Selepas `npm run preview`, buka `http://localhost:8780/videos/<kategori>/<folder>/scene/index.html`.

Stickman Cream Paper dan Sains Senget dirender dengan enjin sendiri; lihat `KONSEP.md` masing-masing.

## Struktur repo

```text
.claude/skills/zomeo-video/   skill: peraturan, templat dan konsep
  SKILL.md                    aliran kerja penuh
  gaya-bahasa.md              peraturan bahasa untuk skrip
  konsep/                     satu folder setiap gaya visual
tools/                        preview, frame, thumbnail, render dan semakan
assets/                       model dan bahan 3D yang dikongsi
style-test/                   contoh teknikal setiap konsep
videos/                       video anda (dicipta semasa digunakan)
```

Folder `videos/` diabaikan oleh git, jadi video anda kekal dalam komputer sendiri. **Buat sandaran berasingan**, kerana ia tidak dimuat naik ke GitHub.

Nama channel disimpan dalam `jenama.json` dan suara pilihan dalam `suara.json`, di akar repo. Claude mengisinya selepas anda menjawab. Untuk menyimpan peraturan sendiri, cipta `CLAUDE.local.md`. Git mengabaikan ketiga-tiganya.

## Masalah biasa

| Masalah | Penyelesaian |
|---|---|
| `python` tidak dijumpai di Mac | Jalankan `source .venv/bin/activate` |
| `bash` tidak dijumpai di Windows | Gunakan Git Bash, bukan PowerShell |
| Komputer perlahan semasa render | Kurangkan pelayar serentak: `ZOMEO_JOBS=3 bash tools/render_lock.sh …` |
| `WebGL2 headless` gagal | Cuba `ZOMEO_ANGLE=swiftshader npm run semak` (lebih perlahan) |
| Pelayar yang salah digunakan | Tetapkan `ZOMEO_BROWSER` kepada laluan penuh Chrome atau Edge |
| Render menunggu tanpa henti | Pastikan tiada render lain berjalan, kemudian padam folder `tools/.renderlock` |

## Menyumbang

- Untuk menambah gaya visual, ikut panduan [Tambah konsep](.claude/skills/zomeo-video/konsep/README.md#tambah-konsep).
- Kod mesti berjalan di Windows dan Mac, tanpa laluan tetap.
- Jangan masukkan video, skrip siap, bahan orang lain atau kunci API.
- Jalankan `npm run semak` dan `npm run semak:skill` sebelum menghantar perubahan.

## Lesen

Repo ini belum mempunyai lesen sumber terbuka. Hubungi pemilik repo sebelum mengedarkan semula kodnya.

Sebahagian kod gerakan Sketsa Lidi disesuaikan daripada projek berlesen MIT; lihat [notis pihak ketiga](.claude/skills/zomeo-video/konsep/sketsa-lidi/enjin/LESEN-PIHAK-KETIGA.md).
