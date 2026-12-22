/* diisoo-examen-accueil.js v2 (4 blocs : Comprendre, Mon niveau, S'entraîner, Me tester ; ?rangement=0 = ancien affichage). v1 : un seul écran d'accueil pour TOUS les examens (IELTS, TOEFL, TOEIC, Cambridge, Duolingo, PTE).
 * Les écrans « ton parcours » (longue liste à faire défiler, titres d'étapes, textes d'introduction) deviennent une grille de grosses tuiles :
 * un bouton principal en haut, puis des tuiles avec icône, titre court, une ligne d'explication, et un numéro de couleur pour l'étape (1 commencer, 2 s'entraîner, 3 se tester).
 * Les boutons sont les mêmes qu'avant (mêmes actions), seul l'affichage change. Interrupteur : ?examen2=0. Fichier autonome. */
(function () {
  "use strict";
  if (window.__diisooExamAccueil) return; window.__diisooExamAccueil = true;
  try { if (new URLSearchParams(location.search).get("examen2") === "0") return; } catch (e) {}

  var CSS =
    "#ie-ov .ie-w.xo{gap:8px}" +
    "#ie-ov .ie-w.xo .ie-top h2{font-size:20px}" +
    "#ie-ov .xo-chip{align-self:flex-start;font-size:12px;font-weight:800;padding:3px 10px;border-radius:99px;background:rgba(63,174,116,.16);color:#7BD9A2;border:1px solid #3FAE74}" +
    "#ie-ov .xo-leg{display:flex;gap:12px;flex-wrap:wrap;font-size:11.5px;color:#A69C86;align-items:center}" +
    "#ie-ov .xo-leg span{display:inline-flex;align-items:center;gap:5px}" +
    "#ie-ov .xo-leg b{width:16px;height:16px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:10px;color:#0B0F1C;font-weight:800}" +
    "#ie-ov .xo-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    "#ie-ov .xo-grid>button{position:relative;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-start;gap:3px;min-height:78px;padding:10px 10px 10px 12px;border-left:4px solid var(--xc,#2A3454)}" +
    "#ie-ov .xo-grid>button.ie-p{border:0;border-left:0}" +
    "#ie-ov .xo-grid>.xo-g{grid-column:1/-1;font-size:11.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:#F0906B;margin-top:4px}" +
    "#ie-ov .xo-grid.xo-dense{grid-template-columns:1fr 1fr 1fr;gap:5px}" +
    "#ie-ov .xo-dense>button{min-height:42px;padding:5px 6px 5px 7px;border-radius:12px;justify-content:center}" +
    "#ie-ov .xo-grid.xo-dense>button.xo-hero{min-height:44px;padding:5px 12px}" +
    "#ie-ov .xo-dense .xo-i{display:none}" +
    "#ie-ov .xo-dense>button.xo-hero .xo-i{display:inline;font-size:16px}" +
    "#ie-ov .xo-dense .xo-t{font-size:11.5px}" +
    "#ie-ov .xo-dense .xo-s{display:none}" +
    "#ie-ov .xo-dense>.xo-g{margin-top:1px;font-size:10.5px}" +
    "#ie-ov .ie-w.xo:has(.xo-dense){gap:5px}" +
    "#ie-ov .xo-i{font-size:22px;line-height:1}" +
    "#ie-ov .xo-t{font-size:14px;font-weight:800;line-height:1.15;color:#F6F1E7}" +
    "#ie-ov .xo-s{font-size:11.5px;color:#A69C86;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
    "#ie-ov .xo-grid>button.xo-hero{grid-column:1/-1;flex-direction:row;align-items:center;gap:12px;min-height:72px}" +
    "#ie-ov .xo-grid>button.xo-hero .xo-t{font-size:16px;color:#fff}" +
    "#ie-ov .xo-grid>button.xo-hero .xo-s{color:#FFE7DA}" +
    "#ie-ov .xo-grid>button.xo-hero .xo-tx{display:flex;flex-direction:column;gap:2px;flex:1}" +
    "#ie-ov .xo-grid>button.xo-hero .xo-go{font-size:20px;font-weight:800}" +
    "#ie-ov .ie-w.xo .ie-note{font-size:11px;line-height:1.3}" +
    "#ie-ov .ie-w.xo>button.ie-x{min-height:44px;padding:8px 12px}" +
    "#ie-ov .xo-grid>button.xo-carte{min-height:112px}" +
    "#ie-ov .xo-grid>button.xo-carte .xo-i{font-size:28px}" +
    "#ie-ov .xo-grid>button.xo-carte .xo-t{font-size:17px}" +
    "#ie-ov .xo-grid>button.xo-carte .xo-s{-webkit-line-clamp:3}" +
    "#ie-ov .xo-grid>button.xo-ret{grid-column:1/-1;flex-direction:row;min-height:44px;align-items:center;font-weight:800;color:#7FD9A8;border:1px solid #3FAE74;background:#10251A}" +
    "#ie-ov button.ie-p .ie-s{color:#FFE7DA}" +
    "#ie-ov .xo-grid.xo-long>button{min-height:64px;padding:8px 10px 8px 12px;gap:2px}" +
    "#ie-ov .xo-grid.xo-long .xo-i{font-size:18px}" +
    "#ie-ov .xo-grid.xo-long .xo-s{-webkit-line-clamp:1}" +
    "#ie-ov .xo-grid.xo-long>button.xo-hero{min-height:60px}";

  var COUL = { 1: "#6FB4F0", 2: "#F0A24B", 3: "#5FC98F", 4: "#C79BF0" };
  var ICONES = [
    [/positionnement|niveau/i, "📍"], [/objectif/i, "🎯"], [/7 examens|tous les examens|catalogue/i, "📚"],
    [/format|comprendre/i, "ℹ️"], [/écoute et lecture/i, "🎧"], [/listening|écoute/i, "🎧"], [/reading|lecture/i, "📖"],
    [/writing|écriture|écrit/i, "✍️"], [/speaking|oral|parle|speak/i, "🎤"], [/blanc|mock|simulation/i, "⏱️"],
    [/essay|summarize written|write|email/i, "✍️"], [/re-?order/i, "🔀"], [/highlight/i, "🖍️"], [/select|choose|multiple/i, "☑️"], [/fill|blanks|texte à trous/i, "🔤"], [/summarize spoken|repeat|retell|describe|respond/i, "🎤"],
    [/life skills/i, "👪"], [/vocabulaire|vocabulary/i, "🔤"], [/grammaire|grammar/i, "🧩"]
  ];
  var EMOJI_DEBUT = /^[←-⯿️\u{1F000}-\u{1FAFF}]/u;

  function icone(titre) { for (var i = 0; i < ICONES.length; i++) if (ICONES[i][0].test(titre)) return ICONES[i][1]; return "▶️"; }
  function texte(n) { return (n && n.textContent || "").replace(/\s+/g, " ").trim(); }

  function transformer(w) {
    var top = w.querySelector(".ie-top"), h2 = top && top.querySelector("h2");
    if (!h2 || !/parcours/i.test(h2.textContent)) return;
    var enfants = Array.prototype.slice.call(w.children);
    var tuiles = [], pied = [], notes = [], niveau = "", etape = 1, vu = {}, lab = {};
    enfants.forEach(function (c) {
      if (c === top) return;
      var t = texte(c), m;
      if (c.tagName === "BUTTON" && c.classList.contains("ie-x")) { pied.push(c); return; }
      if (c.tagName === "BUTTON") { tuiles.push({ b: c, etape: etape }); return; }
      if ((m = /^Étape\s*(\d)/i.exec(t)) && c.tagName !== "BUTTON") { etape = +m[1]; vu[etape] = 1; if (c.getAttribute && c.getAttribute("data-xo-label")) lab[etape] = c.getAttribute("data-xo-label"); c.style.display = "none"; return; }
      if (/visa familial|life skills/i.test(t) && (c.tagName === "H2" || c.classList.contains("ie-n"))) { etape = 4; vu[4] = 1; if (c.getAttribute && c.getAttribute("data-xo-label")) lab[4] = c.getAttribute("data-xo-label"); c.style.display = "none"; return; }
      if (c.classList.contains("ie-note") || c.classList.contains("ie-warn")) { if (t.length < 25) c.style.display = "none"; else notes.push(c); return; }
      if (c.tagName === "P" || c.tagName === "H2") {
        var mn = /niveau estim[ée]\s*:?\s*([A-Za-z0-9+ ]{1,12})/i.exec(t); if (mn) niveau = mn[1].replace(/[.\s]+$/, "");
        c.style.display = "none";
      }
    });
    if (tuiles.length < 2) return;

    h2.textContent = h2.textContent.replace(/\s*:\s*ton parcours/i, "");
    w.classList.add("xo");
    var marq = document.createElement("i"); marq.className = "xo-done"; marq.style.display = "none"; w.appendChild(marq);

    if (niveau) { var chip = document.createElement("div"); chip.className = "xo-chip"; chip.textContent = "Niveau estimé : " + niveau; w.appendChild(chip); }

    var leg = document.createElement("div"); leg.className = "xo-leg";
    [[1, "Commencer"], [2, "S'entraîner"], [3, "Te tester"], [4, "Visa familial"]].forEach(function (e) {
      if (e[0] === 4 ? !vu[4] : (!vu[e[0]] && e[0] !== 2)) return;
      var s = document.createElement("span"); s.innerHTML = '<b style="background:' + COUL[e[0]] + '">' + e[0] + "</b>" + (lab[e[0]] || e[1]); leg.appendChild(s);
    });
    if (leg.children.length) w.appendChild(leg);

    var grille = document.createElement("div"); grille.className = "xo-grid" + (tuiles.length > 8 ? " xo-long" : "");
    var hero = tuiles.filter(function (x) { return x.b.classList.contains("ie-p"); })[0];
    var ordre = hero ? [hero].concat(tuiles.filter(function (x) { return x !== hero; })) : tuiles;
    /* rangement methodique : commencer, puis Lecture, Ecoute, Ecriture, Oral, puis se tester */
    tuiles.forEach(function (x) {
      var t = texte(x.b.querySelector(".ie-n")) || texte(x.b);
      if (x.b.getAttribute("data-g") || !/·/.test(t)) return;
      var g = /Reading\s*·/i.test(t) ? "Lecture" : /Listening\s*·/i.test(t) ? "Écoute" : /·\s*Écriture|Writing\s*·/i.test(t) ? "Écriture" : /Speaking\s*·/i.test(t) ? "Oral" : "";
      if (g) x.b.setAttribute("data-g", g);
    });
    var rangs = { "Lecture": 1, "Écoute": 2, "Écriture": 3, "Oral": 4 }, parComp = ordre.some(function (x) { return x.b.getAttribute("data-g"); }), courant = "";
    function groupe(x) { if (x === hero) return ""; var g = x.b.getAttribute("data-g"); if (g) return g; return x.etape === 3 ? "Te tester" : x.etape === 1 ? "" : "S'entraîner"; }
    function rang(x) { var g = groupe(x); return x === hero ? -1 : g === "" ? 0 : rangs[g] || (g === "Te tester" ? 9 : 5); }
    if (parComp && tuiles.length > 6) { parCompetence(w, grille, leg, hero, ordre, groupe, h2.textContent); finir(w, grille, top, notes, pied); return; }
    if (parComp) { ordre = ordre.slice().sort(function (a, b) { return rang(a) - rang(b); }); if (leg.parentNode) leg.parentNode.removeChild(leg); }
    ordre.forEach(function (x) {
      if (parComp && groupe(x) && groupe(x) !== courant) { courant = groupe(x); var tg = document.createElement("div"); tg.className = "xo-g"; tg.textContent = courant; grille.appendChild(tg); }
      var b = x.b, nEl = b.querySelector(".ie-n"), sEl = b.querySelector(".ie-s");
      var titre = texte(nEl) || texte(b), sous = texte(sEl);
      var ic = EMOJI_DEBUT.test(titre) ? "" : icone(titre);
      if (!ic) { var mm = /^(\S+)\s+(.*)$/u.exec(titre); if (mm) { ic = mm[1]; titre = mm[2]; } }
      var est = x === hero;
      b.innerHTML = "";
      var i = document.createElement("span"); i.className = "xo-i"; i.textContent = ic; b.appendChild(i);
      var tx = document.createElement("span"); tx.className = "xo-tx";
      var t = document.createElement("span"); t.className = "xo-t"; t.textContent = titre; tx.appendChild(t);
      if (sous) { var s = document.createElement("span"); s.className = "xo-s"; s.textContent = sous; tx.appendChild(s); }
      if (est) { b.classList.add("xo-hero"); b.appendChild(tx); var g = document.createElement("span"); g.className = "xo-go"; g.textContent = "›"; b.appendChild(g); }
      else { b.appendChild(tx); tx.style.display = "contents"; b.style.setProperty("--xc", COUL[x.etape] || "#2A3454"); }
      grille.appendChild(b);
    });
    /* une competence avec une seule tuile prend toute la largeur */
    Array.prototype.forEach.call(grille.querySelectorAll(".xo-g"), function (g) { var t = g.nextElementSibling; if (t && (!t.nextElementSibling || t.nextElementSibling.className === "xo-g")) t.style.gridColumn = "1 / -1"; });
    finir(w, grille, top, notes, pied);
  }
  function finir(w, grille, top, notes, pied) {
    w.insertBefore(grille, w.querySelector(".xo-leg") ? w.querySelector(".xo-leg").nextSibling : (w.querySelector(".xo-chip") || top).nextSibling);
    notes.forEach(function (n) { w.appendChild(n); });
    pied.forEach(function (p) { w.appendChild(p); });
  }

  /* ---------- Examens à beaucoup d'exercices : de grandes cartes par compétence, puis les exercices ---------- */
  var COMPS = [["Lecture", "Reading", "📖", "#6FB4F0"], ["Écoute", "Listening", "🎧", "#F0A24B"], ["Écriture", "Writing", "✍️", "#C79BF0"], ["Oral", "Speaking", "🎤", "#F0906B"], ["Te tester", "Examen blanc", "⏱️", "#5FC98F"]];
  var ouverte = {};
  function habiller(b, ic, titre, sous, couleur, hero) {
    b.innerHTML = "";
    var i = document.createElement("span"); i.className = "xo-i"; i.textContent = ic; b.appendChild(i);
    var tx = document.createElement("span"); tx.className = "xo-tx";
    var t = document.createElement("span"); t.className = "xo-t"; t.textContent = titre; tx.appendChild(t);
    if (sous) { var s = document.createElement("span"); s.className = "xo-s"; s.textContent = sous; tx.appendChild(s); }
    b.appendChild(tx);
    if (hero) { b.classList.add("xo-hero"); var g = document.createElement("span"); g.className = "xo-go"; g.textContent = "›"; b.appendChild(g); }
    else { tx.style.display = "contents"; b.style.setProperty("--xc", couleur); }
  }
  function titreDe(b) { return texte(b.querySelector(".ie-n")) || texte(b); }
  function sansEmoji(t) { var m = /^(\S+)\s+(.*)$/u.exec(t); return m && EMOJI_DEBUT.test(t) ? m[2] : t; }
  function parCompetence(w, grille, leg, hero, ordre, groupe, cleExamen) {
    if (leg.parentNode) leg.parentNode.removeChild(leg);
    var paquets = {}, autres = [];
    ordre.forEach(function (x) {
      if (x === hero) return;
      var g = groupe(x);
      if (g) { (paquets[g] = paquets[g] || []).push(x.b); x.b.remove(); } else autres.push(x.b);
    });
    function cartes() {
      grille.innerHTML = "";
      if (hero) grille.appendChild(hero.b);
      autres.forEach(function (b) { grille.appendChild(b); });
      COMPS.forEach(function (c) {
        var l = paquets[c[0]]; if (!l) return;
        var carte = document.createElement("button"); carte.type = "button"; carte.className = "xo-carte"; carte.setAttribute("data-comp", c[0]);
        habiller(carte, c[2], c[1], l.map(function (b) { return b.__titre; }).join(" · "), c[3]);
        carte.onclick = function () { if (l.length === 1) l[0].click(); else exercices(c); };
        grille.appendChild(carte);
      });
    }
    function exercices(c) {
      ouverte[cleExamen] = c[0];
      grille.innerHTML = "";
      var ret = document.createElement("button"); ret.type = "button"; ret.className = "xo-ret"; ret.textContent = "← Toutes les compétences";
      ret.onclick = function () { delete ouverte[cleExamen]; cartes(); };
      grille.appendChild(ret);
      var tg = document.createElement("div"); tg.className = "xo-g"; tg.textContent = c[2] + " " + c[1]; grille.appendChild(tg);
      paquets[c[0]].forEach(function (b) { grille.appendChild(b); });
    }
    /* les boutons d'origine sont habillés une seule fois (mêmes actions) */
    if (hero) habiller(hero.b, "ℹ️", sansEmoji(titreDe(hero.b)), texte(hero.b.querySelector(".ie-s")), "", true);
    autres.forEach(function (b) { var t = titreDe(b), so = texte(b.querySelector(".ie-s")); habiller(b, "🧭", sansEmoji(t), so, COUL[1]); });
    Object.keys(paquets).forEach(function (g) {
      var coul = (COMPS.filter(function (c) { return c[0] === g; })[0] || [])[3] || "#2A3454";
      paquets[g].forEach(function (b) {
        var t = titreDe(b), so = texte(b.querySelector(".ie-s")); b.__titre = sansEmoji(t);
        habiller(b, icone(b.__titre), b.__titre, so, coul);
      });
    });
    var c = COMPS.filter(function (x) { return x[0] === ouverte[cleExamen] && paquets[x[0]] && paquets[x[0]].length > 1; })[0];
    if (c) exercices(c); else cartes();
  }

  /* ---------- v2 : le même écran pour chaque examen, en 4 blocs (Comprendre, Mon niveau, S'entraîner, Me tester).
     Les boutons d'origine sont gardés (mêmes actions), seulement rangés et renommés. Interrupteur : ?rangement=0 ---------- */
  var RANGER = true;
  try { if (new URLSearchParams(location.search).get("rangement") === "0") RANGER = false; } catch (e) {}
  var CSS2 =
    "#ie-ov .ie-w.xr{gap:6px}" +
    "#ie-ov .xr-b{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#D9CFB8;margin-top:4px}" +
    "#ie-ov .xr-b b{width:19px;height:19px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;color:#0B0F1C;letter-spacing:0}" +
    "#ie-ov .xr-b em{font-style:normal;font-weight:600;text-transform:none;letter-spacing:0;color:#A69C86;font-size:11.5px;margin-left:auto}" +
    "#ie-ov .xr-g{display:grid;grid-template-columns:1fr 1fr;gap:6px}" +
    "#ie-ov .xr-g>button{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;min-height:52px;padding:6px 9px 6px 11px;border-left:4px solid var(--xc,#2A3454);text-align:left;font-weight:400}" +
    "#ie-ov .xr-g>button.ie-p{border-left:0;text-align:left}" +
    "#ie-ov .xr-g>button:only-child,#ie-ov .xr-g>button.xr-large{grid-column:1/-1}" +
    "#ie-ov .xr-t{font-size:14px;font-weight:800;line-height:1.15;color:#F6F1E7}" +
    "#ie-ov .xr-t small{font-size:11px;font-weight:600;color:#A69C86;margin-left:5px}" +
    "#ie-ov .ie-p .xr-t small{color:#FFE7DA}" +
    "#ie-ov .xr-s{font-size:11.5px;color:#A69C86;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" + /* 22 déc. : textes entiers sur 2 lignes, plus de « … » */
    "#ie-ov .ie-p .xr-s{color:#FFE7DA}" +
    "#ie-ov .xr-ret{min-height:44px!important;font-weight:800;color:#7FD9A8;border:1px solid #3FAE74!important;background:#10251A!important}" +
    "#ie-ov .xr-info{font-size:11.5px;color:#A69C86}" +
    "#ie-ov .xr-info summary{cursor:pointer;min-height:28px;display:flex;align-items:center}" +
    "#ie-ov .xr-info .ie-note{display:block!important;margin-top:4px}" +
    "#ie-ov .ie-w.xr>button.ie-x{min-height:44px;padding:8px 12px}" +
    "#ie-ov .xr-g.xr-1{grid-template-columns:1fr}" +
    "#ie-ov .xr-h{font-size:17px;font-weight:800;color:#F6F1E7;margin:2px 0 0}" +
    "#ie-ov .xr-h small{font-size:12px;font-weight:600;color:#A69C86;margin-left:6px}" +
    "#ie-ov .xr-m,#dii-fmt .xr-m{font-size:13px;color:#D9CFB8;line-height:1.35;background:#141B2E;border-radius:10px;padding:8px 10px}" +
    "#dii-fmt .xr-b{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#D9CFB8;margin:10px 0 6px;align-self:stretch}" +
    "#dii-fmt .xr-b b{width:19px;height:19px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11px;color:#0B0F1C;letter-spacing:0}" +
    "#dii-fmt .xr-ret{display:block;width:100%;min-height:44px;margin:2px 0 8px;border-radius:12px;font-weight:800;color:#7FD9A8;border:1px solid #3FAE74;background:#10251A;font-size:14px;cursor:pointer}" +
    "#dii-fmt .xr-plus{margin-top:8px;font-size:13px;color:#D9CFB8}" +
    "#dii-fmt .xr-plus summary{cursor:pointer;min-height:40px;display:flex;align-items:center;justify-content:center;border:1px solid #2A3454;border-radius:10px}" +
    "#dii-fmt .fm-tc small i{display:block;font-style:normal;font-size:10.5px;color:#A69C86;font-weight:500}";
  var BLOCS = [[1, "Comprendre", "#6FB4F0"], [2, "Mon niveau", "#F0A24B"], [3, "S'entraîner", "#C79BF0"], [4, "Me tester", "#5FC98F"]];
  /* toujours le même ordre : Écoute, Lecture, Écriture, Oral */
  var SKILLS = [["Écoute", "Listening", "🎧"], ["Lecture", "Reading", "📖"], ["Écriture", "Writing", "✍️"], ["Oral", "Speaking", "🎤"]];
  var ouvert2 = {};
  function nettoyer(t) { t = t.replace(/^[^\wÀ-ÿ(]+/u, "").trim(); return t; }
  function blocDe(t) {
    if (/positionnement|test d.entr[ée]e|changer de niveau/i.test(t)) return 2;
    if (/life skills|blanc|test complet|mock/i.test(t)) return 4;
    if (/format|m[ée]thode|objectif|examens\b|catalogue/i.test(t)) return 1;
    return 3;
  }
  function skillDe(b, t) {
    var g = b.getAttribute("data-g"); if (g && /^(Écoute|Lecture|Écriture|Oral)$/.test(g)) return g;
    if (/écoute et lecture|listening|écoute|🎧/i.test(t)) return "Écoute";
    if (/reading|lecture|📖|texte à trous|use of english/i.test(t)) return "Lecture";
    if (/writing|écriture|✍️|essay|email/i.test(t)) return "Écriture";
    if (/speaking|oral|🎤|speak/i.test(t)) return "Oral";
    return "Autre";
  }
  function renommer(t, bloc) {
    var x = nettoyer(t), sous = "";
    var m = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(x); if (m) { x = m[1]; sous = m[2]; }
    x = x.replace(/\s*·\s*12 questions/i, "");
    if (/positionnement|test d.entr/i.test(x)) x = "Test d'entrée";
    else if (/changer de niveau/i.test(x)) x = "Changer de niveau";
    else if (/format officiel/i.test(x)) x = "Format officiel";
    else if (/^m[ée]thode/i.test(x)) x = "Méthode";
    else if (/test complet/i.test(x)) x = "Test complet";
    else if (/^(examen|test) blanc$/i.test(x)) x = "Examen blanc";
    return { t: x, p: sous };
  }
  function tuile(b, titre, petit, sous, coul, primaire) {
    b.innerHTML = "";
    var t = document.createElement("span"); t.className = "xr-t"; t.textContent = titre;
    if (petit) { var sm = document.createElement("small"); sm.textContent = petit; t.appendChild(sm); }
    b.appendChild(t);
    if (sous) { var s = document.createElement("span"); s.className = "xr-s"; s.textContent = sous; b.appendChild(s); }
    if (primaire) b.classList.add("ie-p"); else { b.classList.remove("ie-p"); b.style.setProperty("--xc", coul); }
    return b;
  }

  /* ---------- intérieur d'une compétence : toujours 1 Comprendre, 2 S'entraîner, 3 Me tester ---------- */
  var MARCHE = {
    "Écoute": "Tu écoutes un audio, puis tu réponds. À l'examen, tu n'entends l'audio qu'une fois.",
    "Lecture": "Tu lis un texte, puis tu réponds aux questions. Lis d'abord la question, puis cherche la réponse.",
    "Écriture": "Tu écris un texte court sur un sujet. Diisoo vérifie ta réponse et te montre quoi améliorer.",
    "Oral": "Tu parles au micro. Diisoo écoute ta voix et te dit quoi corriger."
  };
  var EN2SK = { Listening: "Écoute", Reading: "Lecture", Writing: "Écriture", Speaking: "Oral" };
  var TRAD = {
    "Complete the Words": "Compléter les mots", "Read in Daily Life": "Lire un texte de tous les jours", "Read an Academic Passage": "Lire un texte universitaire",
    "Listen and Choose a Response": "Écouter et choisir la bonne réponse", "Listen to a Conversation": "Écouter une conversation",
    "Listen to an Announcement": "Écouter une annonce", "Listen to an Academic Talk": "Écouter un cours",
    "Build a Sentence": "Construire une phrase", "Write an Email": "Écrire un e-mail", "Write for an Academic Discussion": "Écrire pour un débat en classe",
    "Neighbours": "Les voisins", "My Family": "Ma famille", "Free Time": "Le temps libre", "Work": "Le travail", "Shopping": "Les courses",
    "Travel": "Les voyages", "Health": "La santé", "Food": "La nourriture", "Shopping & Food": "Courses et nourriture",
    "Transport & Travelling": "Transport et voyages", "Health & Emergencies": "Santé et urgences", "Family Reunification": "Regroupement familial",
    "My Home": "Ma maison", "Home & Housing": "Maison et logement", "Daily Routine": "Ma journée", "Weather & Seasons": "Météo et saisons",
    "Holidays": "Les vacances", "Holidays & Weather": "Vacances et météo", "Learning English": "Apprendre l'anglais", "Town & Directions": "En ville, demander son chemin",
    "At the Airport": "À l'aéroport", "Hotel & Accommodation": "Hôtel et logement", "Money & Prices": "Argent et prix", "Money & Banks": "Argent et banque",
    "Clothes": "Les vêtements", "Friends": "Les amis", "Phone & Internet": "Téléphone et internet", "Phones & Internet": "Téléphone et internet",
    "Jobs & Professions": "Les métiers", "At the Restaurant": "Au restaurant", "Weekend Plans": "Projets de week-end",
    "Festivals & Traditions": "Fêtes et traditions", "Farming & Animals": "Agriculture et animaux", "Bank & Post Office": "Banque et poste",
    "School & Learning": "École et études"
  };
  function tete(parent, n, nom, coul) {
    var d = document.createElement("div"); d.className = "xr-b";
    d.innerHTML = '<b style="background:' + coul + '">' + n + "</b>" + nom; parent.appendChild(d); return d;
  }
  function ligne(parent, txt) { var p = document.createElement("div"); p.className = "xr-m"; p.textContent = txt; parent.appendChild(p); return p; }
  function grilleDans(parent, une) { var g = document.createElement("div"); g.className = "xr-g" + (une ? " xr-1" : ""); parent.appendChild(g); return g; }
  /* revient au parcours (bouton Retour de l'en-tête), puis ouvre le bouton qui correspond */
  function versParcours(re) {
    var ov = document.getElementById("ie-ov"), r = ov && ov.querySelector(".ie-top button");
    if (r) r.click();
    var w = ov && ov.querySelector(".ie-w"); if (!w) return;
    var b = Array.prototype.filter.call(w.querySelectorAll("button"), function (x) { return re.test(texte(x)); })[0];
    if (b) b.click();
  }
  /* écran « Choisis une tâche » d'un examen (TOEFL, IELTS Writing...) */
  function tache(w) {
    var top = w.querySelector(".ie-top"), h2 = top && top.querySelector("h2");
    var intro = Array.prototype.filter.call(w.children, function (c) { return c.tagName === "P" && /^Choisis une tâche/i.test(texte(c)); })[0];
    if (!h2 || !intro) return;
    var m = /^(.*?)\s*·\s*(Listening|Reading|Writing|Speaking)\b/i.exec(texte(h2)); if (!m) return;
    var sk = EN2SK[m[2].charAt(0).toUpperCase() + m[2].slice(1).toLowerCase()];
    var boutons = Array.prototype.filter.call(w.children, function (c) { return c.tagName === "BUTTON"; });
    if (!boutons.length) return;
    w.classList.add("xr");
    var marq = document.createElement("i"); marq.className = "xo-done"; marq.style.display = "none"; w.appendChild(marq);
    var ic = (SKILLS.filter(function (x) { return x[0] === sk; })[0] || [])[2] || "";
    h2.textContent = m[1] + " · " + sk;
    var corps = document.createElement("div"); corps.className = "xr-corps"; corps.style.cssText = "display:flex;flex-direction:column;gap:6px";
    w.insertBefore(corps, intro); intro.remove();
    tete(corps, 1, "Comprendre", BLOCS[0][2]);
    ligne(corps, MARCHE[sk] + (/pas de chrono/i.test(texte(intro)) ? " Ici, pas de chrono : prends ton temps." : ""));
    tete(corps, 2, "S'entraîner", BLOCS[2][2]);
    var g = grilleDans(corps, true);
    boutons.forEach(function (b) {
      var t = texte(b.querySelector(".ie-n")) || texte(b), so = texte(b.querySelector(".ie-s"));
      tuile(b, (ic ? ic + " " : "") + t, "", TRAD[t] || so, BLOCS[2][2]); g.appendChild(b);
    });
    if (!/IELTS/i.test(m[1])) {
      tete(corps, 3, "Me tester", BLOCS[3][2]);
      var g3 = grilleDans(corps, true), bt = document.createElement("button"); bt.type = "button";
      tuile(bt, "Examen blanc", "", "En conditions réelles, quand tu es prêt", BLOCS[3][2]);
      bt.onclick = function () { versParcours(/examen blanc|test blanc/i); };
      g3.appendChild(bt);
    }
  }
  function ranger(w) {
    var top = w.querySelector(".ie-top"), h2 = top && top.querySelector("h2");
    if (!h2 || !/parcours/i.test(h2.textContent)) return;
    var cle = h2.textContent.replace(/\s*:\s*ton parcours/i, "").trim();
    var boutons = [], pied = [], notes = [], niveau = "", dernier = "";
    Array.prototype.slice.call(w.children).forEach(function (c) {
      if (c === top) return;
      var t = texte(c), mn;
      if (c.tagName === "BUTTON" && c.classList.contains("ie-x")) { if (/changer de niveau/i.test(t)) boutons.push(c); else pied.push(c); return; }
      if (c.tagName === "BUTTON") { boutons.push(c); return; }
      if (/^Dernier (examen|test) blanc/i.test(t)) { dernier = t; c.remove(); return; }
      if (c.classList.contains("ie-note") || c.classList.contains("ie-warn")) { if (t.length >= 25) notes.push(c); else c.remove(); return; }
      if ((mn = /niveau estim[ée]\s*:?\s*([A-Za-z0-9+ ]{1,12})/i.exec(t))) niveau = mn[1].replace(/[.\s]+$/, "");
      c.remove();
    });
    if (boutons.length < 2) return;
    h2.textContent = cle;
    w.classList.add("xr");
    var marq = document.createElement("i"); marq.className = "xo-done"; marq.style.display = "none"; w.appendChild(marq);

    var items = boutons.map(function (b) {
      var titre = texte(b.querySelector(".ie-n")) || texte(b), sous = texte(b.querySelector(".ie-s"));
      if (b.classList.contains("ie-x")) { b.classList.remove("ie-x"); sous = "A2 · B1 · B2 First"; }
      var bloc = blocDe(titre), r = renommer(titre, bloc);
      if (!niveau) { var mn = /niveau estim[ée]\s*:?\s*([A-Za-z0-9+ ]{1,12})/i.exec(sous); if (mn) niveau = mn[1].replace(/[.\s]+$/, ""); }
      if (bloc === 4 && /test complet/i.test(titre)) { var rest = nettoyer(titre).replace(/^test complet\s*(modèle)?\s*/i, ""); if (/^\d+$/.test(rest)) r.t = "Test complet " + rest; else if (rest) r.p = rest + (r.p ? " · " + r.p : ""); }
      var ss = bloc === 3 ? sous : (r.p ? r.p + (sous ? " · " + sous : "") : sous);
      if (!ss && r.t === "Format officiel") ss = "Durée, parties et questions";
      ss = ss.charAt(0).toUpperCase() + ss.slice(1);
      return { b: b, titre: titre, nom: r.t, sous: ss, bloc: bloc, skill: bloc === 3 ? skillDe(b, titre) : "" };
    });
    items.forEach(function (x) { if (x.skill === "Oral") x.b.addEventListener("click", function () { RETOUR_ORAL = { nom: cle, t: Date.now() }; }, true); });
    /* les boutons sont détachés puis remis à leur place dans les blocs */
    items.forEach(function (x) { if (x.b.parentNode) x.b.parentNode.removeChild(x.b); });
    var corps = document.createElement("div"); corps.className = "xr-corps"; corps.style.cssText = "display:flex;flex-direction:column;gap:6px";
    w.insertBefore(corps, top.nextSibling);

    function entete(n, nom, coul, droite) {
      var d = document.createElement("div"); d.className = "xr-b";
      d.innerHTML = '<b style="background:' + coul + '">' + n + "</b>" + nom;
      if (droite) { var e = document.createElement("em"); e.textContent = droite; d.appendChild(e); }
      corps.appendChild(d);
    }
    function grille() { var g = document.createElement("div"); g.className = "xr-g"; corps.appendChild(g); return g; }
    function skillsDe() {
      var p = {}; items.forEach(function (x) { if (x.bloc === 3) (p[x.skill] = p[x.skill] || []).push(x); }); return p;
    }
    function principal() {
      corps.innerHTML = "";
      var paquets = skillsDe();
      BLOCS.forEach(function (B) {
        var l = items.filter(function (x) { return x.bloc === B[0]; });
        if (B[0] === 3) {
          /* 22 déc. (audit) : à l'IELTS, l'Oral est le plus utilisé, donc il passe en premier */
          var ord = /IELTS/i.test(cle) ? [SKILLS[3], SKILLS[0], SKILLS[1], SKILLS[2]] : SKILLS;
          var cles = ord.filter(function (s) { return paquets[s[0]]; }).concat(paquets.Autre ? [["Autre", "", "▶️"]] : []);
          if (!cles.length) return;
          entete(B[0], B[1], B[2]); var g3 = grille();
          cles.forEach(function (s) {
            var lst = paquets[s[0]], carte;
            if (lst.length === 1) {
              carte = lst[0].b;
              var seul = nettoyer(lst[0].titre).replace(/^(Reading|Listening|Writing|Speaking)\s*(&\s*(Reading|Listening|Writing|Speaking))?\s*·?\s*/i, "").replace(/\s*\((Reading|Listening|Writing|Speaking)\)\s*$/i, "");
              var autreNom = /écoute et lecture/i.test(lst[0].titre) ? "Écoute et Lecture" : s[0] === "Autre" ? nettoyer(lst[0].titre).replace(/^Les versions/i, "Versions") : s[0];
              if (s[0] === "Autre") { tuile(carte, s[2] + " " + autreNom, "", lst[0].sous, B[2]); g3.appendChild(carte); return; }
              tuile(carte, s[2] + " " + autreNom, s[1], seul.length > 2 && !/^(Reading|Listening|Writing|Speaking|Oral|Écriture|Écoute|Lecture|Écoute et Lecture)$/i.test(seul) ? seul : lst[0].sous, B[2]);
            } else {
              carte = document.createElement("button"); carte.type = "button"; carte.setAttribute("data-comp", s[0]);
              /* pas de nombre affiché (règle de diisoo-suspense) : on montre les noms des exercices */
              var noms = lst.map(function (x) { return nettoyer(x.titre).replace(/^(Reading|Listening|Writing|Speaking)\s*(&\s*\w+)?\s*[·:]?\s*/i, ""); }).join(", ");
              tuile(carte, s[2] + " " + s[0], s[1], noms, B[2]);
              carte.onclick = function () { ouvert2[cle] = s[0]; liste(s); };
            }
            g3.appendChild(carte);
          });
          return;
        }
        if (!l.length) return;
        entete(B[0], B[1], B[2], B[0] === 2 && niveau ? "Niveau estimé : " + niveau : (B[0] === 4 && dernier ? dernier.replace(/^Dernier (examen|test) blanc\s*:\s*/i, "Dernier : ") : ""));
        var g = grille();
        if (B[0] === 4) l.sort(function (a, b) { return (/life skills/i.test(b.titre) ? 1 : 0) - (/life skills/i.test(a.titre) ? 1 : 0); }); /* Life Skills (visa) en premier */
        l.forEach(function (x) {
          var prim = B[0] === 2 && /^Test d'entrée$/.test(x.nom) && !niveau;
          var nom = x.nom, petit = "";
          if (/life skills/i.test(x.titre)) { nom = "Life Skills"; petit = "visa familial"; }
          tuile(x.b, nom, petit, x.sous, B[2], prim);
          g.appendChild(x.b);
        });
      });
      if (notes.length) {
        var d = document.createElement("details"); d.className = "xr-info";
        var s = document.createElement("summary"); s.textContent = "ℹ️ À savoir"; d.appendChild(s);
        notes.forEach(function (n) { d.appendChild(n); });
        corps.appendChild(d);
      }
    }
    function liste(s) {
      corps.innerHTML = "";
      var ret = document.createElement("button"); ret.type = "button"; ret.className = "xr-ret"; ret.textContent = "← " + cle;
      ret.onclick = function () { delete ouvert2[cle]; principal(); };
      corps.appendChild(ret);
      var h = document.createElement("div"); h.className = "xr-h"; h.textContent = s[2] + " " + s[0];
      if (s[1]) { var sm = document.createElement("small"); sm.textContent = s[1]; h.appendChild(sm); }
      corps.appendChild(h);
      if (MARCHE[s[0]]) { tete(corps, 1, "Comprendre", BLOCS[0][2]); ligne(corps, MARCHE[s[0]]); }
      tete(corps, 2, "S'entraîner", BLOCS[2][2]);
      var g = grilleDans(corps, true);
      skillsDe()[s[0]].forEach(function (x) {
        var nom = nettoyer(x.titre).replace(/^(Reading|Listening|Writing|Speaking)\s*·\s*/i, "");
        tuile(x.b, nom, "", TRAD[nom] || x.sous, BLOCS[2][2]); g.appendChild(x.b);
      });
      var blanc = items.filter(function (x) { return x.bloc === 4 && /blanc/i.test(x.titre); })[0];
      if (blanc) {
        tete(corps, 3, "Me tester", BLOCS[3][2]);
        var bt = document.createElement("button"); bt.type = "button";
        tuile(bt, blanc.nom, "", "En conditions réelles, quand tu es prêt", BLOCS[3][2]);
        bt.onclick = function () { blanc.b.click(); };
        grilleDans(corps, true).appendChild(bt);
      }
    }
    pied.forEach(function (p) { w.appendChild(p); });
    var o = SKILLS.filter(function (s) { return s[0] === ouvert2[cle]; })[0], pq = skillsDe();
    if (o && pq[o[0]] && pq[o[0]].length > 1) liste(o); else principal();
  }

  function passe() {
    var ov = document.getElementById("ie-ov"); if (!ov) return;
    var w = ov.querySelector(".ie-w"); if (!w || w.querySelector(".xo-done")) return;
    try { if (RANGER) { ranger(w); if (!w.querySelector(".xo-done")) tache(w); } else transformer(w); } catch (e) { console.warn("[diisoo] examen-accueil", e); }
  }

  var st = document.createElement("style"); st.textContent = CSS + (RANGER ? CSS2 : ""); document.head.appendChild(st);
  var obs = null, essais = 0;
  var t = setInterval(function () {
    var ov = document.getElementById("ie-ov"); essais++;
    if (ov && !obs) {
      obs = new MutationObserver(passe); obs.observe(ov, { childList: true, subtree: true });
      passe(); clearInterval(t);
    } else if (essais > 600) clearInterval(t);
  }, 500);

  /* ---------- écran Oral (format réel) : même rangement, et retour au parcours de l'examen ---------- */
  var RETOUR_ORAL = null;
  var EXAMS_ORAL = /^(ielts|toefl|toeic|duolingo|pte|cambridge_a2|cambridge_b1|cambridge_b2)$/;
  function rouvrir(nom) {
    var n = nom || "", c = /\b(A2|B1|B2)\b/i.exec(n);
    if (/IELTS/i.test(n) && window.DiisooIelts) return window.DiisooIelts.ouvrir();
    if (/TOEFL/i.test(n) && window.DiisooToefl) return window.DiisooToefl.ouvrir();
    if (/TOEIC/i.test(n) && window.DiisooToeic) return window.DiisooToeic.ouvrir();
    if (/Duolingo/i.test(n) && window.DiisooDuolingo) return window.DiisooDuolingo.ouvrir();
    if (/PTE/i.test(n) && window.DiisooPte) return window.DiisooPte.ouvrir();
    if (/Cambridge/i.test(n) && window.DiisooCambridge) return c ? window.DiisooCambridge.ouvrir(c[1].toLowerCase()) : window.DiisooCambridge.choix();
  }
  function oral(box) {
    if (!box || box.querySelector(".xo-done")) return;
    var h3 = box.querySelector("h3"), grille = box.querySelector(".fm-grid"); if (!h3 || !grille) return;
    var reg = null; try { reg = window.DiisooExams2.registre(); } catch (e) {}
    if (!reg || !reg.examens) return;
    var cleEx = Object.keys(reg.examens).filter(function (k) { return EXAMS_ORAL.test(k) && reg.examens[k].nom === texte(h3); })[0];
    if (!cleEx) return;
    var ex = reg.examens[cleEx];
    var marq = document.createElement("i"); marq.className = "xo-done"; marq.style.display = "none"; box.appendChild(marq);
    if (RETOUR_ORAL && Date.now() - RETOUR_ORAL.t < 3 * 3600 * 1000) {
      var nom = RETOUR_ORAL.nom, ret = document.createElement("button"); ret.type = "button"; ret.className = "xr-ret"; ret.textContent = "← " + nom;
      ret.onclick = function () { var x = box.querySelector(".fm-x"); if (x) x.click(); rouvrir(nom); };
      box.insertBefore(ret, h3);
    }
    var st = box.querySelector(".fm-st");
    var t1 = tete(box, 1, "Comprendre", BLOCS[0][2]); box.insertBefore(t1, st || h3.nextSibling);
    var l1 = ligne(box, MARCHE.Oral); box.insertBefore(l1, st || t1.nextSibling);
    var hr = Array.prototype.filter.call(box.querySelectorAll(".fm-hr"), function (d) { return /Choisis un test/i.test(texte(d)); })[0];
    var rep = Array.prototype.filter.call(box.querySelectorAll("button.fm-b"), function (b) { return /^▶ Reprendre/.test(texte(b)); })[0];
    var avant = rep || hr || grille;
    var t2 = tete(box, 2, "S'entraîner", BLOCS[2][2]); box.insertBefore(t2, avant);
    if (hr) hr.textContent = "Choisis un thème. Chaque thème est un test complet.";
    var bts = Array.prototype.slice.call(grille.children);
    var plus = document.createElement("div"); plus.className = grille.className;
    bts.forEach(function (b, i) {
      var t = ex.tests[i]; if (!t) return;
      var sm = b.querySelector("small"), fr = TRAD[t.titre];
      if (sm && fr) { var it = document.createElement("i"); it.textContent = fr; sm.appendChild(it); }
      if (/^(x|ie)-/.test(t.id || "")) plus.appendChild(b);
    });
    if (plus.children.length) {
      var d = document.createElement("details"); d.className = "xr-plus";
      var su = document.createElement("summary"); su.textContent = "Plus de thèmes : la vie de tous les jours"; d.appendChild(su);
      d.appendChild(plus);
      grille.parentNode.insertBefore(d, grille.nextSibling);
      if (!grille.children.length) { d.open = true; }
    }
  }
  var obsO = null;
  function surveillerOral() {
    var ov = document.getElementById("dii-fmt");
    if (!ov) { if (obsO) { obsO.disconnect(); obsO = null; } return; }
    if (obsO && obsO.__ov === ov) return;
    if (obsO) obsO.disconnect();
    obsO = new MutationObserver(function () { try { oral(ov.querySelector(".fm-box")); } catch (e) { console.warn("[diisoo] oral", e); } });
    obsO.__ov = ov; obsO.observe(ov, { childList: true, subtree: true });
    try { oral(ov.querySelector(".fm-box")); } catch (e) {}
  }
  /* le module peut être chargé avant <body> : on attend qu'il existe */
  function demarrerOral() {
    if (!document.body) { setTimeout(demarrerOral, 300); return; }
    new MutationObserver(surveillerOral).observe(document.body, { childList: true });
    surveillerOral();
  }
  if (RANGER) demarrerOral();
  window.DiisooExamAccueil = { version: 3 };
})();
