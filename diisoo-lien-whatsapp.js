/* diisoo-lien-whatsapp.js v1 (25 déc. 2026, Babacar : « intégrer directement sur le bouton de partage WhatsApp ») :
 * tout partage par WhatsApp (wa.me/?text=… ou api.whatsapp.com/send?text=…, sans numéro) marque les liens diisoo.sn du message :
 * ?source=whatsapp quand le lien n'a pas de source, sinon &via=whatsapp (la source d'origine, ex. defi, mission, reste lisible).
 * Le visiteur qui ouvre ce lien est reconnu comme venu de WhatsApp (diisoo-tapis.js : entrée directe sur la 1re leçon d'anglais).
 * Les liens vers le numéro WhatsApp de Diisoo (wa.me/221…) ne changent pas. Le partage par la feuille du téléphone (navigator.share) ne change pas :
 * on ne sait pas quelle appli la personne choisit. Interrupteur : ?lienwa=0 sur ce téléphone. */
(function () {
  "use strict";
  if (window.__diiLienWa) return; window.__diiLienWa = true;
  try { var m = /[?&]lienwa=([01])/.exec(location.search); if (m) localStorage.setItem("diisoo_lienwa", m[1]); if (localStorage.getItem("diisoo_lienwa") === "0") return; } catch (e) {}
  function marquerUrl(u) {
    var fin = (/[.,;:!?)»]+$/.exec(u) || [""])[0]; u = u.slice(0, u.length - fin.length);
    if (/[?&](source|via)=whatsapp\b/i.test(u)) return u + fin;
    var h = u.indexOf("#"), base = h < 0 ? u : u.slice(0, h), frag = h < 0 ? "" : u.slice(h);
    var ajout = /[?&]source=/.test(base) ? "via=whatsapp" : "source=whatsapp";
    if (!/^https?:\/\/(www\.)?diisoo\.sn\//i.test(base)) base = base.replace(/^(https?:\/\/(www\.)?diisoo\.sn)$/i, "$1/");
    return base + (base.indexOf("?") < 0 ? "?" : "&") + ajout + frag + fin;
  }
  function marquerTexte(t) { return String(t).replace(/https?:\/\/(www\.)?diisoo\.sn[^\s"'<>]*/gi, marquerUrl); }
  function marquerLien(href) {
    try {
      var u = new URL(href, location.href), h = u.hostname.toLowerCase();
      var partage = (h === "wa.me" && (u.pathname === "/" || u.pathname === "")) || (/(^|\.)whatsapp\.com$/.test(h) && /^\/send\/?$/.test(u.pathname) && !u.searchParams.get("phone"));
      if (!partage || !u.searchParams.has("text")) return href;
      var avant = u.searchParams.get("text"), apres = marquerTexte(avant);
      if (apres === avant) return href;
      u.searchParams.set("text", apres);
      try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", "partage_wa_marque", ""); } catch (e) {}
      return u.toString();
    } catch (e) { return href; }
  }
  window.DiisooLienWa = { texte: marquerTexte, lien: marquerLien };
  var ouvrir = window.open;
  window.open = function (url) { var a = Array.prototype.slice.call(arguments); if (typeof url === "string") a[0] = marquerLien(url); return ouvrir.apply(window, a); };
  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (a && /wa\.me|whatsapp\.com/i.test(a.getAttribute("href") || "")) { var n = marquerLien(a.href); if (n !== a.href) a.href = n; }
  }, true);
})();
