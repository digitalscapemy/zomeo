# Gambar dengan Codex CLI

Dunia dan Mat Uji dibina dengan kod. Codex hanya untuk permukaan rata yang sukar dibina: poster, label botol, papan menu, peta, corak kain, pemandangan jauh di luar tingkap. Jangan jana watak atau babak penuh.

```bash
mkdir -p videos/<slug-channel>/<folder>/gambar && cd videos/<slug-channel>/<folder>/gambar
command -v timeout >/dev/null || timeout(){ shift; "$@"; }   # Mac tiada timeout
timeout 560 codex exec --skip-git-repo-check -s workspace-write -C "$(pwd -W 2>/dev/null || pwd)" "Use your built-in image generation tool to make the image below with one generation call, then copy the result into the current folder with the exact file name. Do not draw it with code, do not create other files. File: <nama>.png. Flat front-on artwork filling the whole frame edge to edge, no perspective, no shadow, no mock-up, no real brands or logos, no people. <penerangan>" < /dev/null
```
- Minta nisbah yang sama dengan benda itu. Tulisan pendek sahaja, eja huruf demi huruf, dan semak ejaannya; tulisan penting guna `teks()`.
- Warna konsep: teal `#1B7F86`, merah `#D8322A`, krim `#F3E7CF`, kuning `#FFD91F`, pic `#F6B48F`.
- Letak dalam scene: `s.gambar('<nama>.png', lebar, pos, putar)`. ±1–2 minit setiap gambar.
