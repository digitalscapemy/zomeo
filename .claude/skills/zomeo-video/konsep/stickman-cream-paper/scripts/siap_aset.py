#!/usr/bin/env python
"""Tukar gambar mentah Codex jadi stiker lut sinar.

  python siap_aset.py mentah/ aset/ [--nama ikon-1=buku,duit,rumah,bil ...]

garis-*.png : lukisan hitam atas putih -> dakwat hitam, latar lut sinar
ikon-*.png  : grid 2x2 atas magenta    -> 4 stiker berasingan (kiri-atas, kanan-atas, kiri-bawah, kanan-bawah)
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter


def garis(im):
    g = np.asarray(im.convert("L"), float)
    a = np.clip((235 - g) / 175, 0, 1)
    out = np.zeros((*g.shape, 4), "uint8"); out[..., :3] = 14; out[..., 3] = (a * 255).astype("uint8")
    return Image.fromarray(out, "RGBA")


def ikon(im):
    p = np.asarray(im.convert("RGB"), float)
    # Magenta = merah dan biru sama-sama jauh lebih tinggi daripada hijau.
    lebih = np.minimum(p[..., 0], p[..., 2]) - p[..., 1]
    a = 1 - np.clip((lebih - 40) / 150, 0, 1)
    q = p.copy(); tumpah = np.clip(lebih, 0, None)[..., None] * np.array([1, 0, 1])
    q = np.where((a < 0.999)[..., None], q - tumpah, q)
    al = Image.fromarray((a * 255).astype("uint8")).filter(ImageFilter.MinFilter(3))
    r = Image.fromarray(q.clip(0, 255).astype("uint8"), "RGB").convert("RGBA"); r.putalpha(al)
    return r


def potong(im):
    b = im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
    return im.crop(b) if b else None


if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("mentah"); a.add_argument("aset"); a.add_argument("--nama", nargs="*", default=[]); a = a.parse_args()
    nama = dict((x.split("=")[0], x.split("=")[1].split(",")) for x in a.nama)
    out = Path(a.aset); out.mkdir(parents=True, exist_ok=True)
    for f in sorted(Path(a.mentah).glob("*.png")):
        im = Image.open(f)
        if f.stem.startswith("garis-"):
            hasil = {f.stem: potong(garis(im))}
        elif f.stem.startswith("ikon-"):
            w, h = im.width // 2, im.height // 2; k = ikon(im)
            n = nama.get(f.stem, [f"{f.stem}-{i}" for i in "abcd"])
            hasil = {n[i]: potong(k.crop((i % 2 * w, i // 2 * h, i % 2 * w + w, i // 2 * h + h))) for i in range(4)}
        else:
            continue
        for n, g in hasil.items():
            if g is None: print("KOSONG:", n, "dari", f.name); continue
            g.save(out / f"{n}.png"); print(n, g.size)
