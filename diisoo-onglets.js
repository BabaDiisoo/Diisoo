/* diisoo-onglets.js v7 (une seule fenêtre automatique par ouverture ; plus de bouton vert 🔊 : l'aide wolof parle seule puis se réécoute dans Paramètres ; révision et défi en une carte « Pratique du jour », Installer en pastille discrète, icônes plus visibles ; barre plus lisible, accueil : leçon, objectif, révision, défi, puis Anglais et Wolof ; une seule sortie et pas d'aide wolof pendant les leçons ; bienvenue une fois, 🔊 wolof visible sur Apprendre) : barre d'onglets en bas, sur le modèle d'ELSA Speak et de Duolingo
 * (validé par Babacar le 20 déc. 2026 : « Oui » à 5 onglets).
 * Apprendre (parcours du jour, révision dedans) · Examens · IA Diisoo (au centre) · Business · Moi (compte, progrès, Pro, paramètres).
 * Remplace le menu ☰ et le bouton rond flottant. La barre se montre seulement sur les écrans de départ
 * (accueil, parcours Anglais, Wolof, Business, liste des examens, Moi), jamais pendant une leçon ou un test.
 * Interrupteur : ?onglets=0 (pour la session). */
(function () {
  "use strict";
  if (window.DiisooOnglets) return;
  try {
    var q = new URLSearchParams(location.search).get("onglets");
    if (q === "0") sessionStorage.setItem("diisoo_onglets", "0");
    if (q === "1") sessionStorage.removeItem("diisoo_onglets");
    if (sessionStorage.getItem("diisoo_onglets") === "0") return;
  } catch (e) {}

  var $ = function (id) { return document.getElementById(id); };
  function en() { return document.documentElement.getAttribute("data-lang") === "en"; }
  function ic(d) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; }
  var NOMS = "Apprendre|Learn|Examens|Exams|IA Diisoo|Diisoo AI|Business|Business|Moi|Me|Révision|Review|Rien à réviser pour le moment. Fais d'abord une leçon.|Nothing to review yet. Do a lesson first.".split("|");
  var ONGLETS = [
    { id: "apprendre", fr: NOMS[0], en: NOMS[1], i: ic('<path d="M4 6.5C6.5 5 9.5 5 12 6.5V19c-2.5-1.5-5.5-1.5-8 0z"/><path d="M20 6.5C17.5 5 14.5 5 12 6.5V19c2.5-1.5 5.5-1.5 8 0z"/>') },
    { id: "examens", fr: NOMS[2], en: NOMS[3], i: ic('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 13l2 2 3.5-4"/>') },
    { id: "ia", fr: NOMS[4], en: NOMS[5], centre: true, i: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 18l1.5-3.5A7 7 0 1 1 9 17.5z"/><path d="M9.5 10.5h.01M12.5 10.5h.01M15.5 10.5h.01"/></svg>' },
    { id: "business", fr: NOMS[6], en: NOMS[7], i: ic('<rect x="3.5" y="7" width="17" height="12" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><path d="M3.5 12.5h17"/>') },
    { id: "moi", fr: NOMS[8], en: NOMS[9], i: ic('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>') }
  ];
  /* Version anglaise (20 déc. 2026, choix de Babacar) : 3 onglets pour ceux qui apprennent le wolof.
     Examens, Business et IA Diisoo enseignent l'anglais en français : ils ne sont pas dans la barre anglaise. */
  var REVISION = { id: "revision", fr: NOMS[10], en: NOMS[11], i: ic('<path d="M20 11a8 8 0 0 0-14.5-4.6L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4.6L20 16"/><path d="M20 20v-4h-4"/>') };
  function liste() { return en() ? [ONGLETS[0], REVISION, ONGLETS[4]] : ONGLETS; }

  var H = "64px";
  var CSS =
    "#on-bar{position:fixed;left:0;right:0;bottom:0;z-index:60;display:none;align-items:flex-end;justify-content:space-around;" +
    "height:calc(" + H + " + env(safe-area-inset-bottom));padding:0 4px env(safe-area-inset-bottom);background:rgba(11,15,28,.97);" +
    "border-top:1px solid #1E2740;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}" +
    "body.on-vis #on-bar{display:flex}" +
    "body.on-vis.dnav-on{padding-top:0!important}" +
    "body.on-vis #dii-aide-bulle{top:auto!important;bottom:calc(" + H + " + 46px + env(safe-area-inset-bottom))!important;left:50%!important;right:auto!important;transform:translateX(-50%);max-width:280px!important;text-align:center}" +
    "body.on-vis.dp-general [role=main],body.on-vis.dp-wolof [role=main],body.on-vis.dp-business [role=main]{padding-top:14px!important}" +
    "#on-bar button{flex:1 1 0;min-width:0;height:" + H + ";display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;" +
    "border:0;background:none;color:#E2E6EF;font:inherit;font-size:12px;font-weight:700;letter-spacing:.1px;-webkit-tap-highlight-color:transparent}" +
    "#on-bar button:not(.on-c) svg{width:27px;height:27px;padding:3px 15px;border-radius:15px;box-sizing:content-box;stroke-width:2.2}" +
    "#on-bar button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}" +
    "#on-bar button[aria-current=page]{color:#F3A94E}" +
    "#on-bar button svg,#on-bar button.on-c u{transition:transform .18s cubic-bezier(.3,1.6,.5,1)}" +
    "#on-bar button:active svg,#on-bar button.on-c:active u{transform:scale(.88)}" +
    "#on-bar button[aria-current=page] svg{transform:scale(1.14)}" +
    "#on-bar button.on-pop svg,#on-bar button.on-c.on-pop u{animation:onpop .38s cubic-bezier(.3,1.6,.5,1)}" +
    "@keyframes onpop{0%{transform:scale(.85)}55%{transform:scale(1.28)}100%{transform:scale(1.14)}}" +
    /* micro comme WhatsApp : au toucher il grossit, devient vert et envoie des ondes */
    ".dii-micp{transform:scale(1.06)!important;background:#25D366!important;color:#fff!important;border-color:transparent!important;box-shadow:0 0 0 0 rgba(37,211,102,.55);animation:onmic 1.1s ease-out infinite!important;transition:transform .15s}" +
    "#ia-ov .ia-rond.ecoute,#dsn .dsn-orb.on{background:#25D366!important;transform:scale(1.05);box-shadow:0 0 0 0 rgba(37,211,102,.55);animation:onmic 1.1s ease-out infinite!important}" +
    "@keyframes onmic{0%{box-shadow:0 0 0 0 rgba(37,211,102,.5)}100%{box-shadow:0 0 0 10px rgba(37,211,102,0)}}" +
    "#on-bar button[aria-current=page] svg{stroke-width:2.5}#on-bar button[aria-current=page]:not(.on-c) svg{background:rgba(243,169,78,.22)}" +
    "#on-bar button.on-c{justify-content:flex-end;padding-bottom:11px}" +
    "#on-bar button.on-c u{display:flex;align-items:center;justify-content:center;width:54px;height:54px;margin-top:-30px;border-radius:50%;" +
    "background:conic-gradient(from 210deg,#F3A94E,#E1693F,#C2418F,#5B6CF0,#2FB7A6,#F3A94E);box-shadow:0 4px 14px rgba(0,0,0,.45);" +
    "border:3px solid #0B0F1C;text-decoration:none}" +
    "#on-bar button.on-c span{color:#C9BFA8}" +
    "body.on-vis #xh-hub,body.on-vis .dp{padding-bottom:calc(" + H + " + 16px + env(safe-area-inset-bottom))}" +
    "body.on-tabs #burger-wrap,body.on-tabs #ia-btn,body.on-vis #dnav-back{display:none!important}" +
    "body.en-lecon #dnav-back,body.en-lecon #dii-aide-wolof,body.en-lecon #dii-aide-bulle{display:none!important}" +
    "body.on-moi #on-bar{z-index:9001}body.on-moi #dii-aide-wolof,body.on-moi #dii-aide-bulle{display:none!important}" +
    "body.on-vis #dii-installer{bottom:calc(" + H + " + 12px + env(safe-area-inset-bottom))!important}" +
    "body.on-tabs #ds-panel [data-a=bz],body.on-tabs #ds-panel [data-a=ex]{display:none!important}" +
    "body.on-tabs #ds-panel .ds-g.ds-g-net{grid-auto-rows:112px!important}@media (max-height:699px){body.on-tabs #ds-panel .ds-g.ds-g-net{grid-auto-rows:74px!important}}" +
    "body.on-tabs #ds-panel .ds-g.ds-g-net{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important}" +
    "body.on-tabs #ds-panel .ds-g.ds-g-net .ds-t{min-width:0;overflow:hidden}" +
    "body.on-tabs #ds-panel .ds-g.ds-g-net .ds-t b{font-size:16px!important;line-height:1.2;white-space:normal!important;min-width:0}body.on-tabs #ds-panel .ds-g.ds-g-net .ds-t b u{font-size:26px!important}" +
    "body.on-tabs #ds-panel .ds-g.ds-g-net .ds-t{justify-content:center!important;padding-top:6px!important;padding-bottom:6px!important}" +
    "body.on-tabs #dii-installer{display:none!important}" +
    /* petits téléphones : l'accueil défile au-dessus de la barre, rien ne reste caché dessous */
    "body.on-vis #screen-dashboard:not(.hidden){max-height:calc(100dvh - " + H + " - 28px - env(safe-area-inset-bottom));overflow-y:auto;overscroll-behavior:contain;justify-content:flex-start!important}" +
    "#ds-panel .on-rev{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:56px;padding:10px 16px;" +
    "border-radius:16px;border:1px solid #2A3654;background:#121A2C;color:#F6F1E7;font:inherit;font-size:14.5px;font-weight:800;text-align:left}" +
    "#ds-panel .on-rev small{font-size:12px;font-weight:600;color:#A69C86;text-align:right}" +
    "#on-moi{position:fixed;left:0;right:0;top:0;bottom:calc(" + H + " + env(safe-area-inset-bottom));z-index:9000;display:none;overflow-y:auto;" +
    "background:#0B0F1C;padding:calc(14px + env(safe-area-inset-top)) 0 18px}" +
    "#on-moi.on{display:block}" +
    /* 20 déc. 2026 (Babacar) : le bouton vert 🔊 disparaît partout. L'aide wolof parle toute seule une fois à chaque étape,
       et se réécoute dans Moi > Paramètres > Aide vocale en wolof. */
    "body.on-tabs #dii-aide-wolof{display:none!important}" +
    /* accueil : objectif du jour et défi IA (à la place du grand vide) */
    "#ds-panel .on-cartes{display:flex;flex-direction:column;gap:10px;margin:10px 0}#ds-panel .on-place:empty{display:none}" +
    "#ds-panel .on-obj,#ds-panel .on-defi{display:block;width:100%;padding:14px 16px;border-radius:18px;border:1px solid #1E2740;background:#111727;color:#F6F1E7;font:inherit;text-align:left}" +
    "#ds-panel .on-obj .on-l1{display:flex;justify-content:space-between;align-items:baseline;font-size:14.5px;font-weight:800}" +
    "#ds-panel .on-obj .on-l1 small{font-size:12.5px;font-weight:700;color:#F3A94E}" +
    "#ds-panel .on-obj .on-pb{height:8px;border-radius:99px;background:#1E2740;margin:10px 0 12px;overflow:hidden}#ds-panel .on-obj .on-pb i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#F3A94E,#E1693F)}" +
    "#ds-panel .on-sem{display:flex;justify-content:space-between}#ds-panel .on-sem span{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;font-weight:700;color:#7D8499}" +
    "#ds-panel .on-sem i{width:26px;height:26px;border-radius:50%;border:2px solid #2A3654;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:13px}" +
    "#ds-panel .on-sem .ok i{background:#F3A94E;border-color:#F3A94E;color:#241505}#ds-panel .on-sem .auj{color:#F6F1E7}#ds-panel .on-sem .auj i{border-color:#F3A94E}" +
    "#ds-panel .on-defi{display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,#1A1530,#111727)}" +
    /* « Inviter » discret (20 déc. 2026, Babacar) : un petit lien centré, sans cadre */
    "#ds-panel .on-ami{display:flex;align-items:center;justify-content:center;gap:8px;margin:12px auto 4px;min-height:44px;padding:8px 18px;border:1px solid #2F7D55;border-radius:999px;background:#0F2A1D;color:#8FCBA8;font-size:14px}" +
    "#ds-panel .on-plus{display:block;margin:4px auto 46px;min-height:40px;padding:6px 14px;border:0;background:none;color:#A69C86;font-size:13px;font-weight:600}#ds-panel .on-cartes.on-replie{display:none!important}#ds-panel .on-plus[aria-expanded=true]{margin-bottom:6px}#ds-panel .on-plus+.on-cartes{margin-bottom:46px}" +
    "#ds-panel .on-ami u{flex:none;width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#25D366;text-decoration:none}#ds-panel .on-ami u svg{width:13px;height:13px;fill:#fff}" +
    "#ds-panel .on-ami b{font-size:14px;font-weight:800}#ds-panel .on-ami em{display:none}#ds-panel .on-ami:active{opacity:.7}" +
    /* Haut de l'accueil allégé (20 déc. 2026, Babacar) : pastilles Pro et série plus petites et plus calmes */
    "body.on-tabs .ds-pill{gap:6px}body.on-tabs .ds-pill .ds-pro,body.on-tabs .ds-pill .ds-rang.ds-une{min-height:30px!important;padding:0 10px!important;font-size:12px!important}" +
    "body.on-tabs .ds-pill .ds-pro{background:rgba(225,105,63,.16)!important;color:#F3A94E!important;border-color:rgba(243,169,78,.55)!important}" +
    "body.on-vis #screen-dashboard{overflow-x:hidden!important;scrollbar-width:none}body.on-vis #screen-dashboard::-webkit-scrollbar{display:none;width:0;height:0}" +
    "#ds-panel .on-defi u{flex:none;width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:conic-gradient(from 210deg,#F3A94E,#E1693F,#C2418F,#5B6CF0,#2FB7A6,#F3A94E);text-decoration:none;font-size:19px}" +
    "#on-inst{position:fixed;top:calc(18px + env(safe-area-inset-top));right:14px;z-index:40;height:34px!important;min-height:0!important;line-height:34px;padding:0 14px;border-radius:999px;border:0;background:#25D366;color:#06210F;font:inherit;font-size:13px;font-weight:800;white-space:nowrap}" +
    "#ds-panel .on-inst{display:flex;align-items:center;gap:12px;width:100%;padding:12px 16px;border-radius:18px;border:1px solid #1F5C3A;background:#0F2419;color:#E6F7EC;font:inherit;text-align:left}" +
    "#ds-panel .on-inst u{flex:none;font-size:22px;text-decoration:none}#ds-panel .on-inst b{display:block;font-size:14px}#ds-panel .on-inst small{display:block;font-size:12px;color:#8FD3AA;font-weight:600;margin-top:1px}" +
    "#ds-panel .on-defi b{display:block;font-size:14.5px}#ds-panel .on-defi small{display:block;font-size:12.5px;color:#A69C86;margin-top:2px;font-weight:600}" +
    /* message de bienvenue, une seule fois */
    "#on-neuf{position:fixed;left:12px;right:12px;bottom:calc(" + H + " + 14px + env(safe-area-inset-bottom));z-index:61;display:flex;align-items:center;gap:12px;" +
    "padding:14px 14px 14px 16px;border-radius:16px;background:#F6F1E7;color:#141A2B;box-shadow:0 8px 24px rgba(0,0,0,.45);font-size:14px;font-weight:700;line-height:1.35}" +
    "#on-neuf span{flex:1 1 auto}#on-neuf button{flex:none;min-height:40px;padding:0 14px;border:0;border-radius:999px;background:#141A2B;color:#F6F1E7;font:inherit;font-size:13px;font-weight:800}" +
    "#on-neuf:after{content:'';position:absolute;bottom:-8px;left:50%;margin-left:-8px;border:8px solid transparent;border-bottom:0;border-top-color:#F6F1E7}" +
    "@media (max-height:719px){#on-inst{top:calc(8px + env(safe-area-inset-top))!important}#on-moi .dm-panel .dm-r{min-height:42px}#on-moi .dm-panel .dm-compte{padding:8px 16px}#on-moi .dm-panel .dm-pied{padding:6px 16px 8px}#on-moi .dm-panel .dm-l{padding:0}#on-moi{padding-top:calc(6px + env(safe-area-inset-top))}#on-moi h2{margin-bottom:6px!important}}" +
    "#on-moi h2{margin:0 16px 12px;font-size:22px;font-weight:800;color:#F6F1E7}" +
    "#on-moi .dm-panel{margin:0 12px;border:1px solid #1E2740;border-radius:18px;overflow:hidden;background:#111727}";

  var moiOuvert = false;

  function vis(el) {
    if (!el) return false;
    if (!el.getClientRects().length) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function ecranVisible(id) { var e = $(id); return !!(e && !e.classList.contains("hidden") && vis(e)); }
  function racineParcours(k) { var e = $("screen-" + k); if (!e || e.classList.contains("hidden")) return false; var d = e.querySelector(":scope > .dp"); return vis(d); }

  /* Quel onglet est à l'écran ? null = pas un écran de départ : la barre se cache. */
  function actuel() {
    var ia = $("ia-ov"); if (ia && getComputedStyle(ia).display !== "none") return null;
    if ($("dii-revwo")) return null;
    if (moiOuvert) return "moi";
    if (ecranVisible("screen-progress")) return "moi";
    if (ecranVisible("screen-dashboard")) return "apprendre";
    if (racineParcours("general") || racineParcours("wolof")) return "apprendre";
    if (racineParcours("business")) return "business";
    if (vis($("xh-hub")) && ecranVisible("screen-test-simulation")) return "examens";
    return null;
  }

  function appeler(nom) { try { if (typeof window[nom] === "function") window[nom](); } catch (e) { console.error(e); } }
  function fermerMoi() { moiOuvert = false; document.body.classList.remove("on-moi"); var m = $("on-moi"); if (m) m.classList.remove("on"); }
  function ouvrirMoi() {
    var m = $("on-moi");
    if (!m) { m = document.createElement("div"); m.id = "on-moi"; m.setAttribute("role", "region"); document.body.appendChild(m); }
    m.innerHTML = "<h2>" + (en() ? NOMS[9] : NOMS[8]) + '</h2><div class="dm-panel" id="on-moi-p"></div>';
    try { window.DiisooMenu.dessiner($("on-moi-p")); } catch (e) {}
    moiOuvert = true; document.body.classList.add("on-moi"); m.classList.add("on"); m.scrollTop = 0;
    maj();
  }
  function aller(id) {
    if (id === "ia") { try { window.DiisooIA.ouvrir(); } catch (e) {} return; }
    if (id === "moi") { ouvrirMoi(); return; }
    fermerMoi();
    if (id === "apprendre") { if (typeof window.changeScreen === "function") window.changeScreen("screen-dashboard"); }
    else if (id === "examens") appeler("startTestSimulation");
    else if (id === "business") appeler("openBusinessModule");
    else if (id === "revision") {
      if (en() && window.DiisooRevWo) { if (!window.DiisooRevWo.ouvrir()) { if (typeof window.changeScreen === "function") window.changeScreen("screen-dashboard"); } setTimeout(maj, 60); return; }
      appeler("openRevision");
      setTimeout(function () { if (!ecranVisible("screen-revision")) { if (typeof window.toast === "function") window.toast(en() ? NOMS[13] : NOMS[12]); if (typeof window.changeScreen === "function") window.changeScreen("screen-dashboard"); } maj(); }, 120);
    }
    setTimeout(maj, 60);
  }

  function dessinerBarre() {
    var b = $("on-bar");
    if (!b) {
      b = document.createElement("nav"); b.id = "on-bar"; b.setAttribute("aria-label", "Navigation");
      document.body.appendChild(b);
      b.addEventListener("click", function (ev) { var x = ev.target.closest("button[data-on]"); if (x) { x.classList.remove("on-pop"); void x.offsetWidth; x.classList.add("on-pop"); setTimeout(function () { x.classList.remove("on-pop"); }, 420); try { localStorage.setItem("diisoo_onglets_vu", "1"); } catch (e) {} aller(x.getAttribute("data-on")); } });
    }
    var lg = en() ? "en" : "fr";
    if (b.getAttribute("data-lg") === lg) return;
    b.setAttribute("data-lg", lg);
    b.innerHTML = liste().map(function (o) {
      var t = o[lg];
      return o.centre
        ? '<button type="button" class="on-c" data-on="' + o.id + '" aria-label="' + t + '"><u>' + o.i + "</u><span>" + t + "</span></button>"
        : '<button type="button" data-on="' + o.id + '">' + o.i + "<span>" + t + "</span></button>";
    }).join("");
  }

  /* La révision du jour entre dans le parcours (comme Duolingo) : une carte sous la leçon, seulement s'il y a des mots à revoir. */
  /* Révision et défi fusionnés (20 déc. 2026, Babacar) : une seule carte « Pratique du jour ». Révision d'abord s'il y a des mots à revoir. */
  function revisionDuJour() {
    var src = $("dii-auj") && $("dii-auj").querySelectorAll("button")[0];
    if (!src || src.hidden) return "";
    var sm = src.querySelector("small"), t = sm ? sm.textContent.trim() : "", n = /(\d+)/.exec(t);
    /* 24 déc. : « 27 à revoir » faisait peur ; une révision prend 6 mots au plus */
    return n ? Math.min(6, +n[1]) + " mot" + (+n[1] > 1 ? "s" : "") + " à revoir, 2 min" : "à faire";
  }
  function carteRevision() { var p = $("ds-panel"); var a = p && p.querySelector(".on-rev"); if (a) a.remove(); }

  /* Bienvenue, une seule fois : les élèves qui connaissaient l'ancien écran retrouvent leurs repères. */
  function bienvenue(o) {
    var vu; try { vu = localStorage.getItem("diisoo_onglets_vu"); } catch (e) { vu = "1"; }
    var b = $("on-neuf");
    /* 24 déc. : réservée aux anciens élèves (avant le 20 déc.) ; un nouvel arrivant n'a jamais connu l'ancienne présentation */
    if (!vu) { var pv = ""; try { pv = localStorage.getItem("diisoo_1re_visite") || ""; } catch (e) {} if (!pv || pv >= "2026-12-20" || localStorage.getItem("diisoo_entree2_nouveau") === "1") { try { localStorage.setItem("diisoo_onglets_vu", "1"); } catch (e) {} vu = "1"; } }
    if (vu || o !== "apprendre" || en()) { if (b && (vu || !o)) b.remove(); return; }
    if (b) return;
    var prise = dejaVue(); if (prise && prise !== "on-neuf") return;
    if (vis($("dtp")) || vis($("dpe"))) return;
    b = document.createElement("div"); b.id = "on-neuf"; b.setAttribute("role", "status");
    b.innerHTML = "<span>Nouveau : tout est maintenant en bas. Touche un onglet pour changer de partie.</span>";
    var ok = document.createElement("button"); ok.type = "button"; ok.textContent = "J'ai compris";
    ok.onclick = function () { try { localStorage.setItem("diisoo_onglets_vu", "1"); } catch (e) {} b.remove(); };
    b.appendChild(ok); document.body.appendChild(b);
  }

  /* Accueil : 2 cartes utiles sous les tuiles. Objectif du jour (exercices faits / objectif, semaine cochée) et défi du jour avec IA Diisoo. */
  var WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2A9.7 9.7 0 0 0 3.6 16.8L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3.9 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2.1.7 2.8.6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.1-.3z"/></svg>';
  var DEFIS = "Raconte ta journée en 3 phrases|Présente-toi comme à un entretien|Décris ce que tu as mangé aujourd'hui|Explique ton métier ou tes études|Dis ce que tu feras ce week-end|Négocie le prix d'un article au marché|Demande ton chemin pour aller à la gare".split("|");
  function cartesAccueil() {
    var p = $("ds-panel"); if (!p || en()) return;
    var g = p.querySelector(".ds-g"), go = p.querySelector(".ds-go"); if (!g || !go) return;
    var c = p.querySelector(".on-cartes");
    var fait = 0, but = 5;
    try { fait = getDailyGoal().done || 0; } catch (e) {}
    try { but = window.DiisooObjectif ? window.DiisooObjectif.cible() : (typeof DAILY_TARGET !== "undefined" ? DAILY_TARGET : 5); } catch (e) {}
    var log = {}; try { log = JSON.parse(localStorage.getItem("diisoo_daily_xp") || "{}") || {}; } catch (e) {}
    var stk = {}; try { stk = JSON.parse(localStorage.getItem("diisoo_streak") || "{}") || {}; } catch (e) {}
    var dansSerie = function (iso) { if (!stk.last || !stk.count) return false; var ecart = Math.round((Date.parse(stk.last) - Date.parse(iso)) / 864e5); return ecart >= 0 && ecart < stk.count; };
    var J = "L|M|M|J|V|S|D".split("|"), auj = new Date(), lundi = new Date(auj); lundi.setDate(auj.getDate() - ((auj.getDay() + 6) % 7));
    var sem = "", jIso = auj.toISOString().slice(0, 10);
    for (var i = 0; i < 7; i++) {
      var d = new Date(lundi); d.setDate(lundi.getDate() + i); var iso = d.toISOString().slice(0, 10);
      /* 24 déc. : même règle que la série (jours d'ouverture, diisoo_streak) pour les jours passés ; aujourd'hui coché seulement après un exercice */
      var ok = (log[iso] || 0) > 0 || (iso < jIso && dansSerie(iso));
      sem += '<span class="' + (ok ? "ok" : "") + (iso === jIso ? " auj" : "") + '"><i>' + (ok ? "✓" : "") + "</i>" + J[i] + "</span>";
    }
    var defi = DEFIS[Math.floor(auj.getTime() / 86400000) % DEFIS.length];
    var rev = revisionDuJour();
    var sig = fait + "|" + but + "|" + sem + "|" + defi + "|" + rev;
    if (c && c.getAttribute("data-sig") === sig && c.parentNode === p) { placer(p, c, g, go); return; }
    if (!c) {
      c = document.createElement("div"); c.className = "on-cartes";
      c.addEventListener("click", function (ev) {
        var df = ev.target.closest(".on-defi");
        if (df) {
          try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", "pratique_clic", df.getAttribute("data-mode") || ""); } catch (e) {} /* 24 déc. : clic jamais mesuré avant */
          if (df.getAttribute("data-mode") === "rev") { try { window.openRevision(); } catch (e) {} }
          else { try { window.DiisooIA.ouvrir(); } catch (e) {} }
          return;
        }
        if (ev.target.closest(".on-obj")) {
          var aObj = false; try { aObj = !!localStorage.getItem("diisoo_obj"); } catch (e) {}
          if (!aObj && window.DiisooObjectif) { try { window.DiisooObjectif.fiche(true); } catch (e) {} }
          else { var go = p.querySelector(".ds-go"); if (go) go.click(); }
        }
      });
    }
    if (c.parentNode !== p) p.appendChild(c);
    c.setAttribute("data-sig", sig);
    var pc = Math.max(0, Math.min(100, Math.round(fait / Math.max(1, but) * 100)));
    c.innerHTML =
      '<button type="button" class="on-obj"><div class="on-l1"><span>🎯 Objectif du jour</span><small>' + Math.min(fait, but) + " exercice" + (but > 1 ? "s" : "") + " sur " + but + "</small></div>" +
      '<div class="on-pb"><i style="width:' + pc + '%"></i></div><div class="on-sem">' + sem + "</div></button>" +
      '<button type="button" class="on-defi" data-mode="' + (rev ? "rev" : "ia") + '"><u>' + (rev ? "🔁" : "💬") + "</u><span><b>Pratique du jour</b><small></small></span></button>";
    c.querySelector(".on-defi small").textContent = rev ? "Révision : " + rev + ", puis un défi avec IA Diisoo." : "Défi avec IA Diisoo : " + defi.charAt(0).toLowerCase() + defi.slice(1) + ".";
    placer(p, c, g, go);
  }
  /* 24 déc. (Babacar : « l'accueil donne trop d'informations, le bouton partage ne se voit pas ») :
     mission du jour, leçon, tuiles, « Inviter un ami » visible sans défiler ; Objectif du jour et Pratique du jour repliés derrière « Plus ». */
  function plusOuvert() { try { return sessionStorage.getItem("diisoo_acc_plus") === "1"; } catch (e) { return false; } }
  function placer(p, c, g, go) {
    if (go && go.nextElementSibling !== g) go.insertAdjacentElement("afterend", g);
    /* « Inviter » en bas, sous les tuiles, dans l'espace libre (20 déc. 2026, choix de Babacar) : une bande fine, lien de parrainage existant */
    var a = p.querySelector(":scope > .on-ami");
    if (!a && typeof window.partagerDiisoo === "function") {
      a = document.createElement("button"); a.type = "button"; a.className = "on-ami"; a.setAttribute("aria-label", "Inviter un ami sur WhatsApp");
      a.innerHTML = "<u>" + WA + "</u><b>Inviter un ami</b>";
      a.onclick = function () { try { window.partagerDiisoo(); } catch (e) {} };
    }
    if (a && g.nextElementSibling !== a) g.insertAdjacentElement("afterend", a);
    var pl = p.querySelector(":scope > .on-plus");
    if (!pl) {
      pl = document.createElement("button"); pl.type = "button"; pl.className = "on-plus";
      pl.onclick = function () { var o = !plusOuvert(); try { sessionStorage.setItem("diisoo_acc_plus", o ? "1" : "0"); } catch (e) {} majPlus(p); try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", "accueil_plus", o ? "ouvre" : "ferme"); } catch (e) {} };
    }
    var avant = a || g;
    if (avant.nextElementSibling !== pl) avant.insertAdjacentElement("afterend", pl);
    if (pl.nextElementSibling !== c) pl.insertAdjacentElement("afterend", c);
    majPlus(p);
  }
  function majPlus(p) {
    var pl = p.querySelector(":scope > .on-plus"), c = p.querySelector(":scope > .on-cartes"); if (!pl || !c) return;
    var o = plusOuvert(), t = o ? "Moins ▴" : "Plus ▾ · Objectif, révision";
    if (pl.textContent !== t) pl.textContent = t;
    pl.setAttribute("aria-expanded", o ? "true" : "false");
    c.classList.toggle("on-replie", !o);
  }
  /* Installer : une petite pastille discrète en haut à droite de l'accueil (à côté du 🔊), seulement si l'appli n'est pas installée */
  function pastilleInstaller() {
    var d = $("screen-dashboard"), tete = d && d.firstElementChild; if (!tete) return;
    var ok = !!$("dii-installer"); try { if (localStorage.getItem("diisoo_app_installee") === "1") ok = false; } catch (e) {}
    var b = $("on-inst");
    if (!ok) { if (b) b.remove(); return; }
    if (b && b.parentNode === tete) return;
    b = b || document.createElement("button"); b.id = "on-inst"; b.type = "button"; b.textContent = "📲 Installer";
    /* 21 déc. : un toucher installe directement quand le téléphone le permet (sinon la page d'aide) */
    b.onclick = function () {
      try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", "installer_pastille", ""); } catch (e) {}
      if (window.DiisooInstallerApp && window.DiisooInstallerApp.lancer) window.DiisooInstallerApp.lancer("pastille"); else { var bi = $("dii-installer"); if (bi) bi.click(); }
    };
    var bw = $("burger-wrap"); if (bw && bw.parentNode === tete) tete.insertBefore(b, bw); else tete.appendChild(b);
  }

  function maj() {
    dessinerBarre();
    var o = actuel();
    document.body.classList.toggle("on-vis", !!o);
    /* Bande vide du haut (vue sur le téléphone de Babacar, 20 déc.) : sur un écran racine, le contenu commence en haut.
       Dans un groupe Business, la place reste pour le bouton « ← Retour ». Style en ligne : il passe devant toutes les feuilles. */
    try {
      var main = document.querySelector("[role=main]");
      if (main) {
        var dpRacine = (o === "apprendre" || o === "business") && !document.querySelector(".dp .dp-back");
        if (o && o !== "examens" && dpRacine && /\bdp-(general|wolof|business)\b/.test(document.body.className)) main.style.setProperty("padding-top", "14px", "important");
        else main.style.removeProperty("padding-top");
      }
    } catch (e) {}
    var b = $("on-bar");
    if (b) [].forEach.call(b.querySelectorAll("button[data-on]"), function (x) {
      if (x.getAttribute("data-on") === o) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current");
    });
    if (moiOuvert && o !== "moi") fermerMoi();
    try { carteRevision(); } catch (e) {}
    try { bienvenue(o); } catch (e) {}
    try { cartesAccueil(); } catch (e) {}
    try { pastilleInstaller(); } catch (e) {}
    /* pendant une leçon guidée ou un test oral, la leçon a sa propre sortie (✕ Arrêter) et parle déjà */
    try { document.body.classList.toggle("en-lecon", vis($("dsn")) || vis($("dii-fmt"))); } catch (e) {}
  }

  /* Une seule fenêtre automatique par ouverture de l'appli (20 déc. 2026, Babacar : « Fenêtres du 1er jour »).
     L'accueil d'un nouvel arrivant (#dtp puis #dpe) et l'aide « ouvrir dans le navigateur » (#dii-inapp) ne sont pas touchés.
     Parmi les autres (fin de 1re leçon, objectif, bilan de la semaine, installer, défi, rappel, « Nouveau : tout est en bas »),
     la première qui s'ouvre passe ; celles qui arrivent après, pendant la même ouverture, ne s'affichent pas. */
  var AUTO = ["dii-fin1", "dii-obj", "dii-recap", "dii-inst", "dii-defi", "on-neuf", "dii-inv"]; /* 24 déc. : l'invitation « 3 jours d'affilée » aussi (elle passait par-dessus une autre bulle) */
  function estAuto(n) {
    if (!n || n.nodeType !== 1) return "";
    if (n.id && AUTO.indexOf(n.id) >= 0) return n.id;
    if (n.querySelector && n.querySelector("#rp-oui")) return "rappel";
    return "";
  }
  function dejaVue() { try { return sessionStorage.getItem("diisoo_fen_unique") || ""; } catch (e) { return ""; } }
  function surveillerFenetres() {
    /* une seule sortie dans la fiche d'un examen : « Retour » en haut suffit */
    setInterval(function () {
      var ov = document.getElementById("ie-ov"); if (!ov || ov.offsetParent === null && getComputedStyle(ov).display === "none") return;
      var bs = ov.querySelectorAll("button"), haut = false, i;
      for (i = 0; i < bs.length; i++) if (/^\s*←\s*Retour\s*$/.test(bs[i].textContent)) haut = true;
      if (!haut) return;
      for (i = 0; i < bs.length; i++) if (/Tous les examens/.test(bs[i].textContent)) bs[i].style.display = "none";
    }, 400);
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        [].forEach.call(m.addedNodes, function (n) {
          var id = estAuto(n); if (!id) return;
          /* pendant l'accueil d'un nouvel arrivant, rien d'autre */
          var accueil = vis($("dtp")) || vis($("dpe"));
          var prise = dejaVue();
          /* la question de fin de 1re leçon (heure du rappel) passe toujours si rien d'autre n'est ouvert : elle arrive au bon moment */
          var prio = id === "dii-fin1" || id === "dii-obj";
          if (prio && vis($("on-neuf"))) { var nf = $("on-neuf"); nf.remove(); if (prise === "on-neuf") prise = ""; }
          var autreOuverte = AUTO.some(function (x) { return x !== id && vis($(x)); });
          var prioritaire = prio && !autreOuverte;
          if (accueil || (prise && prise !== id && !prioritaire)) {
            n.remove();
            try { var l = JSON.parse(sessionStorage.getItem("diisoo_fen_retenues") || "[]"); l.push(id); sessionStorage.setItem("diisoo_fen_retenues", JSON.stringify(l.slice(-10))); } catch (e) {}
            return;
          }
          try { sessionStorage.setItem("diisoo_fen_unique", id); } catch (e) {}
        });
      });
    }).observe(document.body, { childList: true });
    /* le message « Il te reste N exercices » fait doublon avec la carte Objectif du jour */
    if (typeof window.toast === "function" && !window.toast.__on) {
      var t0 = window.toast;
      window.toast = function (msg) { if (/^🎯 Il te reste/.test(String(msg || "")) && document.body.classList.contains("on-tabs")) return; if (/^Aucun mot à réviser/.test(String(msg || "")) && document.body.classList.contains("on-tabs")) return; return t0.apply(this, arguments); };
      window.toast.__on = true;
    }
  }

  function monter() {
    if (!$("on-css")) { var st = document.createElement("style"); st.id = "on-css"; st.textContent = CSS; document.head.appendChild(st); }
    document.body.classList.add("on-tabs");
    try { surveillerFenetres(); } catch (e) {}
    maj();
    setInterval(maj, 400);
    document.addEventListener("click", function () { setTimeout(maj, 80); }, true);
  }
  (function () {
    function micBtn(t) { var b = t && t.closest ? t.closest("button") : null; return b && /🎤|Maintiens|Hold to/.test(b.textContent || "") && !b.closest("#on-bar") ? b : null; }
    document.addEventListener("pointerdown", function (ev) { var b = micBtn(ev.target); if (b) b.classList.add("dii-micp"); }, true);
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { document.addEventListener(n, function (ev) { var b = micBtn(ev.target); if (b) b.classList.remove("dii-micp"); [].forEach.call(document.querySelectorAll(".dii-micp"), function (x) { if (n !== "pointerleave") x.classList.remove("dii-micp"); }); }, true); });
  })();
  window.DiisooOnglets = { ouvrirMoi: ouvrirMoi, fermerMoi: fermerMoi, aller: aller, actuel: actuel };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", monter); else monter();
})();
