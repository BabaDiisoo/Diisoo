/* diisoo-ecran-simple.js v1 : écran de leçon allégé (Anglais, Wolof, Business).
 * Visible : le thème, « Séance guidée », la carte, Écouter, Maintiens, les flèches.
 * Le reste (IA, Mini-bilan, Mission, Dialogue, Jeu de rôle, Grammaire) est dans « Plus d'activités ». Auto, Pause et Micro restent dans « ⋯ ».
 * Les boutons d'origine sont conservés (cachés) : la feuille les actionne. Interrupteur : ?simple=0 */
(function () {
  "use strict";
  if (window.__diisooEcranSimple) return; window.__diisooEcranSimple = true;
  try { if (new URLSearchParams(location.search).get("simple") === "0") return; } catch (e) {}
  var ECRANS = [["screen-general", "ga"], ["screen-wolof", "wo"], ["screen-business", "bz"]];
  var css = "";
  ECRANS.forEach(function (e) {
    var S = "html body #" + e[0], p = e[1];
    css += S + " ." + p + "-acts>button:not(." + p + "-g1)," + S + " ." + p + "-ctl," + S + " .es-cache," + S + " .dii-serie," + S + ".es-mots .fx-secs{display:none!important}" +
      S + ":not(:has(." + p + "-top))>.es-plus{display:none}";
  });
  /* premiere etape evidente tant que le micro est verrouille */
  /* identifiants répétés : passer devant les styles des écrans existants */
  var G = "#screen-general#screen-general#screen-general#screen-general#screen-general", Z = G.replace(/general/g, "business");
  var D = G + " button.es-dabord.es-dabord," + Z + " button.es-dabord.es-dabord";
  css += D + "{background:linear-gradient(135deg,#4C8DFF,#2456D6)!important;border:3px solid #FFD54A!important;color:#fff!important;opacity:1!important;font-size:0!important}" +
    G + " button.es-dabord>*," + Z + " button.es-dabord>*{display:none!important}" +
    G + " button.es-dabord::after," + Z + " button.es-dabord::after{content:\"1. Écoute d'abord\";font-size:15px;font-weight:900;line-height:1.2}" +
    G + " .grid.grid-cols-2.es-grille{grid-template-columns:1fr 1fr!important}" +
    /* Anglais : même carte que Wolof et Business (centrée, boutons dans la carte) */
    G + " #general-content [data-dii-lecon]{text-align:center!important;padding:18px 16px!important}" +
    G + " #general-content [data-dii-lecon]>*{text-align:center!important;justify-content:center!important}" +
    G + " #general-content [data-dii-lecon]>.grid.grid-cols-2{position:static!important;margin-top:12px!important;gap:10px!important}" +
    G + " #general-content [data-dii-lecon]>.flex,#screen-wolof#screen-wolof#screen-wolof #lexicon-container .fx-nav+div>.flex{flex-direction:column!important;align-items:center!important;gap:4px}" +
    G + " #general-content [data-dii-lecon]>.flex *,#screen-wolof#screen-wolof#screen-wolof #lexicon-container .fx-nav+div>.flex *{text-align:center!important}" +
    G + "::after{display:none!important}" +
    G + " #general-content .fx-em::before{display:block!important;font-size:34px!important}" +
    G + " #general-content [data-dii-lecon] .text-lg," + G + " #general-content [data-dii-lecon] .font-bold.text-base{font-size:28px!important;line-height:1.15}" +
    Z + " #business-content .bz-card .voc-wo," + Z + " #business-content .bz-card p{text-align:center!important;justify-content:center!important}" +
    /* boutons d'écoute : anglais en bleu, wolof en violet (le micro reste vert) */
    (function () {
      var W = G.replace(/general/g, "wolof");
      var en = [G + " button[data-practice^='gen-l:']", W + " button[data-practice='w-en']", Z + " button[data-practice^='biz-en:']"].join(",");
      var wo = [W + " button[data-practice='w-wo']", Z + " button[data-practice^='biz-wo:']"].join(",");
      var base = "{color:#fff!important;border:2px solid rgba(255,255,255,.28)!important;opacity:1!important;box-shadow:0 6px 16px rgba(0,0,0,.35)!important;font-weight:800!important;filter:none!important;";
      return en + base + "background:linear-gradient(135deg,#4C8DFF,#2456D6)!important}" + wo + base + "background:linear-gradient(135deg,#A66BFF,#6D35D9)!important}";
    })() +
    "html body.bz-on #dii-aide-bulle{top:2px!important;transform:scale(.82);transform-origin:top right}";
  css += "html body #screen-general .ga-reg{display:none!important}" +
    "#screen-wolof:not(:has(#lexicon-container:not(.lvl-hide) .fx-nav))>.es-plus,#screen-business:not(:has(#business-content:not(.lvl-hide) .fx-nav))>.es-plus,#screen-general:not(:has(#general-content:not(.hidden):not(.lvl-hide) .fx-nav))>.es-plus{display:none!important}" +
    ".es-plus{align-self:center;width:auto;min-height:36px;padding:0 12px;background:transparent;border:0;color:#A69C86;font-size:13px;font-weight:600;text-decoration:underline;text-underline-offset:3px}" +
    "#es-sheet{position:fixed;inset:0;z-index:10040;background:rgba(0,0,0,.55);display:flex;align-items:flex-end}" +
    "#es-sheet .es-p{width:100%;max-height:82vh;overflow:auto;background:#141A2B;border-radius:22px 22px 0 0;padding:16px 14px 20px}" +
    "#es-sheet h3{font-size:16px;font-weight:800;color:#F6F1E7;margin:0 2px 12px}" +
    "#es-sheet .es-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    "#es-sheet button{min-height:60px;border-radius:14px;border:1px solid #2A3454;background:#0B0F1C;color:#F6F1E7;font-size:14px;font-weight:800;padding:8px}" +
    "#es-sheet button.es-x{width:100%;margin-top:10px;min-height:44px;background:transparent;border:0;color:#A69C86}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var LECON = "▶️ Commencer ma leçon";
  function txt(el) { return (el && el.textContent || "").replace(/\s+/g, " ").trim(); }
  function missions(sc) {
    return Array.prototype.filter.call(sc.querySelectorAll("button"), function (b) {
      return !b.closest(".ga-acts") && /^\W*Mission\b/.test(txt(b));
    });
  }
  function choix(sc, p) {
    var l = [];
    Array.prototype.forEach.call(sc.querySelectorAll("." + p + "-acts>button:not(." + p + "-g1)"), function (b) { l.push([txt(b), b]); });
    var m = missions(sc), dejaMission = l.some(function (x) { return /Mission/.test(x[0]); });
    if (!dejaMission && m.length) l.push(["🎯 Mission", m[m.length - 1]]);
    Array.prototype.forEach.call(sc.querySelectorAll(".fx-secs .fx-sec"), function (b) { if (!/Mots/.test(txt(b))) l.push([txt(b), b]); });
    return l;
  }
  function fermer() { var s = document.getElementById("es-sheet"); if (s) s.remove(); }
  function ouvrir(sc, p) {
    fermer();
    var ov = document.createElement("div"); ov.id = "es-sheet";
    ov.onclick = function (ev) { if (ev.target === ov) fermer(); };
    var f = document.createElement("div"); f.className = "es-p"; ov.appendChild(f);
    var h = document.createElement("h3"); h.textContent = "Plus d'activités"; f.appendChild(h);
    var g = document.createElement("div"); g.className = "es-g"; f.appendChild(g);
    choix(sc, p).forEach(function (x) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = x[0];
      b.onclick = function () { fermer(); try { x[1].click(); } catch (e) {} };
      g.appendChild(b);
    });
    var x = document.createElement("button"); x.type = "button"; x.className = "es-x"; x.textContent = "Fermer"; x.onclick = fermer; f.appendChild(x);
    document.body.appendChild(ov);
  }
  function dabord(sc) {
    var mic = null;
    Array.prototype.forEach.call(sc.querySelectorAll("button[data-practice]"), function (b) { if (!mic && b.offsetParent && /Maintiens/.test(txt(b))) mic = b; });
    var cible = null, grille = null;
    if (mic && mic.disabled) {
      var carte = mic.parentElement;
      grille = carte.matches(".grid.grid-cols-2") ? carte : carte.querySelector(".grid.grid-cols-2");
      if (grille) cible = Array.prototype.filter.call(grille.querySelectorAll("button"), function (b) { return /Écouter|English/.test(txt(b)); })[0] || null;
    }
    Array.prototype.forEach.call(sc.querySelectorAll(".es-dabord"), function (b) { if (b !== cible) b.classList.remove("es-dabord"); });
    Array.prototype.forEach.call(sc.querySelectorAll(".es-grille"), function (g) { if (g !== grille || !cible) g.classList.remove("es-grille"); });
    if (cible) { cible.classList.add("es-dabord"); grille.classList.add("es-grille"); }
  }
  function ajuster() {
    var actif = false;
    ECRANS.forEach(function (e) {
      var sc = document.getElementById(e[0]), p = e[1];
      if (!sc || sc.classList.contains("hidden")) return;
      actif = true;
      var top = sc.querySelector(":scope>." + p + "-top"); if (!top) return;
      var go = sc.querySelector("." + p + "-acts>." + p + "-g1");
      if (go && go.textContent !== LECON) go.textContent = LECON;
      if (p !== "wo") dabord(sc);
      missions(sc).forEach(function (b) { b.classList.add("es-cache"); });
      var on = sc.querySelector(".fx-sec.on");
      sc.classList.toggle("es-mots", !on || /Mots/.test(txt(on)));
      var plus = sc.querySelector(":scope>.es-plus"), anc = sc.querySelector(":scope>." + p + "-acts") || top;
      if (!plus) {
        plus = document.createElement("button"); plus.type = "button"; plus.className = "es-plus"; plus.textContent = "Plus d'activités ▾";
        plus.onclick = function () { ouvrir(sc, p); };
      }
      if (plus.previousElementSibling !== anc) anc.insertAdjacentElement("afterend", plus);
      plus.hidden = !choix(sc, p).length;
    });
    if (!actif) fermer();
  }
  setInterval(function () { try { ajuster(); } catch (e) {} }, 400);
})();
