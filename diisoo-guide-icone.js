/* diisoo-guide-icone.js v1 : le bouton « Dis-moi ce que tu veux étudier » devient une petite icône micro ronde dans l'en-tête de l'accueil (à côté du menu).
 * Même action qu'avant. Libère la place sur l'écran d'accueil. Interrupteur : ?guide2=0. Fichier autonome. */
(function () {
  "use strict";
  if (window.__diisooGuideIcone) return; window.__diisooGuideIcone = true;
  try { if (new URLSearchParams(location.search).get("guide2") === "0") return; } catch (e) {}
  var st = document.createElement("style");
  st.textContent =
    "#dg-open.dg-mini{width:40px!important;height:40px!important;min-height:0!important;padding:0!important;margin:0 6px 0 10px!important;border-radius:50%!important;flex:none!important;display:inline-flex!important;align-items:center;justify-content:center;border:0!important;background:linear-gradient(135deg,#F3A94E,#E1693F)!important;box-shadow:none!important;position:static!important}" +
    "#dg-open.dg-mini>span:nth-child(2){display:none!important}" +
    "#dg-open.dg-mini .dg-mic{width:40px!important;height:40px!important;background:none!important;font-size:20px!important}";
  document.head.appendChild(st);
  function poser() {
    var b = document.getElementById("dg-open"), dash = document.getElementById("screen-dashboard");
    if (!b || !dash) return;
    var tete = dash.children[0];
    if (!tete || tete === b) return;
    if (tete.contains(b) && b.classList.contains("dg-mini")) return;
    var menu = null, k = tete.querySelectorAll("button");
    for (var i = 0; i < k.length; i++) if (/☰|≡|menu/i.test((k[i].textContent || "") + (k[i].getAttribute("aria-label") || ""))) menu = k[i];
    b.classList.add("dg-mini"); b.setAttribute("aria-label", "Dis-moi ce que tu veux étudier"); b.title = "Dis-moi ce que tu veux étudier";
    if (menu && menu.parentNode) menu.parentNode.insertBefore(b, menu);
    else tete.appendChild(b);
  }
  setInterval(function () { try { poser(); } catch (e) {} }, 700);
})();
