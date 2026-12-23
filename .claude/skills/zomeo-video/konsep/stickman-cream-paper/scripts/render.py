#!/usr/bin/env python
"""Render video gaya Stickman Cream Paper (kertas krim + stiker + caption sepatah-sepatah).

  python render.py video.json --kata              senarai nombor perkataan VO
  python render.py video.json --semak             semak spec tanpa render
  python render.py video.json --lembar out.jpg    satu frame bagi setiap beat
  python render.py video.json -o out.mp4          render penuh

Perlu: Pillow, numpy, ffmpeg. Format spec: ../spec.md
"""
import argparse, json, math, os, re, subprocess, sys, wave
from functools import lru_cache
from multiprocessing import Pool
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
FONTS = Path(__file__).resolve().parent.parent / "assets" / "fonts"
LATAR = {"krim": (241, 235, 218), "tan": (228, 194, 138), "pasir": (236, 211, 170),
         "langit": (200, 224, 238), "pudina": (202, 230, 210), "mentega": (250, 228, 150),
         "pic": (250, 208, 180), "ros": (244, 206, 208), "lavender": (218, 208, 236),
         "kabus": (218, 222, 224), "epal": (214, 226, 160), "firus": (176, 220, 216)}
PERMUKAAN = {"kosong", "bergaris", "graf", "titik", "gabus", "kadbod", "lipatan", "fabrik", "jalur", "bingkai"}
HITAM, MERAH, HIJAU = (12, 12, 12), (143, 0, 12), (38, 98, 24)
WARNA = {"hitam": HITAM, "merah": MERAH, "hijau": HIJAU, "putih": (255, 255, 255), "terang": (222, 12, 30)}
MASUK = {"naik", "sapu", "jatuh", "pudar", "cop", "taip", "terus"}
JENIS = {"img", "teks", "pangkah", "panah", "bulat"}
KOSONG = 0.10   # kanvas kosong antara beat (3 frame)
# Zon selamat Shorts + Reels + TikTok (piksel 1080x1920). Koordinat spec dipetakan ke dalamnya oleh zon_selamat().
ZON = {"atas": 180, "bawah": 1450, "kiri": 40, "kanan": 1040, "butang": 900, "butang_dari": 840}
TERA_X, TERA_Y = 1020, 216                 # tepi kanan dan garis dasar nama channel
TAJUK_Y = 292                              # tengah baris pertama tajuk (garis dasar y 328 pada saiz 100)
CAPTION_Y, CAPTION_LEBAR = 1400, 690       # garis dasar dan lebar maksimum subtitle
ISI_BAWAH = 1304                           # gambar dan label tamat di sini, di atas subtitle
AWAL = 0.06     # visual mendahului perkataan sedikit supaya terasa serentak


def ease(p):
    p = min(1, max(0, p))
    return 1 - (1 - p) ** 3


def font(nama, saiz):
    return ImageFont.truetype(str(FONTS / nama), saiz)


