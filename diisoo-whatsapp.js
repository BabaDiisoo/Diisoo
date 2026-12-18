/* Diisoo etape 5 (additif) : redirection WhatsApp sous-categorisee + point d'entree paiement carte.
   Numero : dans diisoo-config.js (DIISOO_CONFIG.whatsapp), nulle part ailleurs. Expose : window.DiisooWA */
(function () {
  "use strict";
  var CFG = {
    numero: String((window.DIISOO_CONFIG || {}).whatsapp || "").replace(/\D/g, ""),   /* diisoo-config.js */
    cartesActives: false,   /* PayDunya retire le 15/12/2026 : le paiement par carte passe par WhatsApp [PAIEMENT-INTERNATIONAL] */
    endpoint: "",
    usdParEur: 1.1          /* indicatif d'affichage seulement */
  };
  var TAGS = ["PAIEMENT-LOCAL", "PAIEMENT-INTERNATIONAL", "EXAMENS-VISAS", "SUPPORT-TECH"];
  var XOF_PAR_EUR = 655.957; /* parite fixe du franc CFA */

  function ref() {
    try {
      var r = localStorage.getItem("diisoo_ref_wa");
      if (!r) { r = "DII-" + Math.random().toString(36).slice(2, 8).toUpperCase(); localStorage.setItem("diisoo_ref_wa", r); }
      return r;
    } catch (e) { return "DII-WEB"; }
  }
  function profil() { try { return (typeof getProfile === "function" && getProfile()) || {}; } catch (e) { return {}; } }
  function nom() { var p = profil(); return [p.first_name, p.last_name].filter(Boolean).join(" ").trim(); }

  /* La balise est toujours seule sur la 1re ligne : filtrage automatique cote WhatsApp Business */
  function lien(cat, lignes) {
    if (TAGS.indexOf(cat) < 0) throw new Error("Categorie WhatsApp inconnue : " + cat);
    var corps = ["[" + cat + "]"].concat(lignes.filter(Boolean)).join("\n");
    return "https://wa.me/" + CFG.numero + "?text=" + encodeURIComponent(corps);
  }
  function ouvrir(cat, lignes) { window.open(lien(cat, lignes), "_blank", "noopener"); }

  var lignesCommunes = function () { return [nom() ? "Nom : " + nom() : "", "Réf : " + ref()]; };

  var WA = {
    config: CFG,
    tags: TAGS,
    lien: lien,
    ouvrir: ouvrir,
    paiementLocal: function (o) {   /* o : {offre, prix, mode:"Wave"|"Orange Money"|"Free Money"} */
      o = o || {};
      ouvrir("PAIEMENT-LOCAL", ["Bonjour ABC-GLOBAL,", "Je souhaite activer : " + (o.offre || "offre Diisoo") + (o.prix ? " (" + o.prix + ")" : ""),
        o.mode ? "Paiement : " + o.mode : ""].concat(lignesCommunes(), ["Merci de m'envoyer les instructions de paiement."]));
    },
    paiementInternational: function (o) {
      o = o || {};
      ouvrir("PAIEMENT-INTERNATIONAL", ["Bonjour ABC-GLOBAL,", "J'ai besoin d'aide pour un paiement par carte bancaire.",
        o.offre ? "Offre : " + o.offre : "", o.probleme ? "Problème : " + o.probleme : ""].concat(lignesCommunes()));
    },
    examensVisas: function (o) {
      o = o || {};
      ouvrir("EXAMENS-VISAS", ["Bonjour ABC-GLOBAL,", "Ma question porte sur : " + (o.sujet || "examen / entretien") + ".", o.details || ""].concat(lignesCommunes()));
    },
    problemePaiement: function (o) {   /* lien sous les moyens de paiement de Premium */
      o = o || {};
      ouvrir("PAIEMENT-LOCAL", ["Bonjour ABC-GLOBAL,", "J'ai un problème de paiement (Wave / Orange Money).", o.offre ? "Offre : " + o.offre : ""].concat(lignesCommunes(), ["Merci de m'aider."]));
    },
    aide: function () {   /* bouton flottant */
      ouvrir("SUPPORT-TECH", ["Bonjour ABC-GLOBAL,", "J'ai besoin d'aide sur Diisoo : (écris ta question ici)"].concat(lignesCommunes()));
    },
    supportTech: function (o) {
      o = o || {};
      ouvrir("SUPPORT-TECH", ["Bonjour ABC-GLOBAL,", "Problème technique : " + (o.probleme || "à préciser"),
        "Appareil : " + (navigator.userAgent || "").slice(0, 120), "Réseau : " + (navigator.onLine ? "en ligne" : "hors ligne"),
        "Mode : " + ((window.matchMedia && matchMedia("(display-mode: standalone)").matches) ? "application installée" : "navigateur")].concat(lignesCommunes()));
    },

    /* Multi-devises : encaissement toujours en FCFA, affichage indicatif EUR/USD hors Afrique */
    devise: function () {
      var tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
      if (/^Europe\//.test(tz)) return "EUR";
      if (/^America\//.test(tz)) return "USD";
      return "XOF";
    },
    prix: function (xof, devise) {
      devise = devise || WA.devise();
      if (devise === "EUR") return "≈ " + (Math.ceil(xof / XOF_PAR_EUR * 100) / 100).toFixed(2).replace(".", ",") + " €";
      if (devise === "USD") return "≈ " + (Math.ceil(xof / XOF_PAR_EUR * CFG.usdParEur * 100) / 100).toFixed(2) + " $";
      return String(xof).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
    },

    /* Carte bancaire internationale : appelle la fonction serveur, sinon repli WhatsApp [PAIEMENT-INTERNATIONAL] */
    payerParCarte: async function (offreId, offreTitre) {
      if (!CFG.cartesActives || !CFG.endpoint) return WA.paiementInternational({ offre: offreTitre || offreId });
      try {
        var p = profil();
        var corps = { offre: offreId, email: p.email || "", nom: nom(), ref: ref(), whatsapp: p.phone || "", devise: WA.devise() };
        var d = null;
        try {
          if (typeof db !== "undefined" && db && db.functions) {   /* client Supabase de l'app : envoie la cle d'acces */
            var rr = await db.functions.invoke("clever-processor", { body: corps });
            if (rr && rr.error) throw rr.error;
            d = rr && rr.data;
          }
        } catch (e0) { d = null; }
        if (!d) {
          var r = await fetch(CFG.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) });
          d = await r.json();
          if (!r.ok) throw new Error((d && d.erreur) || "paiement indisponible");
        }
        if (!d || !d.url || !/^https:\/\//.test(d.url)) throw new Error((d && d.erreur) || "paiement indisponible");
        window.location.href = d.url;
      } catch (e) {
        console.error("[diisoo-wa]", e);
        WA.paiementInternational({ offre: offreTitre || offreId, probleme: "paiement en ligne indisponible" });
      }
    }
  };
  window.DiisooWA = WA;

  /* Boutons declaratifs : <button data-wa="EXAMENS-VISAS" data-wa-text="IELTS">...</button> */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-wa]");
    if (!b) return;
    e.preventDefault();
    var cat = b.getAttribute("data-wa"), t = b.getAttribute("data-wa-text") || "";
    if (cat === "PAIEMENT-LOCAL") { if (b.getAttribute("data-wa-mode") === "probleme") WA.problemePaiement({ offre: t }); else WA.paiementLocal({ offre: t, mode: b.getAttribute("data-wa-mode") || "" }); }
    else if (cat === "PAIEMENT-INTERNATIONAL") WA.paiementInternational({ offre: t });
    else if (cat === "EXAMENS-VISAS") WA.examensVisas({ sujet: t });
    else if (cat === "SUPPORT-TECH") WA.supportTech({ probleme: t });
  });

  /* Branche les offres Premium deja presentes : numero unique + balise [PAIEMENT-LOCAL] */
  function brancherPremium() {
    try { if (typeof PREMIUM_CONFIG === "object" && PREMIUM_CONFIG) PREMIUM_CONFIG.whatsapp = CFG.numero; } catch (e) {}
    var orig = window.premiumMessage;
    if (typeof orig === "function" && !orig.__dii) {
      var f = function (o) { return "[PAIEMENT-LOCAL]\n" + orig(o) + "\nRéf : " + ref(); };
      f.__dii = true;
      window.premiumMessage = f;
    }
  }
  brancherPremium();

  /* Bouton WhatsApp flottant (en bas a gauche : « Installer » est en bas a droite).
     Visible sur tous les ecrans de l'app (accueil, listes de themes, Examens, Premium, A propos de l'app) ;
     cache seulement pendant une lecon, un test ou une fenetre, pour ne pas couvrir les boutons de reponse.
     Le numero vient de diisoo-config.js : sans numero, pas de bouton. */
  var VUE_OK = ["screen-dashboard", "screen-general", "screen-wolof", "screen-business", "xh-hub", "screen-premium"];
  function visible(e) { return !!(e && e.getClientRects().length && !(e.classList && e.classList.contains("hidden"))); }
  function creerBoutonAide() {
    if (document.getElementById("dii-wa-aide") || !document.body) return;
    var d = document.createElement("button");
    d.id = "dii-wa-aide"; d.type = "button";
    d.setAttribute("aria-label", "Écrire à ABC-GLOBAL sur WhatsApp");
    d.innerHTML = '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path fill="#fff" d="M16 3.2A12.7 12.7 0 0 0 5.2 22.5L3.4 28.8l6.5-1.7A12.7 12.7 0 1 0 16 3.2zm0 23.3c-2 0-3.9-.5-5.5-1.5l-.4-.2-3.8 1 1-3.7-.3-.4A10.5 10.5 0 1 1 16 26.5zm5.8-7.8c-.3-.2-1.900-.9-2.200-1-.3-.1-.5-.2-.7.2l-1 1.200c-.2.2-.4.2-.7.100-1.900-.9-3.100-1.700-4.300-3.800-.3-.6.300-.5.900-1.700.1-.2.100-.4 0-.5l-1-2.300c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.400-.3.3-1.200 1.200-1.200 2.900s1.200 3.400 1.400 3.600c.2.200 2.400 3.800 5.900 5.200 2.200.9 3.100.9 3.600.8.500-.1 1.700-.7 1.900-1.400.2-.7.2-1.200.2-1.400-.1-.1-.3-.2-.6-.4z"/></svg>';
    d.style.cssText = "position:fixed;left:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:8000;width:46px;height:46px;border-radius:50%;border:0;padding:0;background:#25D366;box-shadow:0 3px 10px rgba(0,0,0,.45);display:none;align-items:center;justify-content:center";
    d.addEventListener("click", function () { WA.aide(); });
    document.body.appendChild(d);
    function maj() {
      var ok = VUE_OK.some(function (id) { return visible(document.getElementById(id)); });
      if (!CFG.numero) ok = false;
      /* petit ecran : sur l'accueil seulement, il masquerait le pied de page (l'aide reste dans Premium et les autres ecrans) */
      if (ok && window.innerHeight < 680 && visible(document.getElementById("screen-dashboard"))) ok = false;
      if (ok) { try { if (window.DiisooAutoUpdate && DiisooAutoUpdate.etat().occupe) ok = false; } catch (e) {} }
      d.style.display = ok ? "flex" : "none";
      document.body.classList.toggle("dii-wa-on", !!ok);
    }
    setInterval(maj, 800); maj();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", creerBoutonAide); else creerBoutonAide();
})();
