/* Diisoo : « Comprendre mes fautes » apres un examen (Gemma 4 via la fonction corrige-moi).
   Explique les reponses de l'eleve, ne change jamais la note.
   Cache pour l'instant : visible seulement si localStorage diisoo_examia = 1 (?examia=1 pour l'activer, ?examia=0 pour le retirer). */
(function () {
  "use strict";
  var CLE = "diisoo_examia";
  try {
    var q = new URLSearchParams(location.search).get("examia");
    if (q === "1") localStorage.setItem(CLE, "1");
    if (q === "0") localStorage.removeItem(CLE);
  } catch (e) {}
  function actif() {
    try { if (window.DiisooTest) return window.DiisooTest.actif("examia"); return localStorage.getItem(CLE) === "1"; } catch (e) { return false; }
  }
  function el(t, c, txt) { var n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; }
  function ecouter(t) {
    try { if (typeof speak === "function") return speak(t, "en-GB", 0.85); } catch (e) {}
    try { if (window.Diisoo && Diisoo.voix && Diisoo.voix.jouer) Diisoo.voix.jouer(t, "en"); } catch (e) {}
  }
  /* Voix francaise du telephone (synthese du navigateur, gratuite). Sans voix francaise, pas de bouton. */
  function voixFr() {
    try {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return null;
      var vs = speechSynthesis.getVoices() || [];
      for (var i = 0; i < vs.length; i++) if (/^fr/i.test(vs[i].lang || "")) return vs[i];
    } catch (e) {}
    return null;
  }
  function lireFr(t) {
    var v = voixFr(); if (!v) return;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang || "fr-FR"; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) {}
  }
  function boutonExplication(c, t) {
    var b = el("button", "fm-b s", "🔊 Explication"); b.type = "button"; b.style.minHeight = "40px"; b.style.display = "none";
    b.onclick = function () { lireFr(t); };
    function voir() { if (voixFr()) b.style.display = ""; }
    voir();
    try { if (b.style.display === "none" && window.speechSynthesis && speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", voir); } catch (e) {}
    c.appendChild(b);
  }
  function client() { try { return (typeof db !== "undefined" && db && db.functions) ? db : null; } catch (e) { return null; } }

  function ligne(zone, x) {
    var c = el("div", "fm-sug");
    if (x.erreur) { c.appendChild(el("div", null, "« " + x.phrase + " »")); c.appendChild(el("small", null, "Pas d'explication pour cette réponse, réessaie plus tard.")); zone.appendChild(c); return; }
    c.appendChild(el("small", null, "Tu as dit : « " + x.phrase + " »"));
    if (x.positif) c.appendChild(el("div", null, "👍 " + x.positif));
    if (!x.correcte && x.correction) {
      c.appendChild(el("div", null, "👉 " + x.correction));
      if (x.explication) c.appendChild(el("div", null, x.explication));
      var b = el("button", "fm-b s", "🔊 Écoute"); b.type = "button"; b.style.minHeight = "40px";
      b.onclick = function () { ecouter(x.correction); };
      c.appendChild(b);
      var dire = [x.positif, x.explication].filter(Boolean).join(" ");
      if (dire) boutonExplication(c, dire);
    }
    zone.appendChild(c);
  }

  function ajouter(box, textes, cle) {
    if (!actif() || !box || !textes || !textes.length) return;
    var reps = textes.filter(function (t) { return t && String(t).trim().split(/\s+/).length >= 2; }).slice(-5);
    if (!reps.length) return;
    var zone = el("div", "fm-ia");
    zone.appendChild(el("div", "fm-hr", "💡 Envie de comprendre tes fautes ? Ta note ne change pas."));
    var bt = el("button", "fm-b", "💡 Comprendre mes fautes"); bt.type = "button";
    var res = el("div");
    bt.onclick = async function () {
      var sb = client();
      if (!sb || !sb.functions) { res.textContent = "Connecte-toi pour avoir les explications."; return; }
      bt.disabled = true; res.textContent = "⏳ Je regarde tes réponses…";
      try {
        var r = await sb.functions.invoke("corrige-moi", { body: { phrase: "examen", niveau: ("examen:" + (cle || "")).slice(0, 40), reponses: reps } });
        res.textContent = "";
        var d = r && r.data;
        if (r && r.error) {
          var st = r.error.context && r.error.context.status;
          res.textContent = st === 401 ? "Connecte-toi pour avoir les explications." : st === 429 ? "Tu as utilisé tes corrections du jour. Reviens demain." : "Les explications ne sont pas disponibles pour l'instant.";
          bt.disabled = false; return;
        }
        if (!d || !d.lignes || !d.lignes.length) { res.textContent = "Les explications ne sont pas disponibles pour l'instant."; bt.disabled = false; return; }
        var bonnes = d.lignes.filter(function (x) { return !x.erreur && x.correcte; }).length;
        if (bonnes === d.lignes.length) res.appendChild(el("div", "fm-hr", "👏 Tes phrases sont correctes. Continue comme ça !"));
        d.lignes.forEach(function (x) { ligne(res, x); });
        bt.remove();
      } catch (e) { res.textContent = "Les explications ne sont pas disponibles pour l'instant."; bt.disabled = false; }
    };
    zone.appendChild(bt); zone.appendChild(res);
    box.appendChild(zone);
  }
  window.DiisooExamIA = { ajouter: ajouter, actif: actif };
})();
