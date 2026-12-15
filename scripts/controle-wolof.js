/* Controle de l'ecran Wolof (telephone 360 x 800), en francais et en anglais : rien a derouler, boutons d'au moins 44 px,
   noms de niveaux traduits en anglais, apercu des niveaux fermes (themes a venir) qui ouvre le test de passage.
   Utilisation : node scripts/controle-wolof.js (depuis la racine du depot) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, "..");
const T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml" };
const echecs = [], verifier = (ok, msg) => { if (!ok) echecs.push(msg); };
const srv = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": (T[path.extname(f)] || "application/octet-stream") + "; charset=utf-8" }); r.end(d); }); }).listen(8782, async () => {
  const b = await chromium.launch(), erreurs = [];
  for (const lang of ["fr", "en"]) {
    const c = await b.newContext({ viewport: { width: 360, height: 800 } }), p = await c.newPage(); p.on("pageerror", e => erreurs.push(String(e)));
    await p.addInitScript(() => { try { localStorage.setItem("diisoo_profile", JSON.stringify({ first_name: "Awa", last_name: "Fall", email: null, phone: null })); localStorage.setItem("diisoo_tuto_seen", "true"); } catch (e) {} });
    await p.goto("http://localhost:8782/" + (lang === "en" ? "?lang=en" : "")); await p.waitForTimeout(4500);
    await p.evaluate(() => document.querySelector('[data-a="wo"]').click()); await p.waitForTimeout(2000);
    const m = await p.evaluate(() => { const sc = document.getElementById("screen-wolof"), vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
      const bs = [...sc.querySelectorAll("button")].filter(vis).filter(e => (e.innerText || "").trim());
      return { defile: sc.scrollHeight > sc.clientHeight + 4, petits: bs.filter(e => e.getBoundingClientRect().height < 43.5).map(e => e.innerText.trim().slice(0, 24)),
        niveaux: [...sc.querySelectorAll(".dp-niv button")].map(e => e.innerText.trim()), locks: [...sc.querySelectorAll(".dp-lock")].filter(vis).map(e => ({ h: Math.round(e.getBoundingClientRect().height), n: (e.querySelectorAll("small span").length) })) }; });
    verifier(!m.defile, lang + " : l'ecran Wolof oblige a derouler");
    verifier(!m.petits.length, lang + " : boutons trop petits : " + m.petits.join(", "));
    if (lang === "en") verifier(m.niveaux.length === 3 && !m.niveaux.some(n => /Intermédiaire|Avancé|Débutant/.test(n)), "en anglais, les niveaux ne sont pas traduits : " + m.niveaux.join(" / "));
    verifier(m.locks.length === 2 && m.locks.every(l => l.h >= 44 && l.n >= 3), lang + " : l'apercu des deux niveaux fermes manque ou est incomplet : " + JSON.stringify(m.locks));
    if (lang === "fr") {
      await p.evaluate(() => { const x = document.querySelector("#screen-wolof .dp-lock"); if (x) x.click(); }); await p.waitForTimeout(1500);
      const ouvert = await p.evaluate(() => !!document.getElementById("dii-passage") && getComputedStyle(document.getElementById("dii-passage")).display !== "none");
      verifier(ouvert, "toucher un niveau ferme n'ouvre pas le test de passage");
    }
    await c.close();
  }
  verifier(erreurs.length === 0, "erreurs de page : " + erreurs.join(" ; "));
  await b.close(); srv.close();
  console.log(echecs.length ? "ECHEC wolof :\n- " + echecs.join("\n- ") : "**Wolof : tout est bon.**"); process.exit(echecs.length ? 1 : 0);
});
