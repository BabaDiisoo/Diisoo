/* diisoo-wo-voix.js (20 déc. 2026) : aucun texte wolof affiché sans sa voix.
 * audio-wo/sans-voix.json liste les phrases wolof qui n'ont pas encore de voix (index.html : sansVoixWo).
 * Ici, tout élément dont le texte est l'une de ces phrases (avec ou sans 🗣️ / 🇸🇳 devant) est caché,
 * où qu'il soit dans l'application. Il réapparaît seul quand la phrase reçoit sa voix (retirée de la liste).
 * Exceptions : le mot étudié d'une leçon et les choix d'un quiz (déjà gardés par le contrôle des voix).
 * Interrupteur : ?wovoix=0 */
(function () {
  "use strict";
  if (window.__woVoix) return; window.__woVoix = true;
  try { if (new URLSearchParams(location.search).get("wovoix") === "0") return; } catch (e) {}
  var DEBUT = /^[\s\u00AB\u201C"'\u2022\-:]+|[\s\u00BB\u201D"']+$/g;
  function nettoie(t) {
    t = String(t || "");
    try { t = t.replace(/^[\s\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u200D]+/u, ""); } catch (e) {}
    return t.replace(DEBUT, "").replace(/\s+/g, " ").trim();
  }
  /* noms de l'interface qui se trouvent dans la liste par erreur : ce ne sont pas des phrases à dire */
  var PAS_PHRASE = /^(Wolof|Wolof \u2194 Anglais)$|[{}=+]|LEXICON|totalWolof/;
  function sansVoix(t) { try { return t.length > 2 && !PAS_PHRASE.test(t) && typeof window.sansVoixWo === "function" && window.sansVoixWo(t); } catch (e) { return false; } }
  var EXCLU = ".dsn-big,.dsn-opt,input,textarea,select,[contenteditable]";
  function examiner(el) {
    if (!el || el.nodeType !== 1 || el.hasAttribute("data-wo-sans-voix")) return;
    if (el.closest && el.closest(EXCLU)) return;
    if (el.children.length > 2) return;
    var t = nettoie(el.textContent);
    if (!t || t.length > 160 || !sansVoix(t)) return;
    el.setAttribute("data-wo-sans-voix", "1");
    el.style.setProperty("display", "none", "important");
  }
  function parcourir(racine) {
    if (!racine) return;
    if (racine.nodeType === 3) { examiner(racine.parentElement); return; }
    if (racine.nodeType !== 1) return;
    var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) { if (n.nodeValue && n.nodeValue.trim().length > 2) examiner(n.parentElement); }
  }
  var pret = false, attente = [];
  function lancer() {
    if (pret) return; pret = true;
    parcourir(document.body);
    attente.forEach(parcourir); attente = [];
  }
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i];
      if (m.type === "characterData") { if (pret) examiner(m.target.parentElement); continue; }
      for (var j = 0; j < m.addedNodes.length; j++) { if (pret) parcourir(m.addedNodes[j]); else if (attente.length < 400) attente.push(m.addedNodes[j]); }
    }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  /* la liste se charge à part (index.html) : on attend qu'elle soit là */
  fetch("audio-wo/sans-voix.json").then(function (r) { return r.ok ? r.json() : []; }).then(function () { setTimeout(lancer, 300); }, function () {});
  setTimeout(lancer, 4000);
})();
