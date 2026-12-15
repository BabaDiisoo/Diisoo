/* Controle des rubriques de l'ecran Anglais : themes au bon endroit, tout visible sans defilement.
   Utilisation : node scripts/controle-rubriques.js (depuis la racine du depot) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, "..");
const T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml" };
const echecs = [], verifier = (ok, msg) => { if (!ok) echecs.push(msg); };
const srv = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "Content-Type": T[path.extname(f)] || "application/octet-stream" }); r.end(d); }); }).listen(8773, async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 360, height: 800 } }), p = await c.newPage();
  await p.addInitScript(() => { try { localStorage.setItem("diisoo_profile", JSON.stringify({ first_name: "Awa", last_name: "Fall", email: null, phone: null })); localStorage.setItem("diisoo_tuto_seen", "true"); localStorage.setItem("diisoo_entree2_nouveau", "0"); localStorage.setItem("diisoo_tiers", JSON.stringify({ general: { unlocked: 3, pts: 0 }, wolof: { unlocked: 3, pts: 0 }, business: { unlocked: 3, pts: 0 }, ielts: { unlocked: 3, pts: 0 } })); } catch (e) {} });
  await p.goto("http://localhost:8773/"); await p.waitForTimeout(6000);
  await p.evaluate(() => window.openGeneralModule()); await p.waitForTimeout(800);
  const attendu = { 1: { n: 8, g: ["Moi et les miens", "Voyage et tourisme"] }, 2: { n: 19, g: ["Travail et études", "La vie courante", "Voyage et tourisme", "Services et démarches"] }, 3: { n: 14, g: ["Travail et projets", "Voyage et tourisme"] } };
  const place = { "Travail et études": ["Travail & routine", "Études & école", "Freelance"], "La vie courante": ["Achats & argent", "Santé & urgences", "Logement", "Fêtes & événements"], "Voyage et tourisme": ["Voyage & transport", "Réserver un hôtel"], "Services et démarches": ["Banque", "Téléphone", "Administration"] };
  for (const L of [1, 2, 3]) {
    await p.evaluate(L => { const bs = [...document.querySelectorAll("#screen-general button")].filter(x => /Débutant|Intermédiaire|Avancé/.test(x.textContent)); bs[L - 1] && bs[L - 1].click(); }, L);
    await p.waitForTimeout(700);
    const m = await p.evaluate(() => {
      const hs = [...document.querySelectorAll("#screen-general h3")].filter(h => h.nextElementSibling && h.nextElementSibling.classList.contains("dp-g"));
      const g = {}; hs.forEach(h => { g[h.textContent.trim()] = [...h.nextElementSibling.querySelectorAll("button")].map(x => x.textContent.replace(/\s+/g, " ").trim()); });
      const tous = [...document.querySelectorAll("#screen-general .dp-g button")];
      return { ordre: hs.map(h => h.textContent.trim()), g, n: tous.length, bas: Math.round(Math.max.apply(null, tous.map(x => x.getBoundingClientRect().bottom))), vh: innerHeight };
    });
    const a = attendu[L];
    verifier(m.n === a.n, "niveau " + L + " : " + m.n + " themes au lieu de " + a.n);
    verifier(JSON.stringify(m.ordre) === JSON.stringify(a.g), "niveau " + L + " : rubriques " + JSON.stringify(m.ordre) + " au lieu de " + JSON.stringify(a.g));
    verifier(m.bas <= m.vh, "niveau " + L + " : les themes depassent l'ecran (bas a " + m.bas + " sur " + m.vh + ")");
    if (L === 2) Object.keys(place).forEach(k => place[k].forEach(t => verifier((m.g[k] || []).some(x => x.indexOf(t) !== -1), "niveau 2 : « " + t + " » n'est pas dans « " + k + " »")));
  }
  await b.close(); srv.close();
  console.log(echecs.length ? "ECHEC rubriques :\n- " + echecs.join("\n- ") : "**Rubriques : tout est bon.**"); process.exit(echecs.length ? 1 : 0);
});
