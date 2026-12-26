/* diisoo-mesure.js v1 : mesure du temps jusqu'au premier écran visible, pour comprendre les départs à l'entrée.
 * Envoie UN événement (type « action », nom « mesure_affichage ») dans diisoo_evenements : temps jusqu'à l'affichage en ms, chargement, connexion.
 * Si la personne part avant l'affichage : événement « mesure_abandon_avant_affichage » avec le temps passé. Aucun contenu personnel. Interrupteur : ?mesure=0. Fichier autonome. */
(function () {
  "use strict";
  if (window.__diisooMesure) return; window.__diisooMesure = true;
  try { if (new URLSearchParams(location.search).get("mesure") === "0") return; } catch (e) {}
  try { if (localStorage.getItem("diisoo_no_suivi") === "1") return; } catch (e) {}
  var t0 = (window.performance && performance.timeOrigin) ? 0 : Date.now(), envoye = false, revele = false;
  function maintenant() { return Math.round(window.performance && performance.now ? performance.now() : Date.now() - t0); }
  function G(n) { try { return (0, eval)(n); } catch (e) { return ""; } }
  function anon() { var a = ""; try { a = localStorage.getItem("diisoo_anon") || ""; if (!a) { a = "a" + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem("diisoo_anon", a); } } catch (e) {} return a || "a?"; }
  function appareil() { var a = appareil0(); try { if (navigator.webdriver) a = ("Robot " + a).slice(0, 60); } catch (e) {} return a; } /* 26 déc. : navigateurs automatiques marqués */
  function appareil0() {
    var u = navigator.userAgent || "", m = /Android [^;)]*; ([^;)]*)/.exec(u);
    return (m ? "Android " + m[1] : /iPhone|iPad/.test(u) ? ("iOS" + (/OS (\d+)[_.](\d+)/.test(u) ? " " + RegExp.$1 + "." + RegExp.$2 : "") + (/musical_ly|TikTok|Bytedance/i.test(u) ? " TikTok" : " Safari")) : /Windows|Macintosh|Linux/.test(u) ? "Ordinateur" : "Autre").slice(0, 60);
  }
  function infos() {
    var o = [], p = window.performance, n = p && p.getEntriesByType && p.getEntriesByType("navigation")[0];
    if (n) o.push("ttfb=" + Math.round(n.responseStart), "dcl=" + Math.round(n.domContentLoadedEventEnd), "load=" + (n.loadEventEnd ? Math.round(n.loadEventEnd) : 0));
    try { var pa = p.getEntriesByName("first-contentful-paint")[0]; if (pa) o.push("fcp=" + Math.round(pa.startTime)); } catch (e) {}
    try { var c = navigator.connection; if (c) o.push("net=" + (c.effectiveType || "?"), "dl=" + (c.downlink || "?")); } catch (e) {}
    try { o.push("sw=" + (navigator.serviceWorker && navigator.serviceWorker.controller ? 1 : 0)); } catch (e) {}
    return o.join(";");
  }
  function envoyer(nom, ms, garde) {
    var u = G("SUPABASE_URL"), k = G("SUPABASE_KEY"); if (!u || !k) return false;
    try {
      fetch(String(u).replace(/\/$/, "") + "/rest/v1/diisoo_evenements", {
        method: "POST", keepalive: !!garde,
        headers: { apikey: k, Authorization: "Bearer " + k, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify([{ anon: anon(), type: "action", nom: "mesure_" + nom, detail: ("ms=" + ms + ";" + infos()).slice(0, 300), ecran: "", appareil: appareil(), version: "mesure1" }])
      }).catch(function () {});
      return true;
    } catch (e) { return false; }
  }
  function visible() { var h = document.documentElement; return h.classList.contains("dii-ok") || (document.body && getComputedStyle(document.body).opacity === "1" && document.readyState !== "loading"); }
  function reveler() {
    if (revele) return; revele = true;
    var ms = maintenant(), essais = 0;
    (function tenter() { if (envoye) return; if (envoyer("affichage", ms, false)) { envoye = true; return; } if (++essais < 40) setTimeout(tenter, 500); })();
  }
  var s = setInterval(function () { if (visible()) { clearInterval(s); reveler(); } else if (maintenant() > 30000) clearInterval(s); }, 100);
  function partir() { if (revele || envoye) return; envoye = true; envoyer("abandon_avant_affichage", maintenant(), true); }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") partir(); });
  window.addEventListener("pagehide", partir);
})();
