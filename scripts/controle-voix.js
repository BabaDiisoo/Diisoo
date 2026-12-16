/* Controle des voix.
   1) Anglais : chaque phrase anglaise que l'application peut lire a voix haute doit avoir sa voix enregistree dans audio-en/.
      Sinon l'apprenant entend la voix de secours du telephone (evenement « [diisoo-voix-en] absente »).
      Pour corriger : python3 make_audio_en.py generer, puis ajouter (voir l'en-tete de make_audio_en.py).
   2) Wolof : le paquet audio-wo/ (voix deja gardees, lues sans le Space Oolel) doit etre intact :
      index lisible, chaque tranche dans le paquet, chaque tranche commence comme un mp3. */
const { spawnSync } = require("child_process"), path = require("path"), fs = require("fs");
const R = path.resolve(__dirname, "..");
let echec = false;
const r = spawnSync("python3", ["-I", "make_audio_en.py", "verifier"], { cwd: R, encoding: "utf8" });
const sortie = (r.stdout || "") + (r.stderr || "");
if (r.status === 0) console.log("**Voix anglaises : tout est bon.** (" + sortie.trim() + ")");
else { echec = true; console.log("**ECHEC voix anglaises**\n- " + sortie.trim().split("\n").join("\n  ") + "\n- Ajoute ces voix avant de publier."); }
try {
  const idx = JSON.parse(fs.readFileSync(path.join(R, "audio-wo/index.json"), "utf8"));
  const cles = Object.keys(idx.i || {}), probleme = [], paquets = {};
  for (const h of cles) {
    const [p, deb, len] = idx.i[h];
    const nom = "audio-wo/p" + ("00" + p).slice(-3) + ".mp3";
    if (!paquets[nom]) paquets[nom] = fs.readFileSync(path.join(R, nom));
    const b = paquets[nom];
    if (!/^[0-9a-f]{64}$/.test(h)) probleme.push("cle invalide " + h.slice(0, 12));
    else if (deb + len > b.length || len < 200) probleme.push("tranche hors paquet " + h.slice(0, 12));
    else if (!((b[deb] === 0xff && (b[deb + 1] & 0xe0) === 0xe0) || (b[deb] === 0x49 && b[deb + 1] === 0x44 && b[deb + 2] === 0x33))) probleme.push("pas un mp3 " + h.slice(0, 12));
  }
  if (idx.n !== cles.length) probleme.push("n=" + idx.n + " mais " + cles.length + " entrees");
  if (cles.length < 300) probleme.push("paquet trop petit (" + cles.length + ")");
  if (probleme.length) { echec = true; console.log("**ECHEC voix wolof**\n- " + probleme.slice(0, 10).join("\n- ")); }
  else console.log("**Voix wolof : tout est bon.** (" + cles.length + " phrases dans " + Object.keys(paquets).length + " paquet(s))");
} catch (e) { echec = true; console.log("**ECHEC voix wolof** : paquet audio-wo/ illisible (" + String(e.message).slice(0, 80) + ")"); }
/* Regle : aucun nouveau contenu wolof sans sa voix. Les phrases deja en retard sont listees dans scripts/sans-voix-wolof.json
   (a vider peu a peu : node scripts/controle-voix.js --reinitialiser apres avoir ajoute des voix). Toute NOUVELLE phrase sans voix bloque la publication. */
try {
  const { manquantes } = require("./inventaire-wolof.js");
  const f = path.join(R, "scripts/sans-voix-wolof.json");
  const { total, man } = manquantes();
  if (process.argv.includes("--reinitialiser")) {
    fs.writeFileSync(f, JSON.stringify(man.sort(), null, 0)); console.log("Retard reinitialise : " + man.length + " phrases.");
    spawnSync("node", ["scripts/liste-sans-voix.js"], { cwd: R, stdio: "inherit" });
    process.exit(0);
  }
  /* La liste lue par l'application (boutons Ecouter caches) doit correspondre aux voix reellement presentes. */
  const { phrasesSansVoix } = require("./inventaire-wolof.js");
  const attendue = JSON.stringify(phrasesSansVoix());
  let presente = "";
  try { presente = JSON.stringify(JSON.parse(fs.readFileSync(path.join(R, "audio-wo/sans-voix.json"), "utf8"))); } catch (e) { /* absente */ }
  if (presente !== attendue) { echec = true; console.log("**ECHEC liste sans voix** : audio-wo/sans-voix.json n'est pas a jour. Lance : node scripts/liste-sans-voix.js"); }
  else console.log("**Liste des phrases sans voix (boutons caches) : a jour.**");
  const connues = new Set(JSON.parse(fs.readFileSync(f, "utf8")));
  const nouvelles = man.filter((t) => !connues.has(t));
  if (nouvelles.length) {
    echec = true;
    console.log("**ECHEC voix wolof : " + nouvelles.length + " nouvelle(s) phrase(s) sans voix** (regle : pas de contenu sans audio)\n- " + nouvelles.slice(0, 15).join("\n- ") + "\n- Ajoute ces voix dans audio-wo/ (make_audio_wo.py) avant de publier.");
  } else console.log("**Regle voix wolof : tout est bon** (aucune nouvelle phrase sans voix). Retard a rattraper : " + man.length + " sur " + total + " phrases.");
} catch (e) { echec = true; console.log("**ECHEC inventaire wolof** : " + String(e.message).slice(0, 100)); }
process.exit(echec ? 1 : 0);
