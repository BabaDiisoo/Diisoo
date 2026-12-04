/* Garde anti-empilement : chaque module qui enveloppe Diisoo.voix.jouer garde ses marques (__xxx) sur la fonction la plus externe.
   Sans cela, chaque module croit ne pas etre branche et re-enveloppe sans fin (Maximum call stack size exceeded). */
(function () {
  "use strict";
  if (window.__jouerGarde) return; window.__jouerGarde = true;
  var vu = null;
  function poser(V) {
    try {
      var d = Object.getOwnPropertyDescriptor(V, "jouer");
      if (!d || d.get || d.configurable === false || typeof d.value !== "function") return;
      var cur = d.value;
      Object.defineProperty(V, "jouer", {
        configurable: true, enumerable: true,
        get: function () { return cur; },
        set: function (f) {
          if (typeof f === "function" && f !== cur && cur) {
            try { Object.keys(cur).forEach(function (k) { if (k.indexOf("__") === 0 && !(k in f)) f[k] = cur[k]; }); } catch (e) {}
          }
          cur = f;
        }
      });
    } catch (e) {}
  }
  function tour() {
    var V = window.Diisoo && window.Diisoo.voix;
    if (V && V !== vu && typeof V.jouer === "function") { vu = V; poser(V); }
  }
  tour(); setInterval(tour, 300);
})();
