# Bina scene/timings.json terus daripada vo.md + scene/scribe/cN.json (tanpa whisper):
#   python tools/timings_scribe.py videos/<kategori>/<folder>
import json,re,subprocess,io,sys,os,glob
os.chdir(sys.argv[1]); md=io.open('vo.md',encoding='utf-8').read(); out={}
# masa mula suara = LEAD dalam scene (video lama 0.8); 0.15 jika scene belum ada
L=[m[1] for f in sorted(glob.glob('scene/*.js'),key=os.path.getmtime,reverse=True) for m in [re.search(r'\bLEAD\s*=\s*([\d.]+)',io.open(f,encoding='utf-8').read())] if m]
LEAD=a=float(L[0]) if L else .15
N=lambda w:re.sub(r'[^a-z0-9]','',w.lower())
for m in re.finditer(r'(?ms)^## (c\d):.*?\n(.*?)(?=^## |^---)',md):
    c=m[1]; toks=' '.join(l[2:].strip() for l in m[2].splitlines() if l.startswith('>')).split()
    d=json.load(io.open(f'scene/scribe/{c}.json',encoding='utf-8')); d=d['words'] if isinstance(d,dict) else d
    s=[x for x in d if x.get('type','word')=='word']; T=lambda i:N(s[i].get('text') or s[i].get('word') or '')
    i=0; ws=[]
    for t in toks:
        # benarkan perkataan bersengkang dipecah oleh Scribe ("kedua-duanya" -> "kedua" "duanya")
        n=N(t); k=i; g=''
        while k<len(s) and len(g)<len(n): g+=T(k); k+=1
        assert g==n,(c,t,[T(x) for x in range(i,min(len(s),i+4))])
        ws.append({'w':t,'t':round(s[i]['start'],3)}); i=k
    assert i==len(s),(c,'lebih perkataan',i,len(s))
    dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'assets/vo/{c}.mp3']))
    out[c]={'dur':round(dur,3),'words':ws}; print(c,'START',round(a,2),'dur',round(dur,2)); a+=dur+.6
json.dump(out,io.open('scene/timings.json','w',encoding='utf-8'),ensure_ascii=False,indent=1); print('jumlah klip',round(a-.6-LEAD,2))
