"""Suara Sains Senget: vo/mentah.mp3 (satu penjanaan penuh) -> vo/vo.mp3 + vo/masa.json

Guna:  tools/.venv/Scripts/python <enjin>/suara.py <folder> [--senyap 0.13] [--laju 1.0]
Senyap yang lebih panjang dipendekkan, aras disamakan, kemudian didengar semula dan dipadankan dengan skrip.json.
"""
import array, difflib, json, math, os, re, subprocess, sys
from faster_whisper import WhisperModel

V = sys.argv[1]; pil = lambda k, d: float(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
SENYAP, LAJU, HZ, N = pil('--senyap', .13), pil('--laju', 1.0), 48000, 480
bersih = lambda s: re.sub(r'[^a-z0-9]', '', s.lower()); VO = os.path.join(V, 'vo')


def pcm(cmd, data=None):
    a = array.array('h'); a.frombytes(subprocess.run(['ffmpeg', '-v', 'error', *cmd], input=data, stdout=subprocess.PIPE, check=True).stdout); return a


a = pcm(['-i', os.path.join(VO, 'mentah.mp3'), '-af', f'atempo={LAJU}', '-ac', '1', '-ar', str(HZ), '-f', 's16le', '-'])
aras = [20 * math.log10(max(1, math.sqrt(sum(x * x for x in a[i:i + N]) / N)) / 32768) for i in range(0, len(a) - N, N)]
had = max(aras) - 34; ada = [v > had for v in aras]; mula, tamat = ada.index(True), len(ada) - ada[::-1].index(True)
out, i, simpan = array.array('h'), max(0, mula - 4), int(SENYAP * 100)
while i < min(len(ada), tamat + 8):
    j = i
    while j < tamat and not ada[j]: j += 1
    if j - i > simpan and i > mula: out.extend(a[i * N:(i + simpan // 2) * N]); i = j - (simpan - simpan // 2)      # buang tengah senyap
    j = max(j, i + 1); out.extend(a[i * N:j * N]); i = j
kuat = [v for v in aras if v > max(aras) - 25]; db = -16 - 10 * math.log10(sum(10 ** (v / 10) for v in kuat) / len(kuat))
keluar = os.path.join(VO, 'vo.mp3')
pcm(['-y', '-f', 's16le', '-ar', str(HZ), '-ac', '1', '-i', '-', '-af', f'volume={db:.2f}dB,alimiter=limit=0.8:level=false:latency=1', '-ar', '44100', '-b:a', '192k', keluar], out.tobytes())

klip = json.load(open(os.path.join(V, 'skrip.json'), encoding='utf-8'))['klip']; mahu = [(k, w) for k, s in klip.items() for w in s.split()]
seg, _ = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8').transcribe(keluar, language='ms', word_timestamps=True, beam_size=5)
w = [x for s in seg for x in s.words]; masa = [None] * len(mahu)
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, [bersih(x[1]) for x in mahu], [bersih(x.word) for x in w], autojunk=False).get_opcodes():
    if op == 'equal':
        for p, q in zip(range(i1, i2), range(j1, j2)): masa[p] = [float(w[q].start), float(w[q].end)]
    else:
        print('SEMAK: skrip "' + ' '.join(x[1] for x in mahu[i1:i2]) + '", dengar "' + ' '.join(x.word.strip() for x in w[j1:j2]) + '"')
        if i1 == i2: continue
        t0 = float(w[j1].start) if j1 < j2 else (float(w[j1 - 1].end) if j1 else 0); t1 = float(w[j2 - 1].end) if j1 < j2 else (float(w[j1].start) if j1 < len(w) else len(out) / HZ)
        L = sum(len(x[1]) for x in mahu[i1:i2]); t = t0                                  # kongsi masa ikut panjang perkataan
        for p in range(i1, i2): u = (t1 - t0) * len(mahu[p][1]) / L; masa[p] = [t, t + u]; t += u
hasil = {}
for (k, x), (m, n) in zip(mahu, masa): hasil.setdefault(k, []).append([x, round(m, 3), round(n, 3)])
json.dump(hasil, open(os.path.join(VO, 'masa.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(f'{len(out) / HZ:.2f}s (mentah {len(a) / HZ:.2f}s), {len(mahu) / (len(out) / HZ) * 60:.0f} perkataan seminit, {db:+.1f} dB')
