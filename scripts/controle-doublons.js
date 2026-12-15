/* Controle : une seule page par sujet pour Google. Les pages jumelles courtes pointent (canonique) vers la page riche, ne sont pas dans le sitemap et ne recoivent aucun lien. */
const fs = require("fs"), path = require("path"), R = path.resolve(__dirname, "..");
const JUMELLES = { "apprendre-le-wolof": "apprendre-wolof.html", "apprendre-anglais-au-senegal": "anglais-senegal.html", "anglais-des-marches-senegal": "anglais-commercants-import-chine.html" };
const echecs = [], verifier = (ok, msg) => { if (!ok) echecs.push(msg); };
const lire = f => fs.readFileSync(path.join(R, f), "utf8");
const fichier = k => fs.existsSync(path.join(R, k)) ? k : fs.existsSync(path.join(R, k + ".html")) ? k + ".html" : null;
const sitemap = lire("sitemap.xml"), locs = [...sitemap.matchAll(/<loc>https:\/\/diisoo\.sn\/([^<]*)<\/loc>/g)].map(m => m[1]).filter(Boolean);
const titres = {};
locs.forEach(k => {
  const f = fichier(k); if (!f) { verifier(false, "le sitemap liste " + k + " mais la page n'existe pas"); return; }
  const t = lire(f), can = (t.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  verifier(can === "https://diisoo.sn/" + k, k + " : la balise canonique doit etre sa propre adresse (lu : " + can + ")");
  const ti = (t.match(/<title>([^<]*)<\/title>/) || [])[1]; if (ti) (titres[ti] = titres[ti] || []).push(k);
  Object.keys(JUMELLES).forEach(j => verifier(k !== j, k + " : une page jumelle ne doit pas etre dans le sitemap"));
});
Object.keys(titres).forEach(ti => verifier(titres[ti].length === 1, "meme titre sur plusieurs pages du sitemap : " + titres[ti].join(", ")));
Object.entries(JUMELLES).forEach(([j, r]) => {
  const t = lire(j + ".html"), can = (t.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  verifier(can === "https://diisoo.sn/" + r, j + " : la canonique doit pointer vers " + r + " (lu : " + can + ")");
  verifier(!/hreflang=/.test(t.replace(/<a [^>]*hreflang="[^"]*"/g, "")), j + " : une page jumelle ne doit pas avoir de hreflang");
  verifier(locs.indexOf(r) >= 0, r + " : la page riche doit etre dans le sitemap");
});
const tous = fs.readdirSync(R).filter(f => /\.(html|xml|txt)$/.test(f) && !Object.keys(JUMELLES).some(j => f === j + ".html"));
tous.forEach(f => { const t = lire(f); Object.keys(JUMELLES).forEach(j => verifier(t.indexOf("/" + j + '"') < 0 && t.indexOf("/" + j + "<") < 0 && t.indexOf("diisoo.sn/" + j + "\"") < 0, f + " : contient encore un lien vers la jumelle /" + j)); });
const lw = lire("learn-wolof.html"), aw = lire("apprendre-wolof.html");
verifier(/hreflang="fr" href="https:\/\/diisoo\.sn\/apprendre-wolof\.html"/.test(lw), "learn-wolof : le hreflang fr doit viser apprendre-wolof.html");
verifier(/hreflang="en" href="https:\/\/diisoo\.sn\/learn-wolof"/.test(aw), "apprendre-wolof : il manque le hreflang en vers learn-wolof (reciprocite)");
console.log(echecs.length ? "**ECHEC**\n- " + echecs.join("\n- ") : "**Doublons : tout est bon.**"); process.exit(echecs.length ? 1 : 0);
