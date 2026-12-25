/* Controle de la progression et de « Mes fautes » (25 dec. 2026, priorite 2 du diagnostic).  node scripts/controle-progression.js
   A. lecon d'anglais faite SANS parler, une mauvaise reponse au quiz : le theme ne doit plus dire « Prochain »,
      la mauvaise reponse doit etre gardee pour « Mes fautes ».
   B. meme lecon avec ?progfix=0 : ancien comportement (le theme reste « Prochain ») : prouve que l'interrupteur coupe.
   C. « Mes fautes » ouvert depuis Moi : montre la correction d'IA Diisoo et la faute du quiz, sans asterisques ;
      « ← Retour » revient a Moi.
   D. ?progfix=0 : « Mes fautes » redevient l'ancien ecran (examens seulement). */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, "..");
const T = { ".js": "text/javascript", ".html": "text/html; charset=utf-8", ".json": "application/json", ".css": "text/css", ".mp3": "audio/mpeg", ".png": "image/png", ".svg": "image/svg+xml" };
const echecs = [], verifier = (ok, msg) => { if (!ok) echecs.push(msg); console.log((ok ? "ok   " : "ECHEC ") + msg); };
const STUB = "export function createClient(){const q=()=>{const h={get(t,k){if(k==='then')return (r)=>r({data:[],error:null,count:0});return ()=>new Proxy({},h)}};return new Proxy({},h)};return {from:q,rpc:()=>q(),channel:()=>q(),removeChannel(){},storage:{from:q},auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),getUser:async()=>({data:{user:null}}),signOut:async()=>({})},functions:{invoke:async()=>({data:null,error:null})}}}";
const srv = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); r.end(d); }); });

const nouvelle = async (b, url, init) => {
  const c = await b.newContext({ viewport: { width: 360, height: 800 }, serviceWorkers: "block", userAgent: "Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36", hasTouch: true, isMobile: true });
  await c.addInitScript((extra) => {
    try {
      if (sessionStorage.getItem("__ctl_init")) return; sessionStorage.setItem("__ctl_init", "1");
      localStorage.setItem("diisoo_profile", JSON.stringify({ first_name: "Awa", last_name: "Fall", email: null, phone: null }));
      localStorage.setItem("diisoo_tuto_seen", "true"); localStorage.setItem("diisoo_entree2_nouveau", "0"); localStorage.setItem("diisoo_lang", "fr");
      localStorage.setItem("diisoo_premiere_faite", "1"); localStorage.setItem("diisoo_ab_testoral", "B");
      for (const k in (extra || {})) localStorage.setItem(k, extra[k]);
    } catch (e) {}
  }, init || {});
  await c.route(u => !u.href.startsWith("http://localhost"), x => /supabase/.test(x.request().url()) && /\.js|\+esm/.test(x.request().url()) ? x.fulfill({ contentType: "text/javascript", body: STUB, headers: { "access-control-allow-origin": "*" } }) : x.abort());
  const p = await c.newPage(); const erreurs = []; p.on("pageerror", e => erreurs.push(String(e).slice(0, 140)));
  await p.goto(url); await p.waitForTimeout(6000);
  return { c, p, erreurs };
};
const dsn = p => p.evaluate(() => ((document.querySelector("#dsn") || {}).innerText || "").replace(/\n+/g, " | "));
const tuile = (p, id) => p.evaluate((id) => { const b = document.querySelector('#screen-general .dp-t[data-id="' + id + '"]'); return b ? b.innerText.replace(/\n+/g, " | ") : "(tuile absente)"; }, id);

