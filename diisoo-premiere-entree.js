/* diisoo-premiere-entree.js v1 : première entrée directe pour tout nouvel arrivant.
 * Un écran, une question : « Que veux-tu apprendre ? » avec 4 gros boutons (Anglais, Wolof, Business, Examens) et un micro facultatif.
 * Anglais et Wolof ouvrent tout de suite une séance guidée de 5 mots. La provenance (?source, ?objectif, page d'origine) met en avant le bon bouton.
 * Essai comparatif : la moitié des nouveaux appareils voit cet écran (groupe A). ?entree2=1 force A, ?entree2=0 force B. Jamais montré à qui a déjà commencé. */
(function () {
  "use strict";
  if (window.__premiereEntree) return; window.__premiereEntree = true;
  function $(id) { return document.getElementById(id); }
  function trace(n, d) { try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", n, d || ""); } catch (e) {} }
  function lire(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ecrire(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var Q = ""; try { Q = location.search; } catch (e) {}

  function groupe() {
    var m = /[?&]entree2=([01])/.exec(Q);
    if (m) { var f = m[1] === "1" ? "A" : "B"; ecrire("diisoo_ab_entree2", f); return f; }
    var g = lire("diisoo_ab_entree2");
    if (g !== "A" && g !== "B") { g = Math.random() < 0.5 ? "A" : "B"; ecrire("diisoo_ab_entree2", g); }
    return g;
  }
  function suggestion() {
    var t = (Q + " " + (document.referrer || "")).toLowerCase();
    if (/wolof/.test(t)) return "wolof";
    if (/ielts|toefl|toeic|examen|exam|visa|mobilit|bourse/.test(t)) return "examen";
    if (/business|affaire|commerce|chine/.test(t)) return "business";
    return "anglais";
  }
  /* Nouvel arrivant = aucun profil au chargement. Mémorisé pour survivre à un rechargement avant le choix. Les apprenants qui reviennent n'ont jamais ce repère. */
  if (!lire("diisoo_profile") && !lire("diisoo_entree2_vu")) { ecrire("diisoo_entree2_nouveau", "1"); ecrire("diisoo_entree2_t", String(Date.now())); }
  function dejaCommence() {
    if (lire("diisoo_entree2_nouveau") !== "1") return true;
    if ($("dcont")) return true;
    if (lire("diisoo_entree2_vu")) return true;
    try { if (lire("diisoo_badges") && lire("diisoo_badges") !== "{}") return true; } catch (e) {}
    return false;
  }

  var st = document.createElement("style");
  st.textContent =
    "#dpe{position:fixed;inset:0;z-index:99990;background:linear-gradient(180deg,#0B0F1C,#1B1426);color:#F6F1E7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:22px;text-align:center}" +
    "#dpe h2{font-size:24px;font-weight:900;line-height:1.2;margin:0;text-wrap:balance}#dpe p{font-size:14px;color:#C9BFA8;margin:0 0 6px}" +
    "#dpe button{width:100%;max-width:320px;min-height:60px;border-radius:18px;border:1px solid #2A3454;background:#141A2B;color:#F6F1E7;font-size:18px;font-weight:800}" +
    "#dpe button.s{background:linear-gradient(135deg,#E1693F,#F3A94E);color:#1a1208;border:0}" +
    "#dpe .m{min-height:48px;font-size:15px;font-weight:700;background:transparent;border:1px dashed #2A3454;color:#C9BFA8}" +
    "#dpe .w{min-height:0;width:auto;max-width:320px;padding:8px 16px;border-radius:999px;border:1px solid #2F7D55;background:#0F2A1D;color:#5FC98F;font-size:16px;font-weight:800}#dpe .w small{display:block;font-size:12px;font-weight:600;color:#A8D5BC}#dpe .l{min-height:40px;border:0;background:none;font-size:13px;color:#A69C86;font-weight:600}";
  document.head.appendChild(st);

  function fermer() { var o = $("dpe"); if (o) o.remove(); }
  function attendre(cond, max, fn) { var n = 0, t = setInterval(function () { n++; var ok = false; try { ok = cond(); } catch (e) {} if (ok) { clearInterval(t); fn(); } else if (n > max) clearInterval(t); }, 300); }

  function aller(choix) {
    trace("entree2_choix", choix);
    ecrire("diisoo_entree2_vu", "1");
    fermer();
    var G = window.DiisooVoixGuide;
    if (!G || !G.comprendre || !G.aller) return;
    var r = null;
    try { r = choix === "anglais" ? { type: "anglais", cle: "intro", niv: 1 } : G.comprendre(choix === "examen" ? "examens" : choix); } catch (e) {}
    if (!r) return;
    var p; try { p = G.aller(r); } catch (e) { p = null; }
    var cle = choix === "anglais" ? "general" : choix === "wolof" ? "wolof" : "";
    var ecran = cle === "general" ? "screen-general" : cle === "wolof" ? "screen-wolof" : "";
    if (!cle) return;
    Promise.resolve(p).then(function () {
      attendre(function () { var s = $(ecran); return s && !s.classList.contains("hidden") && window.DiisooSeance && window.DiisooSeance.demarrer; }, 20, function () {
        try { window.DiisooSeance.demarrer(cle, 5); } catch (e) {}
      });
    });
  }

  function montrer() {
    if ($("dpe")) return;
    var sug = suggestion();
    var o = document.createElement("div"); o.id = "dpe";
    var C = [["anglais", "🇬🇧 Anglais"], ["wolof", "🇸🇳 Wolof"], ["business", "💼 Business"], ["examen", "✈️ Examens"]];
    o.innerHTML = '<button type="button" class="w" id="dpe-wo">🔊 Dalal ak jàmm <small>Bienvenue · Welcome</small></button><h2>Que veux-tu apprendre ?</h2><p>Choisis, on commence tout de suite. Environ 2 minutes.</p>' +
      C.map(function (c) { return '<button type="button" data-c="' + c[0] + '"' + (c[0] === sug ? ' class="s"' : "") + ">" + c[1] + "</button>"; }).join("") +
      '<button type="button" class="m" id="dpe-mic">🎙️ Ou dis-le à voix haute</button><button type="button" class="l" id="dpe-later">Plus tard</button>';
    document.body.appendChild(o);
    Array.prototype.forEach.call(o.querySelectorAll("button[data-c]"), function (b) { b.onclick = function () { aller(b.getAttribute("data-c")); }; });
    $("dpe-wo").onclick = function () { trace("entree2_wolof_ecoute"); try { speak("Dalal ak jàmm", "wo"); } catch (e) {} };
    $("dpe-mic").onclick = function () { trace("entree2_choix", "micro"); ecrire("diisoo_entree2_vu", "1"); fermer(); try { window.DiisooVoixGuide.ouvrir(); } catch (e) {} };
    $("dpe-later").onclick = function () { trace("entree2_choix", "plus_tard"); ecrire("diisoo_entree2_vu", "1"); fermer(); };
    trace("entree2_vu", sug);
  }

  /* Accueil épuré : tant que la première leçon n'est pas faite (3 jours au plus), pas de révision fantôme, de ligue, de niveau ni de compte à rebours Premium. */
  function epure() {
    if (lire("diisoo_entree2_nouveau") !== "1" || lire("diisoo_premiere_faite")) return false;
    var t = parseInt(lire("diisoo_entree2_t") || "0", 10);
    return !t || Date.now() - t < 3 * 864e5;
  }
  var stE = document.createElement("style");
  stE.textContent = ".dii-ep{display:none!important}";
  document.head.appendChild(stE);
  function appliquerEpure() {
    var d = $("screen-dashboard"); if (!d) return;
    var on = epure();
    Array.prototype.forEach.call(d.children, function (c) {
      var t = (c.innerText || "").replace(/\s+/g, " ").trim();
      var cible = c.id === "daily-goal" || /^Aujourd.hui/.test(t) || /(^|\s)Niv\. ?\d/.test(t) && /jour/.test(t) && c.children.length < 8 && !c.querySelector("#dstart");
      if (cible) c.classList[on ? "add" : "remove"]("dii-ep");
    });
    Array.prototype.forEach.call(d.querySelectorAll("div"), function (b) {
      if (b.classList.contains("dii-ep") && !on) { b.classList.remove("dii-ep"); return; }
      var t = (b.innerText || "").replace(/\s+/g, " ").trim();
      if (/^Aujourd.hui\b/.test(t) && /petites t/.test(t) && t.indexOf("Business") < 0 && t.indexOf("Examens") < 0 && t.length < 160) b.classList[on ? "add" : "remove"]("dii-ep");
    });
    Array.prototype.forEach.call(d.querySelectorAll("button, a, div"), function (b) {
      var t = (b.innerText || "").replace(/\s+/g, " ").trim();
      if (/^⭐? ?Gratuit encore \d+ jours/.test(t) && t.length < 90) b.classList[on ? "add" : "remove"]("dii-ep");
    });
  }
  setInterval(function () { try { appliquerEpure(); } catch (e) {} }, 600);
  var g = groupe(), essais = 0, fait = false;
  var t = setInterval(function () {
    essais++;
    try {
      var d = $("screen-dashboard");
      if (d && !d.classList.contains("hidden")) {
        clearInterval(t);
        if (fait) return; fait = true;
        if (dejaCommence()) return;
        trace("entree2_groupe", g);
        if (g === "A") setTimeout(function () { if (!dejaCommence()) montrer(); }, 600);
      }
    } catch (e) {}
    if (essais > 200) clearInterval(t);
  }, 500);
})();
