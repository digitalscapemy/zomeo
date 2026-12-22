# Zomeo

Siri video pendek 9:16 dalam Bahasa Melayu: **ilmu & fakta, dalam bentuk cerita.** Repo ini mengandungi skill Claude Code `zomeo-video` dan alat rendernya. Berjalan di **Windows** dan **Mac**.

## Pasang (sekali sahaja)

Perlu: Node 20+, Python 3.10+, ffmpeg, Google Chrome (atau Edge), dan internet (three.js dan fon dimuat dari CDN).

**Windows** (jalankan arahan dalam Git Bash)
```bash
winget install OpenJS.NodeJS.LTS Python.Python.3.12 Gyan.FFmpeg Google.Chrome Git.Git
git clone https://github.com/digitalscapemy/zomeo.git && cd zomeo
npm install
python -m pip install -r requirements.txt
npm run semak
```

**Mac** (Terminal, dengan [Homebrew](https://brew.sh))
```bash
brew install node python ffmpeg git
brew install --cask google-chrome
git clone https://github.com/digitalscapemy/zomeo.git && cd zomeo
npm install
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
npm run semak
```
Di Mac, jalankan `source .venv/bin/activate` setiap kali buka Terminal baharu, supaya `python` dijumpai.

`npm run semak` menyatakan apa yang masih kurang.

## Guna

| Kerja | Arahan |
|---|---|
| Buat video baharu | buka repo dalam Claude Code, taip `/zomeo-video <topik>` |
| Preview | `npm run preview`, buka `http://localhost:8780/videos/<kategori>/<folder>/scene/index.html` |
| Helaian frame | `node tools/still.mjs videos/<kategori>/<folder> 1 5 10 --sheet` |
| Render | `bash tools/render_lock.sh videos/<kategori>/<folder> NN-Tajuk-60fps.mp4` |

Komputer yang lebih kecil: `ZOMEO_JOBS=3 bash tools/render_lock.sh ...`. Hasil render masuk ke `export/` dan tidak disimpan dalam git.

Suara baharu memerlukan akaun ElevenLabs yang disambungkan ke Claude; gambar baharu untuk konsep lukisan memerlukan Codex CLI.

## Untuk pengguna baharu

Skill `zomeo-video` hanya mengajar cara membuat: anda beri topik dan nama channel sendiri, ia menghasilkan video dengan kaedah dan rupa yang sama. Skill tidak mengandungi tajuk siap. Video yang anda buat masuk ke `videos/` dan kekal dalam PC anda (gitignore).

## Konsep

Lihat [senarai konsep](.claude/skills/zomeo-video/konsep/README.md).
