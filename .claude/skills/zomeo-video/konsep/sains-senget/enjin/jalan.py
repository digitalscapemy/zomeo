"""Jalankan adegan.py sesuatu video dalam Blender (tanpa tetingkap).

  blender -b --factory-startup -P <enjin>/jalan.py -- <folder> --masa 0.5,2,4 [--skala 50]     frame terpilih -> export/_still/
  blender -b --factory-startup -P <enjin>/jalan.py -- <folder> --semua [--skala 100]           semua frame    -> export/_frame/ (sambung jika terhenti)
  blender -b --factory-startup -P <enjin>/jalan.py -- <folder> --zon                        ukur muka + tulisan -> export/zon.json (tiada render)
Pilihan: --sampel 48   --simpan (tulis export/adegan.blend)
"""
import sys, os, time; T0 = time.time()
SINI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, SINI)
import bpy, importlib.util, math
from masa import Masa
import senget

A = sys.argv[sys.argv.index('--') + 1:]
pil = lambda k, d: A[A.index(k) + 1] if k in A else d
V = os.path.abspath(A[0]); M = Masa(V); senget.FOLDER = V
sc = senget.mula(M, int(pil('--skala', 100)), int(pil('--sampel', 48)))
sp = importlib.util.spec_from_file_location('adegan', os.path.join(V, 'adegan.py')); mod = importlib.util.module_from_spec(sp); sp.loader.exec_module(mod)
mod.bina(senget, M)
print(f'bina {time.time() - T0:.1f}s, {len(sc.objects)} objek'); print(f'TAMAT {M.TAMAT:.2f}s, {sc.frame_end} frame, suara: {"ya" if M.ada_suara else "anggaran"}')
if '--simpan' in A: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(V, 'export', 'adegan.blend'))

# Hanya set di hadapan kamera berada dalam scene (set lain dicabut dari koleksi): jauh lebih pantas. Jarak antara set > 60 m.
sc.frame_set(1); JARAK, KOL = 60, sc.collection
akar = {}
for o in sc.objects:
    if o.type == 'CAMERA' or o.name.startswith(('matahari', 'syot')): continue
    r = o
    while r.parent: r = r.parent
    akar.setdefault(round(r.matrix_world.translation.x), []).append(o)
syot = sorted((m for m in sc.timeline_markers if m.camera), key=lambda m: m.frame); kini = [None]


def satu(f, keluar):
    kam = ([m for m in syot if m.frame <= f] or syot[:1])[-1].camera
    if kini[0] != kam.name:
        kini[0] = kam.name; sc.camera = kam; sc.frame_set(f); kx = kam.matrix_world.translation.x
        for x, isi in akar.items():
            for o in isi:
                ada, mahu = o.name in KOL.objects, abs(x - kx) <= JARAK
                if ada and not mahu: KOL.objects.unlink(o)
                if mahu and not ada: KOL.objects.link(o)
    sc.frame_set(f)
    t = time.time(); sc.render.filepath = keluar; bpy.ops.render.render(write_still=True); print(f'frame {f}: {time.time() - t:.1f}s', flush=True)


if '--zon' in A:
    import ukur; ukur.ukur(V, M, sc, syot)
elif '--semua' in A:
    D = os.path.join(V, 'export', '_frame'); os.makedirs(D, exist_ok=True)
    i, n = map(int, pil('--bahagian', '0/1').split('/')); u = math.ceil(sc.frame_end / n)      # setiap proses satu selang bersambung
    for f in range(1 + i * u, min(sc.frame_end, (i + 1) * u) + 1):
        p = os.path.join(D, f'{f:05d}.jpg')
        if not os.path.exists(p): satu(f, p)
else:
    D = os.path.join(V, 'export', '_still'); os.makedirs(D, exist_ok=True)
    for t in map(float, pil('--masa', '1').split(',')): satu(min(sc.frame_end, max(1, round(senget.F(t)))), os.path.join(D, f'{t:06.2f}.jpg'))
