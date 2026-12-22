# NN-<slug>. Set: A x=0 · B studio x=100 · C x=200 · D x=500   (jarak > 60 m)
import math, random


def bina(s, M):
    T, S = M.T, M.S
    # A: dunia biasa
    s.syot(0, [(0, (.6, -1.4, 1.3), (0, 0, .9), s.LAJU), (S('c2'), (.1, -.6, .95), (0, 0, .85))], 42)
    # B: studio
    B = 100; s.studio(B); s.bangku((B, 0, 0)); s.logo((B, -.184, .443), .034)
    s.syot(S('c2') - .04, [(S('c2') - .04, (B + .9, -2.6, 1.35), (B, 0, .62), s.LAJU), (S('c4'), (B, -1.4, .95), (B, 0, .62))], 42)
