"""Satu arahan untuk semua: frame, helaian, gabung.  python <enjin>/buat.py <folder> <kerja> [pilihan]

  still 0.5,2,4        frame terpilih + helaian export/helaian.jpg   (--skala 50 --sampel 24 lalai)
  helaian              frame yang sudah dirender (export/_frame) setiap 0.25 s, 10 s setiap helaian
  render --nama X      semua frame -> MP4 1080x1920 24 fps dengan caption + suara + bunyi    (--skala 100 --sampel 48 lalai)
  thumb                export/thumbnail.png: frame pada "thumb": {"pada": "c1:ais", "geser": 0.6, "tajuk": ["BARIS SATU", "BARIS DUA"]} + tajuk
  gabung --nama X      gabung semula sahaja (caption atau bunyi berubah)
  zon                  semak zon selamat + teks menutup muka atau objek tumpuan (Blender mengukur, tiada render); keluar 1 jika gagal
Pilihan: --jobs 3 (proses Blender serentak; ±3 GB VRAM setiap satu)
"""
import glob, os, subprocess, sys, shutil
from masa import Masa, FPS
from jenama import channel
import zon

SINI = os.path.dirname(os.path.abspath(__file__)); V = os.path.abspath(sys.argv[1]); KERJA = sys.argv[2]
pil = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
X = os.path.join(V, 'export'); os.makedirs(X, exist_ok=True); M = Masa(V); JOBS = int(pil('--jobs', 3))


def blender():
    if os.environ.get('ZOMEO_BLENDER'): return os.environ['ZOMEO_BLENDER']
    c = shutil.which('blender') or next(iter(sorted(glob.glob('C:/Program Files/Blender Foundation/Blender */blender.exe'), reverse=True) + glob.glob('/Applications/Blender.app/Contents/MacOS/Blender')), None)
    return c or sys.exit('Blender tidak dijumpai. Pasang Blender 5 atau tetapkan ZOMEO_BLENDER.')


def jalan(senarai):
    """senarai pilihan jalan.py; setiap satu satu proses. Berhenti jika ada ralat Python dalam adegan."""
    ps = [subprocess.Popen([blender(), '-b', '--factory-startup', '--python-exit-code', '3', '-P', os.path.join(SINI, 'jalan.py'), '--', V, *a], stdout=open(os.path.join(X, f'_log{i}.txt'), 'w'), stderr=subprocess.STDOUT) for i, a in enumerate(senarai)]
    for i, p in enumerate(ps):
        if p.wait(): print(''.join(open(os.path.join(X, f'_log{i}.txt'), errors='replace').readlines()[-18:])); [q.kill() for q in ps]; sys.exit(1)


def ff(*a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True, cwd=X)


def helaian(fail, keluar, lajur=8):
    s = os.path.join(X, '_senarai.txt'); open(s, 'w').write(''.join(f"file '{f.replace(os.sep, '/')}'\nduration 1\n" for f in fail))
    ff('-f', 'concat', '-safe', '0', '-i', s, '-vf', f'fps=1,scale=240:-1,tile={lajur}x{-(-len(fail) // lajur)}:padding=3', '-frames:v', '1', keluar); os.remove(s); print(os.path.join(X, keluar))


def ukuran():
    u = zon.ukuran(V, M)
    if u is None: jalan([['--zon']]); u = zon.ukuran(V, M)
    return u


