"""Potong helaian 2x2 kepala watak (latar magenta) kepada 4 PNG lut sinar.
Guna: python potong_kepala.py adam.png [sara.png ...]   -> assets/kepala/<nama>-{tenang,runsing,terkejut,gembira}.png
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

KELUAR = Path(__file__).resolve().parent.parent / 'assets' / 'kepala'
RUPA = ['tenang', 'runsing', 'terkejut', 'gembira']
for f in map(Path, sys.argv[1:]):
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
    h, w = a.shape[:2]
    magenta = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]              # tinggi = latar
    alfa = 1 - np.clip((magenta - 40) / 120, 0, 1)
    t = np.clip(magenta, 0, None) * (magenta > 20)                      # buang limpahan magenta di tepi
    a[..., 0] -= t; a[..., 2] -= t
    rgba = np.dstack([np.clip(a, 0, 255), alfa * 255]).astype(np.uint8)
    kotak = []
    for i in range(4):
        r, c = divmod(i, 2)
        q = rgba[r * h // 2:(r + 1) * h // 2, c * w // 2:(c + 1) * w // 2]
        ys, xs = np.where(q[..., 3] > 128)
        tepi = min(xs.min(), ys.min(), q.shape[1] - 1 - xs.max(), q.shape[0] - 1 - ys.max())
        if tepi < 3: print(f'AMARAN {f.stem}-{RUPA[i]}: kepala menyentuh garisan grid, jana semula')
        kotak.append((q, xs.min(), xs.max(), ys.min(), ys.max()))
    W = max(k[2] - k[1] for k in kotak) + 9; H = max(k[4] - k[3] for k in kotak) + 9   # saiz sama untuk semua rupa
    for (q, x0, x1, y0, y1), n in zip(kotak, RUPA):
        im = Image.new('RGBA', (W, H)); im.paste(Image.fromarray(q[y0:y1 + 1, x0:x1 + 1]), ((W - (x1 - x0)) // 2, H - 4 - (y1 - y0)))
        im.resize((360, round(360 * H / W)), Image.LANCZOS).save(KELUAR / f'{f.stem}-{n}.png', optimize=True)
    print('siap', f.stem, W, H)
