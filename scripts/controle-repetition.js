/* Controle : en mode anglais (data-lang=en / ?lang=en), la lecon guidee du WOLOF fait repeter le wolof, jamais l'anglais.
   En mode francais, rien ne change : l'apprenant entend le wolof et repond en anglais.
   Verifie la carte, le mini-quiz, le defi eclair et la revision, sur un ecran de 360 x 800. */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const R = path.resolve(__dirname, "..");
const T = { ".js": "text/javascript", ".html": "text/html; charset=utf-8", ".json": "application/json", ".css": "text/css", ".mp3": "audio/mpeg", ".png": "image/png", ".svg": "image/svg+xml" };
const echecs = [], verifier = (ok, msg) => { if (!ok) echecs.push(msg); };
const STUB = "export function createClient(){const q=()=>{const h={get(t,k){if(k==='then')return (r)=>r({data:[],error:null,count:0});return ()=>new Proxy({},h)}};return new Proxy({},h)};return {from:q,rpc:()=>q(),channel:()=>q(),removeChannel(){},storage:{from:q},auth:{getSession:async()=>({data:{session:null}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),getUser:async()=>({data:{user:null}}),signOut:async()=>({})},functions:{invoke:async()=>({data:null,error:null})}}}";
/* faux micro : renvoie du texte des qu'il ecoute (le mot affiche a l'ecran) */
const MICRO = () => {
  const F = function () {};
  F.prototype.start = function () { setTimeout(() => { const el = document.querySelector("#dsn .dsn-big"); const t = el ? el.textContent : "hello"; this.onresult && this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: t, confidence: 0.9 }], { isFinal: true })] }); this.onend && this.onend(); }, 600); };
  F.prototype.stop = function () { setTimeout(() => { this.onend && this.onend(); }, 20); }; F.prototype.abort = F.prototype.stop;
  window.SpeechRecognition = window.webkitSpeechRecognition = F;
};
const srv = http.createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); r.end(d); }); });

/* un texte de l'ecran de lecon */
const dsn = p => p.evaluate(() => ((document.querySelector("#dsn") || {}).innerText || "").replace(/\n+/g, " | "));
const tap = async (p, re) => {
  const h = await p.evaluateHandle(src => { const re = new RegExp(src, "i"); return [...document.querySelectorAll("button,a,[role=button]")].find(e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return re.test(e.textContent.trim()) && (t === e || e.contains(t)); }); }, re);
  const el = h.asElement(); if (!el) return false; await el.click(); return true;
};
const nouvelle = async (b, url) => {
  const c = await b.newContext({ viewport: { width: 360, height: 800 }, serviceWorkers: "block", userAgent: "Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36", hasTouch: true, isMobile: true });
  await c.addInitScript(MICRO);
  /* 21 déc. : la toute première leçon (15 s, 2 mots, sans quiz, départ seul) est vérifiée à part ; ici, une leçon courte ordinaire */
  await c.addInitScript(() => { try { localStorage.setItem("diisoo_premiere_faite", "1"); } catch (e) {} });
  await c.route(u => !u.href.startsWith("http://localhost"), x => /supabase/.test(x.request().url()) && /\.js|\+esm/.test(x.request().url()) ? x.fulfill({ contentType: "text/javascript", body: STUB, headers: { "access-control-allow-origin": "*" } }) : x.abort());
  const p = await c.newPage(); const erreurs = []; p.on("pageerror", e => erreurs.push(String(e).slice(0, 140)));
  await p.goto(url); await p.waitForTimeout(4500);
  return { c, p, erreurs };
};
const INTERDIT_EN = /r[ée]p[èe]te en anglais|repeat in English|Dis-le en anglais|Say it in English|answer in English|r[ée]ponds en anglais|en anglais \?/i;

