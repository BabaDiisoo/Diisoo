/* diisoo-menu.js v2 (le même contenu sert aussi la page « Moi » des onglets) : menu ☰ professionnel (validé par Babacar le 20 déc. 2026 : « Éliminer tout ce qui est inutile »).
 * En haut : une carte compte (nom, état, Se connecter ou Se déconnecter).
 * Une seule liste de 6 lignes, icônes fines au même style : Ma progression, Diisoo Pro, Paramètres, Aide et contact, Partager Diisoo, À propos.
 * Paramètres et Aide et contact s'ouvrent dans le menu. Retirés : « Dis-moi » (doublon d'IA Diisoo) et « ABC Leaders ».
 * Les anciens boutons restent dans la page, cachés : ce menu appelle les mêmes fonctions (openProgress, openPremium, menuConnexion…).
 * Interrupteur : ?menu=0 (pour la session). */
(function () {
  "use strict";
  if (window.DiisooMenu) return;
  try {
    var q = new URLSearchParams(location.search).get("menu");
    if (q === "0") sessionStorage.setItem("diisoo_menu", "0");
    if (q === "1") sessionStorage.removeItem("diisoo_menu");
    if (sessionStorage.getItem("diisoo_menu") === "0") return;
  } catch (e) {}

  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ic(d) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; }
  var I = {
    progres: ic('<path d="M4 19V5"/><path d="M4 19h16"/><path d="M8 15l3-4 3 2 5-6"/>'),
    pro: ic('<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>'),
    reglages: ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    aide: ic('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7"/><path d="M12 17h.01"/>'),
    partager: ic('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>'),
    info: ic('<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5h.01"/>'),
    rang: ic('<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 6h3a3 3 0 0 1-3 4M7 6H4a3 3 0 0 0 3 4"/>'),
    fautes: ic('<path d="M4 4h12l4 4v12H4z"/><path d="M8 12l2.5 2.5L16 9"/>'),
    chev: ic('<path d="M9 6l6 6-6 6"/>'),
    bas: ic('<path d="M6 9l6 6 6-6"/>')
  };

  var CSS =
    "#burger-menu.dm-on>:not(.dm-panel){display:none!important}" +
    "#burger-menu.dm-on{position:fixed!important;top:calc(58px + env(safe-area-inset-top))!important;right:12px!important;left:auto!important;margin:0!important;width:min(18rem,calc(100vw - 24px))!important;max-width:none!important;padding:0!important;border-radius:18px!important;max-height:calc(100vh - 90px);overflow-y:auto!important}" +
    ".dm-panel{display:flex;flex-direction:column;font-family:inherit}" +
    ".dm-panel .dm-compte{display:flex;align-items:center;gap:12px;padding:14px 16px;background:#0B0F1C;border-bottom:1px solid #1E2740}" +
    ".dm-panel .dm-av{flex:none;width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#F3A94E,#E1693F);color:#1A1204;font-weight:800;font-size:16px}" +
    ".dm-panel .dm-id{flex:1 1 auto;min-width:0}.dm-panel .dm-id b{display:block;font-size:15px;color:#F6F1E7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".dm-panel .dm-id small{display:block;font-size:12px;color:#8C8064;margin-top:1px}" +
    ".dm-panel .dm-cx{flex:none;min-height:36px;padding:0 12px;border-radius:999px;border:1px solid #3FAE74;background:#10251A;color:#7FD9A8;font-size:12.5px;font-weight:800}" +
    ".dm-panel .dm-cx.out{border-color:#25304F;background:none;color:#A69C86}" +
    ".dm-panel .dm-l{list-style:none;margin:0;padding:6px 0}" +
    ".dm-panel .dm-r{display:flex;align-items:center;gap:14px;width:100%;min-height:50px;padding:0 16px;border:0;background:none;color:#E9E4D8;font-size:14.5px;font-weight:600;text-align:left;text-decoration:none}" +
    ".dm-panel .dm-r:active,.dm-panel .dm-r:hover{background:#1A2236}" +
    ".dm-panel .dm-r>svg:first-child{color:#A69C86;flex:none}.dm-panel .dm-r span{flex:1 1 auto}.dm-panel .dm-r>svg:last-child{color:#5B6480;flex:none}" +
    ".dm-panel .dm-r em{font-style:normal;font-size:11px;font-weight:800;color:#1A1204;background:#F3A94E;border-radius:999px;padding:2px 8px}" +
    ".dm-panel .dm-sous{padding:2px 16px 10px 50px;display:flex;flex-direction:column;gap:10px}" +
    ".dm-panel .dm-lab{font-size:12px;font-weight:700;color:#8C8064;margin:2px 0 -4px}" +
    ".dm-panel .dm-seg{display:flex;gap:4px;background:#0B0F1C;border:1px solid #1E2740;border-radius:12px;padding:3px}" +
    ".dm-panel .dm-seg button{flex:1;min-height:40px;border:0;border-radius:9px;background:none;color:#A69C86;font-size:13px;font-weight:700}" +
    ".dm-panel .dm-lgtop{margin:10px 0 4px}.dm-panel .dm-lgtop button{min-height:44px;font-size:14px}" +
    ".dm-panel .dm-seg button[aria-pressed=true]{background:#2A1A12;color:#F6F1E7;box-shadow:inset 0 0 0 1px #E1693F}" +
    ".dm-panel .dm-lien{display:flex;align-items:center;min-height:44px;border:0;background:none;color:#C9BFA8;font-size:14px;font-weight:600;text-align:left;text-decoration:none;padding:0}" +
    ".dm-panel .dm-pied{padding:10px 16px 14px;border-top:1px solid #1E2740;font-size:11.5px;color:#5B6480}";

  var ouvert = { reglages: false, aide: false };

  function connecte() { try { return !!(window.Diisoo && window.Diisoo.etat().connecte); } catch (e) { return false; } }
  function nom() { try { var p = getProfile(); if (p && p.first_name) return p.first_name + (p.last_name ? " " + p.last_name : ""); } catch (e) {} return "Invité"; }
  function langue() { return document.documentElement.getAttribute("data-lang") === "en" ? "en" : "fr"; }
  var TXT_FR = "Connecté · progression gardée|Non connecté|Sortir|Se connecter|Ma progression|Classement de la semaine|Mes fautes|dès 2 500 F|Paramètres|Langue|Taille du texte|Normal|Grand|Très grand|Aide vocale en wolof|Aide et contact|Comment ça marche|Donner mon avis|Contacter ABC-GLOBAL (WhatsApp)|Partager Diisoo|À propos".split("|"), TXT_EN = "Signed in · progress saved|Not signed in|Sign out|Sign in|My progress|Weekly leaderboard|My mistakes|from 2 500 F|Settings|Language|Text size|Normal|Large|Very large|Wolof voice help|Help and contact|How it works|Give feedback|Contact ABC-GLOBAL (WhatsApp)|Share Diisoo|About".split("|");
  function T(fr) { if (langue() !== "en") return fr; var i = TXT_FR.indexOf(fr); return i < 0 ? fr : TXT_EN[i]; }
  function taille() { try { return localStorage.getItem("diisoo_taille_texte") || "1"; } catch (e) { return "1"; } }
  function fermerMenu() { try { if (window.DiisooOnglets) window.DiisooOnglets.fermerMoi(); } catch (e) {}
    try { if (!$("burger-menu").classList.contains("hidden")) window.__dmToggle(); } catch (e) {} }
  function appel(nomFn) { fermerMenu(); try { if (typeof window[nomFn] === "function") window[nomFn](); } catch (e) {} }

  var page = null;
  function dessiner(cible) {
    if (cible) page = cible;
    if (page && document.body.contains(page)) remplir(page, true);
    var m = $("burger-menu"); if (!m) return;
    m.classList.add("dm-on");
    var p = $("dm-panel");
    if (!p) { p = document.createElement("div"); p.id = "dm-panel"; p.className = "dm-panel"; m.appendChild(p); }
    remplir(p, false);
  }
  function remplir(p, moi) {
    var cx = connecte(), n = nom(), lg = langue(), t = taille();
    var html =
      '<div class="dm-compte"><div class="dm-av">' + esc(n.charAt(0).toUpperCase()) + '</div>' +
      '<div class="dm-id"><b>' + esc(n) + '</b><small>' + (cx ? T("Connecté · progression gardée") : T("Non connecté")) + '</small></div>' +
      (cx ? '<button type="button" class="dm-cx out" data-dm="deconnexion">' + T("Sortir") + '</button>' : '<button type="button" class="dm-cx" data-dm="connexion">' + T("Se connecter") + '</button>') + '</div>' +
      /* 20 déc. : la langue, en vue en haut de Moi (elle était cachée dans Paramètres) */
      '<div class="dm-seg dm-lgtop" role="group" aria-label="' + T("Langue") + '"><button type="button" data-dm="lang-fr" aria-pressed="' + (lg === "fr") + '">🇫🇷 Français</button><button type="button" data-dm="lang-en" aria-pressed="' + (lg === "en") + '">🇬🇧 English</button></div>' +
      '<div class="dm-l" role="none">' +
      ligne("progres", T("Ma progression"), "progres") +
      (moi ? ligne("rang", T("Classement de la semaine"), "rang") : "") +
      (moi && window.DiisooExamensSenegal && window.DiisooExamensSenegal.ouvrirFautes ? ligne("fautes", T("Mes fautes"), "fautes") : "") +
      ligne("pro", "Diisoo Pro", "pro", T("dès 2 500 F")) +
      '<button type="button" role="menuitem" class="dm-r" data-dm="reglages" aria-expanded="' + ouvert.reglages + '">' + I.reglages + '<span>' + T("Paramètres") + '</span>' + (ouvert.reglages ? I.bas : I.chev) + '</button>' +
      (ouvert.reglages ?
        '<div class="dm-sous"><p class="dm-lab">' + T("Taille du texte") + '</p><div class="dm-seg">' +
          [["1", T("Normal")], ["1.12", T("Grand")], ["1.2", T("Très grand")]].map(function (x) { return '<button type="button" data-dm="taille" data-v="' + x[0] + '" aria-pressed="' + (t === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>" +
          '<button type="button" class="dm-lien" data-dm="aide-wolof">' + T("Aide vocale en wolof") + '</button></div>' : "") +
      '<button type="button" role="menuitem" class="dm-r" data-dm="aide" aria-expanded="' + ouvert.aide + '">' + I.aide + '<span>' + T("Aide et contact") + '</span>' + (ouvert.aide ? I.bas : I.chev) + '</button>' +
      (ouvert.aide ?
        '<div class="dm-sous"><button type="button" class="dm-lien" data-dm="tuto">' + T("Comment ça marche") + '</button>' +
          '<button type="button" class="dm-lien" data-dm="avis">' + T("Donner mon avis") + '</button>' +
          '<a class="dm-lien" href="https://wa.me/221768426961?text=Bonjour%20Diisoo%2C%20je%20suis%20int%C3%A9ress%C3%A9%20par%20vos%20services." target="_blank" rel="noopener">' + T("Contacter ABC-GLOBAL (WhatsApp)") + '</a></div>' : "") +
      ligne("partager", T("Partager Diisoo"), "partager") +
      '<a role="menuitem" class="dm-r" href="' + (lg === "en" ? "/about" : "/a-propos") + '">' + I.info + "<span>" + T("À propos") + "</span>" + I.chev + "</a>" +
      "</div>" +
      '<div class="dm-pied">Diisoo · ABC-GLOBAL, Thiès</div>';
    p.innerHTML = html;
  }
  function ligne(icone, texte, action, badge) {
    return '<button type="button" role="menuitem" class="dm-r" data-dm="' + action + '">' + I[icone] + "<span>" + esc(texte) + "</span>" + (badge ? "<em>" + esc(badge) + "</em>" : I.chev) + "</button>";
  }

  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest(".dm-panel [data-dm]") : null; if (!b) return;
    var a = b.getAttribute("data-dm");
    ev.stopPropagation();
    if (a === "progres") appel("openProgress");
    else if (a === "pro") appel("openPremium");
    else if (a === "rang") { fermerMenu(); try { window.DiisooLigue.ouvrir(); } catch (e) {} }
    else if (a === "fautes") {
      /* 25 déc. 2026 : ouvert depuis Moi, « ← Retour » revient à Moi (avant : l'écran du dessous, souvent Apprendre). ?progfix=0 coupe. */
      var depuisMoi = false; try { depuisMoi = !!(window.DiisooOnglets && window.DiisooOnglets.actuel() === "moi"); } catch (e) {}
      fermerMenu();
      try { window.DiisooExamensSenegal.ouvrirFautes(depuisMoi ? function () { try { window.DiisooOnglets.ouvrirMoi(); } catch (e) {} } : undefined); } catch (e) {}
    }
    else if (a === "partager") appel("partagerDiisoo");
    else if (a === "tuto") appel("showTutorial");
    else if (a === "avis") appel("openFeedback");
    else if (a === "connexion") { fermerMenu(); try { if (typeof window.connexionGoogle === "function") window.connexionGoogle(); else window.menuConnexion(); } catch (e) {} }  /* la connexion par code e-mail est coupée : Google est la seule connexion active */
    else if (a === "deconnexion") appel("menuDeconnexion");
    else if (a === "reglages" || a === "aide") { ouvert[a] = !ouvert[a]; dessiner(); }
    else if (a === "lang-fr" || a === "lang-en") {
      var cible = a === "lang-en" ? "EN" : "FR", g = $("dii-lang-dash") || $("dii-lang-onb");
      var x = g && [].filter.call(g.querySelectorAll("button"), function (y) { return y.textContent.trim() === cible; })[0];
      if (x) { fermerMenu(); x.click(); }
    }
    else if (a === "taille") {
      var v = b.getAttribute("data-v"), row = $("dacc-row");
      var y = row && [].filter.call(row.querySelectorAll("button"), function (z) { return z.dataset.v === v; })[0];
      if (y) y.click(); else { try { localStorage.setItem("diisoo_taille_texte", v); document.documentElement.setAttribute("data-dacc", v); } catch (e) {} }
      dessiner();
    }
    else if (a === "aide-wolof") { fermerMenu(); var w = $("dii-aide-wolof"); if (w) w.click(); }
  }, true);

  function brancher() {
    if (window.__dmToggle || typeof window.toggleBurgerMenu !== "function") return false;
    var orig = window.toggleBurgerMenu;
    window.__dmToggle = orig;
    window.toggleBurgerMenu = function () { var r = orig.apply(this, arguments); try { dessiner(); } catch (e) {} return r; };
    var st = document.createElement("style"); st.id = "dm-css"; st.textContent = CSS; document.head.appendChild(st);
    dessiner();
    return true;
  }
  if (!brancher()) { var n = 0, t = setInterval(function () { if (brancher() || ++n > 40) clearInterval(t); }, 250); }
  window.DiisooMenu = { dessiner: dessiner };
})();
