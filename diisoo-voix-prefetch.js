/* diisoo-voix-prefetch.js v1 : la voix anglaise arrive tout de suite.
 * Dès qu'une phrase anglaise est lue, les 5 suivantes du même thème sont téléchargées en avance dans le même cache que diisoo-voix-en.js
 * (tranches Range, jamais le gros paquet entier). L'index des voix est chargé dès l'ouverture. Rien ne change dans l'affichage. Interrupteur : ?prefetch=0. Fichier autonome. */
(function () {
  "use strict";
  if (window.__diisooPrefetch) return; window.__diisooPrefetch = true;
  try { if (new URLSearchParams(location.search).get("prefetch") === "0") return; } catch (e) {}
  try { var cn = navigator.connection; if (cn && cn.saveData) return; } catch (e) {}
  var CACHE = "diisoo-audio-en", AVANCE = 5, fait = {}, file = [], actifs = 0;
  function G(n) { try { return (0, eval)(n); } catch (e) { return undefined; } }
  function norm(t) { return String(t).replace(/\s+/g, " ").trim().toLowerCase(); }
  function pad(n) { return ("00" + n).slice(-3); }

  /* toutes les listes de phrases anglaises de l'application, dans l'ordre */
  function listes() {
    var L = [], T = G("GENERAL_THEMES"), D = G("CHINA_TRADE_WOLOF");
    try { (T || []).forEach(function (t) { if (t.vocab) L.push(t.vocab.map(function (x) { return x.en; })); if (t.dialogue) L.push(t.dialogue.map(function (x) { return x.en; })); }); } catch (e) {}
    try { Object.keys(D || {}).forEach(function (k) { if (D[k].vocab) L.push(D[k].vocab.map(function (x) { return x.en; })); }); } catch (e) {}
    return L;
  }
  function suivantes(texte) {
    var n = norm(texte), L = listes(), out = [];
    for (var i = 0; i < L.length; i++) {
      for (var j = 0; j < L[i].length; j++) if (L[i][j] && norm(L[i][j]) === n) { for (var k = j; k <= j + AVANCE && k < L[i].length; k++) out.push(L[i][k]); return out; }
    }
    return out;
  }

  async function charger(texte) {
    var V = window.__voixEn; if (!V || !window.caches) return;
    var ck = V.cle(texte); if (fait[ck]) return; fait[ck] = 1;
    try {
      var idx = await V.index(); if (!idx) return;
      var fm = await V.indexF(), ef = fm && fm.i ? fm.i[ck] : null, e = ef || idx.i[ck], nom, deb, len;
      if (e) { nom = "audio-en/" + (ef ? "f" : "p") + pad(e[0]) + ".mp3"; deb = e[1]; len = e[2]; }
      else { var mm = await V.indexM(), man = mm && mm[norm(texte)]; if (!man) return; nom = "audio-en/m001.mp3"; deb = man[0]; len = man[1]; }
      var cl = nom + "?r=" + deb + "-" + (deb + len - 1), c = await caches.open(CACHE);
      if (await c.match(cl)) return;
      var rep = await fetch(nom, { headers: { Range: "bytes=" + deb + "-" + (deb + len - 1) } });
      if (rep.status !== 206) return;          /* le serveur ne gère pas Range : on ne télécharge pas le gros paquet */
      var ab = await rep.arrayBuffer();
      if (ab.byteLength === len) await c.put(cl, new Response(ab));
    } catch (e) { delete fait[ck]; }
  }
  function pomper() {
    while (actifs < 2 && file.length) {
      var t = file.shift(); actifs++;
      charger(t).then(function () { actifs--; pomper(); }, function () { actifs--; pomper(); });
    }
  }
  function prevoir(texte) { try { suivantes(texte).forEach(function (t) { file.push(t); }); pomper(); } catch (e) {} }

  var branche = false;
  function brancher() {
    try {
      var V = window.Diisoo && window.Diisoo.voix;
      if (!V || typeof V.jouer !== "function" || V.jouer.__pf) return;
      var j = V.jouer;
      V.jouer = function (texte, langue) { if (langue === "en" && texte) prevoir(texte); return j.apply(this, arguments); };
      V.jouer.__pf = 1;
      if (!branche) { branche = true; try { window.__voixEn && window.__voixEn.index(); window.__voixEn && window.__voixEn.indexF(); } catch (e) {} }
    } catch (e) {}
  }
  setInterval(brancher, 600);
  /* chauffe l'index des voix dès que possible */
  var n = 0, w = setInterval(function () { n++; if (window.__voixEn) { clearInterval(w); try { window.__voixEn.index(); window.__voixEn.indexF(); } catch (e) {} } else if (n > 60) clearInterval(w); }, 500);
})();
