# Contoh Sains Senget: ais terapung. Set: A kedai x=0 · B studio x=100 · C laman rumah x=200 · D laut x=500
import math, random

def gelas(s, pos, induk=None, ais=True):
    k = s.kosong(pos, induk, 'gelas')
    s.larik([(.001, 0), (.036, 0), (.040, .006), (.047, .15), (.0445, .15), (.0375, .014), (.001, .012)], m=s.kaca(), induk=k)
    s.larik([(.001, .0145), (.0372, .0145), (.0432, .118), (.001, .118)], m=s.bahan('#D9863F', .15, nyala=.5), induk=k)
    s.tiub([(.043, 0, .125), (.078, 0, .118), (.080, 0, .06), (.041, 0, .035)], .0055, s.kaca(), k)
    return k

def rumah(s, k):
    """Rumah setingkat menghadap -y, lantai z=0, dinding depan y=0, beranda ke y=-2.4."""
    kr, me, ka, pt = s.bahan('krim', .7), s.bahan('#B8432F', .6), s.bahan('kayu', .5, corak='kayu', skala=3), s.bahan('putih', .5)
    s.kotak((6, 4, 2.7), (0, 2, 1.35), kr, .03, k); s.kotak((6.4, 6.6, .18), (0, .85, -.09), s.bahan('#C9A27A', .6, corak='grid', skala=1.2), .02, k)
    s.prisma([(-3.6, 0), (3.6, 0), (0, 1.75)], 5, (0, 2, 2.68), me, .03, k); s.prisma([(-3.0, 0), (3.0, 0), (0, 1.45)], 4.7, (0, 1.98, 2.72), kr, 0, k)
    for i in range(9):
        for sx in (-1, 1): s.kotak((.05, 5.06, .05), (sx * (.35 + i * .39), 2, 2.74 + 1.75 - (.35 + i * .39) * .486), me, .02, k, (0, sx * 26, 0))
    s.kotak((6.3, 2.5, .09), (0, -1.15, 2.62), me, .03, k, (4, 0, 0))
    for x in (-2.85, 2.85): s.silinder(.07, 2.6, (x, -2.2, 1.28), pt, .01, induk=k)
    s.kotak((.95, .08, 2.1), (-1.7, -.01, 1.05), ka, .02, k); s.bola(.035, (-1.36, -.08, 1.0), s.bahan('kuning', .2, 1), k)
    for x in (.35, 1.95):
        s.kotak((1.2, .07, 1.15), (x, -.01, 1.5), pt, .02, k)
        for i in range(6): s.kotak((1.04, .03, .13), (x, -.055, 1.07 + i * .172), s.bahan('#9FD0D6', .15), .004, k, (-28, 0, 0))
    s.kotak((.7, .24, .24), (1.15, -.13, 2.32), pt, .04, k); s.kotak((.6, .02, .03), (1.15, -.255, 2.24), s.bahan('kelabu'), .004, k)
    for x, r in ((-2.5, .22), (2.45, .2)):
        s.silinder(r * .8, .36, (x, -1.0, .18), s.bahan('oren', .5), .02, r2=r, induk=k)
        g = random.Random(int(x * 9))
        for i in range(15): a = g.uniform(0, 6.3); s.tiub([(x, -1, .32), (x + .13 * math.cos(a), -1 + .13 * math.sin(a), .75), (x + .36 * math.cos(a), -1 + .36 * math.sin(a), g.uniform(.65, .98))], .018, s.bahan('hijau', .5), k)

def kerusi(s, pos, induk):
    m = s.bahan('merah', .3); k = s.kosong(pos, induk, 'kerusi')
    s.kotak((.50, .48, .05), (0, 0, .42), m, .024, k); s.kotak((.50, .05, .55), (0, .27, .70), m, .024, k, (-12, 0, 0))
    for sx in (-1, 1):
        s.kotak((.05, .46, .04), (sx * .25, 0, .64), m, .018, k); s.kotak((.05, .05, .64), (sx * .25, -.21, .32), m, .02, k, (3, 0, 0)); s.kotak((.05, .05, .64), (sx * .25, .22, .32), m, .02, k, (-3, 0, 0))
    return k

