/* diisoo-corrige-moi.js v5 : « Corrige-moi » en coach (professeur IA) dans Anglais Général.
   L'élève connecté écrit une phrase en anglais. La fonction Supabase « corrige-moi » (Gemma 4) répond en coach :
   d'abord ce qui est juste, puis UNE seule faute, en 2 lignes maximum, en français. La phrase corrigée peut être écoutée.
   Place : à la fin du Dialogue et à la fin du Jeu de rôle (là où l'élève écrit vraiment), pas sur les cartes Mots. Pas de lien WhatsApp ici (réservé au paiement et aux services).
   Phase de test : caché par défaut, visible en mode test (diisoo-mode-test.js : lien ?corrige=1 ou compte admin). */
(function () {
  "use strict";
  /* Mode test (diisoo-mode-test.js) : lien ?corrige=1 sur cet appareil, ou compte admin connecté. */
  function actif(nom) {
    try {
      if (window.DiisooTest) return window.DiisooTest.actif(nom);
      if (nom === "comparer") return localStorage.getItem("diisoo_comparer") === "1";
      return localStorage.getItem("diisoo_corrige_moi") !== "0"; /* ouvert à tous depuis le 19 déc. 2026 */
    } catch (e) { return false; }
  }

  /* Deux places : [id du conteneur, id de la carte] */
  var PLACES = [["dlg-fil", "corrige-moi-dlg"], ["jdr-zone", "corrige-moi-jdr"]];

  function client() { try { return (typeof db !== "undefined" && db && db.functions) ? db : null; } catch (e) { return null; } }
  function niveau() { try { return "general:" + (typeof generalThemeId !== "undefined" ? generalThemeId : ""); } catch (e) { return "general"; } }
  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt) x.textContent = txt; return x; }

  /* Même voix que le bouton Écouter du dialogue */
  function ecouter(texte) {
    try {
      if (typeof speak === "function") return speak(texte, "en-GB", 0.85);
      if (window.Diisoo && window.Diisoo.voix && window.Diisoo.voix.jouer) return window.Diisoo.voix.jouer(texte, "en");
    } catch (e) {}
  }


  /* Test côte à côte (compte admin seulement, ?comparer=1) : 10 phrases fixes passées dans Gemma 4 26B, Gemma 4 31B et Gemini Flash Lite.
     Rien n'est enregistré dans les fautes des élèves. */
  function zoneComparer() {
    if (!actif("comparer")) return null;
    var z = el("div", "space-y-2 border-t border-[#2A3149] pt-3");
    var b = el("button", "w-full py-2 bg-[#0B0F1C] border border-[#7FC8A9]/50 text-[#7FC8A9] rounded-xl text-xs font-bold", "⚖️ Comparer Gemma 26B, Gemma 31B et Flash Lite (10 phrases)");
    b.type = "button";
    var res = el("div", "space-y-2 text-[11px]");
    z.appendChild(b); z.appendChild(res);
    b.onclick = async function () {
      var sb = client(); if (!sb) return;
      b.disabled = true; b.textContent = "Test en cours (environ 1 minute)…"; res.innerHTML = "";
      try {
        var r = await sb.functions.invoke("corrige-moi", { body: { phrase: "test", niveau: "comparer", comparer: true } });
        if (r.error) { res.appendChild(el("p", "text-[#C9BFA8]", (r.error.context && r.error.context.status === 403) ? "Réservé aux comptes admin." : "Le test n'a pas pu tourner.")); return; }
        var d = r.data || {}, mods = d.modeles || [], tot = {};
        (d.lignes || []).forEach(function (l) {
          var bloc = el("div", "bg-[#0B0F1C] rounded-xl p-2 space-y-1");
          bloc.appendChild(el("p", "font-bold text-[#F6F1E7]", "« " + l.phrase + " »"));
          mods.forEach(function (m) {
            var x = l[m] || {}, nom = /31b/.test(m) ? "Gemma 4 31B" : /gemma/.test(m) ? "Gemma 4 26B" : "Flash Lite";
            tot[nom] = (tot[nom] || 0) + (x.ms || 0);
            var t = x.erreur ? "pas de réponse" : ((x.correcte ? "✅ juste" : "👉 " + x.correction) + " | " + (x.positif || "") + " " + (x.explication || ""));
            bloc.appendChild(el("p", "text-[#C9BFA8]", nom + " (" + ((x.ms || 0) / 1000).toFixed(1) + " s) : " + t));
          });
          res.appendChild(bloc);
        });
        var n = (d.lignes || []).length || 1;
        res.insertBefore(el("p", "font-bold text-[#7FC8A9]", Object.keys(tot).map(function (k) { return k + " : " + (tot[k] / n / 1000).toFixed(1) + " s en moyenne"; }).join(" · ")), res.firstChild);
      } catch (e) { res.appendChild(el("p", "text-[#C9BFA8]", "Le test n'a pas pu tourner.")); }
      finally { b.disabled = false; b.textContent = "⚖️ Comparer Gemma 26B, Gemma 31B et Flash Lite (10 phrases)"; }
    };
    return z;
  }

  function carte(id) {
    var c = el("div", "bg-[#141A2B] rounded-2xl p-4 space-y-3 border border-[#C2542D]/40 mt-3");
    c.id = id;
    c.appendChild(el("p", "text-sm font-bold text-[#F6F1E7]", "✍️ Corrige-moi"));
    c.appendChild(el("p", "text-xs text-[#A69C86]", "Écris une phrase en anglais, même avec des fautes. Ton coach Diisoo t'aide à la rendre parfaite."));
    var champ = el("textarea", "w-full rounded-xl p-3 text-sm bg-[#0B0F1C] text-[#F6F1E7] border border-[#2A3149]");
    champ.rows = 2; champ.maxLength = 300; champ.placeholder = "Ex. : She have two brothers";
    champ.setAttribute("autocapitalize", "sentences"); champ.setAttribute("spellcheck", "false");
    var bouton = el("button", "w-full py-3 bg-[#C2542D] text-white rounded-xl text-sm font-bold", "Corrige-moi");
    bouton.type = "button";
    var sortie = el("div", "space-y-2 text-sm");
    c.appendChild(champ); c.appendChild(bouton); c.appendChild(sortie);
    if (id === "corrige-moi-dlg") { var zc = zoneComparer(); if (zc) c.appendChild(zc); }

    function message(txt) { sortie.innerHTML = ""; sortie.appendChild(el("p", "text-xs text-[#C9BFA8]", txt)); }

    function actions(phraseBonne) {
      var ligne = el("div", "grid grid-cols-2 gap-2");
      var b1 = el("button", "py-2 bg-[#0B0F1C] border border-[#3FAE74]/50 text-[#5FC98F] rounded-xl text-xs font-bold", "🔊 Écoute");
      b1.type = "button"; b1.onclick = function () { ecouter(phraseBonne); };
      var b2 = el("button", "py-2 bg-[#0B0F1C] border border-[#C2542D]/50 text-[#F0906B] rounded-xl text-xs font-bold", "↺ Réessaie");
      b2.type = "button"; b2.onclick = function () { champ.value = ""; sortie.innerHTML = ""; try { champ.focus(); } catch (e) {} };
      ligne.appendChild(b1); ligne.appendChild(b2);
      return ligne;
    }

    bouton.onclick = async function () {
      var phrase = champ.value.replace(/\s+/g, " ").trim();
      if (phrase.length < 2) { message("Écris d'abord une phrase en anglais."); return; }
      var sb = client();
      if (!sb) { message("Connexion au serveur indisponible. Réessaie plus tard."); return; }
      try {
        var s = await sb.auth.getSession();
        if (!s || !s.data || !s.data.session) { message("Connecte-toi à ton compte Diisoo pour utiliser Corrige-moi."); return; }
      } catch (e) { message("Connecte-toi à ton compte Diisoo pour utiliser Corrige-moi."); return; }

      bouton.disabled = true; bouton.textContent = "Ton coach lit ta phrase…";
      try {
        var r = await sb.functions.invoke("corrige-moi", { body: { phrase: phrase, niveau: niveau() } });
        if (r.error) {
          var st = r.error.context && r.error.context.status;
          if (st === 429) message("Tu as bien travaillé aujourd'hui ! Tes corrections reviennent demain.");
          else if (st === 401) message("Connecte-toi à ton compte Diisoo pour utiliser Corrige-moi.");
          else message("Ton coach n'a pas pu répondre. Réessaie dans un instant.");
          return;
        }
        var d = r.data || {};
        if (!d.correction) { message("Ton coach n'a pas pu répondre. Réessaie dans un instant."); return; }
        sortie.innerHTML = "";
        /* 1) d'abord le positif */
        var pos = d.positif || (d.correcte ? d.explication : "");
        if (pos) sortie.appendChild(el("p", "text-xs font-semibold text-[#7FC8A9]", "👍 " + pos));
        /* 2) la phrase juste, puis UNE explication courte */
        if (d.correcte) {
          sortie.appendChild(el("p", "font-bold text-[#F6F1E7]", "✅ " + phrase));
        } else {
          sortie.appendChild(el("p", "text-[11px] text-[#A69C86]", "Tu as écrit : " + phrase));
          sortie.appendChild(el("p", "font-bold text-[#F6F1E7]", "👉 " + d.correction));
          if (d.explication && d.explication !== pos) sortie.appendChild(el("p", "text-xs text-[#C9BFA8]", d.explication));
        }
        /* 3) toujours une suite : écouter ou réessayer */
        sortie.appendChild(actions(d.correcte ? phrase : d.correction));
      } catch (e) {
        message("Ton coach n'a pas pu répondre. Réessaie dans un instant.");
      } finally {
        bouton.disabled = false; bouton.textContent = "Corrige-moi";
      }
    };
    return c;
  }

  function placer() {
    PLACES.forEach(function (p) {
      var hote = document.getElementById(p[0]);
      if (hote && !document.getElementById(p[1])) hote.appendChild(carte(p[1]));
    });
  }

  /* Dans le Dialogue, les répliques s'affichent une par une : la carte n'apparaît qu'à la dernière réplique. */
  function visibilite() {
    var c = document.getElementById("corrige-moi-dlg"), fil = document.getElementById("dlg-fil");
    if (!c || !fil) return;
    var b = fil.querySelectorAll(".dlg-bulle"), der = b.length ? b[b.length - 1] : null;
    var voir = !der || der.style.display !== "none";
    var v = voir ? "" : "none";
    if (c.style.display !== v) c.style.display = v;
  }

  var lance = false;
  function demarrer() {
    if (lance || !actif("corrige")) return;
    var box = document.getElementById("general-content");
    if (!box) return;
    lance = true;
    placer(); visibilite();
    /* Le dialogue et le jeu de rôle sont redessinés souvent : on remet la carte si elle a disparu */
    new MutationObserver(function () {
      for (var i = 0; i < PLACES.length; i++) {
        if (document.getElementById(PLACES[i][0]) && !document.getElementById(PLACES[i][1])) { placer(); break; }
      }
      visibilite();
    }).observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ["style"] });
  }

  /* Le compte admin est reconnu après l'ouverture : on démarre à ce moment-là. */
  window.addEventListener("diisoo-mode-test", demarrer);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer); else demarrer();
})();
