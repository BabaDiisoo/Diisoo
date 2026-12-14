/* diisoo-defi-lecon.js v1 : propose le défi oral dans les leçons libres.
 * Tous les 5 mots réussis (onglet Mots, secteurs Business, thèmes Wolof) et à la fin du thème. Jamais pendant une séance guidée.
 * Le défi lui-même est dans diisoo-seance.js (DiisooSeance.defi). Désactivation : ?defilecon=0. */
(function () {
  "use strict";
  if (window.__defiLecon) return; window.__defiLecon = true;
  if (/[?&]defilecon=0(&|$)/.test(location.search)) return;
  var vus = {}, derniers = {}, dernierAff = 0;
  function seanceOuverte() { var o = document.getElementById("dsn"); return !!(o && !o.classList.contains("hidden")); }
  function idx() {  /* signature de la carte affichée (change quand on passe au mot suivant, sans toucher) */
    var c = document.querySelectorAll("[data-dii-lecon]");
    for (var i = 0; i < c.length; i++) { var r = c[i].getBoundingClientRect(); if (r.width > 0 && r.height > 0) return (c[i].textContent || "").replace(/\s+/g, " ").trim().slice(0, 40); }
    return "";
  }
  function surCorrect(k) {
    try {
      if (seanceOuverte() || (window.__defiRefus || 0) >= 2) return;
      var m = /^(gen|biz):([^:]+):(.+)$/.exec(k), key, th, en;
      if (m) { key = m[1] === "gen" ? "general" : "business"; th = m[2]; en = m[3]; }
      else { m = /^wo:(.+)$/.exec(k); if (!m) return; key = "wolof"; th = "wolof"; en = m[1]; }
      var id = key + "|" + th;
      vus[id] = vus[id] || {}; derniers[id] = derniers[id] || [];
      if (vus[id][en]) return;
      vus[id][en] = 1; derniers[id].push(en);
      var n = Object.keys(vus[id]).filter(function (x) { return x !== "__fin"; }).length, tot = 0, fin = false;
      try { tot = window.DiisooSeance && DiisooSeance.taille ? DiisooSeance.taille(key) : 0; } catch (e) {}
      if (tot > 0 && n >= tot && !vus[id].__fin) { vus[id].__fin = 1; fin = true; }
      if (n % 5 === 0 || fin) {
        /* un seul défi à la fois : on réserve la place pour que la carte « Révision » (etape5) ne s'affiche pas en plus */
        try { if (window.DiisooSeance && DiisooSeance.peutDefi && DiisooSeance.peutDefi()) window.__defiPrevu = Date.now(); } catch (e) {}
        var liste = derniers[id].slice(-5);
        var t0 = Date.now(), lance = false;
        var go = function () {
          if (lance) return; lance = true;
          clearInterval(suiv); document.removeEventListener("pointerdown", clic, true);
          if (document.getElementById("dii-etape5") || (!fin && Date.now() - dernierAff < 60000) || !window.DiisooSeance || !DiisooSeance.defi) return;
          /* coupe la lecture et le micro automatiques le temps du défi, puis les relance */
          try { window.__waCancel = true; window.DiisooAuto && DiisooAuto.stop(); window.Diisoo.voix.arreter(); } catch (e) {}
          if (DiisooSeance.defi(key, liste, fin)) { dernierAff = Date.now(); var att = setInterval(function () { if (!seanceOuverte()) { clearInterval(att); try { window.__waCancel = false; window.DiisooAuto && DiisooAuto.relancer(); } catch (e) {} } }, 500); setTimeout(function () { clearInterval(att); }, 600000); } else { window.__waCancel = false; }
        };
        /* On attend que l'apprenant passe au mot suivant (prochain toucher), sinon 15 s d'inactivité. */
        var clic = function () { if (Date.now() - t0 < 1200) return; setTimeout(go, 500); };
        document.addEventListener("pointerdown", clic, true);
        /* mode automatique : la carte change toute seule, sans toucher */
        var i0 = idx(), suiv = setInterval(function () { if (Date.now() - t0 > 1200 && idx() !== i0) { clearInterval(suiv); setTimeout(go, 600); } }, 300);
        if (fin) setTimeout(go, 900); else setTimeout(go, 15000);
      }
    } catch (e) {}
  }
  var bs = window.bumpStat;
  if (typeof bs !== "function" || bs.__defi) return;
  var g = function (store, item, field) {
    var r = bs.apply(this, arguments);
    try { if (field === "correct" && store === "diisoo_word_stats") surCorrect(String(item)); } catch (e) {}
    return r;
  };
  g.__defi = 1;
  try { for (var kk in bs) if (/^__/.test(kk) && !(kk in g)) g[kk] = bs[kk]; } catch (e) {}
  window.bumpStat = g;
})();
