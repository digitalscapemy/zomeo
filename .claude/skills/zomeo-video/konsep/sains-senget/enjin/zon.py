"""Zon selamat satu fail untuk Shorts, Reels dan TikTok (piksel 1080x1920): kedudukan caption, tera air, tajuk, dan pilihan aras caption.
Ukuran scene (muka, tulisan 3D, objek tumpuan) datang daripada export/zon.json yang ditulis oleh `jalan.py --zon`."""
import hashlib, json, os, struct
try: from PIL import ImageFont          # tiada dalam Python Blender; di sana hanya sidik() dan luas() dipakai
except ImportError: ImageFont = None

ATAS, BAWAH, KIRI, KANAN, BUTANG, BUTANG_DARI = 180, 1450, 40, 1040, 900, 840
CAPTION_Y, CAPTION_LEBAR, TERA, TAJUK_Y = 1400, 690, (1020, 216), 328
FON = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'fon', 'Poppins-Bold.ttf')
def _win(d=open(FON, 'rb').read()):
    """usWinAscent, usWinDescent (OS/2) per 1000 em: itulah tinggi baris yang dipakai libass, bukan hhea."""
    t = {d[o:o + 4]: struct.unpack('>I', d[o + 8:o + 12])[0] for o in range(12, 12 + 16 * struct.unpack('>H', d[4:6])[0], 16)}; u = struct.unpack('>H', d[t[b'head'] + 18:t[b'head'] + 20])[0]
    return [x * 1000 / u for x in struct.unpack('>HH', d[t[b'OS/2'] + 74:t[b'OS/2'] + 78])]


_a, _d = _win(); NISBAH = 1000 / (_a + _d)
if ImageFont: _f = ImageFont.truetype(FON, 1000)


def lebar(t, saiz, garis=7): return _f.getlength(t) * saiz * NISBAH / 1000 + 2 * garis


def kotak(baris, saiz, y, x=540, garis=7):
    """Kotak dakwat caption: baris terakhir berpusat pada y, baris lain naik ke atas."""
    w = max(lebar(b, saiz, garis) for b in baris); atas = 1e9; bawah = 0
    for i, b in enumerate(reversed(baris)):
        _, p, _, q = _f.getbbox(b, anchor='ls'); p += _a; q += _a; t = y - i * saiz - saiz / 2; k = saiz * NISBAH / 1000; atas = min(atas, t + p * k - garis); bawah = max(bawah, t + q * k + garis)
    return (x - w / 2, atas, x + w / 2, bawah)


def susun(t, saiz, had=CAPTION_LEBAR):
    """Pecah kepada baris yang muat; kecilkan hanya jika satu perkataan sahaja sudah terlalu lebar."""
    kata = t.split(); saiz = min([saiz] + [int(saiz * (had - 14) / (lebar(w, saiz) - 14)) for w in kata if lebar(w, saiz) > had]); out = [kata[0]]
    for w in kata[1:]:
        if lebar(out[-1] + ' ' + w, saiz) <= had: out[-1] += ' ' + w
        else: out.append(w)
    return out, saiz


def luar(b):
    """Sebab kotak (x0, y0, x1, y1) berada di luar zon; '' = selamat."""
    s = [n for n, x in (('atas', b[1] < ATAS), ('bawah', b[3] > BAWAH), ('kiri', b[0] < KIRI), ('kanan', b[2] > KANAN), ('lajur butang', b[3] > BUTANG_DARI and b[2] > BUTANG)) if x]
    return ', '.join(s)


def tindih(a, b): return max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))
def luas(b): return max(1, (b[2] - b[0]) * (b[3] - b[1]))


def sidik(folder, masa):
    """Cap jari adegan + masa: ukuran lama tidak dipakai selepas suara atau scene berubah."""
    return hashlib.md5((open(os.path.join(folder, 'adegan.py'), encoding='utf-8').read() + json.dumps(masa.kata)).encode()).hexdigest()


def ukuran(folder, masa):
    try: d = json.load(open(os.path.join(folder, 'export', 'zon.json'), encoding='utf-8'))
    except (OSError, ValueError): return None
    return d if d['sidik'] == sidik(folder, masa) else None


