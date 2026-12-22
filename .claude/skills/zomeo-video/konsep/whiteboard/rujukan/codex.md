# Kepala watak baharu dengan Codex CLI

Perlu hanya jika Adam dan Sara tidak sesuai (cth nenek, budak sekolah). Satu gambar = satu watak dengan 4 rupa, supaya wajahnya konsisten. ±1 minit. Mesti watak asal; bukan orang sebenar atau kartun sedia ada.

```bash
mkdir -p "<folder kerja>" && cd "<folder kerja>"
ST='Style: friendly flat 2D cartoon HEAD ONLY (no neck, no body, no hands), front view, big rounded head shape, simple large oval eyes with one white highlight, thick simple eyebrows, tiny nose, clean even dark-brown outline with a second thin off-white chalk outline around the whole silhouette, two-tone soft shading, no text. One square 1024x1024 image with exactly 4 heads of the SAME character in a 2x2 grid, each centred in its own quadrant, same size and same design, wide empty space between them, only the facial expression changes: top-left = calm small smile; top-right = worried (brows up in the middle, small wavy mouth); bottom-left = surprised (wide eyes, small round open mouth); bottom-right = happy (closed smiling eyes, open smile). Background is solid flat pure magenta #FF00FF everywhere, never use magenta, purple or pink in the character. Original character design, not resembling any existing brand or cartoon.'
command -v timeout >/dev/null || timeout(){ shift; "$@"; }   # Mac tiada timeout
timeout 560 codex exec --skip-git-repo-check -s workspace-write -C "$(pwd -W 2>/dev/null || pwd)" "Use your built-in image generation tool to make the image below with one generation call, then copy the result into the current folder with the exact file name. Do not draw it with code, do not edit it afterwards, do not create other files. $ST File: <nama>.png. Character: <umur, kulit, rambut / tudung, ciri>." < /dev/null
python <akar repo>/.claude/skills/zomeo-video/konsep/whiteboard/skrip/potong_kepala.py <nama>.png
```
Lihat hasil potongan, kemudian tambah nama dalam `watak: [...]`.
Prompt yang menghasilkan Adam: "Malaysian man about 30, warm tan skin, short neat black side-parted hair, clean shaven, slightly square jaw". Sara: "Malaysian woman about 30, warm tan skin, wearing a simple mustard-yellow hijab (tudung) that frames the face neatly".
