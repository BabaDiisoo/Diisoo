/* diisoo-etape5.js v1 : défi optionnel après 5 phrases réussies (Anglais, Wolof, Business).
 * Propose, sans bloquer : « Défi de révision (1 min) » = la révision existante (« Ma révision du jour »), puis « Rendez-vous demain ».
 * Une seule proposition par séance, 2 par jour au maximum, « Plus tard » toujours visible. Mesure : événements etape5_propose, etape5_lance, etape5_plus_tard, etape5_ignore.
 * Interrupteur : ?etape5=0 */
(function () {
  "use strict";
  if (window.__diisooEtape5) return; window.__diisooEtape5 = true;
  try { if (new URLSearchParams(location.search).get("etape5") === "0") return; } catch (e) {}
  var SEUIL = 5, MAX_JOUR = 2, KJ = "diisoo_etape5_jour";
  var vus = {}, nb = 0, propose = false, carte = null, minuteur = null;

  function jour() { return new Date().toISOString().slice(0, 10); }
  function lireJ() { try { var j = JSON.parse(localStorage.getItem(KJ) || "null"); if (j && j.d === jour()) return j; } catch (e) {} return { d: jour(), n: 0 }; }
  function ecrireJ(j) { try { localStorage.setItem(KJ, JSON.stringify(j)); } catch (e) {} }
  function noter(nom) { try { if (window.DiisooSuivi && window.DiisooSuivi.noter) window.DiisooSuivi.noter("action", nom, ""); } catch (e) {} }

  var css =
    "#dii-etape5{position:fixed;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top,0px));z-index:10030;background:#141A2B;border:1px solid #F59E5B;border-radius:18px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.5);color:#F6F1E7;font-family:inherit}" +
    "#dii-etape5 .d-t{font-size:15px;font-weight:800;margin:0 0 4px}" +
    "#dii-etape5 .d-s{font-size:12.5px;color:#C9BFA8;margin:0 0 10px;line-height:1.35}" +
    "#dii-etape5 .d-b{display:flex;gap:8px}" +
    "#dii-etape5 button{flex:1;min-height:46px;border-radius:12px;font-size:14px;font-weight:800;border:1px solid #2A3454;background:#0B0F1C;color:#F6F1E7}" +
    "#dii-etape5 button.d-go{background:linear-gradient(135deg,#F59E5B,#D9622B);color:#fff;border:0}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var gele = false;
  function figer() {
    /* coupe la voix en cours et suspend l'enchainement automatique pendant que l'apprenant decide */
    try { if (typeof window.stopAllAudio === "function") window.stopAllAudio(); } catch (e) {}
    try { if (window.Diisoo && window.Diisoo.voix && window.Diisoo.voix.arreter) window.Diisoo.voix.arreter(); } catch (e) {}
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    try { if (window.DiisooAuto && window.DiisooAuto.stop) window.DiisooAuto.stop(); } catch (e) {}
    try { if (!window.__diiPause) { window.__diiPause = true; gele = true; } } catch (e) {}
  }
  function degeler() { try { if (gele) { window.__diiPause = false; gele = false; } } catch (e) {} }
  function fermer() { if (minuteur) { clearTimeout(minuteur); minuteur = null; } if (carte) { carte.remove(); carte = null; } degeler(); }
  function actif() {
    var r = document.getElementById("screen-revision"); if (r && !r.classList.contains("hidden") && r.offsetParent) return false;
    if (document.getElementById("dii-etape5")) return false;
    return true;
  }
  function proposer() {
    if (propose) return;
    if (window.__defiPrevu && Date.now() - window.__defiPrevu < 600000) return; /* le défi oral passe seul */
    var j = lireJ(); if (j.n >= MAX_JOUR) return;
    if (!actif() || typeof window.openRevision !== "function") return;
    var sn = document.getElementById("dsn"); if (sn && !sn.classList.contains("hidden")) return; /* jamais par-dessus une séance guidée */
    propose = true; j.n++; ecrireJ(j); noter("etape5_propose");
    carte = document.createElement("div"); carte.id = "dii-etape5";
    carte.innerHTML = '<p class="d-t">🎯 5 phrases réussies, bravo !</p><p class="d-s">Révision d\'environ 1 minute pour bien les retenir. Tu peux le faire plus tard.</p><div class="d-b"><button type="button" class="d-later">Plus tard</button><button type="button" class="d-go">Lancer la révision</button></div>';
    carte.querySelector(".d-later").onclick = function () { noter("etape5_plus_tard"); fermer(); };
    carte.querySelector(".d-go").onclick = function () { noter("etape5_lance"); fermer(); try { window.openRevision(); } catch (e) {} };
    document.body.appendChild(carte); figer();
    minuteur = setTimeout(function () { if (carte) { noter("etape5_ignore"); fermer(); } }, 20000);
  }
  function compter(cle) {
    if (propose || vus[cle]) return;
    vus[cle] = 1; nb++;
    if (nb >= SEUIL) setTimeout(proposer, 1800);
  }
  function brancher() {
    var f = window.bumpStat;
    if (typeof f !== "function" || f.__etape5) return typeof f === "function";
    var g = function (store, cle, champ) {
      var r = f.apply(this, arguments);
      try { if (store === "diisoo_word_stats" && champ === "correct") compter(String(cle)); } catch (e) {}
      return r;
    };
    g.__etape5 = 1; try { for (var kk in f) if (/^__/.test(kk) && !(kk in g)) g[kk] = f[kk]; } catch (e) {} window.bumpStat = g; return true;
  }
  var essais = 0, iv = setInterval(function () { essais++; if (brancher() || essais > 60) clearInterval(iv); }, 500);
  /* la bumpStat peut être rebranchée par d'autres scripts : on revérifie de temps en temps */
  setInterval(function () { try { if (window.bumpStat && !window.bumpStat.__etape5) brancher(); } catch (e) {} }, 4000);
  /* Business : la pratique d'une phrase n'appelle pas bumpStat, on observe le resultat reussi */
  try {
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        var el = m.target && (m.target.nodeType === 1 ? m.target : m.target.parentElement);
        while (el && !(el.id && el.id.indexOf("biz-res-") === 0)) el = el.parentElement;
        if (el && /\u2705/.test(el.textContent || "")) compter("biz:" + el.id);
      });
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  } catch (e) {}
})();
