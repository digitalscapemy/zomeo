# Latar dan benda dengan Codex CLI

Watak, muka, tangan dan pakaian dilukis oleh enjin; **jangan jana watak**. Codex hanya untuk latar (biasanya satu) dan benda yang tiada dalam enjin. ±1–2 minit setiap gambar; jalankan di latar belakang.

```bash
mkdir -p "<folder kerja>" && cd "<folder kerja>"
command -v timeout >/dev/null || timeout(){ shift; "$@"; }   # Mac tiada timeout
BG='Portrait 1024x1536. Style: clean 2D adult-animation background, thin dark outlines, soft painted shading, gentle light, medium detail, colours slightly muted so that characters placed on top stand out. EMPTY scene: no people, no animals, no text, no letters, no logos.'
timeout 560 codex exec --skip-git-repo-check -s workspace-write -C "$(pwd -W 2>/dev/null || pwd)" "Use your built-in image generation tool to make the image below with one generation call, then copy the result into the current folder with the exact file name. Do not draw it with code, do not edit it afterwards, do not create other files. File: <nama>.png. $BG Scene: <tempat + susunan>." < /dev/null
```

Susunan mesti ditulis dengan **peratus**, supaya watak ada tempat berdiri:
- `straight-on eye-level view`; lantai kosong mengisi 25–30% bawah.
- Perabot penting di kiri atau kanan, tepi atasnya pada ±60% tinggi (tempat duduk: watak `duduk` pada y ±740).
- Kipas, lampu atau papan boleh di atas, tetapi jangan yang penting: tajuk duduk pada 8–14%.
- Beri butiran Malaysia (lantai jubin, tingkap nako, kerusi plastik).

Contoh yang menjadi (`style-test/sketsa-lidi/scene/latar/bilik.png`): "a simple Malaysian terrace-house bedroom late in the morning… Left half: a single bed seen from the side, mattress top edge at about 62 percent of the image height… Right third: an open wooden door showing a bright hallway…"

**Kaunter atau meja di hadapan watak:** jana latar tanpa kaunter, kemudian kaunter sahaja atas magenta `#FF00FF` pada kanvas sama saiz; buang magenta dan guna sebagai `depan`. **Benda di tangan:** satu objek atas magenta, buang latar, daftar dalam `gambar`.
