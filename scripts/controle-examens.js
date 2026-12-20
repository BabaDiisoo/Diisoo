/* Controle des ecrans d'examens (telephone 360 x 800) : rien a derouler pour les menus, retour toujours visible et assez grand,
   "Tous les examens" ramene bien au menu Examens, la liste des 7 examens ne reste jamais blanche meme sans reseau.
   Utilisation : node scripts/controle-examens.js (depuis la racine du depot) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, "..");
const T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml" };
const echecs = [], verifier = (ok, msg) => { if (!ok) echecs.push(msg); };
const srv = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": (T[path.extname(f)] || "application/octet-stream") + "; charset=utf-8" }); r.end(d); }); }).listen(8777, async () => {
  const b = await chromium.launch(), erreurs = [];
  const c = await b.newContext({ viewport: { width: 360, height: 800 } });
  const p = await c.newPage(); p.on("pageerror", e => erreurs.push(String(e)));
  await p.addInitScript(() => { try { localStorage.setItem("diisoo_profile", JSON.stringify({ first_name: "Awa", last_name: "Fall", email: null, phone: null })); localStorage.setItem("diisoo_tuto_seen", "true"); } catch (e) {} });
  const ouvrir = async (...clics) => {
    await p.goto("http://localhost:8777/"); await p.waitForTimeout(3000);
    await p.evaluate(() => document.querySelector('[data-a="ex"]').click()); await p.waitForTimeout(900);
    for (const t of clics) { await p.evaluate(x => { const e = [...document.querySelectorAll("button,a,[onclick],[data-a]")].find(e => e.offsetParent && e.innerText && e.innerText.includes(x)); if (e) e.click(); }, t); await p.waitForTimeout(t === "Les versions de l" ? 3800 : 1500); }
  };
  const etat = () => p.evaluate(() => { const o = document.getElementById("ie-ov"); if (!o || getComputedStyle(o).display === "none") return { visible: false };
    const bt = [...o.querySelectorAll("button")].find(x => /^← Retour$/.test(x.innerText.trim())), r = bt && bt.getBoundingClientRect();
    return { visible: true, titre: (o.querySelector("h2") || {}).innerText, defile: o.scrollHeight > o.clientHeight + 4, retourH: r ? Math.round(r.height) : 0, retourDans: !!r && r.top >= 0 && r.bottom <= 800 }; });
  /* menus qui doivent tenir sans derouler */
  for (const [nom, clics] of [["IELTS", ["IELTS"]], ["Examens blancs IELTS", ["IELTS", "Examens blancs"]], ["TOEFL", ["TOEFL"]], ["TOEIC", ["TOEIC"]], ["Duolingo", ["Duolingo"]], ["PTE", ["PTE"]], ["Cambridge", ["Cambridge"]]]) {
    await ouvrir(...clics); const e = await etat();
    verifier(e.visible, nom + " ne s'ouvre pas");
    verifier(!e.defile, nom + " oblige a derouler");
    verifier(e.retourH >= 44 && e.retourDans, nom + " : le bouton Retour est absent, trop petit (" + e.retourH + " px) ou hors ecran");
  }
  /* la liste des 7 examens : jamais blanche meme sans reseau, retour visible */
  await ouvrir("IELTS", "Les versions de l"); let e = await etat();
  const cartes = await p.evaluate(() => (document.getElementById("ie-ov").innerText.match(/IELTS (Academic|General Training|for UKVI|Life Skills)/g) || []).length);
  verifier(cartes >= 7, "« Les 7 examens » reste vide ou incomplete (" + cartes + " examens affiches)");
  verifier(e.retourH >= 44 && e.retourDans, "« Les 7 examens » : Retour absent ou hors ecran");
  /* le seul bouton « Retour » de la fiche ramene au menu Examens, pas au menu IELTS */
  for (const nom of ["TOEFL", "TOEIC", "Duolingo", "PTE", "Cambridge"]) {
    await ouvrir(nom);
    await p.evaluate(() => { const x = [...document.querySelectorAll("#ie-ov button")].filter(e => e.offsetParent && /^←\s*Retour$/.test(e.innerText.trim())).pop(); if (x) x.click(); }); await p.waitForTimeout(700);
    e = await etat(); verifier(!e.visible, "« Retour » (" + nom + ") ouvre encore un autre ecran (" + (e.titre || "") + ") au lieu du menu Examens");
  }
  verifier(erreurs.length === 0, "erreurs de page : " + erreurs.join(" ; "));
  await b.close(); srv.close();
  console.log(echecs.length ? "ECHEC examens :\n- " + echecs.join("\n- ") : "**Examens : tout est bon.**"); process.exit(echecs.length ? 1 : 0);
});
