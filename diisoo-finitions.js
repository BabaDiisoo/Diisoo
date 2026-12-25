/* diisoo-finitions.js v3 (25 déc. 2026) : finitions de qualité, sans rien changer au contenu, aux prix ni aux parcours.
 * Corrige ce qui saute ou se chevauche :
 *  1. Accueil : la pastille « 📲 Installer » reste dans l'en-tête (elle ne flotte plus par-dessus le texte quand on défile, ni au bord de l'écran sur ordinateur).
 *  2. Retour à l'accueil : l'ancien accueil ne clignote plus pendant une seconde avant le nouveau.
 *  3. Arrivée de « Ta mission du jour » au démarrage : elle glisse en douceur au lieu de faire sauter tout l'écran.
 *  4. Business : le bouton « ← Retour » d'un groupe est au même endroit que sur la liste (il ne saute plus et ne flotte plus par-dessus les secteurs).
 *  5. « ← Revenir » d'une leçon ouverte depuis la liste Anglais, Wolof ou Business ramène à cette liste (et non à l'accueil).
 *  6. Leçon d'Anglais : le bouton principal s'appelle tout de suite « Commencer ma leçon » (plus de clignotement « Séance guidée »),
 *     le titre du thème est court (« 📚 Famille ▾ ») comme dans Business.
 *  7. Examens (IELTS, TOEFL, TOEIC, Duolingo, Cambridge, PTE) : « ← Retour » à gauche, comme partout ailleurs.
 *  8. Ordinateur : la barre du bas et la page « Moi » restent centrées au lieu de s'étirer sur tout l'écran.
 *  9. « Ma progression » ouverte depuis « Moi » : « Fermer » ramène à « Moi ».
 * 10. Premier chargement : l'ancien accueil ne s'affiche plus 1 à 2 s avant le nouveau.
 * 11. « 📲 Installer » collé au bord droit de l'en-tête.
 * Fichier autonome : aucun autre fichier n'est modifié.
 * Interrupteur : ?finitions=1 allume (gardé sur ce téléphone), ?finitions=0 éteint. Allumé pour tous depuis le 25 déc. 2026 (oui de Babacar). */
