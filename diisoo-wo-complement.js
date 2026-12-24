/* diisoo-wo-complement.js v1 (24 déc. 2026) : wolof manquant, ajouté par lots RELUS par Babacar.
   Ne remplace jamais un wolof existant : il remplit seulement les cases vides
   (mots et dialogues des thèmes d'anglais et du business). Clé = la phrase anglaise. */
(function () {
  "use strict";
  var WO = {
    /* lots validés : "phrase anglaise": "wolof" */
  };
  var cle = function (t) { return String(t || "").replace(/\s+/g, " ").trim().toLowerCase(); };
  var M = {}; Object.keys(WO).forEach(function (k) { M[cle(k)] = WO[k]; });
  function remplir(liste) { var n = 0; (liste || []).forEach(function (w) { if (w && !w.wo && w.en && M[cle(w.en)]) { w.wo = M[cle(w.en)]; n++; } }); return n; }
  function appliquer() {
    var n = 0;
    try { GENERAL_THEMES.forEach(function (t) { n += remplir(t.vocab); n += remplir(t.dialogue); }); } catch (e) {}
    try { Object.keys(CHINA_TRADE_WOLOF).forEach(function (k) { n += remplir((CHINA_TRADE_WOLOF[k] || {}).vocab); }); } catch (e) {}
    try { Object.keys(BUSINESS_DIALOGUES).forEach(function (k) { n += remplir(BUSINESS_DIALOGUES[k]); }); } catch (e) {}
    return n;
  }
  window.DiisooWoComplement = { appliquer: appliquer, taille: function () { return Object.keys(M).length; } };
  if (!Object.keys(M).length) return;
  appliquer();
  [1500, 5000, 12000].forEach(function (t) { setTimeout(appliquer, t); });
})();
