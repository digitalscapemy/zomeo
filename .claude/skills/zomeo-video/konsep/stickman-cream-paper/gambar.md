# Gambar dengan Codex CLI

Codex CLI ada penjana gambar terbina (log masuk ChatGPT, tiada API key). Rancang ikut storyboard: biasanya 8–10 orang lidi (satu fail setiap satu) dan 8–12 ikon (4 dalam satu grid, jimat panggilan). ±35 saat setiap gambar.

## Arahan gaya (salin tepat supaya semua gambar nampak satu keluarga)

LINE:
> Style: hand-drawn black ink line-art stick figure cartoon, thin slightly wobbly uniform strokes, big round head, two small dot eyes, a few tufts of hair, tiny motion ticks, NO colour, NO shading, NO text anywhere. Pure white #FFFFFF background, nothing else in frame, whole subject visible with 8% margin.

ICON:
> Style: flat vector clip-art sticker, clean dark outline, bright simple colours, soft two-tone shading, no drop shadow, NO text except what is specified. One image with exactly 4 separate objects in a 2x2 grid, each centred in its own quadrant with wide empty space between them. Background is solid flat pure magenta #FF00FF everywhere (no gradient); never use magenta or pink in the objects. Paper money is generic green play-money with a simple coin circle, never a copy of any real banknote.

Duit kertas mesti generik: jangan tiru wang ringgit sebenar. Tiada logo jenama. Tulisan (RM89, GAJI) dibuat oleh render.py, bukan dalam gambar, supaya ejaan tepat.

## Jalankan (Bash, 3–4 kerja serentak)

```bash
cd "<projek>/aset/mentah"
command -v timeout >/dev/null || timeout(){ shift; "$@"; }   # Mac tiada timeout
run(){ n=$1; shift; timeout 580 codex exec --skip-git-repo-check -s workspace-write -C "$(pwd -W 2>/dev/null || pwd)" \
 "Use your built-in image generation tool to make the images below, one generation call per image, then copy each result into the current folder with the exact file name. Do not draw them with code, do not edit them afterwards, do not create other files. $*" \
 > ../log_$n.txt 2>&1 < /dev/null; }
run a "$LINE Images (square 1024x1024): garis-gembira.png = ... garis-kosong.png = ..." &
run b "$ICON Images (square 1024x1024): ikon-1.png = top-left: ...; top-right: ...; bottom-left: ...; bottom-right: ..." &
wait
```

- Jalankan di latar belakang dan **kekalkan `wait`**. Tanpa `wait` tugas dilapor tamat sedangkan Codex masih berjalan, lalu mudah terjalan dua kali.
- Petik semua laluan; nama folder user Windows boleh ada ruang.
- Gambar asal juga ada dalam `~/.codex/generated_images/` jika salinan gagal.

## Jadikan stiker

```bash
python ".claude/skills/zomeo-video/konsep/stickman-cream-paper/scripts/siap_aset.py" <projek>/aset/mentah <projek>/aset --nama ikon-1=buku,duit,rumah,bil
```
Nama fail menentukan cara potong: `garis-*` (atas putih) dan `ikon-*` (grid atas magenta). Tengok lembar semak selepas itu: ikon terpotong bermakna Codex melanggar garisan grid; jana semula grid itu sahaja.

## Idea gambar ikut makna
gembira + duit | dompet kosong terbalik | duit bersayap terbang | mendaki bukit bil | roda hamster (kitaran) | bola besi (hutang) | persimpangan (pilihan) | mentol (idea) | balang syiling (simpanan) | tali boneka (dikawal) | tangga graf (naik) | magnet (tarik pelanggan)