const ONLY = process.env.ONLY || "ABC";
srv.listen(0, async () => {
  const U = "http://localhost:" + srv.address().port + "/";
  const b = await chromium.launch();
  try {
    /* A. mode anglais : lecon complete */
    if (ONLY.includes("A")) {
      const { c, p, erreurs } = await nouvelle(b, U + "?lang=en&testoral=1");
      await tap(p, "^\\W*Start$"); await p.waitForTimeout(2500);
      const intro = await dsn(p);
      verifier(/repeat the Wolof out loud/i.test(intro), "A. l'ecran de depart doit dire de repeter le wolof : " + intro.slice(0, 120));
      await tap(p, "Let.s go"); await p.waitForTimeout(2500);
      const carte = await dsn(p);
      verifier(/Your turn: say it in Wolof/i.test(carte), "A. la carte doit demander de dire le mot en wolof : " + carte.slice(0, 140));
      verifier(/I said it/i.test(carte), "A. la carte doit avoir le bouton « I said it »");
      const ge = await p.evaluate(() => { const g = document.querySelector("#dsn .dsn-big"); return g ? g.textContent : ""; });
      verifier(/\u{1F1F8}\u{1F1F3}/u.test(ge) && !/^\W*hello\W*$/i.test(ge), "A. le grand mot de la carte doit etre le WOLOF (drapeau 🇸🇳), pas l'anglais : " + ge);
      const vus = [carte]; let question = "", options = [], fini = false;
      for (let n = 0; n < 170 && !fini; n++) {
        await p.waitForTimeout(700);
        const t = await dsn(p); vus.push(t);
        const o = await p.$("#dsn-opts button:not([disabled])");
        if (o) {
          if (!question) {
            question = t; options = await p.$$eval("#dsn-opts button", bs => bs.map(x => x.textContent.trim()));
          }
          await o.click().catch(() => {});
        }
        if (/Well done|words learned|Continue Wolof|All topics/i.test(t)) fini = true;
        if (await p.$("#dsn-go")) await p.click("#dsn-later").catch(() => {});
      }
      verifier(fini, "A. la lecon n'arrive pas a sa fin (ecran « Well done! » jamais vu)");
      verifier(/How do you say .+ in Wolof\?/i.test(question), "A. le mini-quiz doit demander « How do you say ... in Wolof? » : " + question.slice(0, 120));
      const m = question.match(/« (.+?) »/);
      verifier(options.length >= 2 && (!m || !options.includes(m[1])), "A. les choix du quiz doivent etre des mots wolof, pas le sens anglais : " + options.join(" / "));
      const mauvais = vus.filter(t => INTERDIT_EN.test(t));
      verifier(mauvais.length === 0, "A. un ecran redemande l'anglais en mode anglais : " + (mauvais[0] || "").slice(0, 140));
      verifier(erreurs.length === 0, "A. erreurs de page : " + erreurs.join(" ; "));
      await c.close();
    }
    /* B. mode anglais : defi eclair puis revision */
    if (ONLY.includes("B")) {
      const { c, p, erreurs } = await nouvelle(b, U + "?lang=en&testoral=1");
      await tap(p, "^\\W*Start$"); await p.waitForTimeout(2500);
      await p.evaluate(() => { const x = [...document.querySelectorAll("#dsn button")].find(e => /Stop/.test(e.textContent)); x && x.click(); });
      await p.waitForTimeout(600);
      const lance = await p.evaluate(() => window.DiisooSeance && window.DiisooSeance.defi("wolof", [], true));
      verifier(lance === true, "B. le defi eclair ne demarre pas");
      await p.waitForTimeout(1200);
      const porte = await dsn(p);
      verifier(/Flash challenge/i.test(porte), "B. la porte du defi doit etre en anglais : " + porte.slice(0, 120));
      await p.click("#dsn-go").catch(() => {}); await p.waitForTimeout(2500);
      const vus = []; let eclair = "", rep = "";
      for (let n = 0; n < 60; n++) {
        const t = await dsn(p); vus.push(t);
        if (/Flash test/i.test(t) && !eclair) eclair = t;
        if (await p.$("#dsn-voir")) { await p.click("#dsn-voir").catch(() => {}); await p.waitForTimeout(600); vus.push(await dsn(p)); /* instantane juste apres « Show answer » : sans lui, la question « Did you remember it? » depend du hasard du timing */ }
        if (await p.$("#dsn-oui")) {
          if (!rep) rep = await p.evaluate(() => (document.querySelector("#dsn-rep") || {}).textContent || "");
          await p.click("#dsn-oui").catch(() => {});
        }
        if (await p.evaluate(() => (document.querySelector("#dsn") || { classList: { contains: () => true } }).classList.contains("hidden"))) break;
        await p.waitForTimeout(700);
      }
      verifier(/Say it in Wolof/i.test(eclair), "B. le defi eclair doit demander de dire le wolof : " + eclair.slice(0, 140));
      verifier(/\u{1F1F8}\u{1F1F3}/u.test(rep), "B. apres « Show answer », le mot wolof doit apparaitre : " + rep);
      verifier(vus.some(t => /Did you remember it\?/i.test(t)), "B. il manque la question « Did you remember it? »");
      verifier(!vus.some(t => INTERDIT_EN.test(t)), "B. le defi eclair redemande l'anglais");
      /* revision : deux mots du lexique rendus « a revoir aujourd'hui » */
      await p.evaluate(() => { const o = {}; const th = (typeof wolofCat !== "undefined") ? wolofCat : ""; LEXICON.filter(w => w.cat !== th && w.cat !== "wikidata" && w.wo).slice(0, 2).forEach(w => { o["wo:" + w.en] = { m: 0, n: "2020-01-01", j: "", ok: 0 }; }); localStorage.setItem("diisoo_srs", JSON.stringify(o)); });
      await p.evaluate(() => { const x = [...document.querySelectorAll("#dsn button")].find(e => /Stop/.test(e.textContent)); x && x.click(); });
      await p.waitForTimeout(500);
      await p.evaluate(() => window.DiisooSeance.demarrer("wolof", 0, false)); await p.waitForTimeout(1500);
      await p.click("#dsn-go").catch(() => {}); await p.waitForTimeout(3000);
      let rev = ""; for (let n = 0; n < 8 && !/To review/i.test(rev); n++) { rev = await dsn(p); await p.waitForTimeout(600); }
      verifier(/To review 1 of 2/i.test(rev) && /Say it in Wolof/i.test(rev), "B. la revision doit demander de dire le wolof : " + rev.slice(0, 140));
      verifier(!INTERDIT_EN.test(rev), "B. la revision redemande l'anglais : " + rev.slice(0, 140));
      verifier(erreurs.length === 0, "B. erreurs de page : " + erreurs.join(" ; "));
      await c.close();
    }
    /* C. mode francais : rien ne change */
    if (ONLY.includes("C")) {
      const { c, p, erreurs } = await nouvelle(b, U + "?testoral=1");
      await tap(p, "Entrer|^\\W*Commencer"); await p.waitForTimeout(2500);
      await tap(p, "^\\W*Wolof"); await p.waitForTimeout(3500);
      const intro = await dsn(p);
      verifier(/Séance guidée|SÉANCE GUIDÉE|Leçon \d|LEÇON \d/i.test(intro), "C. la lecon guidee ne s'ouvre pas en francais : " + intro.slice(0, 100));
      await tap(p, "C.est parti|Commencer|Oui, je parle"); await p.waitForTimeout(1500); /* 24 déc. : le départ demande « Tu peux parler ? » */
      let carte = await dsn(p);
      for (let n = 0; n < 25 && !/À toi/i.test(carte); n++) { await p.waitForTimeout(600); carte = await dsn(p); }
      verifier(/répète en anglais/i.test(carte), "C. en francais la carte doit toujours demander de repeter en ANGLAIS : " + carte.slice(0, 140));
      verifier(!/say it in Wolof/i.test(carte), "C. en francais, la carte ne doit pas passer au mode anglais");
      let question = "";
      for (let n = 0; n < 150 && !question; n++) { await p.waitForTimeout(700); const o = await p.$("#dsn-opts button:not([disabled])"); if (o) question = await dsn(p); else if (await p.$("#dsn-orb") && !(await p.$("#dsn-opts"))) { /* continue */ } }
      verifier(/en anglais \?/i.test(question), "C. en francais le quiz doit toujours demander « en anglais ? » : " + question.slice(0, 120));
      verifier(erreurs.length === 0, "C. erreurs de page : " + erreurs.join(" ; "));
      await c.close();
    }
  } catch (e) { echecs.push("exception : " + String(e).slice(0, 200)); }
  await b.close(); srv.close();
  console.log(echecs.length ? "**ECHEC**\n- " + echecs.join("\n- ") : "**Repetition du wolof : tout est bon.**");
  process.exit(echecs.length ? 1 : 0);
});
