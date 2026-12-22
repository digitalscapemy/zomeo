#!/bin/bash
# usage: swapclip.sh <videofolder> <cN> <audio_url> <scribe_words_url> <gen_id>
set -e
# $1 = kategori/folder, cth haiwan/23-umur-panjang
PY=$(command -v python || command -v python3)
cd "$(dirname "$0")/.."; V="videos/$1"; C=$2
mkdir -p "$V/assets/vo/lama-v2"
mv "$V/assets/vo/$C.mp3" "$V/assets/vo/lama-v2/$C-ia.mp3"
curl -s -o "$V/assets/vo/$C.mp3" "$3"
curl -s -o "$V/scene/scribe/$C.json" "$4"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V/assets/vo/$C.mp3")
echo "$C $5 ($(date +%d\ %b) ganti klip; lama di lama-v2/$C-ia.mp3) $D s" >> "$V/assets/vo/vo-ids.txt"
"$PY" - "$V" "$C" "$D" <<'PY'
import json,sys
V,C,D=sys.argv[1],sys.argv[2],float(sys.argv[3])
T=json.load(open(V+'/scene/timings.json',encoding='utf-8'))
S=json.load(open(V+'/scene/scribe/'+C+'.json',encoding='utf-8'))
S=S['words'] if isinstance(S,dict) else S
ws=[x for x in S if x.get('type','word')=='word']
keys=set(T[C]['words'][0].keys())
T[C]['words']=[dict({'w':x['text'],'t':round(x['start'],3)},**({'e':round(x['end'],3)} if 'e' in keys else {})) for x in ws]
T[C]['dur']=round(D,2)
json.dump(T,open(V+'/scene/timings.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(C,'words',len(ws),'dur',D,'total',round(sum(v['dur'] for v in T.values()),2))
PY
