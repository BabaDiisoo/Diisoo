/* diisoo-tapis.js : accueil « tapis rouge » du nouveau venu. Un écran à la fois :
 * la bienvenue, puis les quatre parties présentées une par une. Ni prénom ni compte à l'entrée.
 * Jamais montré à qui a déjà commencé. Interrupteur : ?entree2=0 */
(function () {
  "use strict";
  if (window.__tapis) return; window.__tapis = true;
  function lire(k) { try { return localStorage.getItem(k); } catch (e) { return "1"; } }
  function ecrire(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  if (/[?&]entree2=0/.test(location.search) || /access_token|[?&]code=/.test(location.href)) return;
  if (lire("diisoo_profile") || lire("diisoo_entree2_vu")) return;
  ecrire("diisoo_entree2_nouveau", "1"); ecrire("diisoo_entree2_t", String(Date.now()));

  var P = [
    { c: "anglais", i: "🇬🇧", n: "Anglais", t: "Parler anglais dans la vie de tous les jours." },
    { c: "wolof", i: "🇸🇳", n: "Wolof et anglais", t: "Apprendre à l'oral, avec ta voix." },
    { c: "business", i: "💼", n: "Business", t: "Vendre et négocier en anglais." },
    { c: "examen", i: "✈️", n: "Examens", t: "IELTS, TOEFL, TOEIC : préparer ton départ." }
  ];
  var o, choisi = false;
  function trace(n, d) { try { if (window.DiisooSuivi) DiisooSuivi.noter("action", n, d || ""); } catch (e) {} }
  function el(html) { o.innerHTML = html; }
  function clic(id, fn) { var b = document.getElementById(id); if (b) b.onclick = fn; }

  function bienvenue() {
    el('<div class="c"><img src="icon-192.png" alt="Diisoo"><h2>Dalal ak jàmm</h2><p>Bienvenue sur Diisoo</p></div>' +
      '<div class="b"><button type="button" class="p" id="tp-entrer">🔊 Entrer</button>' +
      '<button type="button" class="l" id="tp-compte">J\'ai déjà un compte</button></div>');
    clic("tp-entrer", function () { try { window.speak("Dalal ak jàmm", "wo"); } catch (e) {} partie(0); });
    clic("tp-compte", function () { fermer(); });
  }
  function partie(k) {
    var x = P[k], dernier = k === P.length - 1;
    el('<div class="d">' + P.map(function (_, j) { return '<i' + (j === k ? ' class="on"' : "") + "></i>"; }).join("") + "</div>" +
      '<div class="c"><span aria-hidden="true">' + x.i + "</span><h2>" + x.n + "</h2><p>" + x.t + "</p></div>" +
      '<div class="b"><button type="button" class="p" id="tp-ici">Commencer ici</button>' +
      '<button type="button" class="s" id="tp-suite">' + (dernier ? "↺ Revoir" : "Suivant →") + "</button></div>");
    clic("tp-suite", function () { partie(dernier ? 0 : k + 1); });
    clic("tp-ici", function () { choisir(x.c); });
  }
  function fermer() { if (o) o.remove(); o = null; }
  function choisir(c) {
    if (choisi) return; choisi = true;
    var b = document.getElementById("tp-ici"); if (b) { b.textContent = "Un instant…"; b.disabled = true; }
    var n = 0, t = setInterval(function () {
      n++;
      var pret = typeof window.terminerInscription === "function" && window.DiisooEntree2 && window.DiisooVoixGuide;
      if (!pret && n < 100) return;
      clearInterval(t);
      ecrire("diisoo_entree2_vu", "1"); ecrire("diisoo_tuto_seen", "true");
      try { window.terminerInscription({ first_name: "Ami", last_name: "", email: null, phone: null, whatsapp_optin: false }); } catch (e) {}
      fermer();
      trace("tapis_choix", c);
      if (window.DiisooEntree2) setTimeout(function () { window.DiisooEntree2.aller(c); }, 300);
    }, 200);
  }

  function montrer() {
    var st = document.createElement("style");
    st.textContent =
      "#dtp{position:fixed;inset:0;z-index:99995;background:linear-gradient(180deg,#0B0F1C,#1B1426);color:#F6F1E7;display:flex;flex-direction:column;align-items:center;padding:24px 22px calc(24px + env(safe-area-inset-bottom));text-align:center}" +
      "#dtp .d{display:flex;gap:8px}#dtp .d i{width:9px;height:9px;border-radius:50%;background:#2A3454}#dtp .d i.on{width:26px;border-radius:9px;background:#F3A94E}" +
      "#dtp .c{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}" +
      "#dtp img{width:104px;height:104px;border-radius:24px}#dtp span{font-size:96px;line-height:1.1}" +
      "#dtp h2{font-size:32px;font-weight:900;margin:0;line-height:1.15}#dtp p{font-size:18px;color:#C9BFA8;margin:0;max-width:300px;line-height:1.4}" +
      "#dtp .b{width:100%;max-width:340px;display:flex;flex-direction:column;gap:10px}" +
      "#dtp button{min-height:60px;border-radius:18px;font-size:19px;font-weight:800;border:0}" +
      "#dtp .p{background:linear-gradient(135deg,#E1693F,#F3A94E);color:#1a1208}" +
      "#dtp .s{background:#141A2B;border:1px solid #2A3454;color:#F6F1E7}" +
      "#dtp .l{background:none;color:#A69C86;font-size:14px;min-height:48px;text-decoration:underline}";
    document.head.appendChild(st);
    o = document.createElement("div"); o.id = "dtp";
    document.body.appendChild(o);
    bienvenue();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montrer); else montrer();
})();
