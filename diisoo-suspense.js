/* diisoo-suspense.js v1 : (1) plus de nombre de mots/questions affiché (« Mot 3 sur 12 » devient « Mot 3 », les points à venir sont cachés) ;
 * (2) anti-répétition : une même phrase demandée deux fois à la voix en moins de 2 s n'est jouée qu'une fois (waw, yes dits deux fois). Fichier autonome. */
(function () {
  "use strict";
  if (window.__diisooSuspense) return; window.__diisooSuspense = true;
  function norm(t) { return String(t || "").replace(/\s+/g, " ").trim().toLowerCase(); }

  /* ---- anti-répétition (se remet par-dessus les autres modules) ---- */
  var mon = null, der = { k: "", t: 0, p: null };
  function garde() {
    var V = window.Diisoo && window.Diisoo.voix;
    if (!V || typeof V.jouer !== "function" || V.jouer === mon) return;
    var o = V.jouer;
    mon = function (texte, langue) {
      var k = langue + "|" + norm(texte), now = Date.now();
      if (k === der.k && now - der.t < 2000 && der.p) return der.p;
      var p = o.apply(this, arguments);
      der = { k: k, t: now, p: p };
      return p;
    };
    V.jouer = mon;
  }

  /* ---- suspense : on ne montre pas combien il en reste ---- */
  var RX = /\s+sur\s+\d+\s*$/i;
  function cacher() {
    var labs = document.querySelectorAll(".fx-lab,.fx-rowlab,#general-quiz-box p.text-center,.fx-sec");
    for (var i = 0; i < labs.length; i++) {
      var t = labs[i].textContent;
      if (/^(Mot|Question|Phrase|Carte|Etape|Étape)\b.*\s+sur\s+\d+\s*$/i.test(t.trim()) && labs[i].children.length === 0) labs[i].textContent = t.replace(RX, "");
    }
    var bars = document.querySelectorAll(".fx-nav .fx-bar");
    for (var b = 0; b < bars.length; b++) bars[b].style.display = "none";
    var navs = document.querySelectorAll(".fx-nav");
    for (var n = 0; n < navs.length; n++) {
      var d = navs[n].querySelectorAll(".fx-dot"), vu = false;
      for (var k = 0; k < d.length; k++) {
        if (vu) d[k].style.display = "none"; else d[k].style.display = "";
        if (/fx-on/.test(d[k].className)) vu = true;
      }
    }
  }
  setInterval(function () { try { garde(); cacher(); } catch (e) {} }, 300);
})();
