/* Mises a jour de Diisoo en arriere-plan (25 dec. 2026, v2).
   Avant : la nouvelle version prenait la main des qu'elle etait telechargee, et 3 morceaux de code rechargeaient la page
   (parfois en pleine lecon, souvent dans les premieres secondes) : l'ecran sautait et il fallait rouvrir 2 fois.
   Maintenant :
   - la nouvelle version se telecharge en silence et ATTEND (sw.js ne fait plus skipWaiting tout seul) ;
   - elle s'applique seulement a un moment calme : quand l'eleve quitte Diisoo (autre appli, ecran eteint, fermeture)
     alors qu'il est sur l'accueil ou un onglet du bas, sans lecon, sans son, sans fenetre ouverte. La page se recharge
     pendant qu'elle est cachee : au retour, la nouvelle version est deja la, sans rien voir bouger ;
   - si Diisoo est ferme completement, la nouvelle version s'ouvre directement a l'ouverture suivante (une seule fois) ;
   - jamais de rechargement sous les yeux de l'eleve.
   Interrupteur : ?majcalme=0 (ancien comportement : on applique des que c'est pret), ?majcalme=1 (defaut). Garde sur le telephone. */
(function () {
    if (!("serviceWorker" in navigator)) return;
    var CLE = "diisoo_majcalme";
    function lire(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
    function ecrire(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
    try {
        var q = new URLSearchParams(location.search).get("majcalme");
        if (q === "0" || q === "1") ecrire(CLE, q);
    } catch (e) {}
    var actif = lire(CLE) !== "0";

    var sw = navigator.serviceWorker;
    var avaitControleur = !!sw.controller;
    var demande = false, aRecharger = false, rechargement = false, derniereVerif = 0, signale = false;

    function trace(n, d) { try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", n, d || ""); } catch (e) {} }

    /* Moment calme = accueil ou onglet du bas, rien en cours. */
    function calme() {
        try {
            var b = document.body;
            if (!b) return false;
            if (b.classList.contains("en-lecon")) return false;
            var ecrans = document.querySelectorAll('[id^="screen-"]'), visibles = [];
            for (var i = 0; i < ecrans.length; i++) if (!ecrans[i].classList.contains("hidden")) visibles.push(ecrans[i].id);
            var surOnglet = b.classList.contains("on-vis");
            if (!surOnglet && (!visibles.length || !visibles.every(function (id) { return id === "screen-dashboard"; }))) return false;
            /* lecons, seances, IA, fenetres : elles se posent PAR-DESSUS l'accueil */
            var l = document.querySelectorAll("#dtp, #dpe, #dsn:not(.hidden), #dcv:not(.hidden), #dii-fmt, #dar, #dsr, #dii-obj, #dii-defi, #dii-inapp, #dg-welcome:not(.hidden), .dii4-ov, [role='dialog'], [aria-modal='true']");
            for (var j = 0; j < l.length; j++) if (l[j].getClientRects().length) return false;
            var mic = document.getElementById("df-mic");
            if (mic && mic.classList.contains("on")) return false;
            if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) return false;
            var audios = document.querySelectorAll("audio");
            for (var k = 0; k < audios.length; k++) if (!audios[k].paused && !audios[k].ended) return false;
            var a = document.activeElement;
            if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return false;
            return true;
        } catch (e) { return false; }
    }

    function recharger(pourquoi) {
        if (rechargement) return;
        rechargement = true;
        trace("maj_rechargee", pourquoi);
        try { if (window.DiisooSuivi && DiisooSuivi.envoyer) DiisooSuivi.envoyer(); } catch (e) {}
        location.reload();
    }

    function appliquer(reg, moment) {
        if (!reg || !reg.waiting || demande) return;
        demande = true;
        trace("maj_appliquee", moment);
        reg.waiting.postMessage({ type: "SKIP_WAITING", calme: true });
    }

    /* La page vient d'etre cachee : c'est le moment invisible. */
    function auMasquage(moment) {
        if (aRecharger && calme()) { recharger("en_attente|" + moment); return; }
        if (!actif) return;
        sw.getRegistration().then(function (reg) {
            if (reg && reg.waiting && calme()) appliquer(reg, moment);
        }).catch(function () {});
    }

    sw.addEventListener("controllerchange", function () {
        if (!avaitControleur) { avaitControleur = true; return; }   /* premiere installation : rien a recharger */
        if (rechargement) return;
        if (!actif) {                                                 /* ancien comportement */
            (function attendre() { if (calme() && document.visibilityState === "visible") recharger("ancien"); else setTimeout(attendre, 10000); })();
            return;
        }
        if (document.visibilityState === "hidden" && calme()) recharger(demande ? "masque" : "autre_onglet");
        else aRecharger = true;                                       /* jamais sous les yeux : au prochain masquage calme */
    });

    document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "hidden") { auMasquage("masque"); return; }
        /* Retour dans l'appli : on regarde s'il y a une nouvelle version, telechargee en silence (au plus 1 fois / 10 min). */
        if (Date.now() - derniereVerif < 10 * 60 * 1000) return;
        derniereVerif = Date.now();
        sw.getRegistration().then(function (reg) { if (reg) reg.update().catch(function () {}); }).catch(function () {});
    });
    window.addEventListener("pagehide", function () { auMasquage("fermeture"); });

    /* Une version prete : on la note (une fois par page) ; avec l'interrupteur coupe, on l'applique tout de suite. */
    function surveiller(reg) {
        if (!reg) return;
        function pret() {
            if (!reg.waiting || !sw.controller) return;
            if (!signale) { signale = true; trace("maj_prete", actif ? "calme" : "direct"); }
            if (!actif) appliquer(reg, "direct");
        }
        pret();
        reg.addEventListener("updatefound", function () {
            var n = reg.installing;
            if (n) n.addEventListener("statechange", function () { if (n.state === "installed") pret(); });
        });
    }
    sw.ready.then(surveiller).catch(function () {});

    window.DiisooMajCalme = {
        actif: actif,
        calme: calme,
        etat: function () {
            return sw.getRegistration().then(function (reg) {
                return { actif: actif, attente: !!(reg && reg.waiting), demande: demande, aRecharger: aRecharger, calme: calme() };
            });
        }
    };
})();
