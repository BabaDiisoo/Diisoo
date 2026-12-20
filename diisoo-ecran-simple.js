/* diisoo-ecran-simple.js v2 (la carte de mots passe dans « Plus d'activités ») : écran de leçon allégé (Anglais, Wolof, Business).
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
  /* 20 déc. 2026 : la carte de mots (‹ ›, Écouter, Maintiens) ne se montre plus d'office : « Commencer ma leçon » en avant,
     la carte s'ouvre par « Plus d'activités » > « Les mots un par un ». */
  /* identifiants répétés : d'autres modules forcent display:flex sur ces blocs */
  css += [["general", "general-content", "ga"], ["wolof", "lexicon-container", "wo"], ["business", "business-content", "bz"]].map(function (x) {
    var e = "#screen-" + x[0], c = "#" + x[1], r = "html body " + e + e + e + e + e + ".es-mots.es-repli ";
    return r + c + c + c + c + c + "," + r + ".fx-nav.fx-nav.fx-nav," + r + ">." + x[2] + "-row." + x[2] + "-row";
  }).join(",") + "{display:none!important}";
  /* à la place : la liste des mots de la leçon (pas de grand vide) */
  css += ".es-apercu{display:none;margin:14px 0 0;padding:14px 16px;border-radius:18px;border:1px solid #1E2740;background:#111727;text-align:left;width:100%}" +
    ".es-mots.es-repli>.es-apercu{display:block}" +
    ".es-apercu h4{margin:0 0 8px;font-size:14px;font-weight:800;color:#F6F1E7}.es-apercu .es-n{font-style:normal;font-weight:600;color:#8C8064;margin-left:4px}" +
    ".es-apercu ul{list-style:none;margin:0;padding:0}.es-apercu li{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-top:1px solid #1A2236;font-size:14px}" +
    ".es-apercu li b{color:#F6F1E7;font-weight:700}.es-apercu li span{color:#A69C86;text-align:right}" +
    ".es-apercu .es-tous{margin-top:8px;font-size:12.5px;color:#F3A94E;font-weight:700}";
  css += "html body #screen-general .ga-reg{display:none!important}" +
    "#screen-wolof:not(:has(#lexicon-container:not(.lvl-hide) .fx-nav))>.es-plus,#screen-business:not(:has(#business-content:not(.lvl-hide) .fx-nav))>.es-plus,#screen-general:not(:has(#general-content:not(.hidden):not(.lvl-hide) .fx-nav))>.es-plus{display:none!important}" +
    ".es-plus{align-self:center;width:auto;min-height:44px;padding:0 12px;background:transparent;border:0;color:#A69C86;font-size:13px;font-weight:600;text-decoration:underline;text-underline-offset:3px}" +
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
  /* mots du thème affiché (mêmes données que la séance guidée) */
  function motsTheme(p) {
    try {
      if (p === "ga" && typeof GENERAL_THEMES !== "undefined") {
        var t = GENERAL_THEMES.filter(function (x) { return x.id === generalThemeId; })[0];
        return t ? (t.vocab || []).map(function (v) { return [v.en, v.fr]; }) : [];
      }
      if (p === "bz" && typeof CHINA_TRADE_WOLOF !== "undefined" && window.DiisooBiz) {
        var sk = DiisooBiz.secteur(), nv = DiisooBiz.niveau(), mod = sk && CHINA_TRADE_WOLOF[sk];
        if (!mod || !nv) return [];
        var code = ["debutant", "intermediaire", "avance"][nv - 1];
        return mod.vocab.filter(function (v) { return v.niveau === code; }).map(function (v) { return [v.en, v.fr]; });
      }
      if (p === "wo" && typeof LEXICON !== "undefined") {
        return LEXICON.filter(function (w) { return w.cat === wolofCat; }).map(function (w) { return [w.wo, w.en]; });
      }
    } catch (e) {}
    return [];
  }
  function apercu(sc, p, apres) {
    var a = sc.querySelector(":scope>.es-apercu");
    var m = motsTheme(p);
    if (!m.length) { if (a) a.remove(); return; }
    var sig = p + "|" + m.length + "|" + m[0][0];
    if (!a) {
      a = document.createElement("button"); a.type = "button"; a.className = "es-apercu";
      a.onclick = function () { sc.classList.remove("es-repli"); sc.dataset.esOuvert = "1"; };
    }
    if (a.previousElementSibling !== apres) apres.insertAdjacentElement("afterend", a);
    if (a.getAttribute("data-sig") === sig) return;
    a.setAttribute("data-sig", sig);
    var h = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var n = Math.min(6, m.length);
    a.innerHTML = "<h4>Dans cette leçon</h4><ul>" +
      m.slice(0, n).map(function (x) { return "<li><b>" + h(x[0]) + "</b><span>" + h(x[1]) + "</span></li>"; }).join("") + "</ul>" +
      '<div class="es-tous">' + (m.length > n ? "Voir les " + m.length + " mots un par un ›" : "Voir les mots un par un ›") + "</div>";
  }
  function ouvrir(sc, p) {
    fermer();
    var ov = document.createElement("div"); ov.id = "es-sheet";
    ov.onclick = function (ev) { if (ev.target === ov) fermer(); };
    var f = document.createElement("div"); f.className = "es-p"; ov.appendChild(f);
    var h = document.createElement("h3"); h.textContent = "Plus d'activités"; f.appendChild(h);
    var g = document.createElement("div"); g.className = "es-g"; f.appendChild(g);
    if (sc.classList.contains("es-repli")) {
      var mt = document.createElement("button"); mt.type = "button"; mt.textContent = "📖 Les mots un par un";
      mt.onclick = function () { fermer(); sc.classList.remove("es-repli"); sc.dataset.esOuvert = "1"; };
      g.appendChild(mt);
    }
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
      if (!sc || sc.classList.contains("hidden")) { if (sc) { delete sc.dataset.esOuvert; sc.classList.add("es-repli"); } return; }
      actif = true;
      if (!sc.dataset.esOuvert) sc.classList.add("es-repli");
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
      plus.hidden = !choix(sc, p).length && !sc.classList.contains("es-repli");
      apercu(sc, p, plus);
    });
    if (!actif) fermer();
  }
  setInterval(function () { try { ajuster(); } catch (e) {} }, 400);
})();
