/* Garde anti-empilement de la voix (charge en premier). Interrupteur : ?garde=0 */
(function () {
  try { if (new URLSearchParams(location.search).get("garde") === "0") return; } catch (e) {}
  try { var gj = document.createElement("script"); gj.src = "diisoo-jouer-garde.js?v=20261204a"; (document.head || document.documentElement).appendChild(gj); } catch (e) {}
})();

/* diisoo-calme : l'ecran ne bouge plus au demarrage. La page reste invisible (fond sombre) jusqu'a ce que l'accueil ait fini de se composer
 * (plus aucun changement pendant 300 ms, 1,5 s au maximum), puis elle apparait d'un coup. Securite : meme si ce script plante, une regle CSS
 * rend la page visible apres 1,8 s. Interrupteur : ?calme=0 */
(function () {
  "use strict";
  try { if (new URLSearchParams(location.search).get("calme") === "0") return; } catch (e) {}
  var de = document.documentElement, st = document.createElement("style");
  st.textContent = "html{background:#0B0F1C}@keyframes diiCalme{to{opacity:1}}html:not(.dii-ok) body{opacity:0;animation:diiCalme 0s 1.8s forwards}html.dii-ok body{opacity:1;transition:opacity .12s ease-out}";
  (document.head || de).appendChild(st);
  var fait = false, t0 = Date.now(), tm = null, obs = null;
  function reveler() { if (fait) return; fait = true; try { obs && obs.disconnect(); } catch (e) {} clearTimeout(tm); de.classList.add("dii-ok"); }
  function armer() { clearTimeout(tm); var reste = 1500 - (Date.now() - t0); tm = setTimeout(reveler, Math.max(0, Math.min(300, reste))); }
  function demarrer() {
    if (!document.body) return setTimeout(demarrer, 10);
    try { obs = new MutationObserver(armer); obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden"] }); } catch (e) {}
    armer();
  }
  demarrer();
  setTimeout(reveler, 1500);
})();

/* diisoo-ios-perf.js : allege l'app sur iPhone. Une quarantaine de modules surveillent la page entiere (MutationObserver sur body,
 * sous-arbre complet) et se reveillent a CHAQUE changement : sur un ecran qui bouge (chronometre, conversation) l'iPhone fige.
 * Ici, les observateurs de la page entiere sont regroupes : au plus un reveil toutes les 250 ms, avec tous les changements d'un coup.
 * Sans effet hors iPhone/iPad. Interrupteur : ?perf=0 */
(function () {
  "use strict";
  if (window.__perfIosOK) return; window.__perfIosOK = true;
  if (!/iPhone|iPad|iPod/.test(navigator.userAgent || "")) return;
  try { if (new URLSearchParams(location.search).get("perf") === "0") return; } catch (e) {}
  var MO = window.MutationObserver || window.WebKitMutationObserver;
  if (!MO || MO.__diisooPerf) return;
  var DELAI = 250, stats = { reveils: 0, regroupes: 0 };
  function Regroupe(cb) {
    var self = this, file = [], minuteur = null, large = false;
    var vrai = new MO(function (recs) {
      if (!large) { stats.reveils++; try { cb.call(self, recs, self); } catch (e) { setTimeout(function () { throw e; }); } return; }
      for (var i = 0; i < recs.length; i++) file.push(recs[i]);
      if (file.length > 500) file.splice(0, file.length - 500);
      stats.regroupes++;
      if (minuteur) return;
      minuteur = setTimeout(function () {
        minuteur = null; var lot = file; file = []; stats.reveils++;
        try { cb.call(self, lot, self); } catch (e) { setTimeout(function () { throw e; }); }
      }, DELAI);
    });
    this.observe = function (cible, opts) {
      try { if (opts && opts.subtree && (cible === document.body || cible === document.documentElement || cible === document)) large = true; } catch (e) {}
      return vrai.observe(cible, opts);
    };
    this.disconnect = function () { if (minuteur) { clearTimeout(minuteur); minuteur = null; } file = []; return vrai.disconnect(); };
    this.takeRecords = function () { var r = vrai.takeRecords(); return file.concat(r); };
  }
  Regroupe.__diisooPerf = true;
  try { window.MutationObserver = Regroupe; window.WebKitMutationObserver = Regroupe; } catch (e) {}
  window.DiisooIosPerf = { stats: function () { return stats; } };
})();

/* diisoo-secteurs-loader.js v2
 * Charge Diisoo en UN seul fichier (diisoo-bundle.js) : l'app démarre plus vite sur réseau mobile.
 * Si ce fichier est absent ou invalide, retour automatique au chargement fichier par fichier (ancienne méthode).
 */
(function () {
  "use strict";
  var FICHIERS = [
    "diisoo-secteurs.js",
    "diisoo-secteurs-ui.js",
    "diisoo-secteurs-init.js",
    "diisoo-pron.js",
    "diisoo-controle-oolel.js",
    "diisoo-fixe.js",
    "diisoo-voix-court.js",
    "diisoo-essai.js",
    "diisoo-accueil.js",
    "diisoo-partage.js",
    "diisoo-ui.js",
    "diisoo-coach.js",
    "diisoo-themes-extra.js",
    "diisoo-lecons.js",
    "diisoo-reseau.js",
    "diisoo-coach-liens.js",
    "diisoo-examens-coach.js",
    "diisoo-pron-business.js",
    "diisoo-ios-audio.js",
    "diisoo-direct.js",
    "diisoo-orga.js",
    "diisoo-wamic.js",
    "diisoo-aide-wolof.js",
    "diisoo-biz.js", "diisoo-biz-plus.js", "diisoo-colobane-plus.js", "diisoo-mission-colobane.js", "diisoo-sandaga-plus.js", "diisoo-mission-sandaga.js", "diisoo-chine-plus.js", "diisoo-mission-chine.js", "diisoo-agriculture-plus.js", "diisoo-mission-agribiz.js", "diisoo-hotel-plus.js", "diisoo-mission-hotel.js", "diisoo-restaurant-plus.js", "diisoo-mission-restaurant.js", "diisoo-guide-plus.js", "diisoo-mission-guide.js", "diisoo-transport-plus.js", "diisoo-mission-transport.js", "diisoo-artisanat-plus.js", "diisoo-mission-artisanat.js", "diisoo-agence-plus.js", "diisoo-mission-agence.js", "diisoo-plage-plus.js", "diisoo-mission-plage.js", "diisoo-bazar-plus.js", "diisoo-mission-bazar.js", "diisoo-electronique-plus.js", "diisoo-mission-electronique.js",
    "diisoo-passage.js",
    "diisoo-stable.js",
    "diisoo-tourisme.js", "diisoo-banque.js", "diisoo-mission-banque.js", "diisoo-telephone.js", "diisoo-mission-telephone.js", "diisoo-administration.js", "diisoo-mission-administration.js", "diisoo-etudes.js", "diisoo-mission-etudes.js", "diisoo-freelance.js", "diisoo-mission-freelance.js", "diisoo-fetes.js", "diisoo-mission-fetes.js", "diisoo-factures.js", "diisoo-mission-factures.js", "diisoo-diaspora.js", "diisoo-mission-diaspora.js",
    "diisoo-son.js",
    "diisoo-objectif.js",
    "diisoo-rappel.js",
    "diisoo-recap.js",
    "diisoo-defi.js",
    "diisoo-mission-visa.js", "diisoo-mission-marche.js", "diisoo-mission-voyage.js", "diisoo-mission-presentation.js", "diisoo-mission-famille.js", "diisoo-mission-emploi.js", "diisoo-mission-sante.js", "diisoo-mission-nourriture.js", "diisoo-mission-temps.js", "diisoo-mission-logement.js", "diisoo-mission-agriculture.js",
    "diisoo-installer.js",
    "diisoo-assistant.js",
    "diisoo-coach2.js",
    "diisoo-parrainage.js",
    "diisoo-oral.js",
    "diisoo-exams2.js",
    "diisoo-premium.js",
    "diisoo-guide.js",
    "diisoo-seance.js", "diisoo-conversation.js", "diisoo-indulgence.js", "diisoo-priorites.js", "diisoo-continuer.js","diisoo-examens-hub.js","diisoo-lecons-plus.js","diisoo-universel.js","diisoo-arrivee.js","diisoo-question-jour.js","diisoo-defi-lecon.js","diisoo-quete.js", "diisoo-aujourdhui.js", "diisoo-accueil2.js", "diisoo-diag.js", "diisoo-ligue.js", "diisoo-invite-moment.js", "diisoo-ecoute.js", "diisoo-abc.js",
    "diisoo-access.js", "diisoo-suivi.js",
    "diisoo-entree.js",
    "diisoo-accueil3.js",
    "diisoo-premiere-entree.js",
    "diisoo-accueil4.js",
    "diisoo-fin1.js",
    "diisoo-wolof-plus.js",
    "diisoo-lang.js"
  ];

  /* Correctif iPhone : charge en tout premier, avant tout contexte audio (sans effet hors iOS) */
  try {
    var ix = document.createElement("script");
    ix.src = "diisoo-ios-fix.js";
    (document.head || document.documentElement).appendChild(ix);
  } catch (e) {}

  /* Sonde iPhone : test du son et detection des fermetures brutales (sans effet hors iOS) */
  try {
    var so = document.createElement("script");
    so.src = "diisoo-ios-sonde.js";
    (document.head || document.documentElement).appendChild(so);
  } catch (e) {}

  /* Premier pas : la premiere lecon guidee s'ouvre toute seule apres "Commencer" (premiere visite) */
  try {
    var pp = document.createElement("script");
    pp.src = "diisoo-premier-pas.js";
    (document.head || document.documentElement).appendChild(pp);
  } catch (e) {}

  /* Lecture automatique des cartes (Anglais puis Wolof) : fichier autonome, hors bundle. Interrupteur : ?auto=0 */
  try {
    var au = document.createElement("script");
    au.src = "diisoo-auto.js?v=20261204a";
    (document.head || document.documentElement).appendChild(au);
  } catch (e) {}

  /* Accueil unique des examens (grille de tuiles, sans defilement) : fichier autonome. Interrupteur : ?examen2=0 */
  try {
    var xa = document.createElement("script");
    xa.src = "diisoo-examen-accueil.js?v=20261222b";
    (document.head || document.documentElement).appendChild(xa);
  } catch (e) {}

  /* Micro automatique, pause et mini-test de fin de theme : fichier autonome. Interrupteur : ?automic=0 */
  try {
    var ma = document.createElement("script");
    ma.src = "diisoo-micauto.js?v=20261130a";
    (document.head || document.documentElement).appendChild(ma);
  } catch (e) {}

  /* Suspense (plus de compteurs) et anti-repetition des voix : fichier autonome */
  try {
    var su = document.createElement("script");
    su.src = "diisoo-suspense.js?v=20261204a";
    (document.head || document.documentElement).appendChild(su);
  } catch (e) {}

  /* Wolof releve des 12 phrases Electronique : fichier autonome */
  try {
    var we = document.createElement("script");
    we.src = "diisoo-wolof-electro.js?v=20261129c";
    (document.head || document.documentElement).appendChild(we);
  } catch (e) {}

  /* Voix d'accueil et bouton haut-parleur : seulement le premier jour. Interrupteur : ?accueil=1 */
  try {
    var ac = document.createElement("script");
    ac.src = "diisoo-accueil-calme.js?v=20261129c";
    (document.head || document.documentElement).appendChild(ac);
  } catch (e) {}

  /* Bouton « Dis-moi ce que tu veux etudier » en petite icone dans l'en-tete. Interrupteur : ?guide2=0 */
  try {
    var gi = document.createElement("script");
    gi.src = "diisoo-guide-icone.js?v=20261129c";
    (document.head || document.documentElement).appendChild(gi);
  } catch (e) {}

  /* Mini-test de fin de section Dialogue (Anglais general). Interrupteur : ?dlgtest=0 */
  try {
    var dt = document.createElement("script");
    dt.src = "diisoo-dialogue-test.js?v=20261129c";
    (document.head || document.documentElement).appendChild(dt);
  } catch (e) {}

  /* Ecran « Format reel » des examens, mise en page sobre. Interrupteur : ?polish=0 */
  try {
    var ep = document.createElement("script");
    ep.src = "diisoo-exams-polish.js?v=20261129c";
    (document.head || document.documentElement).appendChild(ep);
  } catch (e) {}

  /* Mini-test de fin de secteur Business. Interrupteur : ?biztest=0 */
  try {
    var bt = document.createElement("script");
    bt.src = "diisoo-biz-test.js?v=20261129c";
    (document.head || document.documentElement).appendChild(bt);
  } catch (e) {}

  /* Voix anglaise : phrases suivantes telechargees en avance. Interrupteur : ?prefetch=0 */
  try {
    var pf = document.createElement("script");
    pf.src = "diisoo-voix-prefetch.js?v=20261129c";
    (document.head || document.documentElement).appendChild(pf);
  } catch (e) {}

  /* Mesure du temps du premier ecran (comprendre les departs a l'entree). Interrupteur : ?mesure=0 */
  try {
    var ms = document.createElement("script");
    ms.src = "diisoo-mesure.js?v=20261129f";
    (document.head || document.documentElement).appendChild(ms);
  } catch (e) {}

  /* Cle publique des rappels lue depuis Supabase + reabonnement silencieux. Interrupteur : ?rappelcle=0 */
  try {
    var rc = document.createElement("script");
    rc.src = "diisoo-rappel-cle.js?v=20261202g";
    (document.head || document.documentElement).appendChild(rc);
  } catch (e) {}

  /* Memoire de repetition espacee (n'affiche rien). Interrupteur : ?srs=0 */
  try {
    var sr = document.createElement("script");
    sr.src = "diisoo-srs.js?v=20261130a";
    (document.head || document.documentElement).appendChild(sr);
  } catch (e) {}

  /* Accueil par priorites. Interrupteur : ?ordre=0 */
  try {
    var ao = document.createElement("script");
    ao.src = "diisoo-accueil-ordre.js?v=20261129d";
    (document.head || document.documentElement).appendChild(ao);
  } catch (e) {}

  /* Ecran Anglais general range pour tenir sans defilement : fichier autonome. Interrupteur : ?ecran2=0 */
  try {
    var ge = document.createElement("script");
    ge.src = "diisoo-general-ecran.js?v=20261214a";
    (document.head || document.documentElement).appendChild(ge);
  } catch (e) {}

  /* Ecran Anglais Wolof en 3 zones : fichier autonome. Interrupteur : ?ecranw=0 */
  try {
    var wo = document.createElement("script");
    wo.src = "diisoo-wolof-ecran.js?v=20261213b";
    (document.head || document.documentElement).appendChild(wo);
  } catch (e) {}

  /* Themes renforces (anglais, francais) : fichier autonome */
  try {
    var mp = document.createElement("script");
    mp.src = "diisoo-mots-plus.js?v=20261213a";
    (document.head || document.documentElement).appendChild(mp);
  } catch (e) {}

  /* Theme « Visa : dossier et rendez-vous » (Anglais) : fichier autonome. Interrupteur : ?mobilite=0 */
  try {
    var mo = document.createElement("script");
    mo.src = "diisoo-mobilite.js?v=20261215f";
    (document.head || document.documentElement).appendChild(mo);
  } catch (e) {}

  /* Ecran unique des themes (Anglais, Wolof, Business) : fichier autonome. Interrupteur : ?parcours=0 */
  try {
    var pc = document.createElement("script");
    pc.src = "diisoo-parcours.js?v=20261229a";
    (document.head || document.documentElement).appendChild(pc);
  } catch (e) {}

  /* Accueil « salon d'honneur » sur un seul ecran : fichier autonome. Interrupteur : ?salon=0 */
  try {
    var sl = document.createElement("script");
    sl.src = "diisoo-salon.js?v=20261229a";
    (document.head || document.documentElement).appendChild(sl);
  } catch (e) {}

  /* Ecran Business en 3 zones : fichier autonome. Interrupteur : ?ecranb=0 */
  try {
    var bz = document.createElement("script");
    bz.src = "diisoo-business-ecran.js?v=20261215a";
    (document.head || document.documentElement).appendChild(bz);
  } catch (e) {}

  /* Ecran de lecon allege (Anglais, Wolof, Business) : fichier autonome. Interrupteur : ?simple=0 */
  try {
    var es = document.createElement("script");
    es.src = "diisoo-ecran-simple.js?v=20261222a";
    (document.head || document.documentElement).appendChild(es);
  } catch (e) {}

  /* Etape de 5 phrases : defi de revision optionnel. Fichier autonome. Interrupteur : ?etape5=0 */
  try {
    var e5 = document.createElement("script");
    e5.src = "diisoo-etape5.js?v=20261214a";
    (document.head || document.documentElement).appendChild(e5);
  } catch (e) {}

  /* Trace des pannes de voix (usage long). Fichier autonome. Interrupteur : ?audiotrace=0 */
  try {
    var at = document.createElement("script");
    at.src = "diisoo-audio-trace.js?v=20261204a";
    (document.head || document.documentElement).appendChild(at);
  } catch (e) {}

  /* Entree simplifiee : chargee tout de suite, avant le reste, pour que le premier ecran soit deja le bon */
  try {
    var e0 = document.createElement("script");
    e0.src = "diisoo-entree.js";
    (document.head || document.documentElement).appendChild(e0);
  } catch (e) {}

  /* Module IELTS phase 1 : fichier autonome, hors bundle (pas de régénération à faire) */
  try {
    var ie = document.createElement("script");
    ie.src = "diisoo-ielts-p1.js";
    (document.head || document.documentElement).appendChild(ie);
    var ie2 = document.createElement("script");
    ie2.src = "diisoo-ielts-p2.js?v=20261222b";
    (document.head || document.documentElement).appendChild(ie2);
    var ie3 = document.createElement("script");
    ie3.src = "diisoo-ielts-p3.js?v=20261222a";
    (document.head || document.documentElement).appendChild(ie3);
    var ie4 = document.createElement("script");
    ie4.src = "diisoo-ielts-p4.js";
    (document.head || document.documentElement).appendChild(ie4);
    var ie5 = document.createElement("script");
    ie5.src = "diisoo-ielts-p5.js";
    (document.head || document.documentElement).appendChild(ie5);
    var ie7 = document.createElement("script");
    ie7.src = "diisoo-ielts-speaking.js?v=20261222a";
    (document.head || document.documentElement).appendChild(ie7);
    var ie6 = document.createElement("script");
    ie6.src = "diisoo-ielts-p6.js";
    (document.head || document.documentElement).appendChild(ie6);
    var ieb = document.createElement("script");
    ieb.src = "diisoo-ielts-b2.js?v=20261222a";
    (document.head || document.documentElement).appendChild(ieb);
    var tf = document.createElement("script");
    tf.src = "diisoo-toefl.js?v=20261222";
    (document.head || document.documentElement).appendChild(tf);
    var tc = document.createElement("script");
    tc.src = "diisoo-toeic.js";
    (document.head || document.documentElement).appendChild(tc);
    var cb = document.createElement("script");
    cb.src = "diisoo-cambridge.js?v=20261219";
    (document.head || document.documentElement).appendChild(cb);
    var dl = document.createElement("script");
    dl.src = "diisoo-duolingo.js?v=20261222";
    (document.head || document.documentElement).appendChild(dl);
    var pt = document.createElement("script");
    pt.src = "diisoo-pte.js";
    (document.head || document.documentElement).appendChild(pt);
    var ve = document.createElement("script");
    ve.src = "diisoo-voix-en.js";
    (document.head || document.documentElement).appendChild(ve);
    var vw = document.createElement("script");
    vw.src = "diisoo-voix-wo.js";
    (document.head || document.documentElement).appendChild(vw);
  } catch (e) {}

  function sequentiel(i) {
    if (i >= FICHIERS.length) return;
    var s = document.createElement("script");
    s.src = FICHIERS[i];
    s.onload = function () { sequentiel(i + 1); };
    s.onerror = function () { console.error("Diisoo : fichier introuvable " + FICHIERS[i]); sequentiel(i + 1); };
    document.body.appendChild(s);
  }

  function bundleUnique() {
    var b = document.createElement("script");
    b.src = "diisoo-bundle.js";
    var repli = function () { if (!window.__diisooBundle) { console.warn("Diisoo : chargement fichier par fichier"); sequentiel(0); } };
    b.onload = repli; b.onerror = repli;
    document.body.appendChild(b);
  }

  /* Demarrage en 6 morceaux : le telephone respire entre chaque morceau. ?lent=0 = ancien bundle unique. */
  function morceaux(i) {
    if (i > 6) return;
    var s = document.createElement("script");
    s.src = "diisoo-b" + i + ".js";
    s.onload = function () { setTimeout(function () { morceaux(i + 1); }, 30); };
    s.onerror = function () {
      console.error("Diisoo : morceau introuvable " + i);
      if (i === 1) bundleUnique(); else morceaux(i + 1);
    };
    document.body.appendChild(s);
  }

  function demarrer() {
    setTimeout(function () {
      var unique = false;
      try { unique = new URLSearchParams(location.search).get("lent") === "0"; } catch (e) {}
      if (unique) bundleUnique(); else morceaux(1);
    }, 100);
  }

  if (document.readyState === "complete") demarrer();
  else window.addEventListener("load", demarrer);
})();
