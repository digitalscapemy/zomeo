"""Timing perkataan untuk caption + anchor babak (faster-whisper).

  tools/.venv/Scripts/python tools/timing.py videos/<folder>            → semua klip
  tools/.venv/Scripts/python tools/timing.py videos/<folder> c2,c3      → klip tertentu sahaja (gabung ke timings.json sedia ada)

Baca skrip dari vo.md (baris "> ..." bawah setiap "## cN"), audio dari assets/vo/cN.mp3,
tulis scene/timings.json: { "cN": { "dur": saat, "words": [ { "w": perkataan skrip, "t": saat } ] } }.
Perkataan skrip dipadankan ke masa whisper ikut kedudukan nisbah (ejaan whisper tak dipakai).
Cetak transkrip whisper setiap klip: semak sebutan TTS (cth "Ha" untuk "Hah", "dakwan" untuk "dakwat").
(Mac: guna tools/.venv/bin/python)
Pasang sekali: python -m venv tools/.venv && tools/.venv/Scripts/pip install faster-whisper
"""
import json, os, re, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

vdir = sys.argv[1]
only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
txt = open(os.path.join(vdir, 'vo.md'), encoding='utf-8').read()
clips = {}
for m in re.finditer(r"^## (c\d+)[^\n]*\n((?:> .*\n?)+)", txt, re.M):
    clips[m.group(1)] = " ".join(l[2:].strip() for l in m.group(2).strip().splitlines())
out = os.path.join(vdir, 'scene', 'timings.json')
res = json.load(open(out, encoding='utf-8')) if only and os.path.exists(out) else {}
model = WhisperModel('small', device='cpu', compute_type='int8')
for c in (only or list(clips)):
    mp3 = os.path.join(vdir, 'assets', 'vo', f'{c}.mp3')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype=np.float32)
    segs, _ = model.transcribe(a, language='ms', word_timestamps=True)
    ww = [w for s in segs for w in s.words]
    sw = clips[c].split()
    words = [{'w': w, 't': round(ww[min(len(ww) - 1, round(i * (len(ww) - 1) / max(1, len(sw) - 1)))].start, 2)} for i, w in enumerate(sw)]
    res[c] = {'dur': round(len(a) / 16000, 2), 'words': words}
    print(c, len(sw), len(ww), '|', ' '.join(w.word.strip() for w in ww), flush=True)
res = {k: res[k] for k in sorted(res, key=lambda x: int(x[1:]))}
os.makedirs(os.path.dirname(out), exist_ok=True)
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('siap:', out, ' jumlah klip', round(sum(v['dur'] for v in res.values()), 1), 's')
