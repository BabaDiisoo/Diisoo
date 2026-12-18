/* diisoo-corrige-moi.js v1 : bouton « Corrige-moi » (professeur IA) dans Anglais Général.
   L'élève connecté écrit une phrase en anglais. La fonction Supabase « corrige-moi » (Gemma 4)
   renvoie la phrase corrigée et une explication courte en français, et garde la faute pour suivre l'élève.
   Phase de test : caché par défaut. ?corrige=1 l'affiche sur cet appareil, ?corrige=0 le cache. */
(function () {
  "use strict";
  try {
    var q = new URLSearchParams(location.search).get("corrige");
    if (q === "1") localStorage.setItem("diisoo_corrige_moi", "1");
    if (q === "0") localStorage.removeItem("diisoo_corrige_moi");
    if (localStorage.getItem("diisoo_corrige_moi") !== "1") return;
  } catch (e) { return; }

  var ID = "corrige-moi-carte";

  function client() { try { return (typeof db !== "undefined" && db && db.functions) ? db : null; } catch (e) { return null; } }
  function niveau() { try { return "general:" + (typeof generalThemeId !== "undefined" ? generalThemeId : ""); } catch (e) { return "general"; } }
  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt) x.textContent = txt; return x; }

  function carte() {
    var c = el("div", "bg-[#141A2B] rounded-2xl p-4 space-y-3 border border-[#C2542D]/40");
    c.id = ID;
    c.appendChild(el("p", "text-sm font-bold text-[#F6F1E7]", "✍️ Corrige-moi"));
    c.appendChild(el("p", "text-xs text-[#A69C86]", "Écris une phrase en anglais. Le professeur Diisoo la corrige et t'explique ta faute en français."));
    var champ = el("textarea", "w-full rounded-xl p-3 text-sm bg-[#0B0F1C] text-[#F6F1E7] border border-[#2A3149]");
    champ.rows = 2; champ.maxLength = 300; champ.placeholder = "Ex. : She have two brothers";
    champ.setAttribute("autocapitalize", "sentences"); champ.setAttribute("spellcheck", "false");
    var bouton = el("button", "w-full py-3 bg-[#C2542D] text-white rounded-xl text-sm font-bold", "Corrige-moi");
    var sortie = el("div", "space-y-1 text-sm");
    c.appendChild(champ); c.appendChild(bouton); c.appendChild(sortie);

    function message(txt, couleur) { sortie.innerHTML = ""; sortie.appendChild(el("p", "text-xs " + (couleur || "text-[#C9BFA8]"), txt)); }

    bouton.onclick = async function () {
      var phrase = champ.value.replace(/\s+/g, " ").trim();
      if (phrase.length < 2) { message("Écris d'abord une phrase en anglais."); return; }
      var sb = client();
      if (!sb) { message("Connexion au serveur indisponible. Réessaie plus tard."); return; }
      try {
        var s = await sb.auth.getSession();
        if (!s || !s.data || !s.data.session) { message("Connecte-toi à ton compte Diisoo pour utiliser Corrige-moi."); return; }
      } catch (e) { message("Connecte-toi à ton compte Diisoo pour utiliser Corrige-moi."); return; }

      bouton.disabled = true; bouton.textContent = "Le professeur lit ta phrase…";
      try {
        var r = await sb.functions.invoke("corrige-moi", { body: { phrase: phrase, niveau: niveau() } });
        if (r.error) {
          var st = r.error.context && r.error.context.status;
          if (st === 429) message("Tu as utilisé toutes tes corrections pour aujourd'hui. Reviens demain !");
          else if (st === 401) message("Connecte-toi à ton compte Diisoo pour utiliser Corrige-moi.");
          else message("Le professeur n'a pas pu répondre. Réessaie dans un instant.");
          return;
        }
        var d = r.data || {};
        if (!d.explication) { message("Le professeur n'a pas pu répondre. Réessaie dans un instant."); return; }
        sortie.innerHTML = "";
        if (d.correcte) {
          sortie.appendChild(el("p", "font-bold text-[#7FC8A9]", "✅ " + phrase));
        } else {
          sortie.appendChild(el("p", "text-xs text-[#A69C86] line-through", phrase));
          sortie.appendChild(el("p", "font-bold text-[#F6F1E7]", "✅ " + d.correction));
        }
        sortie.appendChild(el("p", "text-xs text-[#C9BFA8]", d.explication));
      } catch (e) {
        message("Le professeur n'a pas pu répondre. Réessaie dans un instant.");
      } finally {
        bouton.disabled = false; bouton.textContent = "Corrige-moi";
      }
    };
    return c;
  }

  function placer() {
    var box = document.getElementById("general-content");
    if (!box || document.getElementById(ID)) return;
    box.appendChild(carte());
  }

  function demarrer() {
    var box = document.getElementById("general-content");
    if (!box) return;
    placer();
    new MutationObserver(function () { if (!document.getElementById(ID)) placer(); }).observe(box, { childList: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer); else demarrer();
})();
