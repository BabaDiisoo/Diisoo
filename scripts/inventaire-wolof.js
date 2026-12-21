/* Inventaire des phrases wolof du contenu (champs wo: "...") et de leur voix dans audio-wo/.
   Meme cle que l'application : phrase normalisee, nettoyee et decoupee comme diisoo-pro.js, puis SHA-256.
   Utilisation : node scripts/inventaire-wolof.js            -> resume
                 node scripts/inventaire-wolof.js --liste    -> phrases sans voix (une par ligne)
   Limite : ne voit que les champs wo: "..." ; les phrases construites par le code ne sont pas comptees. */
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const R = path.resolve(__dirname, "..");
const pro = fs.readFileSync(path.join(R, "diisoo-pro.js"), "utf8");
const a = pro.indexOf("const DICO_BASE"), bFin = pro.indexOf("function coupeParasites");
if (a < 0 || bFin < 0) { console.log("**ECHEC** : diisoo-pro.js a change, adapter l'inventaire"); process.exit(1); }
const chunk = new Function(pro.slice(a, bFin) + "\nreturn chunkWolofText;")();
function phrases() {
  const out = new Set();
  for (const f of fs.readdirSync(R)) {
    if (!/\.(js|html)$/.test(f) || /^diisoo-(b\d|bundle)/.test(f) || f === "sw.js") continue;
    const s = fs.readFileSync(path.join(R, f), "utf8");
    for (const m of s.matchAll(/(?:\bwo|["']wo["'])\s*:\s*("(?:[^"\\\n]|\\.)*")/g)) {
      let t; try { t = JSON.parse(m[1]); } catch (e) { continue; }
      if (t && t.length > 1 && /\p{L}/u.test(t)) out.add(t);
    }
  }
  return [...out];
}
function manquantes() {
  const idx = JSON.parse(fs.readFileSync(path.join(R, "audio-wo/index.json"), "utf8")).i;
  const vus = new Set(), man = [];
  let total = 0;
  for (const p of phrases()) for (const c of chunk(p)) {
    if (vus.has(c)) continue; vus.add(c); total++;
    const h = crypto.createHash("sha256").update(c).digest("hex");
    if (!idx[h]) man.push(c);
  }
  return { total, man };
}
function phrasesSansVoix() {
  const idx = JSON.parse(fs.readFileSync(path.join(R, "audio-wo/index.json"), "utf8")).i;
  const out = new Set();
  for (const p of phrases()) {
    if (chunk(p).some((c) => !idx[crypto.createHash("sha256").update(c).digest("hex")])) out.add(p.trim());
  }
  return [...out].sort();
}
module.exports = { manquantes, phrasesSansVoix };
if (require.main === module) {
  const { total, man } = manquantes();
  if (process.argv.includes("--liste")) console.log(man.join("\n"));
  else console.log("Phrases wolof du contenu : " + total + " · avec voix : " + (total - man.length) + " · sans voix : " + man.length);
}
