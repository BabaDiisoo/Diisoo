/* diisoo-accueil-ordre.js v1 : accueil par priorités.
 * 1) Les pastilles (série, micro, ligue, niveau) tiennent sur UNE ligne (« Niv. 16 » au lieu de « Niveau 16 · 6/50 XP »).
 * 2) « Dis-moi ce que tu veux étudier » : grand bouton les 2 premiers jours, ensuite ligne fine sans sous-titre.
 * 3) Pastille « Autoriser le micro » masquée une fois le micro autorisé.
 * L'en-tête n'est pas touché. Interrupteur : ?ordre=0. Fichier autonome. */
(function () {
  "use strict";
  if (window.__diisooOrdre) return; window.__diisooOrdre = true;
  try { if (new URLSearchParams(location.search).get("ordre") === "0") return; } catch (e) {}
  var st = document.createElement("style");
  st.textContent =
    "#screen-dashboard #streak-counter{flex:0 1 auto!important;white-space:nowrap}" +
    "#screen-dashboard #streak-counter,#screen-dashboard #dmic-chip,#screen-dashboard #dii-ligue-c,#screen-dashboard #xp-label{font-size:11px!important;padding:5px 7px!important;gap:3px;white-space:nowrap}" +
    "#screen-dashboard #streak-counter~#xp-label,#screen-dashboard #xp-label{flex:0 0 auto}" +
    "#screen-dashboard #xp-label{min-width:0}" +
    "#dg-open.dgo-fin{min-height:0!important;padding:8px 14px!important}" +
    "#dg-open.dgo-fin .dgo-sub{display:none!important}";
  document.head.appendChild(st);

  function rang() {
    var dash = document.getElementById("screen-dashboard"); if (!dash) return;
    var ligne = document.getElementById("streak-counter");
    if (ligne && ligne.parentNode) { var r = ligne.parentNode; r.style.flexWrap = "nowrap"; r.style.gap = "4px"; r.style.justifyContent = "space-between"; r.style.overflow = "hidden"; }
    var xp = document.getElementById("xp-label");
    if (xp) {
      var t = xp.textContent || "", m = /Niveau\s+(\d+)/i.exec(t);
      if (m) { if (!xp.title) xp.title = t.trim(); xp.textContent = "🏅 Niv. " + m[1]; }
    }
    var lg = document.getElementById("dii-ligue-c");
    if (lg) { var tl = lg.textContent || "", ml = /(\d+)\s*(?:e|er|ème)?\s*Ligue/i.exec(tl); if (ml && !/Ligue\s*$/.test("") ) { if (!lg.title) lg.title = tl.trim(); lg.textContent = "🏆 " + ml[1] + "e"; } }
    var mic = document.getElementById("dmic-chip");
    if (mic && /^\s*🎤\s*Autoriser/i.test(mic.textContent || "") === false) mic.style.display = "none";
    var dg = document.getElementById("dg-open");
    if (dg) {
      var j0 = null; try { j0 = localStorage.getItem("diisoo_guide_j0"); } catch (e) {}
      var age = j0 ? (Date.now() - new Date(j0 + "T00:00:00Z").getTime()) / 864e5 : 0;
      if (age >= 2) {
        dg.classList.add("dgo-fin");
        var els = dg.querySelectorAll("*");
        for (var i = 0; i < els.length; i++) if (!els[i].children.length && /Touche, parle/i.test(els[i].textContent || "")) els[i].classList.add("dgo-sub");
      }
    }
  }
  setInterval(function () { try { rang(); } catch (e) {} }, 700);
})();
