/* Controle des mises a jour en arriere-plan (25 dec. 2026).  node scripts/controle-maj.js
   Simule une nouvelle version de sw.js pendant que Diisoo est ouvert et verifie :
   1. pendant une lecon : la nouvelle version se telecharge mais ne prend PAS la main, la page ne se recharge pas ;
   2. sortie de l'appli pendant la lecon : toujours rien ;
   3. l'ancien message SKIP_WAITING (anciennes pages) est ignore ;
   4. retour a l'accueil, puis sortie de l'appli : la nouvelle version s'applique et la page se recharge cachee ;
   5. interrupteur ?majcalme=0 : la nouvelle version s'applique tout de suite (ancien comportement). */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const racine = path.join(__dirname, ".."), types = { ".js": "application/javascript", ".html": "text/html; charset=utf-8", ".json": "application/json", ".css": "text/css", ".png": "image/png" };
let version = "controle-v1";
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split("?")[0]); if (u === "/") u = "/index.html";
  fs.readFile(path.join(racine, u), (e, d) => {
    if (e) { r.statusCode = 404; return r.end(); }
    if (u === "/sw.js") d = Buffer.from(String(d).replace(/const VERSION = "diisoo-cache-v\d+";/, 'const VERSION = "diisoo-cache-v' + (version === "controle-v1" ? "1" : "2") + '";'));
    r.setHeader("Content-Type", types[path.extname(u)] || "application/octet-stream");
    r.setHeader("Cache-Control", "no-store");
    r.end(d);
  });
}).listen(8771);
const echecs = [];
const verifier = (ok, msg) => { if (!ok) echecs.push(msg); console.log((ok ? "ok   " : "ECHEC ") + msg); };
const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function ouvrir(b, url) {
  const c = await b.newContext({ viewport: { width: 360, height: 780 } }), p = await c.newPage(), err = [];
  p.on("pageerror", (e) => err.push(e.message));
  await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem("diisoo_profile", JSON.stringify({ first_name: "Awa", last_name: "Fall", email: null, phone: null })); localStorage.setItem("diisoo_tuto_seen", "true"); localStorage.setItem("diisoo_entree2_nouveau", "0"); localStorage.setItem("diisoo_lang", "fr"); } catch (e) {} });
  version = "controle-v1";
  await p.goto(url);
  await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 90000 });
  await p.waitForTimeout(4000);
  await p.evaluate(() => { window.__marque = 1; });
  return { c, p, err };
}
const etat = (p) => p.evaluate(async () => {
  const reg = await navigator.serviceWorker.getRegistration(), ks = await caches.keys();
  return { marque: window.__marque === 1, attente: !!(reg && reg.waiting), caches: ks.filter((k) => /^diisoo-cache-v\d+$/.test(k)), calme: window.DiisooMajCalme ? window.DiisooMajCalme.calme() : null };
});
const cacher = (p, cache) => p.evaluate((h) => {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (h ? "hidden" : "visible") });
  Object.defineProperty(document, "hidden", { configurable: true, get: () => h });
  document.dispatchEvent(new Event("visibilitychange"));
}, cache);
async function nouvelleVersion(p) {
  version = "controle-v2";
  await p.evaluate(async () => { const reg = await navigator.serviceWorker.getRegistration(); await reg.update(); });
  await p.waitForFunction(async () => { const reg = await navigator.serviceWorker.getRegistration(); return !!(reg && reg.waiting); }, null, { timeout: 90000, polling: 500 }).catch(() => {});
}

(async () => {
  const b = await chromium.launch();
  try {
    /* ---- comportement par defaut ---- */
    const { c, p, err } = await ouvrir(b, "http://localhost:8771/");
    let e = await etat(p);
    verifier(e.caches.includes("diisoo-cache-v1"), "version 1 installee (" + e.caches.join(",") + ")");
    verifier(e.calme === true, "accueil reconnu comme moment calme");
    /* une lecon = une seance posee par-dessus l'accueil (comme la vraie seance guidee, role dialog) */
    await p.evaluate(() => { const d = document.createElement("div"); d.id = "controle-lecon"; d.setAttribute("role", "dialog"); d.style.cssText = "position:fixed;inset:0;background:#000;z-index:99999"; document.body.appendChild(d); });
    await nouvelleVersion(p);
    await p.waitForTimeout(3000);
    e = await etat(p);
    verifier(e.attente && e.marque, "1. pendant une lecon : nouvelle version prete en attente, page non rechargee");
    await cacher(p, true); await p.waitForTimeout(3000);
    e = await etat(p);
    verifier(e.attente && e.marque, "2. sortie de l'appli pendant la lecon : rien ne change");
    await cacher(p, false);
    await p.evaluate(async () => { const reg = await navigator.serviceWorker.getRegistration(); reg.waiting.postMessage({ type: "SKIP_WAITING" }); });
    await p.waitForTimeout(2500);
    e = await etat(p);
    verifier(e.attente && e.marque, "3. ancien message SKIP_WAITING ignore");
    await p.evaluate(() => document.getElementById("controle-lecon").remove());
    await p.waitForTimeout(1000);
    e = await etat(p);
    verifier(e.attente && e.marque, "3b. retour a l'accueil visible : pas de rechargement sous les yeux");
    const nav = p.waitForEvent("framenavigated", { timeout: 30000 }).catch(() => null);
    await cacher(p, true);
    const navigue = await nav;
    await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 30000 }).catch(() => {});
    await p.waitForTimeout(3000);
    e = await etat(p);
    verifier(!!navigue && !e.marque && !e.attente && e.caches.includes("diisoo-cache-v2") && !e.caches.includes("diisoo-cache-v1"), "4. sortie depuis l'accueil : nouvelle version appliquee, page rechargee cachee (" + e.caches.join(",") + ")");
    verifier(err.length === 0, "aucune erreur de page (" + err.join(" | ").slice(0, 200) + ")");
    await c.close();

    /* ---- interrupteur coupe ---- */
    const o = await ouvrir(b, "http://localhost:8771/?majcalme=0");
    const nav2 = o.p.waitForEvent("framenavigated", { timeout: 60000 }).catch(() => null);
    await nouvelleVersion(o.p);
    const navigue2 = await nav2;
    await o.p.waitForTimeout(4000);
    e = await etat(o.p);
    verifier(!!navigue2 && !e.attente && e.caches.includes("diisoo-cache-v2"), "5. ?majcalme=0 : nouvelle version appliquee tout de suite (" + e.caches.join(",") + ")");
    await o.c.close();
  } catch (x) {
    verifier(false, "erreur du controle : " + (x && x.message));
  }
  await b.close(); srv.close();
  console.log(echecs.length ? "ECHEC mises a jour :\n- " + echecs.join("\n- ") : "**Mises a jour en arriere-plan : tout est bon.**");
  process.exit(echecs.length ? 1 : 0);
})();
