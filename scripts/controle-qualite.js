/* Contrôle qualité Diisoo (GitHub Actions) :
 * 1. Audio : chaque question d'examen en anglais doit avoir son audio préenregistré (sinon la voix du téléphone, qui plante sur iPhone).
 * 2. Écrans : Accueil, Wolof, Business, Examens s'ouvrent sans erreur JavaScript.
 * Code de sortie 1 = problème (GitHub envoie un e-mail et affiche une croix rouge). */
const fs = require("fs"), path = require("path"), http = require("http");
const ROOT = process.cwd();
const norm = (t) => String(t).replace(/\s+/g, " ").trim().toLowerCase();
function cle(t) {
  t = norm(t); let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
}
const lire = (f) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8")); } catch (e) { return {}; } };
const resume = [];
const log = (s) => { console.log(s); resume.push(s); };
let echec = false;

/* ---------- 1. audio ---------- */
function audit() {
  /* Garde du service worker : un remplacement de numero de version trop large a deja abime cette ligne (v472 a v479),
     ce qui desactivait la mise a jour par fichiers changes sans aucune erreur visible. */
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  if (!/\/\^diisoo-cache-v\\d\+\$\//.test(sw) || (sw.match(/const VERSION = "diisoo-cache-v\d+"/g) || []).length !== 1) {
    log("❌ sw.js : la ligne qui retrouve la version precedente doit rester /^diisoo-cache-v\\d+$/ (ne changer le numero que dans const VERSION).");
    echec = true;
  }
  const cles = new Set(Object.keys(lire("audio-en/index.json").i || {}));
  Object.keys(lire("audio-en/index-f.json").i || {}).forEach((k) => cles.add(k));
  const m = new Set(Object.keys(lire("audio-en/index-m.json")).map(norm));
  const fichiers = fs.readdirSync(ROOT).filter((f) => /^diisoo-(tests|exams|examen|ielts).*\.js$/.test(f));
  const fr = /\b(le|la|les|des|est|une|un|pour|dans|que|qui|je|tu|vous|nous|avec|pas|cette|exercice|examen|simulation|choisis|bonjour|merci|sur|et)\b/i;
  const manque = new Set(); let total = 0;
  for (const f of fichiers) {
    const s = fs.readFileSync(path.join(ROOT, f), "utf8");
    const re = /"((?:[^"\\\n]|\\.){8,400})"/g; let x;
    while ((x = re.exec(s))) {
      const t = x[1].replace(/\\'/g, "'").replace(/\\"/g, '"').trim();
      if (/[^\x20-\x7e’]/.test(t) || !/[.?!]$/.test(t) || !/^[A-Z]/.test(t) || /[{}<>=_\/]|http|function/.test(t) || t.split(/\s+/).length < 3) continue;
      if (fr.test(t) || !(t.endsWith("?") || /^(Describe|Tell|Talk|Explain|Imagine|Say|Give|Compare|Discuss|Look|Ask|Introduce|Please)\b/.test(t))) continue;
      total++;
      if (!cles.has(cle(t)) && !m.has(norm(t))) manque.add(t);
    }
  }
  /* Tests complets IELTS : chaque réplique d'écoute doit être enregistrée. */
  try {
    const src = fs.readFileSync(path.join(ROOT, "diisoo-ielts-b2.js"), "utf8"), i = src.indexOf("var DATA = ") + 11;
    const D = JSON.parse(src.slice(i, src.indexOf("\n", i)).replace(/;\s*$/, ""));
    const w2 = {}; new Function("window", fs.readFileSync(path.join(ROOT, "diisoo-ielts-tests2.js"), "utf8"))(w2); Object.assign(D, w2.DIISOO_IELTS_TESTS2);
    Object.keys(D).forEach((n) => ((D[n].listening || {}).parties || []).forEach((part) => part.script.forEach(([, t]) => { total++; if (!cles.has(cle(t)) && !m.has(norm(t))) manque.add(t); })));
  } catch (e) { manque.add("Contenu IELTS illisible : " + e.message); }
  log(`### Audio des questions d'examen\n${total} questions et répliques vérifiées, **${manque.size} sans audio**.`);
  if (manque.size) { echec = true; log("Phrases à ajouter (donne cette liste à Claude) :\n```\n" + [...manque].sort().join("\n") + "\n```"); }
}

/* ---------- 2. écrans ---------- */
async function ecrans() {
  const { chromium } = require("playwright");
  const types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".mp3": "audio/mpeg" };
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split("?")[0]); if (p === "/") p = "/index.html";
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
  }).listen(0);
  const port = srv.address().port;
  const b = await chromium.launch(); const erreurs = [];
  let p;
  const neuve = async () => {
    if (p) await p.context().close();
    const c = await b.newContext({ viewport: { width: 360, height: 760 } }); p = await c.newPage();
    p.on("pageerror", (e) => erreurs.push(String(e.message).slice(0, 160)));
    await p.addInitScript(() => localStorage.setItem("diisoo_profile", JSON.stringify({ first_name: "Test", id: "x", created: Date.now() - 86400000 * 3 })));
    await p.route(/supabase|googleapis|gstatic|cdn|fonts|openai/, (r) => r.abort());
    await p.goto(`http://localhost:${port}/index.html`, { waitUntil: "load" }); await p.waitForTimeout(3500);
  };
  const etape = async (nom, fn) => { const avant = erreurs.length; try { await fn(); } catch (e) { erreurs.push(nom + " : " + String(e.message).split("\n")[0].slice(0, 120)); } await p.waitForTimeout(1200); log(`- ${nom} : ${erreurs.length > avant ? "❌ " + erreurs.slice(avant).join(" | ") : "ok"}`); };
  log("### Écrans");
  await etape("Accueil", async () => { await neuve(); });
  await etape("Wolof (niveau, carte)", async () => { await neuve(); await p.evaluate(() => openWolofModule()); await p.locator("#screen-wolof .dp-t").first().click({ timeout: 8000 }); await p.waitForSelector("#lexicon-container [data-practice]", { timeout: 8000 }); });
  await etape("Business (niveau, carte)", async () => { await neuve(); await p.evaluate(() => openBusinessModule()); await p.waitForTimeout(800); /* Business allégé : d'abord une tuile de groupe, puis un secteur */ if (await p.locator("#screen-business .dp-t[data-grp]").count()) await p.locator("#screen-business .dp-t[data-grp]").first().click({ timeout: 8000 }); await p.locator("#screen-business .dp-t:not([data-grp])").first().click({ timeout: 8000 }); await p.waitForSelector("#business-content [data-practice]", { timeout: 8000 }); });
  await etape("Examens & Mobilité académique", async () => { await neuve(); await p.evaluate(() => startTestSimulation()); await p.waitForSelector("#screen-test-simulation button", { timeout: 8000 }); });
  await b.close(); srv.close();
  if (erreurs.length) echec = true;
}

(async () => {
  audit();
  try { await ecrans(); } catch (e) { log("❌ Test des écrans impossible : " + e.message); echec = true; }
  log(echec ? "\n**Résultat : à corriger.**" : "\n**Résultat : tout est bon.**");
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, resume.join("\n") + "\n");
  process.exit(echec ? 1 : 0);
})();