def ass(laluan):
    """Caption putih bergaris hitam, 1-3 perkataan. `merah` dalam skrip.json: 'cN:teks caption' = kejutan, merah + besar."""
    j = lambda t: f'{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}'
    gaya = lambda n, s, w: f'Style: {n},Poppins,{s},{w},{w},&H00101010,&H90000000,-1,0,0,0,100,100,0,0,1,7,3,5,60,60,0,1'
    b = ['[Script Info]', 'ScriptType: v4.00+', 'PlayResX: 1080', 'PlayResY: 1920', 'WrapStyle: 2', '', '[V4+ Styles]', 'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
         gaya('Biasa', 84, '&H00FFFFFF'), gaya('Kejut', 118, '&H002B3BFF'), 'Style: Tera,Poppins,70,&H00E6F2FA,&H00E6F2FA,&H00101010,&H90000000,-1,0,0,0,100,100,0,0,1,4,0,6,0,0,0,1', '', '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    # tera air channel: atas kanan, dari frame pertama sampai akhir; huruf terakhir kuning dan senget seperti logo()
    n = channel()
    if n: b.append(f"Dialogue: 1,{j(0)},{j(M.TAMAT + 1)},Tera,,0,0,0,,{{\\pos({zon.TERA[0]},{zon.TERA[1]})\\alpha&H18&}}{n[:-2]}{{\\fsp9}}{n[-2:-1]}{{\\fsp0\\c&H23C8FF&\\fax-0.22}}{n[-1]}")
    merah = [x.split(':', 1)[1] for x in M.skrip.get('merah', [])]; ada = set()
    for c in zon.caption(M, ukuran())[0]:                       # setiap baris satu Dialogue: baris terakhir tetap pada arasnya, baris tambahan naik
        k = c['merah']; ada.add(c['teks'])
        for i, x in enumerate(reversed(c['baris'])):
            b.append(f"Dialogue: 0,{j(c['mula'])},{j(c['akhir'])},{'Kejut' if k else 'Biasa'},,0,0,0,,{{\\pos(540,{c['y'] - i * c['saiz']})\\fs{c['saiz']}" + ('\\fscx70\\fscy70\\t(0,120,\\fscx100\\fscy100)' if k else '') + f'}}{x}')
    for x in set(merah) - ada: print(f'SEMAK: caption merah "{x}" tidak wujud. Caption: {[c[0] for c in M.caption()]}')
    open(laluan, 'w', encoding='utf-8').write('\n'.join(b))


def gabung(nama):
    fr = sorted(glob.glob(os.path.join(X, '_frame', '*.jpg'))); n = -(-(M.TAMAT * FPS + 1) // 1)
    if len(fr) < n: sys.exit(f'frame belum cukup: {len(fr)}/{int(n)}')
    ass(os.path.join(X, '_cap.ass')); shutil.copy(os.path.join(SINI, '..', 'assets', 'fon', 'Poppins-Bold.ttf'), os.path.join(X, 'Poppins-Bold.ttf'))
    masuk, tapis, lab = ['-framerate', str(FPS), '-i', '_frame/%05d.jpg'], ['[0:v]scale=1080:1920:flags=lanczos:in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=limited,format=yuv420p,ass=_cap.ass:fontsdir=.[v]'], []
    def bunyi(f, t, db, i=[1]): masuk.extend(['-i', f]); tapis.append(f'[{i[0]}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={db}dB,adelay={int(max(0, t) * 1000)}:all=1[a{i[0]}]'); lab.append(f'[a{i[0]}]'); i[0] += 1
    if M.ada_suara: bunyi(os.path.join(V, 'vo', 'vo.mp3'), 0, 0)
    for b in M.skrip.get('bunyi', []):
        t = b['pada']; t = t if isinstance(t, (int, float)) else M.T(*[int(x) if i == 2 else x for i, x in enumerate(t.split(":"))])
        bunyi(os.path.join(V, 'bunyi', b['fail']), t + b.get('geser', 0), b.get('db', -12))
    if lab: tapis.append(''.join(lab) + f'amix=inputs={len(lab)}:normalize=0,alimiter=limit=0.89,apad[a]')
    else: masuk += ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo']
    ff(*masuk, '-filter_complex', ';'.join(tapis), '-map', '[v]', '-map', '[a]' if lab else '1:a', '-t', f'{M.TAMAT:.3f}', '-c:v', 'libx264', '-crf', '17', '-preset', 'fast' if nama.startswith('preview') else 'slow', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', nama)
    os.remove(os.path.join(X, 'Poppins-Bold.ttf')); print(os.path.join(X, nama), f'{M.TAMAT:.2f}s', 'dengan suara' if M.ada_suara else 'TANPA suara (masa anggaran)')


def thumb():
    b = M.skrip['thumb']; t = M.T(*b['pada'].split(':')[:2]) + b.get('geser', 0) if isinstance(b['pada'], str) else b['pada']; d = os.path.join(X, '_still'); shutil.rmtree(d, ignore_errors=True)
    jalan([['--masa', f'{t:.2f}', '--skala', '100', '--sampel', '96']]); ass(os.path.join(X, '_cap.ass')); a = os.path.join(X, '_cap.ass')
    kepala = open(a, encoding='utf-8').read().split('Dialogue:')[0].replace('Style: Kejut,Poppins,118,&H002B3BFF,&H002B3BFF', 'Style: Kejut,Poppins,118,&H001FD9FF,&H001FD9FF')      # baris dua kuning
    sz = min([b.get('saiz', 205)] + [int(1000 * b.get('saiz', 205) / zon.lebar(x, b.get('saiz', 205), 12)) for x in b['tajuk']])      # kecilkan supaya muat x 40-1040
    baris = [f"Dialogue: 0,0:00:00.00,0:01:00.00,{'Biasa' if i == 0 else 'Kejut'},,0,0,0,,{{\\pos(540,{zon.TAJUK_Y + round(i * sz * .9)})\\fs{sz}\\bord12}}{x}" for i, x in enumerate(b['tajuk'])]
    open(a, 'w', encoding='utf-8').write(kepala + '\n'.join(baris)); shutil.copy(os.path.join(SINI, '..', 'assets', 'fon', 'Poppins-Bold.ttf'), os.path.join(X, 'Poppins-Bold.ttf'))
    ff('-i', glob.glob(os.path.join(d, '*.jpg'))[0], '-vf', 'format=rgb24,ass=_cap.ass:fontsdir=.', '-frames:v', '1', 'thumbnail.png'); os.remove(os.path.join(X, 'Poppins-Bold.ttf')); print(os.path.join(X, 'thumbnail.png'))


if KERJA == 'still':
    t = sys.argv[3].split(','); shutil.rmtree(os.path.join(X, '_still'), ignore_errors=True); n = min(JOBS, len(t)); u = -(-len(t) // n)
    jalan([['--masa', ','.join(t[i:i + u]), '--skala', pil('--skala', '50'), '--sampel', pil('--sampel', '24')] for i in range(0, len(t), u)])
    helaian(sorted(glob.glob(os.path.join(X, '_still', '*.jpg'))), 'helaian.jpg', 6)
elif KERJA == 'helaian':
    fr = sorted(glob.glob(os.path.join(X, '_frame', '*.jpg')))[::6]
    for i in range(0, len(fr), 40): helaian(fr[i:i + 40], f'helaian-{i // 40 + 1}.jpg', 10)
elif KERJA == 'render':
    shutil.rmtree(os.path.join(X, '_frame'), ignore_errors=True) if '--sambung' not in sys.argv else None
    jalan([['--semua', '--bahagian', f'{i}/{JOBS}', '--skala', pil('--skala', '100'), '--sampel', pil('--sampel', '48')] for i in range(JOBS)]); gabung(pil('--nama', 'video.mp4'))
elif KERJA == 'zon':
    S, aras = zon.semak(M, ukuran(), channel()); lain = {k: y for k, y in aras.items() if y != zon.CAPTION_Y}
    print('GAGAL' if S else 'LULUS', os.path.basename(V), f'| aras caption lain: {lain}' if lain else '')
    for k, t in S.items(): print(f'  - {k} (saat {", ".join(map(str, t[:6]))}{" …" if len(t) > 6 else ""})')
    sys.exit(1 if S else 0)
elif KERJA == 'thumb': thumb()
elif KERJA == 'gabung': gabung(pil('--nama', 'video.mp4'))
else: sys.exit(__doc__)
