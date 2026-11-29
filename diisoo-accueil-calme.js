/* diisoo-accueil-calme.js v1 : la voix d'accueil en wolof et le bouton haut-parleur vert ne servent que le tout premier jour.
 * Ensuite : plus de voix automatique, plus de bouton rond, plus de bulle. L'aide reste dans le menu ⋯ / l'icône d'aide de chaque écran. Interrupteur : ?accueil=1 (les remet). Fichier autonome. */
(function () {
  "use strict";
  if (window.__diisooAccueilCalme) return; window.__diisooAccueilCalme = true;
  var K = "diisoo_guide_j0", auj = new Date().toISOString().slice(0, 10), j0 = null, garder = false;
  try { garder = new URLSearchParams(location.search).get("accueil") === "1"; } catch (e) {}
  try { j0 = localStorage.getItem(K); if (!j0) { j0 = auj; localStorage.setItem(K, j0); } } catch (e) { j0 = auj; }
  if (garder || j0 === auj) return;

  var st = document.createElement("style");
  st.textContent = "#dii-aide-wolof,#dii-aide-bulle{display:none!important}";
  document.head.appendChild(st);

  function phrases() {
    var P = (window.DiisooAideWolof && window.DiisooAideWolof.phrases) || {}, o = {};
    Object.keys(P).forEach(function (k) { o[String(P[k])] = 1; });
    return o;
  }
  function guide(args) { var o = phrases(); for (var i = 0; i < args.length; i++) if (typeof args[i] === "string" && o[args[i]]) return true; return false; }

  function brancher() {
    try {
      var V = window.Diisoo && window.Diisoo.voix;
      if (V && typeof V.jouer === "function" && !V.jouer.__ac) {
        var j = V.jouer;
        V.jouer = function () { if (guide(arguments)) return Promise.resolve(); return j.apply(this, arguments); };
        V.jouer.__ac = 1;
      }
      var H = window.voixHumaine;
      if (H && typeof H.url === "function" && !H.url.__ac) {
        var u = H.url;
        H.url = function () { if (guide(arguments)) return Promise.resolve(null); return u.apply(this, arguments); };
        H.url.__ac = 1;
      }
    } catch (e) {}
  }
  brancher(); setInterval(brancher, 500);
})();
