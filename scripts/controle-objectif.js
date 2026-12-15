/* Controle de la mesure de l'objectif : choisir un objectif envoie exactement un evenement anonyme objectif_choisi ; "Plus tard" n'en envoie aucun.
   Utilisation : node scripts/controle-objectif.js (depuis la racine du depot) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, "..");
const T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml" };
const echecs = [], verifier = (ok, msg) => { if (!ok) echecs.push(msg); };
const srv = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": (T[path.extname(f)] || "application/octet-stream") + "; charset=utf-8" }); r.end(d); }); }).listen(8775, async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 360, height: 800 }, acceptDownloads: true }), p = await c.newPage();
  const erreurs = []; p.on("pageerror", e => erreurs.push(String(e)));
  await p.addInitScript(() => { try { localStorage.setItem("diisoo_profile", JSON.stringify({ first_name: "Awa", last_name: "Fall", email: null, phone: null })); localStorage.setItem("diisoo_tuto_seen", "true"); localStorage.removeItem("diisoo_obj"); } catch (e) {} });
  await p.goto("http://localhost:8775/"); await p.waitForTimeout(6000);
  await p.evaluate(() => { window.__ev = []; window.DiisooSuivi = { noter: function () { window.__ev.push([].slice.call(arguments)); } }; window.DiisooObjectif.fiche(false); });
  await p.waitForTimeout(500);
  await p.evaluate(() => document.getElementById("ob-plus").click()); await p.waitForTimeout(300);
  let ev = await p.evaluate(() => window.__ev);
  verifier(ev.length === 0, "« Plus tard » ne doit rien enregistrer (" + JSON.stringify(ev) + ")");
  await p.evaluate(() => window.DiisooObjectif.fiche(false)); await p.waitForTimeout(500);
  await p.evaluate(() => { const x = document.querySelector('#dii-obj [data-k="but"] [data-v="business"]'); if (x) x.click(); document.getElementById("ob-valider").click(); });
  await p.waitForTimeout(800);
  ev = await p.evaluate(() => window.__ev);
  const mesure = ev.filter(e => e[1] === "objectif_choisi");
  verifier(mesure.length === 1 && mesure[0][0] === "action" && mesure[0][2] === "business", "valider l'objectif business doit envoyer exactement un evenement objectif_choisi:business (" + JSON.stringify(ev) + ")");
  verifier(!/@|\+221|\d{9}/.test(JSON.stringify(mesure)), "l'evenement ne doit contenir aucune donnee personnelle");
  verifier(erreurs.length === 0, "erreurs de page : " + erreurs.join(" ; "));
  await b.close(); srv.close();
  console.log(echecs.length ? "ECHEC objectif :\n- " + echecs.join("\n- ") : "**Objectif : tout est bon.**"); process.exit(echecs.length ? 1 : 0);
});
