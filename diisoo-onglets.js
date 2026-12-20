/* diisoo-onglets.js v2 (bienvenue une fois, 🔊 wolof visible sur Apprendre) : barre d'onglets en bas, sur le modèle d'ELSA Speak et de Duolingo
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
  var NOMS = "Apprendre|Learn|Examens|Exams|IA Diisoo|Diisoo AI|Business|Business|Moi|Me".split("|");
  var ONGLETS = [
    { id: "apprendre", fr: NOMS[0], en: NOMS[1], i: ic('<path d="M4 6.5C6.5 5 9.5 5 12 6.5V19c-2.5-1.5-5.5-1.5-8 0z"/><path d="M20 6.5C17.5 5 14.5 5 12 6.5V19c2.5-1.5 5.5-1.5 8 0z"/>') },
    { id: "examens", fr: NOMS[2], en: NOMS[3], i: ic('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 13l2 2 3.5-4"/>') },
    { id: "ia", fr: NOMS[4], en: NOMS[5], centre: true, i: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 18l1.5-3.5A7 7 0 1 1 9 17.5z"/><path d="M9.5 10.5h.01M12.5 10.5h.01M15.5 10.5h.01"/></svg>' },
    { id: "business", fr: NOMS[6], en: NOMS[7], i: ic('<rect x="3.5" y="7" width="17" height="12" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><path d="M3.5 12.5h17"/>') },
    { id: "moi", fr: NOMS[8], en: NOMS[9], i: ic('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>') }
  ];

  var H = "64px";
  var CSS =
    "#on-bar{position:fixed;left:0;right:0;bottom:0;z-index:60;display:none;align-items:flex-end;justify-content:space-around;" +
    "height:calc(" + H + " + env(safe-area-inset-bottom));padding:0 4px env(safe-area-inset-bottom);background:rgba(11,15,28,.97);" +
    "border-top:1px solid #1E2740;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}" +
    "body.on-vis #on-bar{display:flex}" +
    "#on-bar button{flex:1 1 0;min-width:0;height:" + H + ";display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;" +
    "border:0;background:none;color:#7D8499;font:inherit;font-size:11px;font-weight:700;letter-spacing:.1px;-webkit-tap-highlight-color:transparent}" +
    "#on-bar button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}" +
    "#on-bar button[aria-current=page]{color:#F3A94E}" +
    "#on-bar button[aria-current=page] svg{stroke-width:2.3}" +
    "#on-bar button.on-c{justify-content:flex-end;padding-bottom:11px}" +
    "#on-bar button.on-c u{display:flex;align-items:center;justify-content:center;width:54px;height:54px;margin-top:-30px;border-radius:50%;" +
    "background:conic-gradient(from 210deg,#F3A94E,#E1693F,#C2418F,#5B6CF0,#2FB7A6,#F3A94E);box-shadow:0 4px 14px rgba(0,0,0,.45);" +
    "border:3px solid #0B0F1C;text-decoration:none}" +
    "#on-bar button.on-c span{color:#C9BFA8}" +
    "body.on-vis #xh-hub,body.on-vis .dp{padding-bottom:calc(" + H + " + 16px + env(safe-area-inset-bottom))}" +
    "body.on-tabs #burger-wrap,body.on-tabs #ia-btn,body.on-vis #dnav-back{display:none!important}" +
    "body.on-moi #on-bar{z-index:9001}body.on-moi #dii-aide-wolof,body.on-moi #dii-aide-bulle{display:none!important}" +
    "body.on-vis #dii-installer{bottom:calc(" + H + " + 12px + env(safe-area-inset-bottom))!important}" +
    "body.on-tabs #ds-panel [data-a=bz],body.on-tabs #ds-panel [data-a=ex]{display:none!important}" +
    "body.on-tabs #ds-panel .ds-g.ds-g-net{grid-auto-rows:104px!important}" +
    "#ds-panel .on-rev{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:56px;padding:10px 16px;" +
    "border-radius:16px;border:1px solid #2A3654;background:#121A2C;color:#F6F1E7;font:inherit;font-size:14.5px;font-weight:800;text-align:left}" +
    "#ds-panel .on-rev small{font-size:12px;font-weight:600;color:#A69C86;text-align:right}" +
    "#on-moi{position:fixed;left:0;right:0;top:0;bottom:calc(" + H + " + env(safe-area-inset-bottom));z-index:9000;display:none;overflow-y:auto;" +
    "background:#0B0F1C;padding:calc(14px + env(safe-area-inset-top)) 0 18px}" +
    "#on-moi.on{display:block}" +
    /* l'aide vocale en wolof reste visible sur Apprendre (pour ceux qui lisent mal) ; la bulle de texte, non */
    "body.on-tabs:has(#screen-dashboard:not(.hidden)) #dii-aide-wolof{display:flex!important}" +
    /* message de bienvenue, une seule fois */
    "#on-neuf{position:fixed;left:12px;right:12px;bottom:calc(" + H + " + 14px + env(safe-area-inset-bottom));z-index:61;display:flex;align-items:center;gap:12px;" +
    "padding:14px 14px 14px 16px;border-radius:16px;background:#F6F1E7;color:#141A2B;box-shadow:0 8px 24px rgba(0,0,0,.45);font-size:14px;font-weight:700;line-height:1.35}" +
    "#on-neuf span{flex:1 1 auto}#on-neuf button{flex:none;min-height:40px;padding:0 14px;border:0;border-radius:999px;background:#141A2B;color:#F6F1E7;font:inherit;font-size:13px;font-weight:800}" +
    "#on-neuf:after{content:'';position:absolute;bottom:-8px;left:50%;margin-left:-8px;border:8px solid transparent;border-bottom:0;border-top-color:#F6F1E7}" +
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
    setTimeout(maj, 60);
  }

  function dessinerBarre() {
    var b = $("on-bar");
    if (!b) {
      b = document.createElement("nav"); b.id = "on-bar"; b.setAttribute("aria-label", "Navigation");
      document.body.appendChild(b);
      b.addEventListener("click", function (ev) { var x = ev.target.closest("button[data-on]"); if (x) { try { localStorage.setItem("diisoo_onglets_vu", "1"); } catch (e) {} aller(x.getAttribute("data-on")); } });
    }
    var lg = en() ? "en" : "fr";
    if (b.getAttribute("data-lg") === lg) return;
    b.setAttribute("data-lg", lg);
    b.innerHTML = ONGLETS.map(function (o) {
      var t = o[lg];
      return o.centre
        ? '<button type="button" class="on-c" data-on="' + o.id + '" aria-label="' + t + '"><u>' + o.i + "</u><span>" + t + "</span></button>"
        : '<button type="button" data-on="' + o.id + '">' + o.i + "<span>" + t + "</span></button>";
    }).join("");
  }

  /* La révision du jour entre dans le parcours (comme Duolingo) : une carte sous la leçon, seulement s'il y a des mots à revoir. */
  function carteRevision() {
    var p = $("ds-panel"); if (!p || en()) return;
    var src = $("dii-auj") && $("dii-auj").querySelectorAll("button")[0];
    var a = p.querySelector(".on-rev");
    if (!src || src.hidden) { if (a) a.remove(); return; }
    var sm = src.querySelector("small"), txt = sm ? sm.textContent.trim() : "";
    if (!a) {
      var go = p.querySelector(".ds-go"); if (!go) return;
      a = document.createElement("button"); a.type = "button"; a.className = "on-rev"; a.setAttribute("data-a", "rev");
      go.insertAdjacentElement("afterend", a);
    }
    var h = "<span>🔁 Révision du jour</span><small></small>";
    if (a.getAttribute("data-t") !== txt) { a.innerHTML = h; a.querySelector("small").textContent = txt; a.setAttribute("data-t", txt); }
  }

  /* Bienvenue, une seule fois : les élèves qui connaissaient l'ancien écran retrouvent leurs repères. */
  function bienvenue(o) {
    var vu; try { vu = localStorage.getItem("diisoo_onglets_vu"); } catch (e) { vu = "1"; }
    var b = $("on-neuf");
    if (vu || o !== "apprendre" || en()) { if (b && (vu || !o)) b.remove(); return; }
    if (b) return;
    b = document.createElement("div"); b.id = "on-neuf"; b.setAttribute("role", "status");
    b.innerHTML = "<span>Nouveau : tout est maintenant en bas. Touche un onglet pour changer de partie.</span>";
    var ok = document.createElement("button"); ok.type = "button"; ok.textContent = "J'ai compris";
    ok.onclick = function () { try { localStorage.setItem("diisoo_onglets_vu", "1"); } catch (e) {} b.remove(); };
    b.appendChild(ok); document.body.appendChild(b);
  }

  function maj() {
    dessinerBarre();
    var o = actuel();
    document.body.classList.toggle("on-vis", !!o);
    var b = $("on-bar");
    if (b) [].forEach.call(b.querySelectorAll("button[data-on]"), function (x) {
      if (x.getAttribute("data-on") === o) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current");
    });
    if (moiOuvert && o !== "moi") fermerMoi();
    try { carteRevision(); } catch (e) {}
    try { bienvenue(o); } catch (e) {}
  }

  function monter() {
    if (!$("on-css")) { var st = document.createElement("style"); st.id = "on-css"; st.textContent = CSS; document.head.appendChild(st); }
    document.body.classList.add("on-tabs");
    maj();
    setInterval(maj, 400);
    document.addEventListener("click", function () { setTimeout(maj, 80); }, true);
  }
  window.DiisooOnglets = { ouvrirMoi: ouvrirMoi, fermerMoi: fermerMoi, aller: aller, actuel: actuel };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", monter); else monter();
})();