def caption(masa, ukur=None):
    """[{teks, mula, akhir, klip, merah, baris, saiz, y, kotak}] dan aras tetap setiap klip (ayat). Aras lain hanya jika 1400 menutup muka, tulisan atau objek tumpuan.
    Paksa sendiri: "aras": {"c3": 1180} dalam skrip.json."""
    merah = {tuple(x.split(':', 1)) for x in masa.skrip.get('merah', [])}; C = []; tetap = masa.skrip.get('aras', {})
    for t, a, z in masa.caption():
        k = next(n for n, v in masa.kata.items() if v[0][1] <= a <= v[-1][1]); m = (k, t) in merah; br, sz = susun(t, 118 if m else 84); C.append(dict(teks=t, mula=a, akhir=z, klip=k, merah=m, baris=br, saiz=sz))
    aras = {}
    for k in masa.kata:
        isi = [c for c in C if c['klip'] == k]
        def kos(y):
            h = [0, 0]
            for c in isi:
                b = kotak(c['baris'], c['saiz'], y)
                if luar(b) or b[1] < 300: return None
                for f in (ukur or {'frame': []})['frame']:
                    if not c['mula'] <= f['t'] < c['akhir']: continue
                    h[0] += any(tindih(b, (m[0] - 6, m[1] - 6, m[2] + 6, m[3] + 6)) for m in f['muka']) + any(tindih(b, x['kotak']) for x in f['teks'] if not x['logo'])
                    h[1] += any(tindih(b, u) / luas(u) > .15 for u in f['utama'])
            return h
        calon = [y for y in range(1400, 380, -20)]; K = {y: kos(y) for y in calon}; K = {y: v for y, v in K.items() if v}
        aras[k] = tetap.get(k) or next((y for y in calon if K.get(y) == [0, 0]), None) or next((y for y in calon if y in K and K[y][0] == 0), None) or min(K, key=lambda y: (K[y][0], -y))
    for c in C: c['y'] = aras[c['klip']]; c['kotak'] = kotak(c['baris'], c['saiz'], c['y'])
    return C, aras


def semak(masa, ukur, tera):
    """Senarai masalah: {ayat: [saat]}."""
    S = {}; catat = lambda k, t: S.setdefault(k, []).append(round(t, 2)); C, aras = caption(masa, ukur); w = lebar(tera, 70, 4); T = (TERA[0] - w, TERA[1] - 36, TERA[0], TERA[1] + 36)
    if tera and luar(T): catat(f'tera air di luar zon ({luar(T)})', 0)
    for c in C:
        if luar(c['kotak']): catat(f'caption "{c["teks"]}" di luar zon ({luar(c["kotak"])})', c['mula'])
    for f in ukur['frame']:
        c = next((c for c in C if c['mula'] <= f['t'] < c['akhir']), None)
        for x in f['teks']:
            if x['logo']: continue                       # logo tercetak pada benda ialah hiasan, bukan teks untuk dibaca
            if luar(x['kotak']): catat(f'tulisan 3D "{x["isi"]}" di luar zon ({luar(x["kotak"])})', f['t'])
            if tera and tindih(x['kotak'], T): catat(f'tera air menutup tulisan 3D "{x["isi"]}"', f['t'])
            if c and tindih(c['kotak'], x['kotak']): catat(f'caption menutup tulisan 3D "{x["isi"]}"', f['t'])
        for m in f['muka']:
            if c and tindih(c['kotak'], m): catat(f'caption {c["klip"]} menutup muka', f['t'])
            if tera and tindih(T, m): catat('tera air menutup muka', f['t'])
            for x in f['teks']:
                if not x['logo'] and tindih(x['kotak'], m) / luas(m) > .25: catat(f'tulisan 3D "{x["isi"]}" menutup muka', f['t'])
        for u in f['utama']:
            if c and tindih(c['kotak'], u) / luas(u) > .15: catat(f'caption {c["klip"]} menutup objek tumpuan', f['t'])
    # tulisan yang masuk atau keluar bingkai bersama gerak (jumlah <= 0.5 s) bukan masalah kedudukan
    return {k: t for k, t in S.items() if not (k.startswith('tulisan 3D') and 'luar zon' in k and len(t) <= 3)}, aras
