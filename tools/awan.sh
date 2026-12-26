#!/bin/bash
# Render satu kategori dalam cloud (Linux tanpa GPU), semak, dan simpan setiap yang siap ke Cloudflare R2. Selamat dijalankan semula:
# video yang sudah ada dalam bucket dilangkau, jadi giliran sambung sendiri selepas terputus.
#   R2_AKAUN=<id akaun> R2_BUCKET=<bucket> bash tools/awan.sh videos/<kategori> [NN NN ...]
# Kredensial: proksi cloud memasukkannya untuk api.cloudflare.com, atau tetapkan CLOUDFLARE_API_TOKEN. Folder R2 = nama folder kategori.
# Nama fail: NN-Tajuk-60fps.mp4 (ikut folder); nama khas dalam videos/<kategori>/_render/nama.txt: "30 30-AI".
cd "$(dirname "$0")/.." || exit 1
K=${1%/}; shift; [ -d "$K" ] || { echo "tiada $K"; exit 1; }; : "${R2_AKAUN:?}" "${R2_BUCKET:?}"
P=$(basename "$K"); L=$K/_render; mkdir -p "$L"; export ZOMEO_JOBS=${ZOMEO_JOBS:-$(nproc)} LP_NUM_THREADS=1
exec 9>/tmp/zomeo-awan.lock; flock -n 9 || { echo "giliran sudah berjalan"; exit 0; }
rmdir tools/.renderlock 2>/dev/null
API=https://api.cloudflare.com/client/v4/accounts/$R2_AKAUN/r2/buckets/$R2_BUCKET/objects
cf() { curl -sS --retry 5 --retry-all-errors --retry-delay 10 ${CLOUDFLARE_API_TOKEN:+-H "Authorization: Bearer $CLOUDFLARE_API_TOKEN"} "$@"; }
# saiz dan etag objek dalam R2 (kosong jika tiada; "RALAT" jika senarai gagal dibaca)
r2() { cf "$API?prefix=$1&per_page=100" | python3 -c '
import json,sys
try: d=json.load(sys.stdin); assert d["success"]
except Exception: print("RALAT"); sys.exit()
for o in d["result"] or []:
    if o["key"]==sys.argv[1]: print(o["size"],o["etag"])' "$1"; }
tulis() { echo "$(TZ=Asia/Kuala_Lumpur date '+%d/%m %H:%M') $*" | tee -a "$L/giliran.log"; }
[ $# -gt 0 ] && N=("$@") || N=($(ls -d "$K"/[0-9]*-*/ | xargs -n1 basename | grep -oE '^[0-9]+'))
tulis "MULA ${#N[@]} video"
for n in "${N[@]}"; do
  d=$(ls -d "$K/$n"-*/ 2>/dev/null | head -1); d=${d%/}; [ -n "$d" ] || { tulis "GAGAL $n: tiada folder"; continue; }
  t=$(awk -v n="$n" '$1==n{print $2}' "$L/nama.txt" 2>/dev/null); [ -n "$t" ] || t=$(basename "$d" | sed -E 's/-([a-z])/-\U\1/g')
  f=$t-60fps.mp4; k=$P/$f; x=$(r2 "$k"); [ "$x" = RALAT ] && { sleep 60; x=$(r2 "$k"); }
  [ "$x" = RALAT ] && { tulis "GAGAL $n: R2 tidak dapat dibaca"; continue; }
  [ -n "$x" ] && { tulis "LANGKAU $f (sudah ada)"; continue; }
  s=$(date +%s); o=$d/export/$f; A=.claude/skills/zomeo-video/konsep/toon-3d/enjin/semak-teks.mjs
  z=-; grep -q toon-3d/enjin/zon-teks "$d/scene/index.html" && { timeout 900 node $A "$d" > "$L/$n-teks.txt" 2>&1; z=$(grep -oE '^(LULUS\*?|GAGAL)' "$L/$n-teks.txt" | head -1); }
  if ! [ -s "$o" ]; then
    rm -f "$L/$n.log"; for c in 1 2; do rm -rf "$d/export/_parts" "$d/export/_baru.mp4"; timeout 14400 bash tools/render_lock.sh "$d" _baru.mp4 --pecah 4 >> "$L/$n.log" 2>&1 && break; pkill -f "tools/render.mjs $d --worker"; sleep 3; rmdir tools/.renderlock 2>/dev/null; done
    b=$d/export/_baru.mp4; vol() { ffmpeg -nostdin -i "$1" -vn -af volumedetect -f null - 2>&1 | grep -oE 'max_volume: [-0-9.]+' | grep -oE '[-0-9.]+$'; }
    i=$(ffprobe -v error -select_streams v -show_entries stream=width,height,avg_frame_rate,nb_frames -of csv=p=0 "$b" 2>/dev/null); q=$(grep -aoE '^[0-9]+ frame,' "$L/$n.log" | tail -1 | grep -oE '[0-9]+'); a=$(vol "$b")
    if awk -v a="$a" 'BEGIN{exit !(a!="" && a>-0.3)}' && [ -f idea/alat/${P}_bunyi.mjs ]; then node idea/alat/${P}_bunyi.mjs "$d" export/_baru.mp4 >> "$L/$n.log" 2>&1 && mv "$d/export/_baru-bunyi.mp4" "$b"; a=$(vol "$b"); fi   # puncak 0 dB: campur semula dengan penghad
    awk -v i="$i" -v q="$q" -v a="$a" 'BEGIN{split(i,p,","); d=q-p[4]; if(d<0)d=-d; exit !(index(i,"1080,1920,60/1,")==1 && q>0 && d<=6 && a!="" && a>-20)}' || { tulis "GAGAL $n: semakan video ($i; jangka $q frame; bunyi ${a:-tiada} dB) $(tail -1 "$L/$n.log" | cut -c1-120)"; continue; }
    T=$(awk -v q="$q" 'BEGIN{print q/60}'); bash tools/check_mp4.sh "$b" "$L/$n.jpg" $(awk -v T="$T" 'BEGIN{for(k=0;k<10;k++)printf "%.2f ",0.05+k*(T-1)/9}') >/dev/null 2>&1
    mv "$b" "$o"
  fi
  m=$(( ($(date +%s)-s)/60 )); u=$o
  [ "$(stat -c %s "$o")" -gt 290000000 ] && { u=$d/export/_muat.mp4; ffmpeg -nostdin -y -loglevel error -i "$o" -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -g 120 -c:a copy -movflags +faststart "$u"; }   # had muat naik API: 300 MB
  g=$(ls "$d"/export/thumbnail.{png,jpg} 2>/dev/null | head -1)   # thumbnail sebenar: nama sama dengan video, supaya halaman preview memaparkannya
  [ -n "$g" ] && ffmpeg -nostdin -y -loglevel error -i "$g" -q:v 2 "$d/export/_muka.jpg" && cf -o /dev/null -X PUT -H 'Content-Type: image/jpeg' -T "$d/export/_muka.jpg" "$API/${k%.mp4}.jpg"
  z2=$(stat -c %s "$u"); h=$(md5sum "$u" | cut -d' ' -f1); ok=
  for c in 1 2 3; do cf -o /dev/null -X PUT -H 'Content-Type: video/mp4' -T "$u" "$API/$k"; x=$(r2 "$k"); [ "$x" = "$z2 $h" ] && { ok=1; break; }; sleep 20; done
  [ -n "$ok" ] || { tulis "GAGAL $n: muat naik R2 tidak sepadan ($x; jangka $z2 $h)"; continue; }
  tulis "SIAP $f $m minit, $((z2/1000000)) MB, teks $z, ralat page $(grep -aciE 'ralat page|console:' "$L/$n.log")"; rm -f "$o" "$d/export/_muat.mp4"
done
tulis TAMAT
