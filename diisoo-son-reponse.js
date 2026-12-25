/* diisoo-son-reponse.js v1 (25 déc. 2026, Babacar : « ajouter des sons sur le faux ») : un son court quand la réponse touchée est juste ou fausse.
   Avant, les quiz des leçons, les tests de passage, l'écoute et la révision changeaient de couleur sans aucun son.
   Réutilise les sons de diisoo-son.js (aucun fichier à télécharger, aucun nouveau moteur audio sur iPhone). Coupe : ?sonrep=0 (?sonrep=1 remet). */
(function () {
  "use strict";
  if (window.__sonReponse) return; window.__sonReponse = true;
  try {
    var m = /[?&]sonrep=([01])/.exec(location.search); if (m) localStorage.setItem("diisoo_sonrep", m[1]);
    if (localStorage.getItem("diisoo_sonrep") === "0") return;
  } catch (e) {}
  var ZONES = ".dsn-opt,.ps-rep,.rw-o,#ec-o .op,#rev-options button", JUSTE = /(^|\s)(bon|ok|border-\[#3FAE74\])(\s|$)/, FAUX = /(^|\s)(mal|ko|no|text-\[#EE85A3\])(\s|$)/;
  var dernier = 0;
  function jouer(juste) {
    var t = Date.now(); if (t - dernier < 500) return; dernier = t;
    try { if (window.DiisooSon) window.DiisooSon.jouer(juste ? "juste" : "reessaie"); } catch (e) {}
    try { if (!juste && localStorage.getItem("diisoo_son") !== "0" && navigator.vibrate) navigator.vibrate(60); } catch (e) {}
  }
  /* Une mauvaise réponse colore aussi la bonne en vert : dans le même lot, le faux l'emporte. */
  function lire(lot) {
    var juste = false, faux = false;
    lot.forEach(function (x) {
      var e = x.target;
      if (x.type !== "attributes" || !e.matches || !e.matches(ZONES)) return;
      var c = String(e.className || ""), a = String(x.oldValue || "");
      if (FAUX.test(c) && !FAUX.test(a)) faux = true;
      else if (JUSTE.test(c) && !JUSTE.test(a)) juste = true;
    });
    if (faux) jouer(false); else if (juste) jouer(true);
  }
  function brancher() { new MutationObserver(lire).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"], attributeOldValue: true }); }
  if (document.body) brancher(); else document.addEventListener("DOMContentLoaded", brancher);
})();
