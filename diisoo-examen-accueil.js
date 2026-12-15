/* diisoo-examen-accueil.js v1 : un seul écran d'accueil pour TOUS les examens (IELTS, TOEFL, TOEIC, Cambridge, Duolingo, PTE).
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

  function passe() {
    var ov = document.getElementById("ie-ov"); if (!ov) return;
    var w = ov.querySelector(".ie-w"); if (!w || w.querySelector(".xo-done")) return;
    try { transformer(w); } catch (e) { console.warn("[diisoo] examen-accueil", e); }
  }

  var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  var obs = null, essais = 0;
  var t = setInterval(function () {
    var ov = document.getElementById("ie-ov"); essais++;
    if (ov && !obs) {
      obs = new MutationObserver(passe); obs.observe(ov, { childList: true, subtree: true });
      passe(); clearInterval(t);
    } else if (essais > 600) clearInterval(t);
  }, 500);
  window.DiisooExamAccueil = { version: 1 };
})();