/* une lecon complete sans parler ; la 1re question du quiz recoit une mauvaise reponse */
async function leconSansParler(p, nom) {
  await p.evaluate(() => window.openGeneralModule()); await p.waitForTimeout(1200);
  const id = await p.evaluate(() => { const g = document.querySelector("#screen-general .dp-t.cours") || document.querySelector("#screen-general .dp-t"); return g ? g.getAttribute("data-id") : ""; });
  const avant = await tuile(p, id);
  await p.evaluate(() => { const g = document.querySelector("#screen-general .dp-go"); g && g.click(); }); await p.waitForTimeout(2500);
  console.log("     " + nom + " depart : " + (await dsn(p)).slice(0, 200));
  const muet = await p.evaluate(() => { const m = document.getElementById("dsn-muet"); if (m) m.click(); return !!m; }); if (!muet) console.log("     " + nom + " : pas de bouton #dsn-muet");
  let fini = false, faux = false;
  for (let n = 0; n < 200 && !fini; n++) {
    await p.waitForTimeout(600);
    const t = await dsn(p);
    if (n % 10 === 0 && process.env.DEBUG_PROG !== "0") console.log("     " + nom + " " + n + " : " + t.slice(0, 160));
    const opts = await p.$$("#dsn-opts button:not([disabled])");
    if (opts.length) {
      if (!faux) {
        const q = await p.evaluate(() => { const o = [...document.querySelectorAll("#dsn-opts button")]; return o.map(x => x.textContent); });
        /* on choisit une mauvaise reponse : celle qui n'est pas la bonne (la bonne n'est pas connue ici : on prend la 1re puis on verifie) */
        await p.evaluate(() => { const o = document.querySelector("#dsn-opts button:not([disabled])"); o && o.click(); }); await p.waitForTimeout(300);
        faux = await p.evaluate(() => !!document.querySelector("#dsn-opts .dsn-opt.mal"));
        if (!faux) continue; /* c'etait la bonne : on essaiera la question suivante */
      } else await p.evaluate(() => { const o = document.querySelector("#dsn-opts button:not([disabled])"); o && o.click(); });
    }
    if (/Bravo|%|Tous les thèmes|Terminer/.test(t) && !opts.length && !(await p.$("#dsn-opts"))) fini = /Terminer|Tous les thèmes|Continuer|Sans rappel/.test(t);
    await p.evaluate(() => { const l = document.getElementById("dsn-later"); if (l) l.click(); });
  }
  verifier(fini, nom + " : la lecon arrive a son bilan");
  await p.evaluate(() => { const x = document.querySelector("#dsn-end") || [...document.querySelectorAll("#dsn button")].find(e => /Terminer|Tous les thèmes|Sans rappel/.test(e.textContent)); x && x.click(); });
  await p.waitForTimeout(800);
  await p.evaluate(() => { try { window.DiisooSeance && window.DiisooSeance.fermer && window.DiisooSeance.fermer(); } catch (e) {} const d = document.getElementById("dsn"); if (d) d.classList.add("hidden"); });
  await p.evaluate(() => window.openGeneralModule()); await p.waitForTimeout(1500);
  const apres = await tuile(p, id);
  const ls = await p.evaluate(() => ({ vus: Object.keys(JSON.parse(localStorage.getItem("diisoo_vus") || "{}")).length, fautes: JSON.parse(localStorage.getItem("diisoo_lecon_fautes") || "[]") }));
  return { id, avant, apres, ls, faux };
}

