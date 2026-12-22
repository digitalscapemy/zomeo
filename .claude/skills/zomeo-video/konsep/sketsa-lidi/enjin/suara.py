"""Suara Sketsa Lidi: assets/vo/mentah/cN.mp3 -> assets/vo/cN.mp3 + scene/scribe/cN.json

Guna:  tools/.venv/Scripts/python <enjin>/suara.py <folder video>      (Mac: tools/.venv/bin/python)
Pangkas senyap awal/akhir, samakan kuat suara, dengar semula dengan whisper, padankan dengan `kata` dalam sketsa.js.
Pilihan setiap klip dalam assets/vo/suara.json:
  {"c1": {"telefon": true}, "c4": {"mula": 1.04, "buang": [[1.75, 2.1]]}}
  "bunyi": {"jerit": {"mula": 0.04, "akhir": 0.92, "db": -13}}   kesan bunyi: mentah/jerit.mp3 -> jerit.mp3, dipotong + dilaras ke db
            tambahan: "fail" = guna fail mentah lain, "dinding": true = malap di sebalik dinding, "pudar" = saat pudar di hujung
  telefon = bunyi melalui telefon; mula/akhir = potong pada saat itu (fail mentah); buang = keluarkan selang (fail mentah).
"""
import array, json, math, os, re, subprocess, sys
from faster_whisper import WhisperModel

HZ, N = 48000, 480            # petak 10 ms
SASARAN, PUNCAK = -16.0, 0.8  # dBFS RMS bahagian bersuara; had puncak
V = sys.argv[1]
VO, SC = os.path.join(V, 'assets/vo'), os.path.join(V, 'scene/scribe')
os.makedirs(SC, exist_ok=True)
cfg_f = os.path.join(VO, 'suara.json')
cfg = json.load(open(cfg_f, encoding='utf-8')) if os.path.exists(cfg_f) else {}
kata = re.findall(r"\bkata:\s*'((?:[^'\\]|\\.)*)'", open(os.path.join(V, 'scene/sketsa.js'), encoding='utf-8').read())
bersih = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
model = WhisperModel('small', device='cpu', compute_type='int8')
gagal = 0

def pcm(cmd, data=None):
    a = array.array('h'); a.frombytes(subprocess.run(['ffmpeg', '-v', 'error', *cmd], input=data, stdout=subprocess.PIPE, check=True).stdout); return a
def aras(a):
    return [20 * math.log10(max(1, math.sqrt(sum(x * x for x in a[i:i + N]) / N)) / 32768) for i in range(0, len(a) - N, N)]

for nama, o in cfg.get('bunyi', {}).items():
    a = pcm(['-i', os.path.join(VO, 'mentah', o.get('fail', nama) + '.mp3'), *(['-af', 'lowpass=f=420:p=2,lowpass=f=420:p=2'] if o.get('dinding') else []), '-ac', '1', '-ar', str(HZ), '-f', 's16le', '-'])
    a = a[int(o.get('mula', 0) * HZ):int(o.get('akhir', 1e4) * HZ)]; d = aras(a); d = [v for v in d if v > max(d) - 20]; lama = len(a) / HZ
    kuat = o.get('db', -16) - 10 * math.log10(sum(10 ** (v / 10) for v in d) / len(d)); pd = o.get('pudar', .08)
    pcm(['-y', '-f', 's16le', '-ar', str(HZ), '-ac', '1', '-i', '-', '-af', f'volume={kuat:.2f}dB,alimiter=limit=0.7:level=false:latency=1,afade=t=in:d=0.008,afade=t=out:st={lama - pd:.3f}:d={pd}', '-ar', '44100', '-b:a', '192k', os.path.join(VO, nama + '.mp3')], a.tobytes())
    print(nama, f'{lama:.2f}s', f'{kuat:+.1f}dB')

for n, ayat in enumerate(kata, 1):
    k, o = f'c{n}', cfg.get(f'c{n}', {})
    a = pcm(['-i', os.path.join(VO, 'mentah', k + '.mp3'), '-ac', '1', '-ar', str(HZ), '-f', 's16le', '-'])
    potong = [(0, o.get('mula', 0)), *map(tuple, o.get('buang', []))] + ([(o['akhir'], 1e9)] if 'akhir' in o else [])
    for x, y in sorted(potong, reverse=True): del a[int(x * HZ):int(min(y * HZ, len(a)))]
    d = aras(a); had = max(d) - 32
    suara = [i for i, v in enumerate(d) if v > had]
    a = a[max(0, suara[0] - 4) * N:(suara[-1] + 9) * N]
    if o.get('telefon'):
        a = pcm(['-f', 's16le', '-ar', str(HZ), '-ac', '1', '-i', '-', '-af', 'highpass=f=380:p=2,highpass=f=380:p=2,lowpass=f=3200:p=2,lowpass=f=3200:p=2', '-f', 's16le', '-'], a.tobytes())
    d = [v for v in aras(a) if v > max(aras(a)) - 25]
    kuat = SASARAN - 10 * math.log10(sum(10 ** (v / 10) for v in d) / len(d))
    keluar = os.path.join(VO, k + '.mp3')
    pcm(['-y', '-f', 's16le', '-ar', str(HZ), '-ac', '1', '-i', '-', '-af', f'volume={kuat:.2f}dB,alimiter=limit={PUNCAK}:level=false:latency=1', '-ar', '44100', '-b:a', '192k', keluar], a.tobytes())
    seg, _ = model.transcribe(keluar, language='ms', word_timestamps=True, beam_size=5)
    w = [x for s in seg for x in s.words]
    mahu = ayat.split(); lama = len(a) / HZ
    sama = [bersih(x.word) for x in w] == [bersih(x) for x in mahu]
    gagal += not sama
    print(k, f'{lama:.2f}s', f'{kuat:+.1f}dB', 'tepat' if sama else 'SEMAK: dengar "' + ' '.join(x.word.strip() for x in w) + f'", skrip "{ayat}"')
    if not sama: continue
    out = [{'text': t, 'type': 'word', 'start': round(float(x.start), 3), 'end': round(float(x.end), 3)} for t, x in zip(mahu, w)]
    out[0]['start'] = min(out[0]['start'], .04)
    json.dump({'words': out}, open(os.path.join(SC, k + '.json'), 'w', encoding='utf-8'), ensure_ascii=False)
sys.exit(1 if gagal else 0)
