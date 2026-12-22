"""Kemaskan kesan bunyi: buang senyap di depan, puncak -3 dB, pudar 60 ms di hujung. bunyi/mentah/*.mp3 -> bunyi/*.mp3.
Guna: python <enjin>/bunyi.py <folder> [nama=saat ...]     (nama=2.1 = potong pada 2.1 s)"""
import glob, os, re, subprocess, sys
d = os.path.join(sys.argv[1], 'bunyi'); had = dict(x.split('=') for x in sys.argv[2:])
ff = lambda *a: subprocess.run(['ffmpeg', '-hide_banner', '-y', *a], capture_output=True, text=True, encoding='utf-8', errors='replace', check=True).stderr
for f in sorted(glob.glob(os.path.join(d, 'mentah', '*.mp3'))):
    n = os.path.basename(f)[:-4]; puncak = float(re.search(r'max_volume: (\S+)', ff('-i', f, '-af', 'volumedetect', '-f', 'null', '-'))[1])
    p = f'volume={-3 - puncak}dB,silenceremove=start_periods=1:start_threshold=-38dB' + (f',atrim=0:{had[n]}' if n in had else '')
    ff('-i', f, '-af', p + ',areverse,afade=t=in:d=0.06,areverse', '-ar', '44100', '-b:a', '192k', os.path.join(d, n + '.mp3')); print(f'{n}: puncak asal {puncak} dB')
