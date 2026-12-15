/* Controle de l'ecran Premium : les 3 packs pro sont un simple vote (aucun paiement), un vote = un evenement.
   Utilisation : node scripts/controle-premium.js (depuis la racine du depot) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, "..");
const T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml" };
const echecs = [], verifier = (ok, msg) => { if (!ok) echecs.push(msg); };
const srv = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "Content-Type": T[path.extname(f)] || "application/octet-stream" }); r.end(d); }); }).listen(8774, async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 2 }), p = await c.newPage();
  const erreurs = []; p.on("pageerror", e => erreurs.push(String(e)));
  await p.addInitScript(() => { try { localStorage.setItem("diisoo_profile", JSON.stringify({ first_name: "Awa", last_name: "Fall", email: null, phone: null })); localStorage.setItem("diisoo_tuto_seen", "true"); localStorage.setItem("diisoo_entree2_nouveau", "0"); } catch (e) {} });
  await p.goto("http://localhost:8774/"); await p.waitForTimeout(6000);
  await p.evaluate(() => { window.__ev = []; window.DiisooSuivi = { noter: function () { window.__ev.push([].slice.call(arguments)); } }; window.openPremium(); });
  await p.waitForTimeout(1500);
  const m = await p.evaluate(() => {
    const pro = document.querySelector("#premium-offers .dp-pro"), bs = pro ? [...pro.querySelectorAll("button")] : [];
    return { present: !!pro, n: bs.length, ids: bs.map(x => x.getAttribute("data-pro")).join(), texte: pro ? pro.textContent : "", plus: (document.querySelector("#premium-offers").textContent.match(/Débloque[^.]*\./) || [""])[0], dans: bs.length ? bs.map(x => Math.round(x.getBoundingClientRect().height)) : [] };
  });
  verifier(m.present && m.n === 3 && m.ids === "sante,compta,secretariat", "les 3 metiers a voter manquent sur l'ecran Premium (" + m.n + ")");
  verifier(!/FCFA|Payer|\d\s?F\b/.test(m.texte), "un pack pro affiche un prix ou un bouton de paiement : ce ne doit etre qu'un vote");
  verifier(m.plus && /du Business/.test(m.plus) && !/Tout est débloqué/.test(m.plus), "la phrase de Diisoo Plus doit dire que les niveaux Intermédiaire et Avancé sont ceux du Business"); verifier(m.dans.every(h => h >= 44), "un bouton pro est trop petit " + JSON.stringify(m.dans));
  for (let i = 0; i < 2; i++) { await p.evaluate(() => { const x = document.querySelector("#premium-offers .dp-pro button"); if (x) x.click(); }); await p.waitForTimeout(300); }
  const a = await p.evaluate(() => { const x = document.querySelector("#premium-offers .dp-pro button"); return { ev: window.__ev, txt: x ? x.textContent : "", vote: localStorage.getItem("diisoo_pro_vote") }; });
  verifier(a.ev.length === 1 && a.ev[0][1] === "pro_interet" && a.ev[0][2] === "sante", "un vote doit envoyer exactement un evenement pro_interet:sante (" + JSON.stringify(a.ev) + ")");
  verifier(/Noté/.test(a.txt) && /sante/.test(a.vote || ""), "le vote n'est pas affiche ni garde");
  verifier(erreurs.length === 0, "erreurs de page : " + erreurs.join(" ; "));
  await p.evaluate(() => { const x = document.querySelector("#premium-offers .dp-pro"); if (x) x.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(300);
  await p.screenshot({ path: process.env.CAPTURE || "/tmp/premium-pro.png" });
  await b.close(); srv.close();
  console.log(echecs.length ? "ECHEC premium :\n- " + echecs.join("\n- ") : "**Premium : tout est bon.**"); process.exit(echecs.length ? 1 : 0);
});
