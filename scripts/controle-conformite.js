/* Controle de conformite : aucun texte ne laisse croire a une promesse de visa ou a un lien avec une ambassade ; la page de confidentialite nomme les services utilises.
   Verifie les fichiers (module, copies groupees, traductions, pages) puis ouvre l'ecran Examens (francais et anglais) et la mission visa a 360 x 800.
   Utilisation : node scripts/controle-conformite.js (depuis la racine du depot). CAPTURE=<dossier> enregistre des images. */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, ".."), lire = f => fs.readFileSync(path.join(R, f), "utf8"), CAP = process.env.CAPTURE;
const T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml" };
const echecs = [], verifier = (ok, msg) => { if (!ok) echecs.push(msg); };
function zone(f, d, fin) { const s = lire(f), a = s.indexOf(d); if (a < 0) return ""; const b = s.indexOf(fin, a + d.length); return s.slice(a, b < 0 ? undefined : b); }
/* 1. Textes de la mission visa : module et copies groupees */
for (const [f, deb, fin] of [["diisoo-mission-visa.js", "(function", "\u0000"], ["diisoo-b4.js", "/* ---- diisoo-mission-visa.js ---- */", "/* ---- diisoo-"], ["diisoo-bundle.js", "/* ---- diisoo-mission-visa.js ---- */", "/* ---- diisoo-"]]) {
  const z = f === "diisoo-mission-visa.js" ? lire(f) : zone(f, deb, fin);
  verifier(z.length > 500, f + " : module visa introuvable");
  verifier(!/passer l.\\?'entretien/.test(z), f + " : « passer l'entretien » doit devenir « t'entraîner à l'entretien »");
  verifier(!/label: "Entretien réussi"/.test(z), f + " : le badge doit s'appeler « Entraînement réussi »");
  verifier(/sans lien avec une ambassade ni promesse de visa/.test(z), f + " : la mention « sans lien avec une ambassade, ni promesse de visa » manque");
  verifier(!/J'ai réussi mon entretien en anglais/.test(z), f + " : le message de partage dit « mon entretien » au lieu de « mon entraînement »");
}
/* 2. Carte ABC-GLOBAL apres la mission, badge du simulateur, mention des examens, traductions */
for (const f of ["diisoo-abc.js", "diisoo-b6.js", "diisoo-bundle.js"]) { const s = lire(f); verifier(!/Tu es prêt\. Besoin d'aide pour ton projet/.test(s), f + " : « Tu es prêt » promet trop"); verifier(/Entraînement réussi\|Interview passed/.test(s), f + " : la carte ABC-GLOBAL ne reconnait pas le nouveau badge"); }
for (const f of ["index.html", "diisoo-b6.js", "diisoo-bundle.js"]) verifier(!/Prêt pour l'entretien/.test(lire(f)), f + " : le badge doit dire « Entraîné pour l'entretien »");
const NEW = "Diisoo n'est affilié ni aux organismes d'examen ni aux ambassades. Aucune promesse de visa.";
for (const f of ["diisoo-examens-hub.js", "diisoo-lang.js", "diisoo-b6.js", "diisoo-bundle.js"]) verifier(lire(f).includes(NEW), f + " : mention non affilie aux ambassades absente");
for (const f of ["diisoo-lang.js", "diisoo-b6.js", "diisoo-bundle.js"]) verifier(/not affiliated with any exam organisation or embassy\. No visa is promised\./.test(lire(f)), f + " : traduction anglaise de la mention absente");
verifier(/aucun lien avec une ambassade/.test(lire("ielts-visa-senegal.html")), "ielts-visa-senegal.html : mention absente");
/* 3. Pages de confidentialite : services nommes, date a jour */
for (const [f, mots, date] of [["confidentialite.html", ["Groq", "Oolel", "PayTech", "Wave"], "15 décembre 2026"], ["privacy.html", ["Groq", "Oolel", "PayTech", "Wave"], "December 15, 2026"]]) {
  const s = lire(f); mots.forEach(m => verifier(s.includes(m), f + " : « " + m + " » n'est pas nomme")); verifier(s.includes(date), f + " : date de mise a jour pas a jour");
}
/* 4. Navigateur : ecran Examens (fr, en) et mission visa */
const srv = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); r.end(d); }); }).listen(8786, async () => {
  const b = await chromium.launch(), erreurs = [];
  for (const lang of ["fr", "en"]) {
    const c = await b.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 2 }), p = await c.newPage(); p.on("pageerror", e => erreurs.push(String(e)));
    await p.addInitScript(() => { try { localStorage.setItem("diisoo_profile", JSON.stringify({ first_name: "Awa", last_name: "Fall", email: null, phone: null })); localStorage.setItem("diisoo_tuto_seen", "true"); } catch (e) {} });
    await p.goto("http://localhost:8786/" + (lang === "en" ? "?lang=en" : "")); await p.waitForTimeout(5000);
    await p.evaluate(() => window.startTestSimulation()); await p.waitForTimeout(2500);
    const hub = await p.evaluate(() => { const e = document.querySelector(".xh-d, .xh-note") || [...document.querySelectorAll("#exh *, [id*=exam] *")].find(x => /ambass|embass/i.test(x.textContent) && x.children.length === 0); return e ? e.textContent.trim() : (document.body.innerText.match(/[^\n]*(ambassades|embassy)[^\n]*/) || [""])[0]; });
    verifier(lang === "fr" ? /ambassades/.test(hub) && /visa/.test(hub) : /embassy/.test(hub) && /visa/i.test(hub), lang + " : l'ecran Examens n'affiche pas la mention (lu : « " + hub.slice(0, 80) + " »)");
    if (CAP && lang === "fr") await p.screenshot({ path: path.join(CAP, "conf-examens.png") });
    await c.close();
  }
  const c = await b.newContext({ viewport: { width: 360, height: 800 }, deviceScaleFactor: 2 }), p = await c.newPage(); p.on("pageerror", e => erreurs.push(String(e)));
  await p.addInitScript(() => { try { localStorage.setItem("diisoo_profile", JSON.stringify({ first_name: "Awa", last_name: "Fall", email: null, phone: null })); localStorage.setItem("diisoo_tuto_seen", "true"); } catch (e) {} });
  await p.goto("http://localhost:8786/?mission=visa"); await p.waitForTimeout(8000);
  const mv = await p.evaluate(() => { const o = document.getElementById("mvo"); return o ? { texte: o.innerText, defile: o.scrollHeight > o.clientHeight + 4 } : null; });
  verifier(!!mv, "la mission visa ne s'ouvre pas");
  if (mv) { verifier(/sans lien avec une ambassade ni promesse de visa/.test(mv.texte), "la mission n'affiche pas la mention"); verifier(!mv.defile, "l'ecran de la mission deborde"); }
  if (CAP) await p.screenshot({ path: path.join(CAP, "conf-mission.png") });
  verifier(erreurs.length === 0, "erreurs de page : " + erreurs.join(" ; "));
  await b.close(); srv.close();
  console.log(echecs.length ? "**ECHEC**\n- " + echecs.join("\n- ") : "**Conformite : tout est bon.**"); process.exit(echecs.length ? 1 : 0);
});
