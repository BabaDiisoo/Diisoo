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
  css += "html body #screen-general .ga-reg{display:none!important}" +
    "#screen-wolof:not(:has(#lexicon-container:not(.lvl-hide) .fx-nav))>.es-plus,#screen-business:not(:has(#business-content:not(.lvl-hide) .fx-nav))>.es-plus,#screen-general:not(:has(#general-content:not(.hidden):not(.lvl-hide) .fx-nav))>.es-plus{display:none!important}" +
    ".es-plus{width:100%;min-height:44px;border-radius:12px;background:transparent;border:1px solid #2A3454;color:#C9BFA8;font-size:14px;font-weight:700}" +
    "#es-sheet{position:fixed;inset:0;z-index:10040;background:rgba(0,0,0,.55);display:flex;align-items:flex-end}" +
    "#es-sheet .es-p{width:100%;max-height:82vh;overflow:auto;background:#141A2B;border-radius:22px 22px 0 0;padding:16px 14px 20px}" +
    "#es-sheet h3{font-size:16px;font-weight:800;color:#F6F1E7;margin:0 2px 12px}" +
    "#es-sheet .es-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    "#es-sheet button{min-height:60px;border-radius:14px;border:1px solid #2A3454;background:#0B0F1C;color:#F6F1E7;font-size:14px;font-weight:800;padding:8px}" +
    "#es-sheet button.es-x{width:100%;margin-top:10px;min-height:44px;background:transparent;border:0;color:#A69C86}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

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
  function ajuster() {
    var actif = false;
    ECRANS.forEach(function (e) {
      var sc = document.getElementById(e[0]), p = e[1];
      if (!sc || sc.classList.contains("hidden")) return;
      actif = true;
      var top = sc.querySelector(":scope>." + p + "-top"); if (!top) return;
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
