"""Enjin Sains Senget (Blender 5.x, bpy). Unit meter, z ke atas. Dipanggil oleh jalan.py; lihat rujukan/enjin.md."""
import bpy, math, random
import bmesh, os
from mathutils import Vector, Euler, Matrix
from masa import FPS
from jenama import channel

F = lambda t: t * FPS + 1                       # saat -> nombor frame
D = math.radians
LICIN, TETAP, LURUS, LAJU, LANTUN = 'LICIN', 'TETAP', 'LURUS', 'LAJU', 'LANTUN'
WARNA = dict(kuning='#FFD91F', hitam='#1C1D22', merah='#D8322A', krim='#F3E7CF', kayu='#A8683A', hijau='#7DB85C', laut='#0E7C86',
             putih='#F5F4EF', oren='#EE7A2B', pic='#F6B48F', kelabu='#8D9298', biru='#2F7FC1', teh='#B4480F')


def hex3(h):
    h = WARNA.get(h, h).lstrip('#')
    return tuple(((c / 12.92) if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))) + (1,)


# ---------- persediaan ----------
def mula(masa, skala=100, sampel=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    r = sc.render
    r.engine = 'CYCLES'
    try:
        p = bpy.context.preferences.addons['cycles'].preferences
        for jenis in ('OPTIX', 'CUDA', 'METAL', 'HIP'):
            try: p.compute_device_type = jenis
            except TypeError: continue
            p.get_devices()
            guna = [d for d in p.devices if d.type == jenis]
            if guna:
                for d in p.devices: d.use = d.type == jenis
                sc.cycles.device = 'GPU'; print('peranti:', jenis, guna[0].name); break
    except Exception as e: print('GPU tidak digunakan:', e)
    sc.cycles.samples = sampel; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.denoising_use_gpu = True; sc.cycles.adaptive_threshold = .03
    sc.cycles.max_bounces = 10; sc.cycles.transparent_max_bounces = 16; sc.cycles.transmission_bounces = 8
    sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False; sc.cycles.sample_clamp_indirect = 4
    r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, skala
    r.fps = FPS; r.use_persistent_data = True
    r.use_motion_blur = True; r.motion_blur_shutter = .45; r.motion_blur_position = 'START'    # START: potongan tidak menjadi kabur
    r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95
    sc.view_settings.view_transform = 'AgX'
    for look in ('AgX - Medium High Contrast', 'Medium High Contrast'):
        try: sc.view_settings.look = look; break
        except TypeError: pass
    sc.view_settings.exposure = .08
    sc.frame_start, sc.frame_end = 1, math.ceil(F(masa.TAMAT))
    langit(); matahari()
    return sc


def langit(bawah='#0F6E75', ufuk='#FFE3C2', tengah='#FFB49A', atas='#4FB0C2'):
    """Langit senja teal-pic: tanda pengenal konsep ini."""
    w = bpy.data.worlds.new('langit'); bpy.context.scene.world = w; w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    tc, sp, rm = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB')
    mp = n.new('ShaderNodeMapRange'); mp.inputs[1].default_value, mp.inputs[2].default_value = -.3, .7
    l.new(tc.outputs['Generated'], sp.inputs[0]); l.new(sp.outputs[2], mp.inputs[0]); l.new(mp.outputs[0], rm.inputs[0])
    c = rm.color_ramp; c.elements[0].position, c.elements[0].color = .285, hex3(bawah); c.elements[1].position, c.elements[1].color = 1, hex3(atas)
    for p, h in ((.302, ufuk), (.50, tengah)): c.elements.new(p).color = hex3(h)
    bg = n['Background']; bg.inputs[1].default_value = 1.0; l.new(rm.outputs[0], bg.inputs[0])


def matahari(kuasa=3.6, putar=(50, 0, 38), warna='#FFE3BF'):
    d = bpy.data.lights.new('matahari', 'SUN'); d.energy, d.angle, d.color = kuasa, D(5), hex3(warna)[:3]
    o = bpy.data.objects.new('matahari', d); bpy.context.collection.objects.link(o); o.rotation_euler = Euler(map(D, putar)); return o


def lampu(pos, ke, kuasa=150, saiz=1.5, warna='#FFFFFF'):
    d = bpy.data.lights.new('lampu', 'AREA'); d.energy, d.size, d.color = kuasa, saiz, hex3(warna)[:3]
    o = bpy.data.objects.new('lampu', d); bpy.context.collection.objects.link(o); o.location = pos
    o.rotation_euler = (Vector(ke) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o


# ---------- bahan ----------
def bahan(warna='putih', kasar=.45, logam=0, nyala=0, corak=None, skala=8, kuat=.12, lut=1, nama=None):
    """corak: 'kayu' | 'bintik' | 'grid' | None. nyala = cahaya sendiri. lut < 1 = lut sinar."""
    m = bpy.data.materials.new(nama or f'b-{warna}'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; c = hex3(warna)
    b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = kasar; b.inputs['Metallic'].default_value = logam
    b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = nyala; b.inputs['Alpha'].default_value = lut
    if corak:
        tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); l.new(tc.outputs['Object'], mp.inputs[0]); rm = n.new('ShaderNodeValToRGB')
        gelap = tuple(v * (1 - 3 * kuat) for v in c[:3]) + (1,)
        if corak == 'grid':
            br = n.new('ShaderNodeTexBrick'); br.offset = 0; br.inputs['Color1'].default_value = br.inputs['Color2'].default_value = c
            br.inputs['Mortar'].default_value = hex3('krim'); br.inputs['Scale'].default_value = skala; br.inputs['Mortar Size'].default_value = .012
            br.inputs['Brick Width'].default_value = br.inputs['Row Height'].default_value = .5
            l.new(mp.outputs[0], br.inputs['Vector'])
            cd, jr, mx = n.new('ShaderNodeCameraData'), n.new('ShaderNodeMapRange'), n.new('ShaderNodeMix'); mx.data_type = 'RGBA'      # garis pudar bila jauh
            jr.inputs[1].default_value, jr.inputs[2].default_value = 4, 16; l.new(cd.outputs['View Distance'], jr.inputs[0]); l.new(jr.outputs[0], mx.inputs[0])
            l.new(br.outputs['Color'], mx.inputs[6]); mx.inputs[7].default_value = c; l.new(mx.outputs[2], b.inputs['Base Color'])
        else:
            ns = n.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = skala; ns.inputs['Detail'].default_value = 5
            if corak == 'kayu': mp.inputs['Scale'].default_value = (.35, 5, 5)
            rm.color_ramp.elements[0].position, rm.color_ramp.elements[1].position = .35, .65
            rm.color_ramp.elements[0].color, rm.color_ramp.elements[1].color = gelap, c
            l.new(mp.outputs[0], ns.inputs['Vector']); l.new(ns.outputs[0], rm.inputs[0]); l.new(rm.outputs[0], b.inputs['Base Color'])
    return m


def kaca(warna='#FFFFFF', kasar=0, ior=1.45, nama='kaca'):
    m = bahan(warna, kasar, nama=nama); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value = 1; b.inputs['IOR'].default_value = ior; return m


def jernih(warna='#CDEFFA', pekat=.25, kasar=.08, retak=0, nama='jernih'):
    """Lut sinar tanpa pembiasan: isi di dalam tetap jelas (ais, air, x-ray). pekat 0-1. retak = urat putih ais."""
    m = bpy.data.materials.new(nama); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']; b.inputs['Base Color'].default_value = hex3(warna); b.inputs['Roughness'].default_value = kasar
    t = n.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = hex3(warna); x = n.new('ShaderNodeMixShader'); lw = n.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .25
    a = n.new('ShaderNodeMath'); a.operation = 'ADD'; a.inputs[1].default_value = pekat; a.use_clamp = True; l.new(lw.outputs['Facing'], a.inputs[0]); hasil = a
    if retak:
        v = n.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = retak; tc = n.new('ShaderNodeTexCoord'); l.new(tc.outputs['Object'], v.inputs['Vector'])
        mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[3].default_value, mr.inputs[4].default_value = 0, .025, .35, 0
        h = n.new('ShaderNodeMath'); h.operation = 'ADD'; h.use_clamp = True; l.new(v.outputs['Distance'], mr.inputs[0]); l.new(mr.outputs[0], h.inputs[0]); l.new(a.outputs[0], h.inputs[1]); hasil = h
    l.new(hasil.outputs[0], x.inputs[0]); l.new(t.outputs[0], x.inputs[1]); l.new(b.outputs[0], x.inputs[2]); l.new(x.outputs[0], n['Material Output'].inputs[0]); return m


def air_laut(warna='laut', skala=.25, tinggi=.6):
    m = bahan(warna, .12, nama='laut'); n, l = m.node_tree.nodes, m.node_tree.links
    tc, ns, bp = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeBump')
    ns.noise_dimensions = '4D'; ns.inputs['Scale'].default_value = skala; ns.inputs['Detail'].default_value = 6; bp.inputs['Strength'].default_value = tinggi; bp.inputs['Distance'].default_value = 1.2
    w = ns.inputs['W']; w.default_value = 0; w.keyframe_insert('default_value', frame=1); w.default_value = 30 * .9; w.keyframe_insert('default_value', frame=F(30))
    for k in lengkung(m.node_tree): 
        for p in k.keyframe_points: p.interpolation = 'LINEAR'
    l.new(tc.outputs['Object'], ns.inputs['Vector']); l.new(ns.outputs[0], bp.inputs['Height']); l.new(bp.outputs[0], n['Principled BSDF'].inputs['Normal']); return m


# ---------- bentuk ----------
def _bm(cipta):
    """Bina mesh terus (bpy.ops jadi sangat perlahan bila objek banyak)."""
    b = bmesh.new(); cipta(b); d = bpy.data.meshes.new('m'); b.to_mesh(d); b.free(); o = bpy.data.objects.new('o', d); bpy.context.collection.objects.link(o); return o


def _siap(o, nama, m, licin=True, induk=None):
    o.name = nama
    if m: o.data.materials.append(m)
    if licin and o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = True
    if induk: o.parent = induk
    return o


def kotak(saiz, pos=(0, 0, 0), m=None, bulat=.02, induk=None, putar=(0, 0, 0), nama='kotak'):
    """pos = pusat. bulat = jejari bucu."""
    o = _bm(lambda b: bmesh.ops.create_cube(b, size=1, matrix=Matrix.Diagonal((*saiz, 1))))
    o.location = pos; o.rotation_euler = Euler(map(D, putar))
    if bulat:
        b = o.modifiers.new('bucu', 'BEVEL'); b.width = min(bulat, min(saiz) * .49); b.segments = 4; b.harden_normals = False
    return _siap(o, nama, m, bool(bulat), induk)


def satah(saiz, pos=(0, 0, 0), m=None, nama='satah'):
    o = _bm(lambda b: bmesh.ops.create_grid(b, x_segments=1, y_segments=1, size=saiz / 2)); o.location = pos; return _siap(o, nama, m, False)


def silinder(r, t, pos=(0, 0, 0), m=None, bulat=.01, r2=None, induk=None, putar=(0, 0, 0), sisi=48, nama='silinder'):
    o = _bm(lambda b: bmesh.ops.create_cone(b, cap_ends=True, segments=sisi, radius1=r, radius2=r if r2 is None else r2, depth=t)); o.location = pos; o.rotation_euler = Euler(map(D, putar))
    if bulat: b = o.modifiers.new('bucu', 'BEVEL'); b.width = bulat; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = D(40)
    _siap(o, nama, m, True, induk)
    e = o.modifiers.new('tepi', 'EDGE_SPLIT') if not bulat else None
    if e: e.split_angle = D(40)
    return o


def bola(r, pos=(0, 0, 0), m=None, induk=None, nama='bola'):
    """r = jejari atau (rx, ry, rz)."""
    o = _bm(lambda b: bmesh.ops.create_uvsphere(b, u_segments=40, v_segments=24, radius=1, matrix=Matrix.Diagonal((*(r if isinstance(r, (tuple, list)) else (r, r, r)), 1)))); o.location = pos
    return _siap(o, nama, m, True, induk)


def larik(profil, pos=(0, 0, 0), m=None, sisi=64, induk=None, nama='larik'):
    """Bentuk pusing (gelas, botol, periuk): profil [(jejari, z), ...]."""
    v, f = [], []
    for r, z in profil:
        for i in range(sisi): a = 2 * math.pi * i / sisi; v.append((r * math.cos(a), r * math.sin(a), z))
    for j in range(len(profil) - 1):
        for i in range(sisi): k = (i + 1) % sisi; f.append((j * sisi + i, j * sisi + k, (j + 1) * sisi + k, (j + 1) * sisi + i))
    d = bpy.data.meshes.new(nama); d.from_pydata(v, [], f); d.update(); o = bpy.data.objects.new(nama, d); bpy.context.collection.objects.link(o); o.location = pos
    _siap(o, nama, m, True, induk); e = o.modifiers.new('tepi', 'EDGE_SPLIT'); e.split_angle = D(50); return o


def prisma(titik, tebal, pos=(0, 0, 0), m=None, bulat=.01, induk=None, putar=(0, 0, 0), nama='prisma'):
    """Poligon [(x, z), ...] ditebalkan ikut y (bumbung, badan bot dari sisi)."""
    n = len(titik); v = [(x, -tebal / 2, z) for x, z in titik] + [(x, tebal / 2, z) for x, z in titik]
    f = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    d = bpy.data.meshes.new(nama); d.from_pydata(v, [], f); d.update(); o = bpy.data.objects.new(nama, d); bpy.context.collection.objects.link(o); o.location = pos; o.rotation_euler = Euler(map(D, putar))
    b = bmesh.new(); b.from_mesh(d); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(d); b.free()
    if bulat: b = o.modifiers.new('bucu', 'BEVEL'); b.width = bulat; b.segments = 3
    return _siap(o, nama, m, False, induk)


def tiub(titik, r=.02, m=None, induk=None, tutup=False, bengkok=True, nama='tiub'):
    c = bpy.data.curves.new(nama, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 4; c.use_fill_caps = True
    s = c.splines.new('NURBS' if bengkok else 'POLY'); s.points.add(len(titik) - 1); s.use_cyclic_u = tutup
    if bengkok: s.order_u = 3; s.use_endpoint_u = True
    for p, q in zip(s.points, titik): p.co = (*q, 1)
    o = bpy.data.objects.new(nama, c); bpy.context.collection.objects.link(o); o.data.materials.append(m) if m else None; o.parent = induk; return o


def dawai(saiz, pos, m, r=.006, induk=None):
    """Rangka dawai kotak: untuk 'buka' benda dan tunjuk isinya."""
    k = kosong(pos, induk, 'dawai'); x, y, z = (s / 2 for s in saiz)
    B = [(sx * x, sy * y) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    for i in range(4):
        a, b = B[i], B[(i + 1) % 4]
        for p, q in (((*a, -z), (*b, -z)), ((*a, z), (*b, z)), ((*a, -z), (*a, z))): tiub([p, q], r, m, k, bengkok=False)
    return k


def teks(tulisan, saiz=.2, pos=(0, 0, 0), m=None, tebal=.01, putar=(90, 0, 0), fon=None, induk=None, cetak=False):
    """cetak=True: hiasan yang tercetak pada benda (nombor kalendar, surat berterbangan), bukan untuk dibaca; semakan zon melangkaunya."""
    c = bpy.data.curves.new('teks', 'FONT'); c.body = tulisan; c.size = saiz; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = tebal; c.bevel_depth = 0
    c.font = bpy.data.fonts.load(fon or os.path.join(os.path.dirname(__file__), '..', 'assets', 'fon', 'Poppins-Bold.ttf'), check_existing=True)
    o = bpy.data.objects.new('cetak' if cetak else 'teks', c); bpy.context.collection.objects.link(o); o.location = pos; o.rotation_euler = Euler(map(D, putar)); o.data.materials.append(m) if m else None; o.parent = induk; return o


FOLDER = '.'          # folder video (diisi oleh jalan.py)
MUKA = []             # (objek, (x0, x1, z0, z1, y) setempat, objek yang disorok bila tiada muka): dibaca oleh ukur.py


def gambar(fail, lebar, pos=(0, 0, 0), putar=(90, 0, 0), induk=None, nyala=0):
    """Gambar rata dari <folder video>/gambar/ (poster, label, pemandangan). Lut sinar ikut alfa PNG."""
    im = bpy.data.images.load(os.path.join(FOLDER, 'gambar', fail), check_existing=True); m = bahan('putih', .5, nama='gambar'); n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
    t = n.new('ShaderNodeTexImage'); t.image = im; l.new(t.outputs[0], b.inputs['Base Color']); l.new(t.outputs[1], b.inputs['Alpha']); l.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = nyala
    w, h = lebar / 2, lebar / 2 * im.size[1] / im.size[0]; d = bpy.data.meshes.new('gambar'); d.from_pydata([(-w, -h, 0), (w, -h, 0), (w, h, 0), (-w, h, 0)], [], [(0, 1, 2, 3)]); u = d.uv_layers.new()
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): u.data[i].uv = c
    o = bpy.data.objects.new('gambar', d); bpy.context.collection.objects.link(o); o.location = pos; o.rotation_euler = Euler(map(D, putar)); return _siap(o, 'gambar', m, False, induk)


def logo(pos=(0, 0, 0), saiz=.2, putar=(90, 0, 0), warna='krim', induk=None, nama=None):
    """Logo channel, saiz = tinggi huruf. Tampal pada benda dalam scene, bukan terapung di skrin. Nama dari jenama.json; huruf terakhir kuning dan tersenget."""
    k = kosong(pos, induk, 'logo', putar); bah = []; nama = channel() if nama is None else nama
    if len(nama) < 2: return k
    for t, w in ((nama[:-1], warna), (nama[-1], 'kuning')):
        o = teks(t, saiz, (0, 0, 0), bahan(w, .4), saiz * .05, (0, 0, 0), induk=k); o.data.align_x = 'LEFT'; o.data.align_y = 'BOTTOM_BASELINE'; bpy.context.view_layer.update(); bah.append((o, o.dimensions.x))
    x = -(bah[0][1] + bah[1][1] + saiz * .09) / 2; y0 = -saiz * .35; bah[0][0].location = (x, y0, 0)
    bah[1][0].location = (x + bah[0][1] + saiz * .05, y0 + saiz * .035, saiz * .01); bah[1][0].rotation_euler = Euler((0, 0, D(-13))); return k


def syiling(pos=(0, 0, 0), r=.05, induk=None):
    k = kosong(pos, induk, 'syiling'); e = bahan('#F7B500', .2, .6); silinder(r, r * .22, (0, 0, 0), e, r * .04, induk=k); silinder(r * .74, r * .26, (0, 0, 0), bahan('#C98500', .3, .5), r * .02, induk=k); return k


def kosong(pos=(0, 0, 0), induk=None, nama='kosong', putar=(0, 0, 0)):
    o = bpy.data.objects.new(nama, None); bpy.context.collection.objects.link(o); o.location = pos; o.rotation_euler = Euler(map(D, putar)); o.parent = induk; return o


# ---------- gerak ----------
def lengkung(pemilik):
    """Semua f-curve sesuatu ID (Blender 4 dan 5)."""
    ad = pemilik.animation_data
    if not ad or not ad.action: return []
    a = ad.action
    if hasattr(a, 'fcurves'): return list(a.fcurves)
    return [f for ly in a.layers for st in ly.strips for bag in st.channelbags for f in bag.fcurves]


def gerak(o, apa, kunci):
    """apa: 'pos' | 'putar' (darjah) | 'skala' | 'x' | 'y' | 'z'. kunci: [(saat, nilai, cara menuju kunci berikutnya)]."""
    laluan, idx = dict(pos=('location', -1), putar=('rotation_euler', -1), skala=('scale', -1), x=('location', 0), y=('location', 1), z=('location', 2))[apa]
    cara = {}
    for k in kunci:
        t, v, c = (*k, LICIN)[:3]
        if apa == 'putar': v = tuple(map(D, v))
        if apa == 'skala' and not isinstance(v, (tuple, list)): v = (v,) * 3
        if idx < 0: setattr(o, laluan, v)
        else: getattr(o, laluan)[idx] = v
        o.keyframe_insert(laluan, index=idx, frame=F(t)); cara[round(F(t), 3)] = c
    for f in lengkung(o):
        if f.data_path != laluan or (idx >= 0 and f.array_index != idx): continue
        for p in f.keyframe_points:
            c = cara.get(round(p.co[0], 3))
            if c: p.interpolation, p.easing = {LICIN: ('CUBIC', 'EASE_IN_OUT'), TETAP: ('CONSTANT', 'AUTO'), LURUS: ('LINEAR', 'AUTO'), LAJU: ('QUART', 'EASE_OUT'), LANTUN: ('BACK', 'EASE_OUT')}[c]
        f.update()
    return o


def nampak(o, dari=None, hingga=None):
    """Tunjuk objek (dan anaknya) hanya antara dua saat."""
    for x in [o, *o.children_recursive]:
        if dari is not None:
            x.hide_render = True; x.keyframe_insert('hide_render', frame=0); x.hide_render = False; x.keyframe_insert('hide_render', frame=round(F(dari)))
        elif hingga is not None: x.hide_render = False; x.keyframe_insert('hide_render', frame=0)      # tanpa kunci awal, objek hilang dari mula
        if hingga is not None: x.hide_render = True; x.keyframe_insert('hide_render', frame=round(F(hingga)))


def timbul(o, t, lama=.3): 
    """Muncul dengan lantunan kecil pada saat t."""
    s = tuple(o.scale); gerak(o, 'skala', [(t - .01, .001, LANTUN), (t + lama, s)]); nampak(o, t); return o


def sorot(m, t, warna='merah', lama=.55, kuat=.9):
    """Benda bertukar warna sekejap bila disebut. m = bahan milik benda itu sahaja."""
    b = m.node_tree.nodes['Principled BSDF']; e, s = b.inputs['Emission Color'], b.inputs['Emission Strength']; e.default_value = hex3(warna)
    for tt, v in ((t - .08, 0), (t + .04, kuat), (t + lama * .7, kuat), (t + lama, 0)): s.default_value = v; s.keyframe_insert('default_value', frame=F(tt))


def nilai(m, nama, kunci):
    """Animasikan satu input Principled (cth 'Alpha')."""
    i = m.node_tree.nodes['Principled BSDF'].inputs[nama]
    for t, v in kunci: i.default_value = v; i.keyframe_insert('default_value', frame=F(t))


def bahan_gambar(fail, kasar=.5, nyala=0):
    """Bahan daripada <folder video>/gambar/<fail>, ikut UV (guna dengan kain)."""
    m = bahan('putih', kasar, nama='gambar'); n, l = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']; t = n.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(os.path.join(FOLDER, 'gambar', fail), check_existing=True); l.new(t.outputs[0], b.inputs['Base Color']); l.new(t.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = nyala; return m


def kain(f, t0, t1, m, pos=(0, 0, 0), nu=28, nv=14, tebal=.004, langkah=2, nama='kain', peta=None):
    """Kepingan yang berubah bentuk (doh, kertas, kain). f(u, v, t) -> (x, y, z) relatif kepada pos; u, v 0..1. Bentuk dibakar setiap `langkah` frame."""
    n = max(1, math.ceil((F(t1) - F(t0)) / langkah)); saat = [t0 + i * langkah / FPS for i in range(n + 1)]; uv = [(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]
    d = bpy.data.meshes.new(nama); w = nu + 1; d.from_pydata([f(u, v, t0) for u, v in uv], [], [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(nv) for i in range(nu)])
    la = d.uv_layers.new()
    for g in d.loops: q = uv[g.vertex_index]; la.data[g.index].uv = peta(*q) if peta else q      # peta: cebisan guna sebahagian tekstur
    o = bpy.data.objects.new(nama, d); bpy.context.collection.objects.link(o); o.location = pos
    for t in saat: k = o.shape_key_add(from_mix=False); k.data.foreach_set('co', [c for u, v in uv for c in f(u, v, t)]); k.interpolation = 'KEY_LINEAR'
    K = d.shape_keys; K.use_relative = False
    for t, k in ((saat[0], K.key_blocks[0]), (saat[-1], K.key_blocks[-1])): K.eval_time = k.frame; K.keyframe_insert('eval_time', frame=F(t))
    for c in lengkung(K):
        for p in c.keyframe_points: p.interpolation = 'LINEAR'
    if tebal: s = o.modifiers.new('tebal', 'SOLIDIFY'); s.thickness = tebal; s.offset = 0
    return _siap(o, nama, m)


def malam(selang):
    """Langit malam dalam selang [(dari, hingga)]; selebihnya langit senja biasa. Lampu dalam set mesti disediakan sendiri."""
    nt = bpy.context.scene.world.node_tree; rm = next(n for n in nt.nodes if n.type == 'VALTORGB'); mt = bpy.data.objects['matahari'].data
    senja = [tuple(e.color) for e in rm.color_ramp.elements]; gelap = [hex3(h) for h in ('#0A0D20', '#3B2E5E', '#1A2150', '#090E2A')]; kuasa = mt.energy
    kunci = sorted({0.0: False, **{h: False for _, h in selang}, **{d: True for d, _ in selang}}.items())
    for t, g in kunci:
        f = 0 if t <= 0 else round(F(t))
        for i, c in enumerate(gelap if g else senja): rm.color_ramp.elements[i].color = c; nt.keyframe_insert(f'nodes["{rm.name}"].color_ramp.elements[{i}].color', frame=f)
        mt.energy = .35 if g else kuasa; mt.keyframe_insert('energy', frame=f)
    for x in (nt, mt):
        for c in lengkung(x):
            for p in c.keyframe_points: p.interpolation = 'CONSTANT'


# ---------- kamera ----------
_ke = [0]
def syot(t, kunci, kanta=35, goncang=0, kabur=None):
    """Satu syot bermula saat t (potongan terus). kunci: [(saat, dari, pandang[, cara])]. kabur = (fstop) fokus pada sasaran."""
    _ke[0] += 1; n = f'syot{_ke[0]:02d}'
    c = bpy.data.cameras.new(n); c.lens = kanta; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.clip_start = .01; c.clip_end = 5000
    o = bpy.data.objects.new(n, c); s = kosong(nama=n + '-sasaran'); bpy.context.collection.objects.link(o)
    gerak(o, 'pos', [(k[0], k[1], *(k[3:4])) for k in kunci]); gerak(s, 'pos', [(k[0], k[2], *(k[3:4])) for k in kunci])
    j = o.constraints.new('TRACK_TO'); j.target = s; j.track_axis = 'TRACK_NEGATIVE_Z'; j.up_axis = 'UP_Y'
    if kabur: c.dof.use_dof = True; c.dof.focus_object = s; c.dof.aperture_fstop = kabur
    if goncang:                                      # hentakan: [(saat, kuat)]
        g = random.Random(4)
        for t0, k in goncang:
            for i in range(14):
                q = k * (1 - i / 13); c.shift_x, c.shift_y = g.uniform(-q, q), g.uniform(-q, q); f = round(F(t0)) + i
                c.keyframe_insert('shift_x', frame=f); c.keyframe_insert('shift_y', frame=f)
    mk = bpy.context.scene.timeline_markers.new(n, frame=max(1, round(F(t)))); mk.camera = o
    if _ke[0] == 1: bpy.context.scene.camera = o
    return o


# ---------- dunia kita ----------
def studio(ox, warna='#1B7F86'):
    """Studio penerangan: lantai jubin teal bergaris krim di bawah langit senja, dengan lampu. Pusat (ox, 0, 0)."""
    m = bahan(warna, .35, corak='grid', skala=.9); m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .15; o = satah(800, (ox, 0, 0), m)
    lampu((ox - 2.2, -2.5, 3.2), (ox, 0, .8), 130, 2); lampu((ox + 2.6, 1.6, 2.2), (ox, 0, .8), 90, 1.2, '#FFC79A'); return o


def bangku(pos, m=None):
    """Bangku plastik merah kedai makan: alas benda dalam studio. Permukaan atas = z + 0.46."""
    m = m or bahan('merah', .3); k = kosong(pos, nama='bangku')
    kotak((.36, .36, .035), (0, 0, .4425), m, .017, k); kotak((.33, .33, .05), (0, 0, .405), m, .02, k); silinder(.028, .003, (0, 0, .4595), bahan('hitam'), 0, induk=k)
    for sx in (-1, 1):
        for sy in (-1, 1): kotak((.05, .05, .42), (sx * .15, sy * .15, .205), m, .015, k, (sy * 3.5, -sx * 3.5, 0))
    for s in (-1, 1): kotak((.29, .02, .035), (0, s * .157, .17), m, .008, k); kotak((.02, .29, .035), (s * .157, 0, .17), m, .008, k)
    return k


class MatUji:
    """Patung ujian kuning: satu-satunya 'manusia'. Tinggi 1.7 m, menghadap -y. akar = tapak kaki (atau punggung bila duduk).
    pose({'bahuKi': (x,y,z), ...}, saat). Sendi: badan, dada, leher, bahuKi/Ka, sikuKi/Ka, pahaKi/Ka, lututKi/Ka (darjah)."""
    TINGGI_PINGGUL = .88
    POSE = dict(
        berdiri=dict(bahuKi=(0, 8, 0), bahuKa=(0, -8, 0), sikuKi=(-8, 0, 0), sikuKa=(-8, 0, 0)),
        duduk=dict(pahaKi=(-88, 0, 0), pahaKa=(-88, 0, 0), lututKi=(86, 0, 0), lututKa=(86, 0, 0), bahuKi=(-28, 6, 0), bahuKa=(-28, -6, 0), sikuKi=(-50, 0, 0), sikuKa=(-50, 0, 0)),
        lunjur=dict(badan=(-38, 0, 0), leher=(26, 0, 0), pahaKi=(-46, 0, 3), pahaKa=(-40, 0, -3), lututKi=(8, 0, 0), lututKa=(3, 0, 0), bahuKi=(-150, 28, 0), bahuKa=(-150, -28, 0), sikuKi=(-118, 0, -28), sikuKa=(-118, 0, 28)),
        terbang=dict(bahuKi=(-20, 120, 0), bahuKa=(10, -130, 0), sikuKi=(-30, 0, 0), sikuKa=(-15, 0, 0), pahaKi=(-50, 25, 0), pahaKa=(25, -20, 0), lututKi=(60, 0, 0), lututKa=(35, 0, 0), leher=(-15, 0, 10)))

    def __init__(s, pos=(0, 0, 0), putar=0, pose='berdiri', induk=None, skala=1):
        k = bahan('kuning', .38); h = bahan('hitam', .5); p = bahan('putih', .4); s.akar = kosong(pos, induk, 'MatUji', (0, 0, putar)); s.akar.scale = (skala,) * 3
        s.J = J = {}; J['badan'] = b = kosong((0, 0, s.TINGGI_PINGGUL), s.akar)
        bola((.145, .105, .10), (0, 0, .02), k, b); bola((.115, .085, .10), (0, 0, .13), h, b)
        J['dada'] = d = kosong((0, 0, .15), b); bola((.175, .115, .20), (0, 0, .17), k, d); s._tanda(d, (0, -.108, .20), .05, h, p)
        J['leher'] = l = kosong((0, 0, .36), d); silinder(.045, .10, (0, 0, .02), h, induk=l); bola((.108, .122, .148), (0, -.008, .185), k, l)
        for sx in (-1, 1): bola((.013, .008, .017), (sx * .042, -.121, .20), h, l); s._tanda(l, (sx * .108, 0, .19), .036, h, p, sisi=sx)
        MUKA.append((l, (-.10, .10, .05, .32, -.12), l))
        for n, sx in (('Ki', 1), ('Ka', -1)):
            J['bahu' + n] = a = kosong((sx * .195, 0, .285), d); bola(.056, (0, 0, 0), h, a); s._anggota(a, .27, .046, .040, k)
            J['siku' + n] = e = kosong((0, 0, -.28), a); bola(.040, (0, 0, 0), h, e); s._anggota(e, .23, .040, .030, k); bola((.030, .042, .062), (0, 0, -.285), h, e); bola((.013, .015, .034), (-sx * .012, -.040, -.262), h, e)
            J['paha' + n] = q = kosong((sx * .085, 0, -.03), b); bola(.066, (0, 0, 0), h, q); s._anggota(q, .38, .070, .052, k)
            J['lutut' + n] = u = kosong((0, 0, -.40), q); bola(.052, (0, 0, 0), h, u); s._anggota(u, .36, .052, .036, k); bola((.046, .115, .042), (0, -.052, -.41), h, u)
        s.pose(pose)

    @staticmethod
    def _anggota(induk, t, r1, r2, m):
        n = 12; larik([(.001, 0)] + [((r1 + (r2 - r1) * i / n) * (.55 + .45 * math.sin(math.pi * min(1, max(0, .16 + .68 * i / n)))) * 1.08, -t * i / n) for i in range(n + 1)] + [(.001, -t)], m=m, sisi=28, induk=induk)

    @staticmethod
    def _tanda(induk, pos, r, h, p, sisi=0):
        """Bulatan sasaran hitam putih."""
        g = kosong(pos, induk, putar=(0, 90 * sisi, 0) if sisi else (90, 0, 0)); silinder(r, .012, (0, 0, 0), p, .002, induk=g)
        for q in (0, 180):
            v = [(0, 0)] + [(r * .86 * math.cos(D(q + a)), r * .86 * math.sin(D(q + a))) for a in range(0, 91, 10)]
            prisma(v, .017, m=h, bulat=0, induk=g, putar=(90, 0, 0))

    def pose(s, pose, t=None, cara=LICIN):
        P = s.POSE[pose] if isinstance(pose, str) else pose
        for n, o in s.J.items():
            if isinstance(pose, dict) and n not in pose: continue
            v = P.get(n, (0, 0, 0))
            if t is None: o.rotation_euler = Euler(map(D, v))
            else: gerak(o, 'putar', [(t, v, cara)])
        return s


class Pokai(MatUji):
    """Dompet kosong yang berlagak tenang. Tinggi 1.1 m, menghadap -y, akar = tapak kaki. Sendi sama seperti MatUji (tanpa dada, leher),
    ditambah 'kelopak' (x 0 = separuh tutup, 78 = pejam, -30 = terbeliak). pandang((x, z), saat) menggerakkan anak mata (-1..1). Tangan = shoulder z .74, lengan .565."""
    POSE = dict(berdiri=dict(bahuKi=(0, -10, 0), bahuKa=(0, 10, 0), sikuKi=(-12, 0, 0), sikuKa=(-12, 0, 0)))

    def __init__(s, pos=(0, 0, 0), putar=0, pose='berdiri', induk=None, skala=1):
        k, g, c, h, e = bahan('#8A4B24', .5, corak='bintik', skala=9, kuat=.06), bahan('#4E2813', .5), bahan('krim', .5), bahan('hitam', .3), bahan('#F7B500', .25, .5)
        s.akar = kosong(pos, induk, 'Pokai', (0, 0, putar)); s.akar.scale = (skala,) * 3; s.J = J = {}; J['badan'] = b = kosong((0, 0, .36), s.akar)
        kotak((.60, .05, .60), (0, .045, .30), k, .035, b); kotak((.60, .055, .54), (0, -.035, .27), k, .035, b); kotak((.55, .05, .50), (0, .005, .28), g, .01, b)      # kulit belakang, depan, isi gelap
        for x, z in [(-.262 + i * .0403, y) for i in range(14) for y in (.038, .50)] + [(x, .075 + i * .0405) for i in range(11) for x in (-.265, .265)]: kotak((.022, .008, .006) if z in (.038, .50) else (.006, .008, .022), (x, -.063, z), c, .002, b)
        kotak((.12, .02, .07), (.265, -.068, .13), g, .012, b); silinder(.022, .014, (.235, -.082, .13), e, .004, induk=b, putar=(90, 0, 0))                                    # tali butang
        kotak((.20, .006, .16), (-.16, .012, .55), bahan('biru', .35), .012, b, (0, -5, 0)); kotak((.13, .004, .26), (.17, .010, .58), bahan('putih', .7), 0, b, (0, 7, 0))        # kad + resit
        for i in range(4): kotak((.08 - .02 * (i % 2), .003, .007), (.185 + i * .004, .006, .68 - i * .022), h, 0, b, (0, 7, 0))
        larik([(.001, .10), (.085, .098), (.105, .085), (.112, 0), (.001, 0)], (0, .02, .530), bahan('putih', .7), induk=b)                                           # kopiah
        u = kosong((0, -.062, .335), b); u.scale = (1, .050, .089); J['kelopak'] = l = kosong((0, 0, 0), u); s.mata = []      # putar dalam ruang bulat supaya kelopak tidak menembusi mata
        for x in (-.085, .085):
            bola((.070, .040, .082), (x, -.062, .335), bahan('putih', .25), b); p = kosong((x, -.094, .325), b); bola((.027, .012, .033), (0, 0, 0), h, p); bola((.008, .005, .009), (.009, -.010, .013), bahan('putih', nyala=1), p); s.mata.append(p)
            q = larik([(math.cos(D(a)), math.sin(D(a))) for a in range(12, 90, 6)] + [(.001, 1)], (x, 0, 0), k, 40, l); q.scale = (.077, 1, 1)
            tiub([(x - .058, -.082, .447 + (-.006 if x < 0 else .010)), (x, -.090, .455), (x + .058, -.082, .447 + (.010 if x < 0 else -.006))], .009, g, b)
        s.mulut = tiub([(-.045, -.066, .195), (0, -.068, .199), (.045, -.066, .195)], .007, g, b); MUKA.append((b, (-.165, .165, .17, .465, -.10), s.mata[0]))
        for n, sx in (('Ki', 1), ('Ka', -1)):
            J['bahu' + n] = a = kosong((sx * .315, 0, .38), b); bola(.040, (0, 0, 0), g, a); s._anggota(a, .27, .034, .030, g)
            J['siku' + n] = f = kosong((0, 0, -.28), a); bola(.031, (0, 0, 0), g, f); s._anggota(f, .24, .031, .026, g); bola((.040, .052, .062), (0, 0, -.285), c, f); bola((.017, .020, .036), (-sx * .022, -.044, -.262), c, f); silinder(.036, .022, (0, 0, -.232), c, .008, induk=f)
            J['paha' + n] = q = kosong((sx * .13, 0, .01), b); s._anggota(q, .17, .046, .036, g)
            J['lutut' + n] = u = kosong((0, 0, -.17), q); bola(.036, (0, 0, 0), g, u); s._anggota(u, .16, .036, .032, g); bola((.056, .10, .040), (0, -.040, -.16), bahan('merah', .35), u)
        s.pose(pose)

    def pandang(s, ke, t=None):
        for x, p in zip((-.085, .085), s.mata):
            dx, dz = ke[0] * .030, -.010 + ke[1] * .034; v = (x + dx, -.064 - .040 * math.sqrt(max(0, 1 - (dx / .070) ** 2 - (dz / .082) ** 2)), .335 + dz)      # atas permukaan mata
            if t is None: p.location = v
            else: gerak(p, 'pos', [(t, v)])
        return s
