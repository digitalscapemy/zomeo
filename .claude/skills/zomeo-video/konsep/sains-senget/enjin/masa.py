"""Masa perkataan. masa.json (daripada suara.py) jika ada; jika tidak, anggaran ikut suku kata."""
import json, os, re

FPS = 24
bersih = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())


class Masa:
    def __init__(self, folder):
        self.skrip = json.load(open(os.path.join(folder, 'skrip.json'), encoding='utf-8'))
        f = os.path.join(folder, 'vo', 'masa.json')
        self.ada_suara = os.path.exists(f)
        self.kata = {}                      # klip -> [(perkataan, mula, akhir)]
        if self.ada_suara:
            d = json.load(open(f, encoding='utf-8'))
            for k, ayat in self.skrip['klip'].items():
                if [bersih(w[0]) for w in d.get(k, [])] != [bersih(w) for w in ayat.split()]:
                    raise SystemExit(f'{k}: skrip berubah selepas suara dibuat. Jalankan suara.py semula.')
                self.kata[k] = [tuple(w) for w in d[k]]
        else:
            t = 0.1
            for k, ayat in self.skrip['klip'].items():
                self.kata[k] = []
                for w in ayat.split():
                    n = max(1, len(re.findall(r'ai|au|[aeiou]', w.lower())))
                    lama = 0.07 + 0.145 * n
                    self.kata[k].append((w, round(t, 3), round(t + lama, 3)))
                    t += lama + (0.16 if w[-1] in '.?!' else 0.08 if w[-1] == ',' else 0)
        self.akhir_suara = max(w[2] for v in self.kata.values() for w in v)
        self.TAMAT = self.akhir_suara + self.skrip.get('ekor', 0.7)

    def S(self, k): return self.kata[k][0][1]
    def E(self, k): return self.kata[k][-1][2]

    def T(self, k, kata, ke=1):
        """Saat perkataan `kata` mula disebut dalam klip k (kali ke-`ke`)."""
        j = [w for w in self.kata[k] if bersih(w[0]) == bersih(kata)]
        if len(j) < ke: raise SystemExit(f'tiada perkataan "{kata}" dalam {k}')
        return j[ke - 1][1]

    def caption(self):
        """Kumpulan 1-3 perkataan (maks 17 aksara); pecah pada tanda baca."""
        out = []
        for k, v in self.kata.items():
            g = []; ayat = [w[0] for w in v]; mula = set()                       # frasa merah sentiasa bermula sebagai caption sendiri
            for x in self.skrip.get('merah', []):
                kl, fr = x.split(':', 1); fr = fr.split(); mula |= {i for i in range(len(v)) if kl == k and ayat[i:i + len(fr)] == fr}
            for i, w in enumerate(v):
                if g and i in mula: out.append(g); g = []
                if g and (len(g) == 3 or len(' '.join(x[0] for x in g + [w])) > 17): out.append(g); g = []
                g.append(w)
                if w[0][-1] in '.,?!': out.append(g); g = []
            if g: out.append(g)
        r = [[' '.join(w[0] for w in g), g[0][1], g[-1][2]] for g in out]
        for a, b in zip(r, r[1:]): a[2] = b[1]          # tiada kelipan antara caption
        r[-1][2] = self.TAMAT
        return r
