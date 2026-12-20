/* Controle de l'ecran Business (telephone 360 x 800) : rien a derouler, boutons d'au moins 44 px, titre de secteur lisible.
   Utilisation : node scripts/controle-business.js (depuis la racine du depot) */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, "..");
const T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml" };
const echecs = [], verifier = (ok, msg) => { if (!ok) echecs.push(msg); };
const srv = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": (T[path.extname(f)] || "application/octet-stream") + "; charset=utf-8" }); r.end(d); }); }).listen(8779, async () => {
  const b = await chromium.launch(), erreurs = [];
  const c = await b.newContext({ viewport: { width: 360, height: 800 } }), p = await c.newPage(); p.on("pageerror", e => erreurs.push(String(e)));
  await p.addInitScript(() => { try { localStorage.setItem("diisoo_profile", JSON.stringify({ first_name: "Awa", last_name: "Fall", email: null, phone: null })); localStorage.setItem("diisoo_tuto_seen", "true"); } catch (e) {} });
  const entrer = async () => { await p.goto("http://localhost:8779/"); await p.waitForTimeout(4500); await p.evaluate(() => document.querySelector('[data-a="bz"]').click()); await p.waitForTimeout(1500); };
  const cliquer = async (t) => { await p.evaluate(x => { const e = [...document.querySelectorAll("#screen-business button")].filter(e => e.offsetParent && e.innerText.includes(x))[0]; if (e) e.click(); }, t); await p.waitForTimeout(2500); };
  const mesure = () => p.evaluate(() => { const sc = document.getElementById("screen-business"), vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
    const bs = [...sc.querySelectorAll("button")].filter(vis).filter(e => (e.innerText || "").trim());
    return { defile: sc.scrollHeight > sc.clientHeight + 4, petits: bs.filter(e => e.getBoundingClientRect().height < 43.5).map(e => e.innerText.trim().slice(0, 28) + " (" + Math.round(e.getBoundingClientRect().height) + " px)"),
      rondes: [...sc.querySelectorAll(".mk-arr")].filter(vis).map(e => Math.round(e.getBoundingClientRect().width)),
      titre: (() => { const t = sc.querySelector(".bz-theme"); return t && vis(t) ? { texte: t.innerText.trim(), coupe: t.scrollWidth > t.clientWidth + 1 } : null; })() }; });
  await entrer(); let m = await mesure();
  verifier(!m.defile, "l'accueil Business oblige a derouler");
  verifier(!m.petits.length, "accueil Business : boutons trop petits : " + m.petits.join(", "));
  await entrer(); await cliquer("Pièces détachées"); m = await mesure();
  verifier(m.titre && !m.titre.coupe && /Pièces détachées/.test(m.titre.texte) && !/chang/i.test(m.titre.texte), "le titre du secteur est coupe ou illisible : " + JSON.stringify(m.titre));
  verifier(!m.petits.length, "ecran secteur : boutons trop petits : " + m.petits.join(", "));
  await entrer(); await cliquer("Outils pour s'entraîner"); await cliquer("Anglais des marchés"); m = await mesure();
  verifier(!m.defile, "« Anglais des marchés » oblige a derouler");
  verifier(!m.petits.length, "« Anglais des marchés » : boutons trop petits : " + m.petits.join(", "));
  verifier(m.rondes.length >= 2 && m.rondes.every(w => w >= 44), "les fleches ‹ › des modules sont trop petites : " + m.rondes.join(","));
  verifier(erreurs.length === 0, "erreurs de page : " + erreurs.join(" ; "));
  await b.close(); srv.close();
  console.log(echecs.length ? "ECHEC business :\n- " + echecs.join("\n- ") : "**Business : tout est bon.**"); process.exit(echecs.length ? 1 : 0);
});
