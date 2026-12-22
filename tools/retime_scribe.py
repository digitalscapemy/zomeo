"""Banding timing perkataan (scene/timings.json, dari faster-whisper) dengan ElevenLabs Scribe
(scene/scribe/cN.json) dan, dengan --write, ganti masa setiap perkataan skrip dengan masa Scribe.

Guna:  python tools/retime_scribe.py videos/<folder> [--write] [--min 0.25]
- Perkataan skrip (w) dikekalkan; hanya masa (t) ditukar.
- Penjajaran ikut urutan (difflib) atas perkataan yang dinormalkan; perkataan tanpa padanan
  diberi masa secara interpolasi antara jiran yang berpadanan.
- --write hanya menulis kalau ada klip dengan beza maksimum >= --min saat; salinan lama
  disimpan sebagai scene/timings-whisper.json.
"""
import json, re, sys, difflib, shutil
from pathlib import Path

def norm(w):
    return re.sub(r"[^a-z0-9\-]", "", w.lower()).strip("-")

def load_scribe(p):
    d = json.loads(Path(p).read_text(encoding="utf-8"))
    if isinstance(d, dict):
        d = d.get("words") or d.get("transcripts", [{}])[0].get("words") or []
    out = []
    for x in d:
        if x.get("type", "word") != "word":
            continue
        txt = x.get("text") or x.get("word") or ""
        # Scribe kadang gabung/pecah tanda sempang; pecah perkataan berjarak
        for part in txt.split():
            if norm(part):
                out.append((norm(part), float(x["start"])))
    return out

def retime(words, scribe):
    a = [norm(x["w"]) for x in words]
    b = [s[0] for s in scribe]
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    t = [None] * len(words)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            t[blk.a + k] = scribe[blk.b + k][1]
    # interpolasi untuk yang tiada padanan
    known = [i for i, v in enumerate(t) if v is not None]
    if not known:
        return None, 0
    for i in range(len(t)):
        if t[i] is not None:
            continue
        prev = max([k for k in known if k < i], default=None)
        nxt = min([k for k in known if k > i], default=None)
        if prev is None:
            t[i] = t[nxt]
        elif nxt is None:
            t[i] = t[prev] + 0.25 * (i - prev)
        else:
            t[i] = t[prev] + (t[nxt] - t[prev]) * (i - prev) / (nxt - prev)
    return t, len(known)

def main():
    folder = Path(sys.argv[1])
    write = "--write" in sys.argv
    mn = float(sys.argv[sys.argv.index("--min") + 1]) if "--min" in sys.argv else 0.25
    tp = folder / "scene" / "timings.json"
    tim = json.loads(tp.read_text(encoding="utf-8"))
    worst = 0.0
    new = {}
    for c, v in tim.items():
        sp = folder / "scene" / "scribe" / f"{c}.json"
        if not sp.exists():
            print(f"{c}: tiada scribe/{c}.json, kekal")
            new[c] = v
            continue
        ts, nmatch = retime(v["words"], load_scribe(sp))
        if ts is None:
            print(f"{c}: tiada padanan, kekal")
            new[c] = v
            continue
        d = [abs(x["t"] - y) for x, y in zip(v["words"], ts)]
        mx, mean = max(d), sum(d) / len(d)
        worst = max(worst, mx)
        i = d.index(mx)
        print(f"{c}: padan {nmatch}/{len(ts)}  beza purata {mean:.2f}s  maks {mx:.2f}s ('{v['words'][i]['w']}' {v['words'][i]['t']:.2f}->{ts[i]:.2f})")
        new[c] = {**v, "words": [{**x, "t": round(y, 3)} for x, y in zip(v["words"], ts)]}
    print(f"MAKS {worst:.2f}s")
    if write and worst >= mn:
        bk = folder / "scene" / "timings-whisper.json"
        if not bk.exists():
            shutil.copy(tp, bk)
        tp.write_text(json.dumps(new, ensure_ascii=False, indent=1), encoding="utf-8")
        print("DITULIS", tp)
    elif write:
        print("tidak ditulis (beza kecil)")

if __name__ == "__main__":
    main()
