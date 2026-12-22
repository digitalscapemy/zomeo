#!/bin/bash
# Semak MP4 dengan cepat (cari terus ke setiap saat, 6 serentak, bukan nyahkod penuh):
#   bash tools/check_mp4.sh <fail.mp4> <keluaran.jpg> <saat> <saat> ...
f="$1"; o="$2"; shift 2; d=$(mktemp -d); i=100
ffprobe -v error -select_streams v -show_entries stream=width,height,avg_frame_rate:format=duration,size -of csv=p=0 "$f"
ffmpeg -nostdin -i "$f" -vn -af volumedetect -f null - 2>&1 | grep -o 'max_volume.*' &
for t in "$@"; do ffmpeg -nostdin -y -loglevel error -threads 2 -ss $t -i "$f" -frames:v 1 -vf scale=200:-1 "$d/$i.png" & i=$((i+1)); [ $((i%6)) = 0 ] && wait; done; wait
ffmpeg -nostdin -y -loglevel error -start_number 100 -i "$d/%d.png" -vf "tile=10x$(( ($#+9)/10 ))" -frames:v 1 "$o"; rm -r "$d"
