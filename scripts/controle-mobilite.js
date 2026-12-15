/* Controle du theme « Mobilité : dossier et rendez-vous » (Anglais, niveau 3) : present juste apres « Mobilite & Entretiens »,
   12 expressions avec le wolof valide mot pour mot, dialogue de 8 lignes sans wolof non valide, 5 questions, visible sur l'ecran du niveau 3 sans derouler.
   Utilisation : node scripts/controle-mobilite.js (depuis la racine du depot). Variable MOB0=1 : charge la page avec ?mobilite=0 (le controle doit alors echouer). */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, ".."), CAP = process.env.CAPTURE;
const T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml" };
const VALIDE = ["Sama bataaxalu rendez-vous bi mo ngi nii", "Sama dokimaa yépp ñoo ngi nii", "Am naa ñaari foto paspoor", "Sama formileer bi mo ngi nii", "Sama paspoor baax na ba léegi", "Ndax am nga benn kopi ?", "Am naa bu njëkk bi ak benn kopi", "Fey naa frais yi démb", "Resi bi mo ngi nii", "Kañ laay jotaat sama paspoor ?", "Xaaral fii, su la neexee", "Sa nimero lañuy woo"];
const echecs = [], verifier = (ok, msg) => { if (!ok) echecs.push(msg); };
const srv = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); r.end(d); }); }).listen(8783, async () => {
  const b = await chromium.launch(), erreurs = [];
  const c = await b.newContext({ viewport: { width: 360, height: 800 } }), p = await c.newPage(); p.on("pageerror", e => erreurs.push(String(e)));
  await p.addInitScript(() => { try { localStorage.setItem("diisoo_profile", JSON.stringify({ first_name: "Awa", last_name: "Fall", email: null, phone: null })); localStorage.setItem("diisoo_tuto_seen", "true"); localStorage.setItem("diisoo_tiers", JSON.stringify({ general: { unlocked: 3, pts: 0 } })); } catch (e) {} });
  await p.goto("http://localhost:8783/" + (process.env.MOB0 ? "?mobilite=0" : "")); await p.waitForTimeout(11000);
  const d = await p.evaluate(() => { const G = GENERAL_THEMES, i = G.findIndex(t => t.id === "visa-dossier"), t = G[i]; return !t ? null : { apres: G[i - 1] && G[i - 1].id, niveau: t.niveau, titre: t.title, wo: t.vocab.map(v => v.wo), nvoc: t.vocab.length, ndia: t.dialogue.length, diaWo: t.dialogue.filter(l => l.wo).length, quiz: t.quiz.map(q => q.a >= 0 && q.a < q.o.length && q.o.length === 3), enFr: t.vocab.every(v => v.en && v.fr) }; });
  verifier(!!d, "le theme « Mobilité : dossier et rendez-vous » est absent");
  if (d) {
    verifier(d.apres === "visa", "le theme doit suivre « Mobilite & Entretiens » (precedent : " + d.apres + ")");
    verifier(d.niveau === 3 && /^N3 · /.test(d.titre), "le theme doit etre au niveau 3");
    verifier(d.nvoc === 12 && d.enFr, "il faut 12 expressions avec anglais et francais");
    verifier(JSON.stringify(d.wo) === JSON.stringify(VALIDE), "le wolof des expressions n'est pas celui que tu as valide");
    verifier(d.ndia === 8 && d.diaWo === 0, "le dialogue doit avoir 8 lignes, sans wolof non valide");
    verifier(d.quiz.length === 5 && d.quiz.every(Boolean), "il faut 5 questions a 3 choix avec une bonne reponse valide");
  }
  await p.evaluate(() => window.openGeneralModule()); await p.waitForTimeout(1000);
  await p.evaluate(() => { const bs = [...document.querySelectorAll("#screen-general button")].filter(x => /Avancé/.test(x.textContent)); bs[0] && bs[0].click(); }); await p.waitForTimeout(800);
  const m = await p.evaluate(() => { const sc = document.getElementById("screen-general"), t = [...sc.querySelectorAll(".dp-t")].find(x => /Mobilité : dossier/.test(x.innerText)); const r = t && t.getBoundingClientRect(); return { defile: sc.scrollHeight > sc.clientHeight + 4, tuile: !!t, h: r ? Math.round(r.height) : 0, bas: r ? Math.round(r.bottom) : 0 }; });
  verifier(m.tuile, "la tuile du theme n'apparait pas sur l'ecran du niveau 3");
  verifier(!m.defile, "l'ecran du niveau 3 oblige a derouler");
  verifier(m.tuile && m.h >= 44 && m.bas <= 800, "la tuile est trop petite ou hors de l'ecran : " + JSON.stringify(m));
  if (CAP) await p.screenshot({ path: CAP });
  verifier(erreurs.length === 0, "erreurs de page : " + erreurs.join(" ; "));
  await b.close(); srv.close();
  console.log(echecs.length ? "**ECHEC**\n- " + echecs.join("\n- ") : "**Mobilite : tout est bon.**"); process.exit(echecs.length ? 1 : 0);
});
