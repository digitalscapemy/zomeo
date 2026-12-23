#!/usr/bin/env python
"""Semak zon selamat (Shorts + Reels + TikTok) tanpa render: teks di luar zon, teks menutup gambar, subtitle bertindih.

  python semak_teks.py <folder video | video.json> [lagi ...] [--ui keluar.jpg]

--ui: helaian frame akhir setiap beat dengan kawasan butang dan description aplikasi ditanda (satu video).
"""
import sys
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
import render as R

Z = R.ZON
HAD = 0.01   # bahagian dakwat teks yang boleh bersentuh gambar


def dakwat(im, kotak):
    """(x0, y0, x1, y1) dakwat sebenar dan topengnya."""
    b = im.getchannel("A").point(lambda v: 255 if v > 90 else 0).getbbox()
    if not b: return None
    a = np.asarray(im.getchannel("A").crop(b)) > 90
    return (kotak[0] + b[0], kotak[1] + b[1], kotak[0] + b[2], kotak[1] + b[3]), a


def tindih(p, q):
    (a, m), (b, n) = p, q
    x0, y0, x1, y1 = max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3])
    if x0 >= x1 or y0 >= y1: return 0
    return int((m[y0 - a[1]:y1 - a[1], x0 - a[0]:x1 - a[0]] & n[y0 - b[1]:y1 - b[1], x0 - b[0]:x1 - b[0]]).sum())


def luar(k):
    x0, y0, x1, y1 = k
    return y0 < Z["atas"] or y1 > Z["bawah"] or x0 < Z["kiri"] or x1 > R.had_kanan(y1)


def rupa(it):
    if it.im is not None: return dakwat(it.im, it.kotak)
    ov = Image.new("RGBA", (R.W, R.H)); it._garis(ov, 1)
    return dakwat(ov, (0, 0))


def periksa(fail):
    fail = Path(fail); fail = fail / "video.json" if fail.is_dir() else fail
    try:
        R.kertas = lambda *_: None      # latar tidak perlu untuk semakan
        v = R.Video(fail)
    except (Exception, SystemExit) as e:
        return str(fail.parent), [f"ralat {e!r}"]
    m = []
    tera = dakwat(v.tera, (0, 0)) if v.tera else None
    if tera and luar(tera[0]): m.append(f"nama channel di luar zon {tera[0]}")
    f0 = lambda w: w.upper() if v.cap == "kata" else w
    for i, b in enumerate(v.beat):
        isi = [(it, rupa(it)) for _, it in b["item"]]
        isi = [(it, r) for it, r in isi if r]
        nama = lambda it: (it.d.get("teks") or it.d.get("src") or it.j).replace("\n", " ")
        for it, r in isi:
            if (it.j in ("teks", "bulat") or it.d.get("tulisan")) and luar(r[0]):
                m.append(f"beat {i}: '{nama(it)}' di luar zon {r[0]}")
            if tera and tindih(tera, r): m.append(f"beat {i}: '{nama(it)}' menindih nama channel")
            if it.j not in ("teks", "bulat"): continue
            for lain, q in isi:
                if lain is it or (lain.j in ("teks", "bulat") and id(lain) < id(it)): continue
                n = tindih(r, q)
                if n > HAD * r[1].sum(): m.append(f"beat {i}: '{nama(it)}' bertindih '{nama(lain)}' ({n / r[1].sum():.0%})")
        if v.cap == "tiada": continue
        for w, a, _ in v.kata:
            if not b["t"] <= a < b["tamat"]: continue
            f, L = v.caption(f0(w))
            x0, y0, x1, y1 = f.getbbox(f0(w), anchor="ls")
            k = (int((R.W - L) / 2), R.CAPTION_Y + y0, int((R.W + L) / 2), R.CAPTION_Y + y1)
            if luar(k) or L > R.CAPTION_LEBAR: m.append(f"beat {i}: subtitle '{w}' di luar zon {k}")
            penuh = np.ones((k[3] - k[1], k[2] - k[0]), bool)
            for it, r in isi:
                if tindih((k, penuh), r): m.append(f"beat {i}: subtitle '{w}' bertindih '{nama(it)}'")
    return str(fail.parent), list(dict.fromkeys(m))


def tanda_ui(im):
    """Anggaran kawasan yang ditutup antara muka aplikasi."""
    ov = Image.new("RGBA", im.size); g = ImageDraw.Draw(ov)
    for k in ((0, 0, R.W, Z["atas"]), (0, Z["bawah"], R.W, R.H), (Z["butang"], Z["butang_dari"], R.W, Z["bawah"])):
        g.rectangle(k, fill=(220, 0, 60, 70))
    return Image.alpha_composite(im.convert("RGBA"), ov).convert("RGB")


def helaian(fail, keluar, kol=6):
    fail = Path(fail); v = R.Video(fail / "video.json" if fail.is_dir() else fail)
    F = [tanda_ui(v.frame(max(b["t"], b["tamat"] - 0.05))).resize((324, 576), Image.LANCZOS) for b in v.beat]
    lem = Image.new("RGB", (kol * 330, -(-len(F) // kol) * 582), "white")
    for i, f in enumerate(F): lem.paste(f, (i % kol * 330, i // kol * 582))
    lem.save(keluar, quality=90)


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf8")
    A = sys.argv[1:]
    if "--ui" in A:
        i = A.index("--ui"); helaian(A[0], A[i + 1]); sys.exit()
    gagal = 0
    with Pool(max(1, min(5, len(A)))) as p:
        for f, m in p.imap(periksa, A, chunksize=2):
            gagal += bool(m)
            if m: print("GAGAL", f, *("\n  - " + x for x in m), sep=" ", flush=True)
    print(f"{len(A) - gagal}/{len(A)} lulus")
    sys.exit(bool(gagal))
