/* Controle des themes « Mobilité : dossier et rendez-vous », « entretien consulaire » et « études à l'étranger » (Anglais, niveau 3) : places juste apres « Mobilite & Entretiens », dans l'ordre,
   12 expressions chacun avec le wolof valide mot pour mot, dialogue de 8 lignes sans wolof non valide, 5 questions dont la bonne reponse n'est pas toujours au meme rang, visibles sur l'ecran du niveau 3 sans derouler.
   Utilisation : node scripts/controle-mobilite.js (depuis la racine du depot). Variable MOB0=1 : charge la page avec ?mobilite=0 (le controle doit alors echouer). */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, ".."), CAP = process.env.CAPTURE;
const T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml" };
const ATTENDUS = [
  { id: "visa-dossier", titre: "Mobilité : dossier et rendez-vous", wo: ["Sama bataaxalu rendez-vous bi mo ngi nii", "Sama dokimaa yépp ñoo ngi nii", "Am naa ñaari foto paspoor", "Sama formileer bi mo ngi nii", "Sama paspoor baax na ba léegi", "Ndax am nga benn kopi ?", "Am naa bu njëkk bi ak benn kopi", "Fey naa frais yi démb", "Resi bi mo ngi nii", "Kañ laay jotaat sama paspoor ?", "Xaaral fii, su la neexee", "Sa nimero lañuy woo"] },
  { id: "visa-entretien", titre: "Mobilité : entretien consulaire", wo: ["Ndax mën naa ko leeral ?", "Bàyyil ma xalaat tuuti", "Dégguma laaj bi", "Mën nga waxaat laaj bi ci beneen anam ?", "Loolu dëgg la", "Ànd naa ak sama dokimaa yépp", "Mën naa la won firnde bi", "Ndax mën naa la jox beneen dokimaa ?", "Sama patroŋ xam na sama tukki", "Dama yor benn butik bu ndaw", "Dégg naa", "Jërëjëf ci sa tontu yi"] },
  { id: "visa-etudes", titre: "Mobilité : études à l'étranger", wo: ["Bëgg naa bindu ci iniwersite bii", "Sama bataaxalu nangu bi mo ngi nii", "Sama njàng bi dina jël ñaari at", "Ñaata la frais njàng yi ?", "Am naa burs", "Sama njaboot dina ma dimbali ci fey gi", "Bëgg naa dëkk ci campus bi", "Fan la residansu ndongo yi nekk ?", "Am naa sama diplom yi ak sama kayitu not yi", "Sama niwo ci àngale mooy B1", "Bëgg naa dellusi liggéey ci Senegaal", "Kañ la semestar bi di tàmbali ?"] },
  { id: "visa-affaires", titre: "Mobilité : voyage d'affaires", wo: ["Damay teewe ab salonu liggéey", "Sama pàrtaneer woo na ma ngir ma seetsi isin bi", "Am naa rendez-vous ak njiit li", "Listu njeeg yi mo ngi nii", "Bëgg naa def ab komànd", "Ban kantite moo gën a tuuti ?", "Ndax mën nanu siñe komànd bi tey ?", "Dinaa fey jaarale ko ci wirmã bankeer", "Dinaa toog juróomi fan", "Sama awiyoŋ bu dellu bi Àjjuma lay dem", "Kompañi bi mooy fey sama otel", "Bàyyil ma won la sama nawle ci liggéey bi"] },
  { id: "visa-aeroport", titre: "Mobilité : arrivée à l'aéroport", wo: ["Fan la birowu imigrasiyoŋ bi nekk ?", "Léegi laa wàcc ci awiyoŋ", "Fan laa mëna jëlaat sama bagaas yi ?", "Sama waliis bi àggagul", "Adres bi ma wara dal mo ngi nii", "Amuma dara lu ma wara deklare", "Ubbil sa saak bi, su la neexee", "Fan la buntu génn bi nekk ?", "Fan laa mëna jële taksi ?", "Am na ku may xaar ci biti", "Fan laa mëna jënde kaartu SIM ?", "Ràtte naa sama awiyoŋ bu ñaareel bi"] },
  { id: "visa-difficile", titre: "Mobilité : répondre quand c'est difficile", wo: ["Baal ma, dégguma la", "Ndax mën nga wax ak baat bu gën a kawe tuuti ?", "Lan la baat boobu di tekki ?", "Dama tiit tuuti", "Bàyyil ma jubanti sama tontu", "Dama bëggoon a wax ñaari at", "Bàyyil ma jox la ab misaal", "Dégguma baat bu mujj bi", "May ma ay saa tuuti", "Bàyyil ma jeexal, su la neexee", "Maa ngi jàng àngale ba léegi", "Jërëjëf ci sa muñ"] }
];
const echecs = [], verifier = (ok, msg) => { if (!ok) echecs.push(msg); };
const srv = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); r.end(d); }); }).listen(8783, async () => {
  const b = await chromium.launch(), erreurs = [];
  const c = await b.newContext({ viewport: { width: 360, height: 800 } }), p = await c.newPage(); p.on("pageerror", e => erreurs.push(String(e)));
  await p.addInitScript(() => { try { localStorage.setItem("diisoo_profile", JSON.stringify({ first_name: "Awa", last_name: "Fall", email: null, phone: null })); localStorage.setItem("diisoo_tuto_seen", "true"); localStorage.setItem("diisoo_tiers", JSON.stringify({ general: { unlocked: 3, pts: 0 } })); } catch (e) {} });
  await p.goto("http://localhost:8783/" + (process.env.MOB0 ? "?mobilite=0" : "")); await p.waitForTimeout(11000);
  const ordre = await p.evaluate(() => { const G = GENERAL_THEMES, v = G.findIndex(t => t.id === "visa"); return G.slice(v, v + 7).map(t => t.id); });
  verifier(JSON.stringify(ordre) === JSON.stringify(["visa", "visa-dossier", "visa-entretien", "visa-etudes", "visa-affaires", "visa-aeroport", "visa-difficile"]), "l'ordre des themes doit etre : Mobilite & Entretiens, dossier, entretien consulaire, etudes, voyage d'affaires, arrivee a l'aeroport, repondre quand c'est difficile (lu : " + ordre.join(", ") + ")");
  for (const A of ATTENDUS) {
    const d = await p.evaluate(id => { const t = GENERAL_THEMES.find(x => x.id === id); return !t ? null : { niveau: t.niveau, titre: t.title, wo: t.vocab.map(v => v.wo), nvoc: t.vocab.length, ndia: t.dialogue.length, diaWo: t.dialogue.filter(l => l.wo).length, quiz: t.quiz.map(q => q.a >= 0 && q.a < q.o.length && q.o.length === 3), rangs: t.quiz.map(q => q.a), enFr: t.vocab.every(v => v.en && v.fr) }; }, A.id);
    verifier(!!d, "le theme « " + A.titre + " » est absent");
    if (!d) continue;
    verifier(d.niveau === 3 && d.titre === "N3 · " + A.titre, A.id + " : titre ou niveau incorrect (" + d.titre + ")");
    verifier(d.nvoc === 12 && d.enFr, A.id + " : il faut 12 expressions avec anglais et francais");
    if (JSON.stringify(d.wo) !== JSON.stringify(A.wo)) console.log("DIFF " + A.id + " " + JSON.stringify(d.wo.map((w, i) => w === A.wo[i] ? null : [w, A.wo[i]]).filter(Boolean)));
    verifier(JSON.stringify(d.wo) === JSON.stringify(A.wo), A.id + " : le wolof des expressions n'est pas celui que tu as valide");
    verifier(d.ndia === 8 && d.diaWo === 0, A.id + " : le dialogue doit avoir 8 lignes, sans wolof non valide");
    verifier(d.quiz.length === 5 && d.quiz.every(Boolean), A.id + " : il faut 5 questions a 3 choix avec une bonne reponse valide");
    verifier(new Set(d.rangs).size >= 2, A.id + " : la bonne reponse est toujours au meme rang (" + d.rangs.join(",") + ")");
  }
  await p.evaluate(() => window.openGeneralModule()); await p.waitForTimeout(1000);
  await p.evaluate(() => { const bs = [...document.querySelectorAll("#screen-general button")].filter(x => /Avancé/.test(x.textContent)); bs[0] && bs[0].click(); }); await p.waitForTimeout(800);
  const m = await p.evaluate(titres => { const sc = document.getElementById("screen-general"), ts = [...sc.querySelectorAll(".dp-t")]; const r = titres.map(x => { const t = ts.find(e => e.innerText.indexOf(x) >= 0), q = t && t.getBoundingClientRect(); return { x, tuile: !!t, h: q ? Math.round(q.height) : 0, bas: q ? Math.round(q.bottom) : 0 }; }); return { defile: sc.scrollHeight > sc.clientHeight + 4, r }; }, ATTENDUS.map(a => a.titre));
  m.r.forEach(t => { verifier(t.tuile, "la tuile « " + t.x + " » n'apparait pas sur l'ecran du niveau 3"); verifier(!t.tuile || (t.h >= 44 && t.bas <= 800), "la tuile « " + t.x + " » est trop petite ou hors de l'ecran : " + JSON.stringify(t)); });
  verifier(!m.defile, "l'ecran du niveau 3 oblige a derouler");
  if (CAP) await p.screenshot({ path: CAP });
  verifier(erreurs.length === 0, "erreurs de page : " + erreurs.join(" ; "));
  await b.close(); srv.close();
  console.log(echecs.length ? "**ECHEC**\n- " + echecs.join("\n- ") : "**Mobilite : tout est bon.**"); process.exit(echecs.length ? 1 : 0);
});
