/* diisoo-precharge.js : prepare les voix en arriere-plan, au bon moment.
 * Quand la personne touche « Entrer » ou « Continuer » (elle va commencer une lecon), on charge les 4 petits fichiers d'index des voix
 * (environ 0,4 Mo) pendant qu'elle lit l'ecran suivant. Ce sont les memes fichiers que la premiere voix demande de toute facon :
 * aucune donnee de plus pour qui commence, rien pour qui s'en va avant. Rien du tout en mode economie de donnees ou connexion 2G. */
(function () {
  "use strict";
  if (window.__precharge) return; window.__precharge = true;
  var URLS = ["audio-en/index.json", "audio-en/index-f.json", "audio-en/index-m.json", "audio-wo/index.json"], fait = false;
  function permis() {
    try { var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (c) { if (c.saveData) return false; if (/(^|-)2g$/.test(String(c.effectiveType || ""))) return false; } } catch (e) {}
    return true;
  }
  function lancer() {
    if (fait) return; fait = true;
    if (!permis()) return;
    URLS.forEach(function (u, i) {
      setTimeout(function () { try { fetch(u, { priority: "low" }).then(function (r) { return r.ok ? r.arrayBuffer() : null; }).catch(function () {}); } catch (e) {} }, i * 200);
    });
  }
  document.addEventListener("click", function (ev) {
    var t = ev.target; if (fait || !t || !t.closest) return;
    if (t.closest("#tp-entrer, .ds-go, #dsn-go")) lancer();
  }, true);
  window.diiPrecharge = lancer;
})();
