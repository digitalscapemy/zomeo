"""Ukur scene tanpa merender (dalam Blender, `jalan.py --zon`): kotak skrin muka, tulisan 3D dan objek tumpuan kamera setiap 4 frame -> export/zon.json."""
import bpy, json, os
from mathutils import Vector
from masa import FPS
import senget, zon


def ukur(V, M, sc, syot):
    F = []; W, H = 1080, 1920; dg = bpy.context.evaluated_depsgraph_get()
    akar = lambda o: akar(o.parent) if o.parent else o
    muka = [(o, (-.165, .165, -.20, .13, -.04), o) for o in sc.objects if o.name.startswith('muka')] + senget.MUKA; huruf = [o for o in sc.objects if o.type == 'FONT' and not o.name.startswith('cetak')]
    keluarga = {}
    for o in sc.objects: keluarga.setdefault(akar(o), []).append(o)
    for f in range(1, sc.frame_end + 1, 4):
        kam = ([m for m in syot if m.frame <= f] or syot[:1])[-1].camera; sc.camera = kam; sc.frame_set(f); dg.update(); c = kam.evaluated_get(dg); P = c.calc_matrix_camera(dg, x=W, y=H) @ c.matrix_world.inverted(); asal = c.matrix_world.translation
        def skrin(p):
            q = P @ Vector((*p, 1)); return ((q.x / q.w + 1) * W / 2, (1 - q.y / q.w) * H / 2) if q.w > .02 else None
        def kotak(ps):
            s = [skrin(p) for p in ps]
            if not s or None in s: return None
            x, y = zip(*s); return [min(x), min(y), max(x), max(y)]
        nampak = lambda b: b and b[2] > 0 and b[0] < W and b[3] > 0 and b[1] < H and b[2] - b[0] > 12
        def terlindung(p, induk):
            v = p - asal; ada, _, _, _, o, _ = sc.ray_cast(dg, asal + v.normalized() * .02, v.normalized(), distance=max(0, v.length - .06)); return ada and not o.hide_render and akar(o.original) != akar(induk)
        r = dict(t=round((f - 1) / FPS, 3), muka=[], teks=[], utama=[])
        for o, (x0, x1, z0, z1, y), rujuk in muka:
            if rujuk.hide_render or any(k.hide_render for k in rujuk.children if k.type == 'MESH' and k.name.startswith('bola')): continue
            for k in o.children:                              # Muka: bibir z -.148; mulut terbuka lebih rendah
                if k.type == 'MESH' and k.name.startswith('bola') and k.location.z < -.149: z0 = -.15 - .05 * max(0, k.evaluated_get(dg).matrix_local.to_scale().z)
            m = o.evaluated_get(dg).matrix_world
            if (m.translation - asal).length > 60 or m.to_scale().x < .03 or (m.to_3x3() @ Vector((0, -1, 0))).dot(asal - m.translation) <= 0: continue
            b = kotak([m @ Vector((x, y, z)) for x in (x0, x1) for z in (z0, z1)])
            if nampak(b) and not terlindung(m @ Vector(((x0 + x1) / 2, y - .03, (z0 + z1) / 2)), o): r['muka'].append([round(v) for v in b])
        for o in huruf:
            e = o.evaluated_get(dg); m = e.matrix_world
            if o.hide_render or (m.translation - asal).length > 60 or m.to_scale().x < .03: continue
            b = kotak([m @ Vector(q) for q in e.bound_box]); pusat = m @ (sum((Vector(q) for q in e.bound_box), Vector()) / 8)
            if nampak(b) and (m.to_3x3() @ Vector((0, 0, 1))).dot(asal - pusat) > 0 and not terlindung(pusat, o): r['teks'].append(dict(isi=o.data.body, kotak=[round(v) for v in b], logo=bool(o.parent and o.parent.name.startswith('logo'))))
        ke = bpy.data.objects.get(kam.name + '-sasaran').evaluated_get(dg).matrix_world.translation; pilih = None; R = c.matrix_world.to_3x3(); j = (ke - asal).length * .05
        for dx in (0, -1, 1):
            for dy in (0, -1, 1):
                v = (ke + R @ Vector((dx * j, dy * j, 0)) - asal).normalized(); ada, p, _, _, o, _ = sc.ray_cast(dg, asal, v)
                if not ada or o.hide_render: continue
                q = [e.evaluated_get(dg) for e in keluarga[akar(o.original)] if e.type in ('MESH', 'CURVE') and not e.hide_render]; b = kotak([e.matrix_world @ Vector(k) for e in q for k in e.bound_box])
                if not b or zon.luas(b) > W * H * .35 or (b[2] - b[0]) > W * 1.05: continue       # latar, bukan objek
                d = (p - asal).length
                if pilih is None or d < pilih[0]: pilih = (d, b)
        if pilih: r['utama'].append([round(v) for v in pilih[1]])
        F.append(r)
    json.dump(dict(sidik=zon.sidik(V, M), frame=F), open(os.path.join(V, 'export', 'zon.json'), 'w', encoding='utf-8'), ensure_ascii=False)
