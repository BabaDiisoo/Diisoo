#!/usr/bin/env python3
"""Integre les voix wolof generees sur Colab (zip du notebook) dans audio-wo/.
Usage : python3 scripts/integrer-voix-colab.py voix-wolof-oolel.zip [--out audio-wo] [--ecrire]
Sans --ecrire : simple rapport, rien n'est modifie.
Une voix est retenue seulement si sa duree, son niveau sonore et son rythme (secondes pour 100 caracteres)
sont plausibles. Les autres vont dans le rapport a ecouter. Rien n'est publie par ce script."""
import sys, os, json, zipfile, hashlib, subprocess, tempfile, re, argparse

SEC_PAR_100_MIN, SEC_PAR_100_MAX = 9.0, 40.0   # voix v3 de reference : 18 a 24 s pour 100 caracteres
DUREE_MIN, VOLUME_MIN = 0.6, -45.0

def sh(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)

def duree(f):
    r = sh(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f])
    try: return float(r.stdout.strip())
    except ValueError: return 0.0

def volume_moyen(f):
    r = sh(["ffmpeg", "-hide_banner", "-i", f, "-af", "volumedetect", "-f", "null", "-"])
    m = re.search(r"mean_volume: (-?[0-9.]+) dB", r.stderr)
    return float(m.group(1)) if m else -99.0

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("zip"); ap.add_argument("--out", default="audio-wo"); ap.add_argument("--ecrire", action="store_true")
    a = ap.parse_args()
    idx_path = os.path.join(a.out, "index.json")
    index = json.load(open(idx_path, encoding="utf-8"))
    deja = set(index["i"].keys())
    sv_path = os.path.join(a.out, "sans-voix.json")
    sans_voix = json.load(open(sv_path, encoding="utf-8")) if os.path.exists(sv_path) else []
    tmp = tempfile.mkdtemp(prefix="voixcolab-")
    with zipfile.ZipFile(a.zip) as z: z.extractall(tmp)
    phrases = json.load(open(os.path.join(tmp, "phrases.json"), encoding="utf-8"))
    retenues, a_ecouter, deja_voix, absentes = [], [], 0, 0
    for n, texte in enumerate(phrases, 1):
        h = hashlib.sha256(texte.encode("utf-8")).hexdigest()
        if h in deja: deja_voix += 1; continue
        w = os.path.join(tmp, h[:16] + ".wav")
        if not os.path.exists(w): absentes += 1; continue
        d, v = duree(w), volume_moyen(w)
        r = d / max(len(texte), 1) * 100
        motif = []
        if d < DUREE_MIN: motif.append("trop courte")
        if v < VOLUME_MIN: motif.append("quasi silencieuse")
        if not (SEC_PAR_100_MIN <= r <= SEC_PAR_100_MAX): motif.append("rythme %.1f s/100 car" % r)
        if motif: a_ecouter.append({"n": n, "texte": texte, "duree": round(d, 2), "volume": v, "motif": ", ".join(motif)})
        else: retenues.append((n, texte, h, w))
    print("phrases :", len(phrases), "| deja une voix :", deja_voix, "| fichiers absents :", absentes)
    print("retenues :", len(retenues), "| a ecouter :", len(a_ecouter))
    json.dump(a_ecouter, open(os.path.join(tmp, "a-ecouter.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("rapport a ecouter :", os.path.join(tmp, "a-ecouter.json"))
    if not a.ecrire:
        print("Simulation : rien n'est modifie. Ajoute --ecrire pour ecrire le pack."); return
    num = 1 + max([e[0] for e in index["i"].values()] + [0])
    pack = os.path.join(a.out, "p%03d.mp3" % num)
    off = 0
    with open(pack, "wb") as out:
        for n, texte, h, w in retenues:
            m = os.path.join(tmp, h[:16] + ".mp3")
            sh(["ffmpeg", "-v", "error", "-y", "-i", w, "-ar", "24000", "-ac", "1", "-b:a", "48k", m])
            b = open(m, "rb").read()
            out.write(b); index["i"][h] = [num, off, len(b)]; off += len(b)
    index["n"] = len(index["i"])
    json.dump(index, open(idx_path, "w", encoding="utf-8"), separators=(",", ":"))
    pris = {t for _, t, _, _ in retenues}
    json.dump([t for t in sans_voix if t not in pris], open(sv_path, "w", encoding="utf-8"), ensure_ascii=False)
    print("ecrit :", pack, "(%d octets)" % off, "| index.json :", index["n"], "voix")

if __name__ == "__main__": main()
