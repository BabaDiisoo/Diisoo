/* diisoo-audio-trace.js : note la cause exacte quand la voix tombe en panne (usage long).
   Aucun contenu parle : seulement la cause, le nombre de sons joues, la duree de session et la memoire. */
(function () {
  "use strict";
  if (window.__audioTrace || /[?&]audiotrace=0/.test(location.search)) return;
  window.__audioTrace = 1;
  var t0 = Date.now(), plays = 0;
  function noter(nom, detail) {
    try { if (window.DiisooSuivi && window.DiisooSuivi.noter) window.DiisooSuivi.noter("erreur", nom, String(detail).slice(0, 280)); } catch (e) {}
  }
  function contexte() {
    var m = "", s = "";
    try { if (performance.memory) m = Math.round(performance.memory.usedJSHeapSize / 1048576) + "Mo"; } catch (e) {}
    try { var ss = window.speechSynthesis; if (ss) s = (ss.speaking ? "S" : "") + (ss.pending ? "P" : "") + (ss.paused ? "X" : ""); } catch (e) {}
    return "sons=" + plays + " min=" + Math.round((Date.now() - t0) / 60000) + (m ? " mem=" + m : "") + (s ? " synth=" + s : "") + " audios=" + document.querySelectorAll("audio").length;
  }
  try {
    var ce = console.error;
    console.error = function () {
      try {
        var m = String(arguments[0] || "");
        if (/^Erreur Audio Diisoo/.test(m)) {
          var a = arguments[1];
          if (/voix preenregistree uniquement|HTTP 404/.test(String((a && (a.message || a)) || ""))) return ce.apply(this, arguments);
          noter("[diisoo-audio] panne voix", (a && (a.message || a)) + " | " + contexte());
        }
      } catch (e) {}
      return ce.apply(this, arguments);
    };
  } catch (e) {}
  function brancher() {
    try {
      var v = window.Diisoo && window.Diisoo.voix;
      if (!v || typeof v.jouer !== "function" || v.jouer.__at) return !!(v && v.jouer && v.jouer.__at);
      var f = v.jouer;
      var g = function () { plays++; return f.apply(this, arguments); };
      g.__at = 1; v.jouer = g; return true;
    } catch (e) { return false; }
  }
  var fait = false, n = 0, iv = setInterval(function () { n++; if (!fait) fait = brancher(); if (fait || n > 60) clearInterval(iv); }, 500);
})();
