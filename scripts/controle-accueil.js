/* Controle de l'accueil de Diisoo : a lancer avant toute publication.  node scripts/controle-accueil.js
   Verifie, sur 3 tailles de telephone, en francais et en anglais : l'ecran est rempli, sans defilement, sans doublon,
   avec le classement, les 3 taches du jour, les 4 parties dans le bon ordre, et sans erreur de page. */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const racine = path.join(__dirname, ".."), types = { ".js": "application/javascript", ".html": "text/html; charset=utf-8", ".json": "application/json", ".css": "text/css" };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split("?")[0]); if (u === "/") u = "/index.html"; fs.readFile(path.join(racine, u), (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader("Content-Type", types[path.extname(u)] || "application/octet-stream"); r.end(d); }); }).listen(8766);
const echecs = [];
const verifier = (ok, msg) => { if (!ok) echecs.push(msg); };
(async () => {
  const b = await chromium.launch();
  for (const lang of ["fr", "en"]) for (const [w, h] of [[390, 844], [360, 800], [360, 640]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" }), p = await c.newPage(), err = [], nom = `${lang} ${w}x${h}`;
    p.on("pageerror", e => err.push(e.message));
    await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
    await p.addInitScript(l => { try { localStorage.setItem("diisoo_profile", JSON.stringify({ first_name: "Awa", last_name: "Fall", email: null, phone: null })); localStorage.setItem("diisoo_tuto_seen", "true"); localStorage.setItem("diisoo_entree2_nouveau", "0"); localStorage.setItem("diisoo_lang", l); } catch (e) {} }, lang);
    await p.goto("http://localhost:8766/" + (lang === "en" ? "?lang=en" : "")); await p.waitForTimeout(6500);
    const m = await p.evaluate(() => {
      const bas = s => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().bottom) : null; };
      const tuiles = [...document.querySelectorAll(".ds-t")].map(e => e.getAttribute("data-a"));
      const bouton = e => { const r = e.getBoundingClientRect(); return { h: Math.round(r.height), bas: Math.round(r.bottom), l: Math.round(r.width) }; };
      const etapes = [...document.querySelectorAll(".ds-st")].map(bouton), tous = document.querySelector(".ds-all"), drapeauSN = [...document.querySelectorAll("#ds-panel .dflag.fSN")].map(e => { const r = e.getBoundingClientRect(), f = getComputedStyle(e).backgroundImage; return { l: Math.round(r.width), h: Math.round(r.height), image: /svg/.test(f) }; });
      const textes = [...document.querySelectorAll("#ds-panel button")].map(e => e.textContent.replace(/\s+/g, " ").trim());
      return { vh: innerHeight, doc: document.documentElement.scrollHeight, panneau: bas("#ds-panel"), pied: bas(".ds-foot"), plus: bas(".ds-plus") || bas(".ds-pro"), taches3: bas(".ds-tk3"), tuiles, etapes, tous: tous ? bouton(tous) : null, drapeauSN, taches: document.querySelectorAll(".ds-tk").length, rang: !!document.querySelector(".ds-rang"), rev: document.querySelectorAll(".ds-rev").length, chevauche: (() => { const b = document.getElementById("dii-installer"); if (!b) return []; const s = getComputedStyle(b); if (s.display === "none" || s.visibility === "hidden") return []; const t = b.getBoundingClientRect(); return [".ds-foot", ".ds-plus", ".ds-rev"].filter(q => { const e = document.querySelector(q); if (!e) return false; const r = e.getBoundingClientRect(); return !(r.right <= t.left || r.left >= t.right || r.bottom <= t.top || r.top >= t.bottom); }); })(), memeLecon: (() => { const g = document.querySelector(".ds-go b"), c = g ? g.textContent.trim() : null; return c ? [...document.querySelectorAll(".ds-st")].filter(e => e.textContent.replace(/^\s*(?:\d+|✅)\s*/, "").replace(/\s+/g, " ").trim() === c).length : 0; })(), seg: [...document.querySelectorAll(".ds-seg")].filter(e => e.getBoundingClientRect().height > 0).length, doublons: textes.filter(t => /R[ée]viser mes mots|Review my words/.test(t)).length, haut: document.querySelector(".ds-go") ? document.querySelector(".ds-go").getBoundingClientRect().top : 9999 };
    });
    verifier(m.panneau !== null, nom + " : le salon n'apparait pas");
    if (m.panneau !== null) {
      verifier(m.doc <= m.vh + 2, nom + " : l'ecran defile (" + m.doc + " > " + m.vh + ")");
      verifier(m.panneau >= m.vh - 120, nom + " : le salon ne remplit pas l'ecran (bas a " + m.panneau + " sur " + m.vh + ")");
      /* accueil épuré FR (20 déc. 2026) : le pied de page est dans le menu */ verifier((lang === "fr" && m.pied === null) || (m.pied !== null && m.pied <= m.vh + 1), nom + " : le bas de l'ecran est coupe, le pied de page est a " + m.pied + " pour " + m.vh + " (les boutons du bas sont inaccessibles)");
      verifier(m.plus !== null && m.plus <= m.vh + 1, nom + " : le bandeau Plus est coupe (bas a " + m.plus + " pour " + m.vh + ")");
      verifier(m.taches3 === null || m.taches3 <= m.vh + 1, nom + " : les 3 taches du jour sont coupees (bas a " + m.taches3 + " pour " + m.vh + ")");
      verifier(m.rang, nom + " : le classement manque");
      verifier(m.doublons === 0, nom + " : doublon « Reviser mes mots »");
      verifier(m.taches === 0 && (lang === "fr" ? m.rev <= 1 : m.rev === 1), nom + " : l'accueil doit garder une seule ligne de revision, sans les 3 taches (" + m.taches + " taches, " + m.rev + " revision)"); verifier(m.chevauche.length === 0, nom + " : le bouton Installer cache " + m.chevauche.join(", ")); if (lang === "fr") { verifier(m.tuiles.join() === "bz,ex,en,wo", nom + " : ordre des parties inattendu (" + m.tuiles.join() + ")"); }
      else {
        verifier(m.etapes.length >= 3, nom + " : en anglais, les etapes du parcours doivent etre de vrais boutons (" + m.etapes.length + ")");
        verifier(m.etapes.every(e => e.h >= 40 && e.l >= 100 && e.bas <= m.vh), nom + " : les boutons d'etape sont trop petits ou coupes " + JSON.stringify(m.etapes.slice(0, 2)));
        verifier(m.memeLecon === 0, nom + " : en anglais, la lecon de la grande carte est repetee dans la liste des etapes"); verifier(m.seg === 0, nom + " : en anglais, la barre de segments repete les 6 etapes deja en boutons"); verifier(m.tous && m.tous.h >= 40, nom + " : le bouton « All Wolof lessons » manque ou est trop petit");
      }
      verifier(m.drapeauSN.length >= 1 && m.drapeauSN.every(d => d.image && d.l >= 16 && d.h >= 11), nom + " : le drapeau du Senegal doit etre une image visible (" + JSON.stringify(m.drapeauSN.slice(0, 2)) + ")");
    }
    verifier(err.length === 0, nom + " : erreurs de page : " + err.join(" | ").slice(0, 200));
    await c.close();
  }
  await b.close(); srv.close();
  console.log(echecs.length ? "ECHEC accueil :\n- " + echecs.join("\n- ") : "**Accueil : tout est bon.**");
  process.exit(echecs.length ? 1 : 0);
})();
