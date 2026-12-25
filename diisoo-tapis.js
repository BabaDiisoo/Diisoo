/* diisoo-tapis.js : accueil « tapis rouge » du nouveau venu. Un écran à la fois :
 * la bienvenue, puis une seule page avec les quatre parties. Voix wolof de l'application. Ni prénom ni compte à l'entrée.
 * Jamais montré à qui a déjà commencé. Interrupteur : ?entree2=0
 * Langue anglaise (?lang=en ou choix gardé) : la personne apprend le WOLOF, directement, sans écran de choix. */
(function () {
  "use strict";
  if (window.__tapis) return; window.__tapis = true;
  function lire(k) { try { return localStorage.getItem(k); } catch (e) { return "1"; } }
  function ecrire(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  if (/[?&]entree2=0/.test(location.search) || /access_token|[?&]code=/.test(location.href)) return;
  if (lire("diisoo_profile") || lire("diisoo_entree2_vu")) return;
  ecrire("diisoo_entree2_nouveau", "1"); ecrire("diisoo_entree2_t", String(Date.now()));

  var P = [
    { c: "anglais", i: "🇬🇧", n: "Anglais", t: "La vie de tous les jours" },
    { c: "wolof", i: "🇸🇳", n: "Wolof", t: "Avec ta voix" },
    { c: "business", i: "💼", n: "Business", t: "Vendre et négocier" },
    { c: "examen", i: "🎓", n: "Examens", t: "BFEM, Bac, IELTS…" }
  ];
  var EN = /[?&]lang=en/.test(location.search) || lire("diisoo_lang") === "en";
  /* 25 déc. (Babacar : « Oui, prépare-la ») : dans TikTok, pas d'écran « Tu veux apprendre quoi ? » (5 visiteurs TikTok sur 13 partaient là en 7 jours).
     On ouvre tout de suite la 1re leçon d'anglais (15 s) : les vidéos TikTok de Diisoo parlent d'anglais. Les autres parties restent sur l'accueil après la leçon.
     Interrupteur gardé sur ce téléphone : ?direct=0 remet l'écran de choix, ?direct=1 force l'entrée directe (aussi hors TikTok, pour essayer). */
  var TIKTOK = /musical_ly|TikTok|Bytedance/i.test(navigator.userAgent || "");
  /* 25 déc. (Babacar : « WhatsApp tu mets anglais d'abord ») : même entrée directe pour les visiteurs venus de WhatsApp (navigateur intégré, ?source=whatsapp ou site d'origine WhatsApp, voir entree()). */
  var CHOIX_DIRECT = (function () { try { var m = /[?&]direct=([01])/.exec(location.search); if (m) ecrire("diisoo_direct", m[1]); } catch (e) {} return lire("diisoo_direct"); })(), DIRECT = false;
  function langue(l) { ecrire("diisoo_lang", l); try { var u = new URL(location.href); u.searchParams.delete("lang"); location.replace(u.toString()); } catch (e) { location.reload(); } }
  /* 25 déc. (Babacar : « tu notes l'entrée aussi ») : d'où vient chaque nouveau visiteur. Trace « entree » : source|indice|navigateur.
     source : tiktok, whatsapp, facebook, instagram, snapchat, google, youtube, x, linkedin, autre site (nom du site seul), direct.
     indice : ua (navigateur intégré d'une appli), lien (?source= ou ?utm_source=), ref (site d'où l'on vient), aucun. Aucune donnée personnelle. */
  function entree() {
    var ua = navigator.userAgent || "", q = {}, ref = "";
    try { new URLSearchParams(location.search).forEach(function (v, k) { q[k] = v; }); } catch (e) {}
    try { ref = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ""; } catch (e) {}
    try { if (!ref && document.referrer && /^android-app:\/\//.test(document.referrer)) ref = document.referrer.replace(/^android-app:\/\//, "").split("/")[0].toLowerCase(); } catch (e) {}
    var nav = /musical_ly|TikTok|Bytedance/i.test(ua) ? "tiktok" : /Instagram/i.test(ua) ? "instagram" : /FBAN|FBAV|FB_IAB|FB4A/i.test(ua) ? "facebook" : /Snapchat/i.test(ua) ? "snapchat" : /WhatsApp/i.test(ua) ? "whatsapp" : /GSA\//.test(ua) ? "google" : "";
    var lien = String(q.source || q.utm_source || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 20), lienOrigine = "";
    /* 25 déc. : un lien partagé par WhatsApp garde sa source d'origine (defi, mission…) et porte via=whatsapp (diisoo-lien-whatsapp.js) */
    if (String(q.via || "").toLowerCase() === "whatsapp" && lien !== "whatsapp") { lienOrigine = lien; lien = "whatsapp"; }
    function deRef(h) {
      if (!h) return "";
      if (/whatsapp|^wa\.me$/.test(h)) return "whatsapp"; if (/tiktok|musically/.test(h)) return "tiktok"; if (/instagram/.test(h)) return "instagram";
      if (/facebook|^fb\.|messenger|com\.facebook/.test(h)) return "facebook"; if (/snapchat/.test(h)) return "snapchat"; if (/youtube|youtu\.be/.test(h)) return "youtube";
      if (/(^|\.)google\.|googlequicksearch|com\.google/.test(h)) return "google"; if (/^t\.co$|twitter|(^|\.)x\.com$/.test(h)) return "x"; if (/linkedin|lnkd/.test(h)) return "linkedin";
      if (/(^|\.)diisoo\.sn$|localhost/.test(h)) return "interne"; return h.replace(/^www\./, "").slice(0, 30);
    }
    var r = deRef(ref), src = nav || lien || r || "direct", indice = nav ? "ua" : lien ? "lien" : r ? "ref" : "aucun";
    var camp = String(q.utm_campaign || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 20);
    return { src: src, detail: src + "|" + indice + (nav ? "|integre" : "") + (lienOrigine && !nav ? "|de-" + lienOrigine : "") + (camp ? "|" + camp : "") };
  }
  var ENTREE = (function () { try { return entree(); } catch (e) { return { src: "direct", detail: "direct|erreur" }; } })();
  ecrire("diisoo_entree_source", ENTREE.src);
  DIRECT = CHOIX_DIRECT === "1" || ((TIKTOK || ENTREE.src === "whatsapp") && CHOIX_DIRECT !== "0");
  (function () { var k = 0, te = setInterval(function () { if (window.DiisooSuivi || ++k > 60) { clearInterval(te); trace("entree", ENTREE.detail); } }, 250); })();
  var o, choisi = false, vuA = 0;
  var CHOIX = "Tànnal li nga bëgg."; // voix Oolel déjà gardée dans la base (diisoo_lecons) : aucun quota
  function trace(n, d) { try { if (window.DiisooSuivi) DiisooSuivi.noter("action", n, d || ""); } catch (e) {} }
  function el(html) { o.innerHTML = html; }
  function clic(id, fn) { var b = document.getElementById(id); if (b) b.onclick = fn; }
  // les phrases se jouent l'une après l'autre ; un choix ou un nouvel appui arrête la suite
  var tour = 0;
  function dire(liste) {
    var moi = ++tour;
    liste.reduce(function (avant, t) {
      return avant.then(function () { if (moi === tour && typeof window.speak === "function") return window.speak(t, "wo"); });
    }, Promise.resolve()).catch(function () {});
  }

  function bienvenue() {
    if (!EN) return DIRECT ? direct() : accueilChoix();
    el('<div class="c"><img src="icon-192.png" alt="Diisoo"><h2>Dalal ak jàmm</h2><p>' + (EN ? "Welcome to Diisoo. Learn Wolof with your voice." : "Bienvenue sur Diisoo") + '</p><div class="pr"><b>' + (EN ? "✓ Free" : "✓ Gratuit") + '</b><b>' + (EN ? "✓ Nothing to install" : "✓ Rien à installer") + '</b><b>' + (EN ? "✓ First phrase in 2 min" : "✓ 1re phrase en 2 min") + '</b></div></div>' +
      '<div class="b"><button type="button" class="p" id="tp-entrer">' + (EN ? "🔊 Start" : "🔊 Entrer") + '</button>' +
      '<button type="button" class="l" id="tp-compte">' + (EN ? "I already have an account" : "J\'ai déjà un compte") + '</button>' +
      '</div><button type="button" class="lg" id="tp-lang">' + (EN ? "🇫🇷 Français" : "🇬🇧 English") + '</button>');
    clic("tp-lang", function () { langue(EN ? "fr" : "en"); });
    clic("tp-entrer", function () { if (EN) { dire(["Dalal ak jàmm"]); choisir("wolof", null); } else { parties(); dire(["Dalal ak jàmm", CHOIX]); } });
    clic("tp-compte", function () { fermer(); });
  }
  /* 20 déc. : une seule page pour le nouveau venu en français : salut + 4 parties. On touche une partie et la leçon s'ouvre.
     « Dalal ak jàmm » garde sa voix wolof : bouton 🔊 à côté (le navigateur ne joue rien avant un premier appui). */
  /* 24 déc. (Babacar : « même un enfant de 7 ans doit comprendre l'entrée ») : une question, DEUX gros boutons (Anglais, Wolof : 115 choix sur 126 en 14 jours),
     rien à lire de plus d'une ligne. Examens et Business restent à un toucher, derrière un petit lien. */
  function accueilChoix() {
    el('<button type="button" class="lg" id="tp-lang">🇬🇧 English</button>' +
      '<div class="ac"><img src="icon-192.png" alt="Diisoo"><p class="wo">Dalal ak jàmm <button type="button" class="ec" id="tp-redire" aria-label="Écouter">🔊</button></p>' +
      '<h2>Tu veux apprendre quoi&nbsp;?</h2><div class="pr"><b>⏱️ 2 min</b><b>✓ Gratuit</b><b>✓ Pas de compte</b></div></div>' +
      '<div class="dx">' + P.slice(0, 2).map(function (x) {
        return '<button type="button" data-c="' + x.c + '"><span aria-hidden="true">' + x.i + "</span><b>" + x.n + "</b><i aria-hidden=\"true\">›</i></button>";
      }).join("") + '<button type="button" class="l" id="tp-autres">Examens ou Business ›</button></div>' +
      '<div class="b"><button type="button" class="l" id="tp-compte">J\'ai déjà un compte</button></div>');
    clic("tp-lang", function () { langue("en"); });
    clic("tp-redire", function () { dire(["Dalal ak jàmm", CHOIX]); });
    clic("tp-compte", function () { fermer(); });
    clic("tp-autres", function () { trace("tapis_autres"); parties(); });
    Array.prototype.forEach.call(o.querySelectorAll("button[data-c]"), function (b) { b.onclick = function () { choisir(b.getAttribute("data-c"), b); }; });
  }
  function direct() {
    el('<div class="c"><img src="icon-192.png" alt="Diisoo"><p class="wo">Dalal ak jàmm</p><h2>Ta 1re leçon d\'anglais</h2>' +
      '<div class="pr"><b>⏱️ 15 secondes</b><b>✓ Gratuit</b><b>✓ Pas de compte</b></div><p>Un instant…</p></div>');
    var k = 0, td = setInterval(function () { if (window.DiisooSuivi || ++k > 60) { clearInterval(td); trace("tapis_direct", TIKTOK ? "tiktok" : ENTREE.src === "whatsapp" ? "whatsapp" : "essai"); } }, 250);
    choisir("anglais", null);
  }
  function parties() {
    el('<h2>Que veux-tu apprendre ?</h2>' +
      '<div class="g">' + P.map(function (x) {
        return '<button type="button" data-c="' + x.c + '"><span aria-hidden="true">' + x.i + "</span><b>" + x.n + "</b><small>" + x.t + "</small></button>";
      }).join("") + "</div>" +
      '<div class="b"><button type="button" class="s" id="tp-redire">🔊 Réécouter</button>' + (EN ? "" : '<button type="button" class="l" id="tp-retour">‹ Retour</button>') + '</div>');
    clic("tp-redire", function () { dire([CHOIX]); });
    clic("tp-retour", function () { accueilChoix(); });
    Array.prototype.forEach.call(o.querySelectorAll("button[data-c]"), function (b) { b.onclick = function () { choisir(b.getAttribute("data-c"), b); }; });
  }
  function fermer() { if (o) o.remove(); o = null; }
  function choisir(c, b) {
    if (choisi) return; choisi = true; tour++; var delai = Math.round((Date.now() - vuA) / 1000);
    if (b) { b.classList.add("on"); var t2 = b.querySelector("small"); if (t2) t2.textContent = EN ? "One moment…" : "Un instant…"; }
    if (!b && EN) { var en = document.getElementById("tp-entrer"); if (en) { en.textContent = "One moment…"; en.disabled = true; } }
    var n = 0, t = setInterval(function () {
      n++;
      var pret = typeof window.terminerInscription === "function" && window.DiisooEntree2 && window.DiisooVoixGuide;
      if (!pret && n < 100) return;
      clearInterval(t);
      ecrire("diisoo_entree2_vu", "1"); ecrire("diisoo_tuto_seen", "true");
      try { window.terminerInscription({ first_name: "Ami", last_name: "", email: null, phone: null, whatsapp_optin: false }); } catch (e) {}
      trace("tapis_choix", c + (DIRECT && !EN ? "|direct" : "")); trace("tapis_delai", String(delai));
      if (window.DiisooEntree2) setTimeout(function () { window.DiisooEntree2.aller(c); }, 300);
      /* 22 déc. : l'entrée reste à l'écran jusqu'à ce que la leçon soit prête (avant, l'ancien accueil apparaissait un instant) */
      var cible = c === "business" ? "#screen-business .dp" : c === "examen" ? "#xh-hub" : "#dsn:not(.hidden)", m = 0;
      var att = setInterval(function () {
        var e = document.querySelector(cible);
        if ((e && e.getClientRects().length) || ++m > 60) { clearInterval(att); fermer(); }
      }, 80);
    }, 200);
  }

  function montrer() {
    var st = document.createElement("style");
    st.textContent =
      "html:has(#dtp),html:has(#dtp) body{overflow:hidden!important}" +
      "#dtp{position:fixed;inset:0;z-index:99995;background:linear-gradient(180deg,#0B0F1C,#1B1426);color:#F6F1E7;display:flex;flex-direction:column;align-items:center;padding:24px 22px calc(24px + env(safe-area-inset-bottom));text-align:center}" +
      "#dtp .g{flex:1;width:100%;max-width:340px;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(150px,190px);align-content:center;gap:12px;padding:16px 0}" +
      "#dtp .g button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:#141A2B;border:2px solid #2A3454;color:#F6F1E7;padding:10px 6px}" +
      "#dtp .g button.on{border-color:#F3A94E}#dtp .g b{font-size:20px}#dtp .g small{font-size:13px;font-weight:600;color:#C9BFA8;line-height:1.3}" +
      "#dtp .c{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}" +
      "#dtp .c .wo{font-size:16px;font-weight:700;color:#5FC98F}" +
      "#dtp img{width:104px;height:104px;border-radius:24px}#dtp span{font-size:54px;line-height:1.1}" +
      "#dtp h2{font-size:32px;font-weight:900;margin:0;line-height:1.15}#dtp p{font-size:18px;color:#C9BFA8;margin:0;max-width:300px;line-height:1.4}" +
      "#dtp .b{width:100%;max-width:340px;display:flex;flex-direction:column;gap:10px}" +
      "#dtp .pr{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px;max-width:320px}#dtp .pr b{font-size:14px;font-weight:800;color:#F3C77A;background:rgba(243,199,122,.12);border:1px solid #6B5A2A;border-radius:999px;padding:6px 12px}" +
      "#dtp button{min-height:60px;border-radius:18px;font-size:19px;font-weight:800;border:0}" +
      "#dtp .p{background:linear-gradient(135deg,#E1693F,#F3A94E);color:#1a1208}" +
      "#dtp .s{background:#141A2B;border:1px solid #2A3454;color:#F6F1E7}" +
      "#dtp .l{background:none;color:#A69C86;font-size:14px;min-height:48px;text-decoration:underline}" +
      "#dtp .lg{position:absolute;top:calc(14px + env(safe-area-inset-top));right:14px;min-height:40px;padding:0 14px;border-radius:999px;font-size:14px;background:#141A2B;border:1px solid #3A456B;color:#F6F1E7}" +
      "#dtp .hd{display:flex;align-items:center;gap:12px;width:100%;max-width:340px;margin-top:44px;text-align:left}#dtp .hd img{width:56px;height:56px;border-radius:14px}" +
      "#dtp .hd h2{font-size:26px;display:flex;align-items:center;gap:6px}#dtp .hd p{font-size:16px;margin-top:4px}" +
      "#dtp .ec{min-height:40px!important;width:40px;border-radius:50%!important;font-size:18px!important;background:#141A2B!important;border:1px solid #2A3454!important;padding:0}" +
      "#dtp .hd~.g,#dtp .hd~.pr~.g{grid-auto-rows:minmax(130px,170px)}#dtp .hd .wo{font-size:15px;font-weight:700;color:#5FC98F;margin:0 0 2px;display:flex;align-items:center;gap:6px}#dtp .hd .wo .ec{width:34px;height:34px;font-size:15px}#dtp .hd+.pr{margin:14px auto 0}" +
      "#dtp .ac{display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:40px}#dtp .ac img{width:64px;height:64px;border-radius:16px}#dtp .ac h2{font-size:28px;text-wrap:balance}#dtp .ac .wo{font-size:15px;font-weight:700;color:#5FC98F;margin:0;display:flex;align-items:center;gap:6px}#dtp .ac .wo .ec{width:34px;height:34px;font-size:15px}#dtp .ac .pr{margin-top:4px}" +
      "#dtp .dx{flex:1;width:100%;max-width:340px;display:flex;flex-direction:column;justify-content:center;gap:14px;padding:14px 0}" +
      "#dtp .dx button[data-c]{display:flex;align-items:center;gap:16px;min-height:96px;padding:0 22px;background:#141A2B;border:2px solid #2A3454;color:#F6F1E7;text-align:left}#dtp .dx button[data-c]:first-child{border-color:#E1693F}" +
      "#dtp .dx span{font-size:48px;line-height:1}#dtp .dx b{flex:1;font-size:26px;font-weight:900}#dtp .dx i{font-style:normal;font-size:34px;color:#F3A94E}#dtp .dx button.on{border-color:#F3A94E;background:#1E2740}#dtp .dx .l{min-height:44px;font-size:15px}" +
      "@media (max-height:700px){#dtp .ac img{display:none}#dtp .ac{margin-top:34px;gap:6px}#dtp .dx{gap:10px;padding:8px 0}#dtp .dx button[data-c]{min-height:76px}#dtp .dx span{font-size:40px}}";
    document.head.appendChild(st);
    o = document.createElement("div"); o.id = "dtp";
    document.body.appendChild(o);
    vuA = Date.now(); /* 25 déc. : avant bienvenue(), car l'entrée directe choisit tout de suite */
    bienvenue();
    document.documentElement.classList.add("dii-ok"); try { window.diiPret && window.diiPret(); } catch (e) {} /* cet écran est complet : on retire le rideau de démarrage */
    /* 22 déc. : combien voient l'entrée, et combien de secondes avant de choisir (les départs à l'entrée n'étaient pas mesurés) */
    vuA = Date.now();
    var k = 0, tv = setInterval(function () { if (window.DiisooSuivi || ++k > 60) { clearInterval(tv); trace("tapis_vu", EN ? "en" : "fr"); } }, 250);
  }
  /* 22 déc. : affiché dès que la page commence, sans attendre le reste des fichiers (avant : 5 s sur un téléphone moyen) */
  if (document.body) montrer(); else document.addEventListener("DOMContentLoaded", montrer);
})();