(function () {
  "use strict";
  if (window.__finitions) return; window.__finitions = true;

  var CLE = "diisoo_finitions", PAR_DEFAUT = "1";
  try {
    var m = /[?&]finitions=([01])/.exec(location.search);
    if (m) localStorage.setItem(CLE, m[1]);
    if ((localStorage.getItem(CLE) || PAR_DEFAUT) !== "1") return;
  } catch (e) { if (PAR_DEFAUT !== "1") return; }
  document.documentElement.classList.add("dii-fi");
  /* 10 et 11 (25 déc. matin) : interrupteur à part tant que Babacar n'a pas validé : ?finitions2=1 allume, ?finitions2=0 éteint */
  var CLE2 = "diisoo_finitions2", PAR_DEFAUT2 = "0", fi2 = PAR_DEFAUT2 === "1";
  try {
    var m2 = /[?&]finitions2=([01])/.exec(location.search);
    if (m2) localStorage.setItem(CLE2, m2[1]);
    fi2 = (localStorage.getItem(CLE2) || PAR_DEFAUT2) === "1";
  } catch (e) {}
  /* 10. Premier chargement : l'ancien accueil reste caché tant que le nouveau se prépare (4 s au plus, puis on montre ce qui est là) */
  if (fi2 && !/[?&]salon=0/.test(location.search)) {
    document.documentElement.classList.add("fi-attente");
    var finAttente = function () { document.documentElement.classList.remove("fi-attente"); };
    setTimeout(finAttente, 4000);
    var guetAttente = setInterval(function () { if (document.getElementById("ds-panel")) { clearInterval(guetAttente); finAttente(); } }, 50);
    setTimeout(function () { clearInterval(guetAttente); }, 4100);
  }
  if (fi2) document.documentElement.classList.add("dii-fi2");

  function $(id) { return document.getElementById(id); }
  function en() { return document.documentElement.getAttribute("data-lang") === "en"; }
  function vis(el) { if (!el || !el.getClientRects().length) return false; var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
  function ecran(id) { var e = $(id); return !!(e && !e.classList.contains("hidden") && vis(e)); }

  /* ---------------- styles ---------------- */
  var D = "body.on-tabs:has(#screen-dashboard>#ds-panel)";
  var css =
    /* 1. Installer : dans l'en-tête, aligné à droite du logo */
    "html.dii-fi #on-inst{position:static!important;top:auto!important;right:auto!important;margin-left:auto;margin-right:0!important;order:99;flex:none;align-self:center;height:30px!important;line-height:30px}" +
    /* 10. Ancien accueil invisible pendant la préparation du nouveau (au premier chargement) */
    "html.fi-attente #screen-dashboard:not(:has(>#ds-panel))>*:not(:first-child){visibility:hidden!important}" +
    "html.fi-attente #screen-dashboard:not(:has(>#ds-panel))>div:first-child>#welcome-tag{visibility:hidden!important}" +
    /* 11. Installer collé au bord droit de l'en-tête : la marge de 54 px gardée pour un ancien bouton (menu ☰, caché avec les onglets) est retirée */
    "html.dii-fi2 body.on-tabs #screen-dashboard>div:first-child{padding-right:0!important}" +
    /* 2. Ancien accueil masqué dès que le nouveau existe (sans attendre le prochain dessin, jusqu'à 0,9 s) */
    D + " #screen-dashboard>*:not(.ds-keep):not(.ds){display:none!important}" +
    D + " #screen-dashboard{justify-content:flex-start!important;margin:0!important;padding-top:.25rem!important;gap:0!important}" +
    D + " #screen-dashboard:not(.hidden)>div.ds{order:0!important;margin-top:6px!important;padding:0 0 46px!important;flex:1 1 auto!important;min-height:0!important}" +
    D + " #screen-dashboard:not(.hidden){flex:1 1 auto!important;min-height:calc(100dvh - 150px)!important}" +
    /* 3. Mission du jour : arrivée douce au démarrage */
    "#dmj.fi-arrive{animation:fi-dmj .32s ease-out both;overflow:hidden}" +
    "@keyframes fi-dmj{from{opacity:0;max-height:0;padding-top:0;padding-bottom:0;margin-bottom:0}to{opacity:1;max-height:300px}}" +
    /* 4. « ← Retour » des listes : même place que dans un groupe Business (en haut à gauche), le titre ne bouge plus */
    /* (le « ← Retour » d'un groupe Business flottait par-dessus la liste ; il prend maintenant la même place que celui de la liste, dans la page) */
    "body.on-vis .dp>.dp-back{position:static!important;order:-1;align-self:flex-start;top:auto;left:auto;z-index:auto;margin:0 0 2px!important;font-size:14px;font-weight:700;box-shadow:none}" +
    "body.on-vis:has(#screen-business:not(.hidden) .dp>.dp-back) [role=main]{padding-top:14px!important}" +
    /* 7. Examens : « ← Retour » à gauche du titre */
    "#ie-ov .ie-top.fi-gauche{flex-direction:row-reverse;justify-content:flex-end}" +
    /* 8. Ordinateur et tablette : tout reste dans la colonne centrale */
    "@media (min-width:600px){" +
      "#on-bar{padding-left:max(4px,calc(50% - 260px))!important;padding-right:max(4px,calc(50% - 260px))!important}" +
      "#on-moi h2,#on-moi .dm-panel{max-width:448px;margin-left:auto!important;margin-right:auto!important}" +
      "#on-moi h2{padding:0 4px}" +
      "#dnav-back{left:calc(50% - 212px)!important}" +
    "}";
  var st = document.createElement("style"); st.id = "dii-finitions-css"; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  /* ---------------- 3, 6, 7 : petites retouches au moment où l'élément apparaît (avant l'affichage) ---------------- */
  var t0 = Date.now(), dmjAnime = false;
  function retoucher(racine) {
    if (!racine || !racine.querySelectorAll) return;
    /* 3. mission du jour arrivée pendant le démarrage */
    var dmj = racine.id === "dmj" ? racine : racine.querySelector("#dmj");
    if (dmj && !dmjAnime) { dmjAnime = true; if (Date.now() - t0 < 9000) dmj.classList.add("fi-arrive"); }
    if (en()) return;
    /* 6. bouton principal des leçons (Anglais, Wolof, Business) : le bon nom tout de suite */
    [].forEach.call(racine.querySelectorAll(".ga-acts>.ga-g1,.wo-acts>.wo-g1,.bz-acts>.bz-g1"), function (b) { if (b.textContent !== "▶️ Commencer ma leçon") b.textContent = "▶️ Commencer ma leçon"; });
    /* 6. titre du thème court, une fois placé dans l'en-tête de la leçon */
    [].forEach.call(racine.querySelectorAll(".ga-top>.ga-theme,.wo-top>.wo-theme"), function (b) {
      var t = (b.textContent || "").replace(/\s+/g, " ").trim(), m = /^📚\s*(?:N\d\s*·\s*)?(.+?)\s*:\s*changer de th[eè]me$/.exec(t);
      if (!m) return;
      b.setAttribute("aria-label", m[1] + " : changer de thème");
      b.textContent = "📚 " + m[1] + " ▾";
    });
    /* 7. en-têtes d'examen dont le bouton est un retour (pas « Quitter ») */
    [].forEach.call(racine.querySelectorAll("#ie-ov .ie-top"), function (t) {
      var b = t.querySelector(":scope>.ie-x"); t.classList.toggle("fi-gauche", !!(b && /^\s*←/.test(b.textContent || "")));
    });
  }
  function surveiller() {
    retoucher(document.body);
    try {
      new MutationObserver(function (muts) {
        var vu = false;
        for (var i = 0; i < muts.length && !vu; i++) if (muts[i].addedNodes.length || muts[i].type === "characterData") vu = true;
        if (vu) retoucher(document.body);
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }

  /* ---------------- 5 : « ← Revenir » d'une leçon ouverte depuis une liste ramène à la liste ---------------- */
  var OUVRIR = { general: "openGeneralModule", wolof: "openWolofModule", business: "openBusinessModule" };
  var origine = { general: "", wolof: "", business: "" };
  function racineParcours(k) { var e = $("screen-" + k); if (!e || e.classList.contains("hidden")) return false; return vis(e.querySelector(":scope > .dp")); }
  function suivre() {
    if (!document.body.classList.contains("on-tabs")) return;
    if (ecran("screen-dashboard")) { origine.general = origine.wolof = origine.business = "accueil"; return; }
    Object.keys(OUVRIR).forEach(function (k) { if (racineParcours(k)) origine[k] = "liste"; });
  }
  function leconOuverte() {
    var r = null;
    Object.keys(OUVRIR).forEach(function (k) { if (!r && ecran("screen-" + k) && !racineParcours(k) && origine[k] === "liste") r = k; });
    return r;
  }
  /* Le bouton « Revenir » (et le retour du téléphone) appellent changeScreen("screen-dashboard") :
     pendant ce seul appel, on ouvre la liste d'où venait la leçon. */
  function detourner() {
    if (!document.body.classList.contains("on-tabs")) return;
    var k = leconOuverte(); if (!k || typeof window[OUVRIR[k]] !== "function") return;
    if (k === "business") { var d = $("btn-business-back"); if (d && !d.classList.contains("hidden")) return; }
    var orig = window.changeScreen; if (typeof orig !== "function" || orig.__fi) return;
    var fini = false;
    var remplace = function (id) {
      if (!fini) { fini = true; window.changeScreen = orig; }
      if (id === "screen-dashboard") {
        try { window[OUVRIR[k]](); return; } catch (e) { console.error("Diisoo finitions : retour à la liste", e); }
      }
      return orig.apply(this, arguments);
    };
    remplace.__fi = true;
    window.changeScreen = remplace;
    setTimeout(function () { if (!fini) { fini = true; if (window.changeScreen === remplace) window.changeScreen = orig; } }, 0);
  }
  document.addEventListener("click", function (ev) {
    var t = ev.target; if (!t || !t.closest) return;
    if (t.closest("#dnav-back")) detourner(); else suivre();
  }, true);
  window.addEventListener("popstate", detourner, true);

  /* ---------------- 9 : « Ma progression » ouverte depuis « Moi » se referme sur « Moi » ---------------- */
  var depuisMoi = false;
  document.addEventListener("click", function (ev) {
    var t = ev.target; if (!t || !t.closest) return;
    var item = t.closest("#on-moi [role=menuitem]");
    if (item) { depuisMoi = /Ma progression|My progress/i.test(item.textContent || ""); return; }
    if (depuisMoi && ecran("screen-progress") && t.closest("#screen-progress button")) {
      var b = t.closest("#screen-progress button");
      if (/Fermer|Close/i.test(b.textContent || "")) {
        depuisMoi = false;
        setTimeout(function () { var m = document.querySelector('#on-bar button[data-on="moi"]'); if (m && !ecran("screen-progress")) m.click(); }, 60);
      }
    }
  }, true);

  function demarrer() { surveiller(); setInterval(suivre, 300); suivre(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer); else demarrer();
})();
