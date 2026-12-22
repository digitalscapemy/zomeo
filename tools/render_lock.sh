#!/bin/bash
# Render satu video dengan giliran (satu render pada satu masa dalam PC ini):
# ZOMEO_JOBS=3 untuk komputer yang lebih kecil (lalai 6 pelayar serentak)
#   bash tools/render_lock.sh videos/<kategori>/<folder> NN-Tajuk-60fps.mp4 [pilihan render.mjs lain]
set -e
cd "$(dirname "$0")/.."
[ $# -ge 2 ] || { echo "guna: bash tools/render_lock.sh videos/<kategori>/<folder> NN-Tajuk-60fps.mp4"; exit 1; }
v="$1"; o="$2"; shift 2
[ -f "$v/scene/index.html" ] || { echo "tiada $v/scene/index.html"; exit 1; }
until mkdir tools/.renderlock 2>/dev/null; do echo "menunggu render lain..."; sleep 20; done
trap 'rmdir tools/.renderlock' EXIT
node tools/render.mjs "$v" --fps 60 --jobs "${ZOMEO_JOBS:-6}" --out "export/$o" "$@"
node tools/semak_social.mjs "$v" || echo "PERINGATAN: lengkapkan social.md sebelum lapor siap (Facebook, Instagram, TikTok, YouTube)."
