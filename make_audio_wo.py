#!/usr/bin/env python3
"""make_audio_wo.py : paquet des voix wolof deja gardees (table diisoo_lecons) servi par le site.
Usage : python3 -I make_audio_wo.py <dossier de <hash>.mp3> [<manifeste.json>]
Chaque fichier doit s'appeler <sha256 du texte>.mp3 (c'est la cle que calcule l'appli).
Ecrit audio-wo/p001.mp3 (+ p002... au-dela de 20 Mo) et audio-wo/index.json : {"v":1,"n":N,"i":{hash:[paquet,debut,longueur]}}.
Lecture dans l'appli (diisoo-pro.js) par requete Range : aucune dependance au Space Oolel pour ces phrases."""
import json, os, sys, hashlib
MAX = 20_000_000
def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src = sys.argv[1]
    man = json.load(open(sys.argv[2], encoding="utf-8")) if len(sys.argv) > 2 else {}
    noms = sorted(f[:-4] for f in os.listdir(src) if f.endswith(".mp3"))
    # les phrases les plus ecoutees d'abord (meme paquet, lecture rapide)
    noms.sort(key=lambda h: (-int(man.get(h, {}).get("jeux", 0)), h))
    os.makedirs("audio-wo", exist_ok=True)
    for f in os.listdir("audio-wo"):
        if f.startswith("p") and f.endswith(".mp3"):
            os.remove(os.path.join("audio-wo", f))
    idx, pk, buf = {}, 1, bytearray()
    def vider():
        nonlocal buf
        if buf:
            open("audio-wo/p%03d.mp3" % pk, "wb").write(buf)
        buf = bytearray()
    for h in noms:
        d = open(os.path.join(src, h + ".mp3"), "rb").read()
        if not d:
            continue
        if len(buf) + len(d) > MAX:
            vider(); pk += 1
        idx[h] = [pk, len(buf), len(d)]
        buf += d
    vider()
    json.dump({"v": 1, "n": len(idx), "i": idx}, open("audio-wo/index.json", "w"), separators=(",", ":"))
    print(len(idx), "phrases,", pk, "paquet(s)")
if __name__ == "__main__":
    main()