def bina(s, M):
    T, S = M.T, M.S
    rnd = random.Random(2)
    # ---------- A: kedai minum ----------
    s.silinder(.42, .03, (0, 0, .735), s.bahan('#E9E4DA', .16, corak='bintik', skala=9, kuat=.05), .012); s.silinder(.035, .7, (0, 0, .37), s.bahan('hitam', .4), .005); s.silinder(.24, .03, (0, 0, .015), s.bahan('hitam', .4), .01)
    s.satah(9, (0, 1.5, 0), s.bahan('#B9563B', .3, corak='grid', skala=1.6))
    s.kotak((9, .1, 1.15), (0, 2.6, .57), s.bahan('#2E8C86', .5), .01); s.kotak((9, .1, 2.6), (0, 2.62, 2.4), s.bahan('#F1D9A8', .7), .01)
    for x in (-1.5, 1.6): s.bangku((x, 1.6, 0))
    s.kotak((.9, .03, .62), (.75, 2.54, 2.05), s.bahan('kayu', .5, corak='kayu'), .01); s.kotak((.82, .03, .54), (.75, 2.525, 2.05), s.bahan('hitam', .7), .004)
    s.teks('TEH AIS', .15, (.75, 2.50, 2.14), s.bahan('krim')); s.teks('RM 2', .13, (.75, 2.50, 1.94), s.bahan('kuning'))
    s.logo((-.62, 2.53, 1.42), .20, warna='#B8432F')
    s.lampu((-1.2, -1.2, 2.3), (0, 0, .8), 45, 1, '#FFE2B8')
    s.bangku((0, .62, 0)); mu = s.MatUji((0, .60, .46 - .80), 0, 'duduk'); mu.pose({'badan': (6, 0, 0), 'leher': (14, 0, 0), 'bahuKi': (-54, 10, 0), 'bahuKa': (-54, -10, 0), 'sikuKi': (-40, 0, -26), 'sikuKa': (-40, 0, 26)})
    s.gerak(mu.J['leher'], 'putar', [(0, (4, 0, 0)), (T('c1', 'ais'), (4, 0, 0), s.LAJU), (T('c1', 'terapung') + .2, (24, 0, 0))])
    G = (0, -.16, .751); gelas(s, G); ais = s.jernih('#E6F8FF', .30, .12, 0)
    for i, (x, y, r) in enumerate(((-.014, .010, 20), (.017, -.004, 55), (-.004, -.019, 5))):
        c = s.kotak((.030, .030, .030), (0, 0, 0), ais, .004); t = T('c1', 'ais') - .22 + i * .11; z = G[2] + .118 + .007 + i * .002
        s.gerak(c, 'pos', [(t - .3, (x, G[1] + y, z + .22), s.LURUS), (t, (x, G[1] + y, z), s.LAJU), (t + .22, (x, G[1] + y, z - .045)), (t + .6, (x, G[1] + y, z + .006)), (t + .95, (x, G[1] + y, z - .005)), (t + 1.4, (x, G[1] + y, z))])
        s.gerak(c, 'putar', [(t - .3, (r, 40, r)), (t + .6, (12, -14, r + 50)), (t + 1.5, (4, 6, r + 62))]); s.nampak(c, t - .3)
    s.syot(0, [(0, (.55, -1.35, 1.35), (0, .12, .98), s.LAJU), (T('c1', 'ais'), (.42, -.98, 1.12), (0, -.05, .90)), (T('c1', 'terapung') + .15, (.13, -.60, .95), (0, -.15, .845), s.LAJU), (S('c2'), (.05, -.54, .93), (0, -.15, .845))], 42, kabur=5)

    # ---------- B: studio, air membeku ----------
    B = 100; s.studio(B); s.bangku((B, 0, 0)); s.logo((B, -.184, .443), .034); A = .461; w, h = .22, .30
    s.dawai((w + .01, w + .01, h * 1.35), (B, 0, A + h * 1.35 / 2), s.bahan('hitam', .4), .0035)
    air = s.bahan('#2BA7D8', .15); a = s.kotak((w, w, h), (0, 0, h / 2), air, .004); pa = s.kosong((B, 0, A)); a.parent = pa
    beku = T('c2', 'membeku'); kem = T('c2', 'mengembang'); per = T('c2', 'sembilan')
    s.gerak(pa, 'skala', [(S('c2') + .1, (1, 1, .02), s.LAJU), (S('c2') + .75, (1, 1, 1))])
    es = s.kotak((w * .999, w * .999, h), (0, 0, h / 2), s.jernih('#DDF4FC', .55, .2, 9), .004); pe = s.kosong((B, 0, A)); es.parent = pe; s.nampak(es, beku); s.nampak(a, hingga=beku + .02)
    s.gerak(pe, 'skala', [(kem - .05, (1, 1, 1), s.LANTUN), (kem + .5, (1, 1, 1.09))])
    for x in (-1, 1): g = s.kotak((.05, .006, .006), (B + x * (w / 2 + .035), -w / 2, A + h), s.bahan('merah', .4, nyala=.6), .002); s.nampak(g, beku)
    tb = s.kotak((w * 1.004, w * 1.004, h * .09), (B, 0, A + h * 1.045), s.bahan('kuning', .3, nyala=.35), .002); s.timbul(tb, per, .25)
    tt = s.teks('+9%', .12, (B, -w / 2 - .02, A + h * .62), s.bahan('hitam', .4)); s.timbul(tt, per, .25)
    s.syot(S('c2') - .04, [(S('c2') - .04, (B + .9, -2.6, 1.35), (B, 0, .62), s.LAJU), (beku, (B + .42, -1.75, .98), (B, 0, .60)), (kem, (B + .30, -1.42, .95), (B, 0, .62), s.LAJU), (S('c3'), (B - .12, -1.28, .90), (B, 0, .62))], 42)

    # ---------- B2: penimbang ----------
    B2 = 112; s.studio(B2); s.bangku((B2, 0, 0)); hi = s.bahan('hitam', .35); ku = s.bahan('kuning', .3)
    s.silinder(.10, .02, (B2, 0, A + .01), hi, .005); s.silinder(.012, .42, (B2, 0, A + .22), hi, .002); s.bola(.024, (B2, 0, A + .43), ku); s.logo((B2, -.184, .443), .034)
    p = s.kosong((B2, 0, A + .43)); s.kotak((.62, .022, .022), (0, 0, 0), ku, .008, p)
    tr = T('c3', 'ringan')
    ay = [(S('c3'), 0), (T('c3', 'ais') + .1, 0, s.LAJU), (tr + .15, 13), (tr + .45, 9.5), (tr + .8, 11)]
    s.gerak(p, 'putar', [(k[0], (0, k[1], 0), *k[2:]) for k in ay])
    for sx, m, tm in ((-1, s.jernih('#DDF4FC', .55, .2, 14), T('c3', 'ais')), (1, s.bahan('#2BA7D8', .15), T('c3', 'saiz'))):
        g = s.kosong((sx * .30, 0, 0), p); s.gerak(g, 'putar', [(k[0], (0, -k[1], 0), *k[2:]) for k in ay])
        for q in (-1, 1): s.tiub([(0, 0, 0), (q * .085, 0, -.2)], .0025, hi, g, bengkok=False)
        s.silinder(.10, .012, (0, 0, -.205), ku, .004, induk=g)
        b = s.kotak((.13, .13, .13), (0, 0, -.133), m, .006, g)
    s.syot(S('c3') - .04, [(S('c3') - .04, (B2 - .5, -2.3, 1.0), (B2, 0, .76), s.LAJU), (T('c3', 'ais'), (B2 - .12, -1.95, .92), (B2, 0, .75)), (S('c4'), (B2 + .35, -1.75, .86), (B2, 0, .75))], 40)

    # ---------- C: laman rumah dibekukan ----------
    C = 200; r = s.kosong((C, 0, .18)); rumah(s, r)
    s.satah(300, (C, 0, 0), s.bahan('hijau', .9, corak='bintik', skala=.6, kuat=.08))
    for x in (-7.2, 7.4):
        s.tiub([(C + x, 4, 0), (C + x + .3, 4, 2.6), (C + x + .9, 3.9, 5.2)], .15, s.bahan('#9A7550', .8))
        for i in range(9): q = i * .698; s.tiub([(C + x + .9, 3.9, 5.2), (C + x + .9 + math.cos(q), 3.9 + math.sin(q), 5.7), (C + x + .9 + 2.1 * math.cos(q), 3.9 + 2.1 * math.sin(q), 4.6)], .09, s.bahan('#4B8C3F', .6))
    kerusi(s, (.9, -1.45, 0), r); mc = s.MatUji((.9, -1.40, .46 - .80), 0, 'lunjur', r)
    def bungkus(k, t0=None):
        m = s.jernih('#CDEEFB', .34, .1, .55); m2 = s.jernih('#E3F7FD', .5, .2, 0)
        z = s.kosong((0, 0, -.18), k); s.kotak((7.6, 5.1, 2.35), (0, 2.3, 1.175), m, .12, z); s.kotak((7.6, 7.6, .30), (0, .95, .10), m2, .08, z)
        if t0: s.gerak(z, 'skala', [(t0, (1, 1, .01), s.LAJU), (t0 + .75, (1, 1, 1))]); s.nampak(z, t0)
        g = random.Random(5)
        for i in range(26):
            ic = s.silinder(.045, 1, (-3 + i * .24, -2.38, 2.50), m2, 0, r2=.002, induk=k, putar=(180, 0, 0), sisi=12); L = g.uniform(.18, .55); ic.scale = (1, 1, L); ic.location.z -= L / 2
            if t0: s.timbul(ic, t0 + .35 + g.uniform(0, .35), .25)
        s.kotak((6.4, 2.5, .07), (0, -1.15, 2.70), s.bahan('#F2FAFD', .7), .03, k, (4, 0, 0)) if not t0 else s.timbul(s.kotak((6.4, 2.5, .07), (0, -1.15, 2.70), s.bahan('#F2FAFD', .7), .03, k, (4, 0, 0)), t0 + .4)
    bk = T('c4', 'bekukan'); bungkus(r, bk + .05)
    s.gerak(mc.J['leher'], 'putar', [(S('c4'), (26, 0, 0)), (bk + .3, (26, 0, 0), s.LAJU), (bk + .6, (30, 0, 34))])
    s.syot(S('c4') - .04, [(S('c4') - .04, (C + 2.6, -5.6, 1.9), (C + .8, -1.0, 1.25), s.LAJU), (bk, (C + 3.6, -8.6, 2.4), (C + .3, 0, 1.6), s.LAJU), (S('c5'), (C + 5.4, -14.5, 3.3), (C, 0, 1.9))], 34)

    # ---------- D: laut ----------
    X = 500; s.satah(3000, (X, 0, 0), s.air_laut())
    kap = s.kosong((X, 0, .35)); bungkus(kap); rumah(s, kap); kr = kerusi(s, (.9, -1.45, 0), kap)
    md = s.MatUji((.9, -1.40, .46 - .80), 0, 'lunjur', kap)
    s.logo((-1.6, -2.87, -.03), .24, (90, 0, 0), '#1B7F86', kap)
    s.kotak((7.8, 7.8, 5), (0, .95, -2.65), s.jernih('#BFE9F5', .5, .2, .4), .2, kap)
    t0, tk = S('c5'), min(T('c5', 'keluar', 2) - .5, T('c5', 'duit') - 1.0); ph = -46
    s.gerak(kap, 'y', [(t0 - .1, 24, s.LURUS), (tk, ph, s.LAJU), (tk + .25, ph - .6)])
    ay = [(t0 - .1 + i * .55, (2.2 * math.sin(i * 1.9), 2.6 * math.sin(i * 1.3 + 1), 0)) for i in range(int((tk - t0) / .55) + 1)]
    s.gerak(kap, 'putar', ay + [(tk - .02, (0, 0, 0), s.LAJU), (tk + .16, (13, 0, 0)), (tk + .7, (3, 0, 0))])
    for sx in (-1, 1):                               # buih haluan
        for i in range(9): b = s.bola((rnd.uniform(.12, .32), rnd.uniform(.12, .3), rnd.uniform(.06, .12)), (sx * (.3 + i * .42 + rnd.uniform(-.1, .1)), -3.0 - rnd.uniform(0, .25), -.36), s.bahan('putih', .8), kap); s.nampak(b, hingga=tk + .1)
    # Mat Uji tercampak pada "keluar"
    c0 = s.kosong((X, 0, 0)); mt = s.MatUji((X + .9, ph - 1.4, .46 - .80 + .35), 0, 'lunjur'); s.nampak(md.akar, hingga=tk + .04); s.nampak(mt.akar, tk + .04); mt.pose('lunjur', tk); mt.pose('terbang', tk + .22)
    L = .92; u_ = [i * L / 10 for i in range(11)]                 # balistik: mendarat kepala dahulu sejurus selepas "rumah"
    s.gerak(mt.akar, 'pos', [(tk + .04 + u, (X + .9 - .25 * u, ph - 1.4 - 5.2 * u / L, .01 + (1.80 + 4.9 * L * L) / L * u - 4.9 * u * u), s.LURUS) for u in u_] + [(tk + .04 + L + .06, (X + .9 - .25 * L, ph - 6.65, 1.62))])
    s.gerak(mt.akar, 'putar', [(tk + .04, (0, 0, 0), s.LURUS), (tk + .04 + L, (176, 8, 12))])
    kk = tk + .04 + L
    for i in range(5): mt.pose({'pahaKi': (-34 if i % 2 else 12, 14, 0), 'pahaKa': (14 if i % 2 else -30, -14, 0), 'lututKi': (50 if i % 2 else 12, 0, 0), 'lututKa': (10 if i % 2 else 46, 0, 0)}, kk + i * .15)
    g = random.Random(8)
    for i in range(26):                                             # pasir terpercik
        q = g.uniform(0, 6.3); d = g.uniform(.3, 1.1); o = s.bola(g.uniform(.02, .06), (0, 0, 0), s.bahan('#EBCB93', .9)); p0 = (X + .67, ph - 6.65, .5)
        s.gerak(o, 'pos', [(kk + j * .1, (p0[0] + math.cos(q) * d * j * .2, p0[1] + math.sin(q) * d * j * .2, p0[2] + g.uniform(3, 3.3) * (1.4 - d * .5) * j * .1 - 4.9 * (j * .1) ** 2), s.LURUS) for j in range(8)]); s.nampak(o, kk)
    for i in range(34):                                             # duit terpancut keluar pada "duit"
        q = g.uniform(0, 6.3); d = g.uniform(.4, 1.5); o = s.syiling(r=g.uniform(.045, .065)); v = g.uniform(4.2, 6.6); td = T('c5', 'duit') - .06 + (i % 12) * .025
        s.gerak(o, 'pos', [(td + j * .1, (X + .67 + math.cos(q) * d * j * .16, ph - 6.65 + math.sin(q) * d * j * .16 - j * .05, max(.60, .95 + v * j * .1 - 4.9 * (j * .1) ** 2)), s.LURUS) for j in range(13)])
        s.gerak(o, 'putar', [(td, (g.uniform(0, 360),) * 3, s.LURUS), (td + 1.2, (g.uniform(400, 1200), g.uniform(200, 900), 0))]); s.nampak(o, td)
    # pantai + jeti
    ps = s.bahan('#EBCB93', .95, corak='bintik', skala=2, kuat=.04); s.bola((60, 26, 1.1), (X, ph - 27.2, -.15), ps)
    for x, y, a, b, c in ((-34, -95, 30, 16, 17), (18, -110, 38, 20, 24), (60, -90, 26, 14, 12)): s.bola((a, b, c), (X + x, ph + y, 0), s.bahan('#3F7F4C', .9, corak='bintik', skala=.35, kuat=.1))
    pk = s.kosong((X - .55, ph - 4.5, .62)); ky = s.bahan('kayu', .6, corak='kayu', skala=3)
    for x in (-.95, .95): s.silinder(.07, 2.2, (x, .06, 1.1), ky, .01, induk=pk)
    s.kotak((2.3, .08, .62), (0, 0, 1.75), ky, .03, pk); s.teks('LANGKAWI', .34, (0, -.055, 1.75), s.bahan('krim', .5), .015, induk=pk)
    # feri
    fr = s.kosong((X - 14, -8, .2)); fr.rotation_euler.z = math.radians(-90)
    s.prisma([(-9, 0), (7, 0), (10, 2.1), (-9, 2.1)], 4.6, (0, 0, -.3), s.bahan('putih', .3), .1, fr); s.kotak((18.6, 4.66, .35), (-.0, 0, 1.0), s.bahan('biru', .3), .05, fr) ; s.kotak((13, 4, 1.7), (-1.6, 0, 2.6), s.bahan('putih', .3), .15, fr); s.kotak((12.4, 4.05, .7), (-1.6, 0, 2.75), s.bahan('hitam', .1), .1, fr); s.kotak((5, 3.2, 1.4), (1.2, 0, 4.1), s.bahan('putih', .3), .15, fr); s.kotak((4.6, 3.26, .55), (1.4, 0, 4.25), s.bahan('hitam', .1), .08, fr); s.silinder(.5, 1.4, (-4, 0, 4.0), s.bahan('oren', .4), .05, induk=fr)
    s.logo((0, 2.36, 1.42), .5, (90, 0, 180), 'biru', fr); s.logo((0, -2.36, 1.42), .5, (90, 0, 0), 'biru', fr)
    s.gerak(fr, 'y', [(t0 - .1, 6, s.LURUS), (tk + 2, -12)])
    ta = T('c5', 'tanpa'); y = lambda t: 24 + (ph - 24) * (t - t0 + .1) / (tk - t0 + .1)
    s.syot(t0 - .04, [(t0 - .04, (X + 9, y(t0) - 16, 3.4), (X - 1, y(t0), 1.9), s.LURUS), (ta, (X + 6.5, y(ta) - 10.5, 2.3), (X - .2, y(ta), 1.7), s.LURUS)], 34)
    s.syot(ta, [(ta, (X + 1.0, ph - 13.6, 1.75), (X + .3, ph + 4, 2.3), s.LURUS), (tk, (X + 1.0, ph - 13.0, 1.6), (X + .3, ph, 2.2), s.LAJU), (kk, (X + 1.1, ph - 12.2, 1.5), (X + .55, ph - 3, 1.95), s.LAJU), (M.TAMAT, (X + 1.0, ph - 11.0, 1.35), (X + .62, ph - 6, 1.75))], 32, goncang=[(tk, .022), (kk, .012)])