def permukaan(im, warna, jenis):
    """Corak halus di atas kertas; lebih gelap sedikit daripada warna latar supaya tidak mengganggu gambar."""
    if jenis == "kosong":
        return im
    if jenis not in PERMUKAAN:
        raise SystemExit(f"permukaan tidak dikenali: {jenis}")
    gelap = lambda k: tuple(int(c * k) for c in warna)
    g, a = ImageDraw.Draw(im), gelap(0.90)
    if jenis == "bergaris":
        for y in range(150, H, 96):
            g.line((0, y, W, y), fill=a, width=3)
        g.line((96, 0, 96, H), fill=(222, 150, 150), width=3)
    elif jenis == "graf":
        for i in range(0, H, 60):
            for xy in ((0, i, W, i), (i, 0, i, H)):
                g.line(xy, fill=a if i % 300 else gelap(0.83), width=2)
    elif jenis == "titik":
        for y in range(36, H, 72):
            for x in range(36, W, 72):
                g.ellipse((x - 5, y - 5, x + 5, y + 5), fill=gelap(0.86))
    elif jenis == "gabus":
        r = np.random.default_rng(3)
        for x, y, z, k in zip(r.integers(0, W, 2600), r.integers(0, H, 2600), r.integers(2, 9, 2600), r.uniform(0.82, 1.04, 2600)):
            g.ellipse((x - z, y - z * .7, x + z, y + z * .7), fill=tuple(min(255, c) for c in gelap(k)))
    elif jenis == "kadbod":
        for x in range(0, W, 26):
            g.line((x, 0, x, H), fill=gelap(0.94), width=9)
    elif jenis == "lipatan":
        for xy in ((W // 2, 0, W // 2, H), (0, H // 3, W, H // 3), (0, 2 * H // 3, W, 2 * H // 3)):
            g.line(xy, fill=gelap(0.88), width=4)
            g.line([v + 4 for v in xy], fill=tuple(min(255, int(c * 1.05)) for c in warna), width=4)
    elif jenis == "fabrik":
        for i in range(-H, W, 34):
            g.line((i, 0, i + H, H), fill=gelap(0.95), width=4)
            g.line((i + H, 0, i, H), fill=gelap(0.95), width=4)
    elif jenis == "jalur":
        for x in range(0, W, 240):
            g.rectangle((x, 0, x + 119, H), fill=gelap(0.95))
    elif jenis == "bingkai":
        g.rounded_rectangle((34, 34, W - 34, H - 34), 46, outline=gelap(0.80), width=8)
        g.rounded_rectangle((56, 56, W - 56, H - 56), 34, outline=gelap(0.88), width=3)
    return im


def kertas(warna, jenis="kosong"):
    rng = np.random.default_rng(7)
    kasar = Image.fromarray(rng.normal(128, 40, (60, 34)).clip(0, 255).astype("uint8")).resize((W, H), Image.BICUBIC)
    sederhana = Image.fromarray(rng.normal(128, 40, (480, 270)).clip(0, 255).astype("uint8")).resize((W, H), Image.BICUBIC)
    n = (np.asarray(kasar, float) - 128) * 0.030 + (np.asarray(sederhana, float) - 128) * 0.035
    im = permukaan(Image.new("RGB", (W, H), tuple(warna)), warna, jenis)
    return Image.fromarray((np.asarray(im, float) + n[..., None]).clip(0, 255).astype("uint8"), "RGB")


def channel(slug):
    """Nama channel daripada jenama.json di akar repo (fail PC pengguna). '' = memang tiada jenama."""
    try: v = json.loads((Path(__file__).resolve().parents[6] / "jenama.json").read_text(encoding="utf8")).get(slug)
    except (OSError, ValueError): v = None
    if not isinstance(v, str): print(f'AMARAN: tiada nama channel untuk "{slug}"; isi jenama.json (SKILL.md bahagian 0)')
    return v if isinstance(v, str) else ""


def tera(teks):
    """Tera air jenama di atas kanan, di atas semua gambar, dari frame pertama hingga akhir."""
    im = Image.new("RGBA", (W, H)); g, f = ImageDraw.Draw(im), font("Montserrat-ExtraBold.ttf", 40)
    x = TERA_X
    for c in reversed(teks):
        g.text((x, TERA_Y), c, font=f, fill=HITAM + (150,), anchor="rs"); x -= f.getlength(c) + 3
    return im


def pecah_warna(teks):
    """'GAJI *MASUK*' -> [('GAJI', hitam), ('MASUK', merah)]; *..* merah, _.._ hijau."""
    out = []
    for w in teks.split():
        warna = HITAM
        if w.startswith("*") and w.endswith("*") and len(w) > 2:
            w, warna = w[1:-1], MERAH
        elif w.startswith("_") and w.endswith("_") and len(w) > 2:
            w, warna = w[1:-1], HIJAU
        out.append((w, warna))
    return out


def had_kanan(bawah):
    """Tepi kanan untuk teks: lebih sempit di sebelah lajur butang aplikasi."""
    return ZON["butang"] if bawah > ZON["butang_dari"] else ZON["kanan"]


@lru_cache(maxsize=64)
def gambar(fail):
    im = Image.open(fail).convert("RGBA")
    return im.crop(im.getchannel("A").getbbox())


def saiz_gambar(d, asas):
    im = gambar(asas / d["src"])
    k = min(d.get("lebar", 0.7) * W / im.width, d.get("tinggi", 0.5) * H / im.height)
    return im.width * k, im.height * k


def zon_selamat(beat, asas):
    """Petakan susun atur spec ke dalam zon selamat. Satu skala untuk seluruh video, jadi benda yang kekal tidak melompat."""
    beat = json.loads(json.dumps(beat))
    jenis = lambda d: d.get("jenis", "img")
    def tinggi(d):
        j = jenis(d)
        if j == "img": return saiz_gambar(d, asas)[1]
        if j == "teks": return d.get("saiz", 92) * (1.22 * d["teks"].count("\n") + 0.75)
        if j == "bulat": return d.get("lebar", 0.3) * W
        if j == "pangkah": return d["tinggi"] * H if "tinggi" in d else d.get("lebar", 0.6) * W
        return 40
    tengah = lambda d: (d["dari"][1] + d["ke"][1]) / 2 * H if jenis(d) == "panah" else d.get("y", 0.5) * H
    def alih(d, dy):
        if jenis(d) == "panah":
            d["dari"][1] += dy; d["ke"][1] += dy
        else:
            d["y"] = d.get("y", 0.5) + dy
    # Tajuk pembuka sentiasa di atas gambar. Beat yang berkongsi benda dengannya ikut sekali.
    kunci = lambda b: {json.dumps(d, sort_keys=True) for d in b["item"]}
    rantai = [beat[0]]
    for a, b in zip(beat, beat[1:]):
        if not kunci(a) & kunci(b): break
        rantai.append(b)
    def terbalik(b):
        t = max((d for d in b["item"] if jenis(d) == "teks"), key=lambda d: d.get("saiz", 92), default=None)
        lain = [d for d in b["item"] if jenis(d) == "img" and d.get("tinggi", 0.5) > 0.03]
        return t if t and lain and all(tengah(d) + tinggi(d) / 2 <= tengah(t) for d in lain) else None
    if terbalik(beat[0]):
        for b in rantai:
            t = terbalik(b)
            if not t: continue
            y0 = t["y"]
            for d in b["item"]:
                alih(d, 0.115 - y0 if d is t or jenis(d) == "img" and d.get("tinggi", 0.5) <= 0.03 and d["y"] > y0 else 0.08)
    atas0 = 0.115 * H
    # Gambar mengecil bersama skala; saiz teks kekal, jadi hadnya dikira berasingan.
    semua = [d for b in beat for d in b["item"]]
    k = (ISI_BAWAH - TAJUK_Y) / (0.70 * H - atas0)
    for d in semua:
        y, h, tetap = tengah(d) - atas0, tinggi(d) / 2, jenis(d) in ("teks", "bulat")
        if y > 0: k = min(k, (ISI_BAWAH - TAJUK_Y - h * tetap) / (y + h * (not tetap)))
    peta = lambda y: (TAJUK_Y + (y * H - atas0) * k) / H
    for b in beat:
        for d in b["item"]:
            if jenis(d) == "panah":
                d["dari"][1], d["ke"][1] = peta(d["dari"][1]), peta(d["ke"][1])
                continue
            d["y"] = peta(d.get("y", 0.5))
            if jenis(d) == "img":
                d["lebar"], d["tinggi"] = d.get("lebar", 0.7) * k, d.get("tinggi", 0.5) * k
            elif jenis(d) == "pangkah":
                d["lebar"] = d.get("lebar", 0.6) * k
                if "tinggi" in d: d["tinggi"] *= k
        # Gambar yang mengandungi tulisan (carta, papan tanda) ikut had teks; penanda di atasnya ikut beralih.
        for d in [d for d in b["item"] if d.get("tulisan")]:
            w, h = saiz_gambar(d, asas)
            x, y, kanan = d.get("x", 0.5) * W, d["y"], had_kanan(d["y"] * H + h / 2)
            if x + w / 2 <= kanan: continue
            q = min(1, 2 * (kanan + 40 - x) / w); x2 = min(x, kanan - w * q / 2) / W
            for e in b["item"]:
                if jenis(e) in ("img", "pangkah") and e.get("x", 0.5) * W == x and abs(e["y"] - y) * H <= h / 2:
                    e["x"], e["y"] = x2, y + (e["y"] - y) * q
                    for m in ("lebar", "tinggi"):
                        if m in e: e[m] *= q
    return beat


class Item:
    def __init__(s, d, asas):
        s.d, s.j = d, d.get("jenis", "img")
        s.masuk = d.get("masuk", {"img": "naik", "teks": "jatuh"}.get(s.j, "terus"))
        s.tempoh = d.get("tempoh", {"cop": 0.2, "taip": 0.5}.get(s.masuk, 0.36))
        x, y = d.get("x", 0.5) * W, d.get("y", 0.5) * H
        s.kata = None
        if s.j == "img":
            im = gambar(asas / d["src"])
            k = min(d.get("lebar", 0.7) * W / im.width, d.get("tinggi", 0.5) * H / im.height)
            if d.get("balik"):
                im = im.transpose(Image.FLIP_LEFT_RIGHT)
            s.im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        elif s.j == "teks":
            x = s._teks(d, x, y)
        elif s.j == "bulat":
            r = round(d.get("lebar", 0.3) * W / 2)
            y = max(y, ZON["atas"] + r)
            s.im = Image.new("RGBA", (4 * r, 4 * r))
            g = ImageDraw.Draw(s.im)
            g.ellipse((0, 0, 4 * r - 1, 4 * r - 1), fill=WARNA[d.get("warna", "terang")])
            g.text((2 * r, 2 * r), d["teks"], font=font("Montserrat-ExtraBold.ttf", int(r * 2.1)), fill="white", anchor="mm")
            s.im = s.im.resize((2 * r, 2 * r), Image.LANCZOS)
        else:
            if s.j == "pangkah":
                w = d.get("lebar", 0.6) * W
                h = d.get("tinggi", d.get("lebar", 0.6) * 0.5) * H if "tinggi" in d else w
                s.w, s.h = round(w), round(h)
            else:
                (x1, y1), (x2, y2) = d["dari"], d["ke"]
                s.p1, s.p2 = (x1 * W, y1 * H), (x2 * W, y2 * H)
            s.im = None
            s.tempoh = d.get("tempoh", 0.3)
        if s.im:
            s.kotak = (round(x - s.im.width / 2), round(y - s.im.height / 2))
        s.x, s.y = x, y

    def _teks(s, d, x, y):
        saiz = d.get("saiz", 92)
        baris = d["teks"].upper().split("\n")
        kanan = had_kanan(y + saiz * (1.22 * len(baris) - 0.45) / 2)
        had = d.get("lebar", 0.86) * W
        had = min(had, 2 * (kanan - x), 2 * (x - ZON["kiri"])) if abs(x - W / 2) < 2 else min(had, kanan - ZON["kiri"])
        while True:
            f = font("Montserrat-ExtraBold.ttf", saiz)
            ruang = f.getlength(" ") * 0.92
            lebar = [sum(f.getlength(w) for w, _ in pecah_warna(b)) + ruang * (len(b.split()) - 1) for b in baris]
            if max(lebar) + 6 <= had or saiz < 30:
                break
            saiz -= 2
        t = round(saiz * 1.22)
        s.im = Image.new("RGBA", (round(max(lebar)) + 8, t * len(baris) + 8))
        s.kata = []
        g = ImageDraw.Draw(s.im)
        for i, b in enumerate(baris):
            cx = (s.im.width - lebar[i]) / 2
            for w, c in pecah_warna(b):
                if d.get("warna"):
                    c = WARNA[d["warna"]]
                g.text((cx, i * t + t / 2 + 4), w, font=f, fill=c, anchor="lm")
                s.kata.append((round(cx) - 3, i * t, round(cx + f.getlength(w)) + 5, (i + 1) * t + 6))
                cx += f.getlength(w) + ruang
        s.saiz, s.lebar = saiz, max(lebar)
        return min(max(x, ZON["kiri"] + s.im.width / 2), kanan - s.im.width / 2)

    def garis_bawah(s, t):
        """Garisan di bawah teks t ikut lebar dan kedudukan sebenar teks itu."""
        q = min(1, t.lebar * 0.9 / s.im.width)
        if q < 1: s.im = s.im.resize((round(s.im.width * q), max(1, round(s.im.height * q))), Image.LANCZOS)
        dasar = t.y + (1.22 * t.d["teks"].count("\n") / 2 + 0.36) * t.saiz
        s.x, s.y = t.x, max(s.y, dasar + s.im.height / 2 + 6)
        s.kotak = (round(s.x - s.im.width / 2), round(s.y - s.im.height / 2))

    def lukis(s, kanvas, t):
        """t = saat sejak item mula masuk."""
        if t < 0:
            return
        p = 1 if s.masuk == "terus" and s.im else t / s.tempoh
        if s.im is None:
            return s._garis(kanvas, min(1, p))
        im, (x, y) = s.im, s.kotak
        if s.masuk == "naik" and p < 1:
            n = max(1, round(im.height * ease(p)))
            im, y = im.crop((0, 0, im.width, n)), y + s.im.height - n
        elif s.masuk == "sapu" and p < 1:
            im = im.crop((0, 0, max(1, round(im.width * ease(p))), im.height))
        elif s.masuk == "pudar" and p < 1:
            im = im.copy(); im.putalpha(im.getchannel("A").point(lambda a: int(a * ease(p))))
        elif s.masuk == "cop" and p < 1:
            k = 1 + 2.2 * (1 - p) ** 2
            im = im.resize((round(im.width * k), round(im.height * k)), Image.BILINEAR)
            im.putalpha(im.getchannel("A").point(lambda a: int(a * min(1, p * 1.2))))
            x, y = round(s.x - im.width / 2), round(s.y - im.height / 2)
        elif s.masuk == "taip" and p < 1:
            m = Image.new("RGBA", im.size)
            baki = p * sum(k[2] - k[0] for k in s.kata)
            for a, b, c, e in s.kata:
                n = min(c - a, max(0, baki)); baki -= c - a
                if n > 1:
                    m.paste(im.crop((a, b, a + int(n), e)), (a, b))
            im = m
        elif s.masuk == "jatuh":
            jeda = 0.09
            if t < s.tempoh + jeda * (len(s.kata or [0]) - 1):
                m = Image.new("RGBA", im.size)
                for i, (a, b, c, e) in enumerate(s.kata or [(0, 0, im.width, im.height)]):
                    q = ease((t - i * jeda) / s.tempoh)
                    n = round((e - b) * q)
                    if n > 0:
                        m.paste(im.crop((a, e - n, c, e)), (a, b))
                im = m
        kanvas.paste(im, (x, y), im)

    def _garis(s, kanvas, p):
        k = 2  # supersample supaya tepi licin
        if s.j == "pangkah":
            m = 60
            ov = Image.new("RGBA", ((s.w + 2 * m) * k, (s.h + 2 * m) * k))
            g = ImageDraw.Draw(ov)
            tebal = max(18, s.w * 0.045)
            for i, (a, b) in enumerate([((0, 0), (s.w, s.h)), ((s.w, 0), (0, s.h))]):
                q = ease(p * 2 - i)
                for j in range(int(70 * q)):
                    u = j / 70
                    r = tebal * (0.45 + 0.55 * math.sin(math.pi * min(1, u * 0.9 + 0.12))) * k / 2 * 1.25
                    cx = (a[0] + (b[0] - a[0]) * u + m + 10 * math.sin(u * 3)) * k
                    cy = (a[1] + (b[1] - a[1]) * u + m) * k
                    g.ellipse((cx - r, cy - r, cx + r, cy + r), fill=WARNA["terang"])
            pos = (round(s.x - s.w / 2 - m), round(s.y - s.h / 2 - m))
        else:
            (x1, y1), (x2, y2) = s.p1, s.p2
            q = ease(p); ex, ey = x1 + (x2 - x1) * q, y1 + (y2 - y1) * q
            m = 50
            ox, oy = min(x1, x2) - m, min(y1, y2) - m
            ov = Image.new("RGBA", (round(abs(x2 - x1) + 2 * m) * k, round(abs(y2 - y1) + 2 * m) * k))
            g = ImageDraw.Draw(ov)
            c = WARNA[s.d.get("warna", "hitam")]
            L = math.hypot(x2 - x1, y2 - y1) or 1
            ux, uy = (x2 - x1) / L, (y2 - y1) / L
            kep = 34
            f = lambda x, y: ((x - ox) * k, (y - oy) * k)
            if q * L > kep:
                g.line([f(x1, y1), f(ex - ux * kep * 0.8, ey - uy * kep * 0.8)], fill=c, width=13 * k)
                g.polygon([f(ex, ey), f(ex - ux * kep - uy * kep * .72, ey - uy * kep + ux * kep * .72),
                           f(ex - ux * kep + uy * kep * .72, ey - uy * kep - ux * kep * .72)], fill=c)
            pos = (round(ox), round(oy))
        ov = ov.resize((ov.width // k, ov.height // k), Image.LANCZOS)
        kanvas.paste(ov, pos, ov)


_V = None


def _mula(fail):
    global _V
    _V = Video(fail)


def _frame(i):
    return _V.frame(i / _V.fps).tobytes()


class Video:
    def __init__(s, fail):
        s.fail = Path(fail).resolve(); s.asas = s.fail.parent
        s.d = json.loads(s.fail.read_text(encoding="utf8"))
        s.laju = s.d.get("laju", 1.0); s.fps = s.d.get("fps", 30)
        mentah = json.loads((s.asas / s.d["perkataan"]).read_text(encoding="utf8"))
        mentah = mentah.get("words", mentah) if isinstance(mentah, dict) else mentah
        s.kata = [(w["text"].strip(), w["start"] / s.laju, w["end"] / s.laju)
                  for w in mentah if w.get("type", "word") == "word"]
        # Jeda tambahan: {"nombor perkataan": saat senyap sebelum perkataan itu}.
        s.potong, tambah, baru = [], 0.0, []
        jeda = {int(k): float(v) for k, v in s.d.get("jeda", {}).items()}
        for i, (w, a, b) in enumerate(s.kata):
            if i in jeda and i:
                s.potong.append(((s.kata[i - 1][2] + a) / 2, jeda[i]))
                tambah += jeda[i]
            baru.append((w, a + tambah, b + tambah))
        s.kata = baru
        s.durasi = s.kata[-1][2] + s.d.get("ekor", 0.6)
        s.masalah = []
        s.beat, siap = [], {}
        s.d["beat"] = zon_selamat(s.d["beat"], s.asas)
        for i, b in enumerate(s.d["beat"]):
            t0 = max(0, s.masa(b["kata"]) - AWAL - (KOSONG if i else 0))
            s.beat.append({"t": t0, "d": b, "item": []})
        for i, b in enumerate(s.beat):
            b["tamat"] = s.beat[i + 1]["t"] if i + 1 < len(s.beat) else s.durasi
            lama = {json.dumps(x.d, sort_keys=True) for _, x in (s.beat[i - 1]["item"] if i else [])}
            for d in b["d"]["item"]:
                s.semak(i, d)
                kunci = json.dumps(d, sort_keys=True)   # benda yang sama dikongsi antara beat, kecuali garisan bawah teks
                it = siap.get(kunci) or Item(d, s.asas)
                if it.j != "img" or d["tinggi"] > 0.03: siap[kunci] = it
                if "kata" in d:
                    t = s.masa(d["kata"]) - AWAL
                else:
                    t = b["t"] + (KOSONG if i else 0)
                t += d.get("lewat", 0)
                # Item yang sama seperti beat sebelum (cth "NO. 1") kekal, tidak masuk semula.
                if json.dumps(d, sort_keys=True) in lama:
                    t = -99
                elif i == 0 and "kata" not in d and not d.get("lewat"):
                    # Frame 1 mesti sudah berisi (itu yang nampak sebelum orang berhenti skrol):
                    # gambar terus penuh, teks masih bergerak supaya ada gerakan serta-merta.
                    t = -0.9 if it.j == "img" else -0.2
                if t >= b["tamat"]:
                    s.masalah.append(f"beat {i}: item {d.get('src') or d.get('teks')} masuk selepas beat tamat")
                b["item"].append((t, it))
            for _, g in b["item"]:
                if g.j != "img" or g.d["tinggi"] > 0.03: continue
                for _, t in b["item"]:
                    if t.j == "teks" and abs(g.d.get("x", 0.5) - t.d.get("x", 0.5)) < 0.01 and 0 < g.y - t.y < t.im.height / 2 + 40:
                        g.garis_bawah(t); break
        lt = s.d.get("latar", "krim")
        s.latar = kertas(LATAR[lt] if isinstance(lt, str) else tuple(lt), s.d.get("permukaan", "kosong"))
        if "tera" not in s.d: s.d["tera"] = channel("stickman-cream-paper").upper()
        s.tera = tera(s.d["tera"]) if s.d["tera"] else None
        s.cap = s.d.get("caption", "kata")
        s.fcap = font("Poppins-Bold.ttf", s.d.get("caption_saiz", 74))
        for i, b in enumerate(s.beat):
            masa = sorted({b["t"]} | {t for t, _ in b["item"] if t > 0}) + [b["tamat"]]
            for a, c in zip(masa, masa[1:]):
                if c - a > 2.6:
                    s.masalah.append(f"beat {i}: {c - a:.1f}s tanpa perubahan visual (had 2.6s) pada {a:.1f}s")

    def caption(s, w, jarak=3):
        """Font dan lebar satu perkataan subtitle; dikecilkan hanya jika melebihi had."""
        z = s.d.get("caption_saiz", 74); f = s.fcap
        while (L := sum(f.getlength(c) + jarak for c in w) - jarak) > CAPTION_LEBAR and z > 30:
            z -= 2; f = font("Poppins-Bold.ttf", z)
        return f, L

    def masa(s, k):
        if isinstance(k, (int, float)):
            return s.kata[int(k)][1]
        raise SystemExit(f"'kata' mesti nombor perkataan (guna --kata), bukan {k!r}")

    def semak(s, i, d):
        j = d.get("jenis", "img")
        if j not in JENIS: raise SystemExit(f"beat {i}: jenis '{j}' tidak dikenali {sorted(JENIS)}")
        if d.get("masuk", "terus") not in MASUK: raise SystemExit(f"beat {i}: masuk '{d['masuk']}' tidak dikenali {sorted(MASUK)}")
        if j == "img" and not (s.asas / d["src"]).exists(): raise SystemExit(f"beat {i}: fail tiada: {d['src']}")

    def frame(s, t):
        k = s.latar.copy()
        b = next((x for x in reversed(s.beat) if t >= x["t"]), s.beat[0])
        kosong = b is not s.beat[0] and t < b["t"] + KOSONG
        for ti, it in b["item"]:
            if ti == -99 or not kosong:
                it.lukis(k, t - ti)
        if s.cap != "tiada":
            idx = max((i for i, w in enumerate(s.kata) if t >= w[1] - 0.03), default=0)
            w = s.kata[idx][0]
            w = w.upper() if s.cap == "kata" else w
            g = ImageDraw.Draw(k); jarak = 3
            f, L = s.caption(w)
            x, y = (W - L) / 2, CAPTION_Y
            for c in w:
                g.text((x, y), c, font=f, fill=MERAH, anchor="ls"); x += f.getlength(c) + jarak
        if s.tera:
            k.paste(s.tera, (0, 0), s.tera)
        return k

    def bunyi(s, out):
        """Efek bunyi halus disintesis, jadi tiada isu lesen."""
        sr = 44100; a = np.zeros(int((s.durasi + 1) * sr)); rng = np.random.default_rng(3)
        def letak(t, x, v):
            i = int(max(0, t) * sr); a[i:i + len(x)] += x[:len(a) - i] * v
        def desir(n):
            u = np.linspace(0, 1, int(n * sr)); r = rng.normal(0, 1, len(u))
            r = np.convolve(r, np.ones(14) / 14, "same") - np.convolve(r, np.ones(90) / 90, "same")
            return r * np.sin(np.pi * u) ** 2
        def letup(f0, f1, n):
            u = np.linspace(0, 1, int(n * sr)); f = f0 + (f1 - f0) * u
            return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-5 * u) * np.minimum(1, u * 40)
        for b in s.beat:
            for t, it in b["item"]:
                if t < -1: continue
                if it.masuk == "cop" or it.j == "pangkah":
                    letak(t + 0.1, letup(170, 55, 0.2), 0.42); letak(t + 0.1, desir(0.08), 0.35)
                elif it.j == "bulat": letak(t, letup(420, 900, 0.1), 0.2)
                elif it.j in ("img", "panah"): letak(t, desir(0.26), 0.28)
                elif it.masuk == "taip":
                    for q in range(6): letak(t + q * it.tempoh / 6, letup(1800, 1200, 0.018), 0.1)
                else: letak(t, letup(500, 760, 0.07), 0.12)
        a = (np.clip(a, -1, 1) * 32767).astype("<i2")
        with wave.open(str(out), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(a.tobytes())

    def rantai(s, sasaran=-14.2):
        """Rantai VO: laju -> pemampat ringan -> gain -> had puncak, dilaras sampai LUFS sebenar kena."""
        asas = f"atempo={s.laju},aresample=44100,aformat=channel_layouts=mono"
        if s.potong:
            had = [0] + [t for t, _ in s.potong] + [None]
            n = len(had) - 1
            asas += f",asplit={n}" + "".join(f"[p{i}]" for i in range(n)) + ";"
            for i in range(n):
                hujung = f":end={had[i + 1]:.3f}" if had[i + 1] is not None else ""
                senyap = f",apad=pad_dur={s.potong[i][1]:.3f}" if i < n - 1 else ""
                asas += f"[p{i}]atrim=start={had[i]:.3f}{hujung},asetpts=PTS-STARTPTS{senyap}[q{i}];"
            asas += "".join(f"[q{i}]" for i in range(n)) + f"concat=n={n}:v=0:a=1"
        asas += ",acompressor=threshold=-20dB:ratio=3:attack=5:release=90"
        g = 0.0
        for _ in range(5):
            r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(s.asas / s.d["vo"]), "-af",
                                f"{asas},volume={g:.2f}dB,alimiter=limit=0.8:level=0,ebur128", "-f", "null", "-"],
                               capture_output=True, text=True, encoding="utf8", errors="replace")
            beza = sasaran - float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)[-1])
            g += beza
            if abs(beza) < 0.2: break
        return f"{asas},volume={g:.2f}dB,alimiter=limit=0.8:level=0"

    def render(s, out):
        out = Path(out).resolve(); out.parent.mkdir(parents=True, exist_ok=True)
        sfx = out.with_suffix(".sfx.wav"); s.bunyi(sfx)
        n = round(s.durasi * s.fps)
        cmd = ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(s.fps), "-i", "-",
               "-i", str(s.asas / s.d["vo"]), "-i", str(sfx), "-filter_complex",
               f"[1:a]{s.rantai()},aresample=44100,apad[v];[2:a]volume={s.d.get('efek', 0)}[e];"
               "[v][e]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.84:level=0[a]",
               "-map", "0:v", "-map", "[a]", "-t", f"{n / s.fps:.3f}", "-c:v", "libx264", "-preset", "medium", "-crf", "17",
               "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out)]
        p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        with Pool(max(1, min(6, (os.cpu_count() or 2) // 2)), _mula, (str(s.fail),)) as kolam:
            for data in kolam.imap(_frame, range(n), chunksize=4):
                p.stdin.write(data)
        p.stdin.close()
        if p.wait(): raise SystemExit("ffmpeg gagal")
        sfx.unlink()
        print(f"siap: {out} ({n / s.fps:.1f}s, {n} frame)")

    def lembar(s, out):
        """Frame akhir setiap beat: di sini semua item sudah masuk, jadi pertindihan jelas."""
        ts = [0] + [max(b["t"], b["tamat"] - 0.05) for b in s.beat]
        kol = 6; w, h = 324, 576
        lem = Image.new("RGB", (kol * w, math.ceil(len(ts) / kol) * h), "white")
        for i, t in enumerate(ts):
            f = s.frame(t).resize((w - 6, h - 6), Image.LANCZOS)
            ImageDraw.Draw(f).text((6, 4), f"{'mula' if not i else 'beat ' + str(i - 1)} {t:.1f}s", font=font("Poppins-Bold.ttf", 16), fill=(90, 90, 200))
            lem.paste(f, (i % kol * w, i // kol * h))
        lem.save(out, quality=90); print("lembar:", out)


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf8")
    a = argparse.ArgumentParser(); a.add_argument("spec"); a.add_argument("-o", "--out"); a.add_argument("--lembar")
    a.add_argument("--kata", action="store_true"); a.add_argument("--semak", action="store_true"); a = a.parse_args()
    if a.kata:
        d = json.loads(Path(a.spec).read_text(encoding="utf8")); q = json.loads((Path(a.spec).resolve().parent / d["perkataan"]).read_text(encoding="utf8"))
        q = q.get("words", q) if isinstance(q, dict) else q
        for i, w in enumerate(x for x in q if x.get("type", "word") == "word"): print(i, w["text"], round(w["start"] / d.get("laju", 1), 2))
        sys.exit()
    v = Video(a.spec)
    kpm = len(v.kata) / (v.kata[-1][2] - v.kata[0][1]) * 60
    print(f"durasi {v.durasi:.1f}s, {len(v.kata)} perkataan, {kpm:.0f} perkataan/minit, {len(v.beat)} beat")
    for m in v.masalah: print("SEMAK:", m)
    if a.lembar: v.lembar(a.lembar)
    if a.out: v.render(a.out)