srv.listen(0, async () => {
  const U = "http://localhost:" + srv.address().port + "/";
  const b = await chromium.launch();
  try {
    /* A */
    { const { c, p, erreurs } = await nouvelle(b, U);
      const r = await leconSansParler(p, "A");
      verifier(/Prochain/.test(r.avant), "A. avant la lecon, le theme dit « Prochain » : " + r.avant);
      verifier(!/Prochain/.test(r.apres) && /En cours|Terminé/.test(r.apres), "A. apres la lecon sans parler, le theme ne dit plus « Prochain » : " + r.apres);
      verifier(r.ls.vus > 0, "A. les mots ecoutes sans micro sont gardes (" + r.ls.vus + ")");
      verifier(!r.faux || (r.ls.fautes.length >= 1 && r.ls.fautes[0].k && r.ls.fautes[0].j), "A. la mauvaise reponse du quiz est gardee pour « Mes fautes » : " + JSON.stringify(r.ls.fautes).slice(0, 160));
      verifier(r.faux, "A. une mauvaise reponse a bien ete donnee au quiz");
      verifier(erreurs.length === 0, "A. erreurs de page : " + erreurs.join(" ; "));
      await c.close(); }
    /* B */
    { const { c, p, erreurs } = await nouvelle(b, U + "?progfix=0");
      const r = await leconSansParler(p, "B");
      verifier(/Prochain/.test(r.apres), "B. ?progfix=0 : ancien comportement, le theme reste « Prochain » : " + r.apres);
      verifier(r.ls.vus === 0 && r.ls.fautes.length === 0, "B. ?progfix=0 : rien n'est garde");
      verifier(erreurs.length === 0, "B. erreurs de page : " + erreurs.join(" ; "));
      await c.close(); }
    /* C */
    { const init = { diisoo_ia_fautes: JSON.stringify([{ d: "She don't like rice", j: "*She doesn't like rice*", t: Date.now() }]),
        diisoo_lecon_fautes: JSON.stringify([{ c: "gen:greetings:Hello", k: "Que veut dire « Hello » ?", d: "Au revoir", j: "Bonjour", t: Date.now() - 1000 }]) };
      const { c, p, erreurs } = await nouvelle(b, U, init);
      await p.evaluate(() => window.DiisooOnglets.aller("moi")); await p.waitForTimeout(800);
      verifier(await p.evaluate(() => window.DiisooOnglets.actuel() === "moi"), "C. Moi est ouvert");
      const a = await p.evaluate(() => { const x = document.querySelector('#on-moi [data-dm="fautes"]'); if (x) x.click(); return !!x; }); await p.waitForTimeout(800);
      verifier(a, "C. Moi montre « Mes fautes »");
      const t1 = await p.evaluate(() => (document.getElementById("sn-ov") || {}).innerText || "");
      verifier(/Discussion avec IA Diisoo/.test(t1) && /She don't like rice/.test(t1), "C. la correction d'IA Diisoo est dans « Mes fautes » : " + t1.slice(0, 160).replace(/\n+/g, " | "));
      await p.evaluate(() => { const v = [...document.querySelectorAll("#sn-ov button")].find(e => /Voir la bonne réponse/.test(e.textContent)); v && v.click(); }); await p.waitForTimeout(300);
      const t2 = await p.evaluate(() => (document.getElementById("sn-ov") || {}).innerText || "");
      verifier(/She doesn't like rice/.test(t2) && !/\*/.test(t2), "C. la bonne phrase s'affiche sans asterisques");
      await p.evaluate(() => { const n = [...document.querySelectorAll("#sn-ov button")].find(e => /Suivant/.test(e.textContent)); n && n.click(); }); await p.waitForTimeout(300);
      const t3 = await p.evaluate(() => (document.getElementById("sn-ov") || {}).innerText || "");
      verifier(/Quiz d'une leçon/.test(t3) && /Que veut dire « Hello »/.test(t3), "C. la faute du quiz de la lecon est dans « Mes fautes » : " + t3.slice(0, 160).replace(/\n+/g, " | "));
      await p.evaluate(() => { const r = document.querySelector("#sn-ov .sn-x"); r && r.click(); }); await p.waitForTimeout(800);
      verifier(await p.evaluate(() => window.DiisooOnglets.actuel() === "moi" && document.getElementById("on-moi").classList.contains("on")), "C. « ← Retour » revient a Moi");
      verifier(await p.evaluate(() => getComputedStyle(document.getElementById("sn-ov")).display === "none"), "C. l'ecran « Mes fautes » est ferme");
      verifier(erreurs.length === 0, "C. erreurs de page : " + erreurs.join(" ; "));
      await c.close(); }
    /* D */
    { const init = { diisoo_ia_fautes: JSON.stringify([{ d: "She don't like rice", j: "She doesn't like rice", t: Date.now() }]) };
      const { c, p, erreurs } = await nouvelle(b, U + "?progfix=0", init);
      await p.evaluate(() => window.DiisooExamensSenegal.ouvrirFautes()); await p.waitForTimeout(600);
      const t = await p.evaluate(() => (document.getElementById("sn-ov") || {}).innerText || "");
      verifier(/Fais un exercice ou un examen blanc/.test(t) && !/She don't/.test(t), "D. ?progfix=0 : ancien ecran « Mes fautes » : " + t.slice(0, 120).replace(/\n+/g, " | "));
      verifier(erreurs.length === 0, "D. erreurs de page : " + erreurs.join(" ; "));
      await c.close(); }
  } catch (e) { echecs.push("exception : " + e.message); console.log(e); }
  await b.close(); srv.close();
  if (echecs.length) { console.log("\n" + echecs.length + " probleme(s) :\n- " + echecs.join("\n- ")); process.exit(1); }
  console.log("\nProgression et Mes fautes : tout est bon.");
});
