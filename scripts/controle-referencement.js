/* Controle : la page d'accueil (premiere visite) doit contenir de vrais liens <a> vers les guides du sitemap, visibles et qui tiennent dans l'ecran. */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, ".."), T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml" };
const echecs = [], verifier = (ok, msg) => { if (!ok) echecs.push(msg); };
const sitemap = fs.readFileSync(path.join(R, "sitemap.xml"), "utf8"), dans = new Set([...sitemap.matchAll(/<loc>https:\/\/diisoo\.sn\/([^<]*)<\/loc>/g)].map(m => m[1]));
const srv = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); r.end(d); }); }).listen(8784, async () => {
  const b = await chromium.launch(), erreurs = [];
  const c = await b.newContext({ viewport: { width: 360, height: 800 } }), p = await c.newPage(); p.on("pageerror", e => erreurs.push(String(e)));
  await p.addInitScript(() => { try { localStorage.setItem("diisoo_tuto_seen", "true"); } catch (e) {} });
  await p.goto("http://localhost:8784/"); await p.waitForTimeout(6000);
  const d = await p.evaluate(() => { const n = document.getElementById("guides-gratuits"); if (!n) return null; const sc = document.getElementById("screen-onboarding"), r = n.getBoundingClientRect(), vis = !!(sc && sc.offsetParent) && r.height > 0; return { vis, dansEcran: r.left >= 0 && r.right <= 360, liens: [...n.querySelectorAll("a[href]")].map(a => a.getAttribute("href")), rel: [...n.querySelectorAll("a[href]")].every(a => /noopener/.test(a.rel)), largeur: document.documentElement.scrollWidth }; });
  verifier(!!d, "le bloc « Guides gratuits » est absent de la page d'accueil");
  if (d) {
    verifier(d.liens.length >= 8, "il faut au moins 8 liens vers les guides (trouve : " + d.liens.length + ")");
    d.liens.forEach(h => { const k = h.replace(/^\//, ""); verifier(dans.has(k), "le lien " + h + " n'est pas dans le sitemap"); verifier(fs.existsSync(path.join(R, k)) || fs.existsSync(path.join(R, k + ".html")), "le lien " + h + " n'a pas de page"); });
    verifier(d.vis, "le bloc est masque (display:none) : Google ne verrait pas les liens");
    verifier(d.dansEcran && d.largeur <= 360, "le bloc deborde de l'ecran de 360 px");
    verifier(d.rel, "chaque lien doit avoir rel=noopener");
  }
  verifier(erreurs.length === 0, "erreurs de page : " + erreurs.join(" ; "));
  await b.close(); srv.close();
  console.log(echecs.length ? "**ECHEC**\n- " + echecs.join("\n- ") : "**Referencement : tout est bon.**"); process.exit(echecs.length ? 1 : 0);
});
