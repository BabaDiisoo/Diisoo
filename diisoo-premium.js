/* diisoo-premium.js v7 : ecran Premium court, une seule offre Diisoo Pro (tout compris), detail au toucher. Prix : voir PRIX. */
(function () {
  "use strict";

  var PRIX = {
    plus30: "2 500 FCFA",
    plus90: "6 000 FCFA",
    plus365: "20 000 FCFA"
  };

  var NEUF = [
    { id: "plus30", icone: "⭐", titre: "Diisoo Pro · 30 jours", prix: PRIX.plus30, dispo: true,
      texte: "Tout est débloqué : anglais général, Business et examens. Pas de renouvellement automatique." },
    { id: "plus90", icone: "⭐", titre: "Diisoo Pro · 90 jours", prix: PRIX.plus90, dispo: true,
      texte: "Le même accès pendant 3 mois." },
    { id: "plus365", icone: "🏆", titre: "Diisoo Pro · 1 an", prix: PRIX.plus365, dispo: true,
      texte: "Un an d'accès complet." }
  ];

  function ajuster() {
    try {
      var o = PREMIUM_CONFIG.offres;
      if (o.some(function (x) { return x.id === "plus30"; })) return;
      var garde = {};
      o.forEach(function (x) { garde[x.id] = x; });
      var suite = [];
      ["commercants", "visa", "coaching", "pro"].forEach(function (id) { if (garde[id]) suite.push(garde[id]); });
      o.length = 0;
      NEUF.concat(suite).forEach(function (x) { o.push(x); });
    } catch (e) {}
  }

  var WA = String((window.DIISOO_CONFIG || {}).whatsapp || "").replace(/\D/g, "");   /* diisoo-config.js */
  var choix = "plus90";
  var DUREES = [
    { id: "plus30", court: "30 jours", courtEn: "30 days", prix: PRIX.plus30, note: "", noteEn: "" },
    { id: "plus90", court: "90 jours", courtEn: "90 days", prix: PRIX.plus90, note: "soit 2 000 F/mois", noteEn: "≈ 2 000 F/month", badge: "Conseillé", badgeEn: "Recommended" },
    { id: "plus365", court: "1 an", courtEn: "1 year", prix: PRIX.plus365, note: "soit 1 667 F/mois", noteEn: "≈ 1 667 F/month" }
  ];
  /* Nom du bouton des services : a changer ICI seulement (FR et EN). */
  var NOM_SERVICES = { fr: "Services ABC-GLOBAL", en: "ABC-GLOBAL Services" };
  /* Version anglaise des services ABC-GLOBAL (memes prix et contenu que PREMIUM_CONFIG dans index.html) */
  var SERV_EN = {
    visa: { titre: "Mobility Pack + English", prix: "50 000 FCFA",
      texte: "8 one-hour sessions: IELTS Life Skills and visa interview, with advice from the ABC-GLOBAL agency. Exam fee not included. No guarantee of results." },
    coaching: { titre: "Guided coaching", prix: "15 000 FCFA / month",
      texte: "4 corrected voice recordings and 1 thirty-minute call per month." },
    pro: { titre: "Schools, NGOs and companies", prix: "10 000 FCFA / learner / month",
      texte: "Group training with learner follow-up, from 10 learners." }
  };
  function enAnglais() { return document.documentElement.getAttribute("data-lang") === "en"; }
  /* Version anglaise : equivalent en euros et dollars a cote du FCFA (taux dans diisoo-config.js).
     Affichage seulement : le montant paye reste en FCFA, rien ne change pour PayTech. */
  function environ(fcfa) {
    var c = window.DIISOO_CONFIG || {}, taux = Number(c.eur) || 655.957, usd = Number(c.usd) || 0;
    var e = fcfa / taux;
    var eTxt = e < 100 ? (Math.round(e * 20) / 20).toFixed(2) : String(Math.round(e));
    return "about €" + eTxt + (usd ? " / $" + Math.round(e * usd) : "");
  }
  function nombre(prix) { return Number(String(prix).replace(/\D/g, "")) || 0; }
  function el(html, css) {
    var d = document.createElement("div");
    d.className = "dp-t bg-[#0B0F1C]/60 border border-[#1E2740] rounded-2xl p-3";
    d.style.cssText = "margin-top:10px;" + (css || "");
    d.innerHTML = html;
    return d;
  }
  function offre(id) { try { return PREMIUM_CONFIG.offres.filter(function (x) { return x.id === id; })[0]; } catch (e) { return null; } }
  function payer(id) {
    try { if (typeof payerOffre === "function") return payerOffre(id); } catch (e) {}
    window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent("Bonjour, je veux l'offre " + id + "."), "_blank", "noopener");
  }
  var BTN = "display:block;width:100%;min-height:44px;border:0;border-radius:12px;font-size:14px;font-weight:800;color:#1a1206;background:linear-gradient(90deg,#F3A94E,#E2703E)";
  var SOUS = "font-size:11px;color:#A69C86;line-height:1.45;margin-top:6px;text-align:center";
  var DETAIL = "font-size:11px;color:#A69C86;line-height:1.5;padding:2px 0 8px";
  /* v4 (18/12) : fenetre courte, sans defilement. Seul l'utile est affiche (Diisoo Pro : durees + Payer) ;
     le detail d'un forfait s'ouvre quand on le touche. WhatsApp : seulement ici, pour 2 cas. */
  var css = document.createElement("style");
  css.textContent =
    "#screen-premium{padding:10px!important}#screen-premium>div{max-height:96dvh!important;padding:14px!important}" +
    "#screen-premium>div>*+*{margin-top:10px!important}#screen-premium .text-3xl{font-size:22px;line-height:1}" +
    "#premium-offers details{border-top:1px solid #1E2740}#premium-offers details:first-of-type{border-top:0}" +
    "#premium-offers summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:40px;cursor:pointer;font-size:13px;font-weight:700;color:#F6F1E7}" +
    "#premium-offers summary::-webkit-details-marker{display:none}" +
    "#premium-offers summary .dp-px{font-size:11px;color:#F0906B;white-space:nowrap}" +
    "#premium-offers summary .dp-px:after{content:' \\203A';display:inline-block;transition:transform .15s}" +
    "#premium-offers details[open] summary .dp-px:after{transform:rotate(90deg)}" +
    "#premium-offers .dp-mini summary{min-height:28px;font-size:11.5px;color:#C9BFA8;justify-content:center}" +
    "body:has(#screen-premium:not(.hidden)) #on-neuf,body:has(#screen-premium:not(.hidden)) #on-bar,body:has(#screen-premium:not(.hidden)) #on-inst{display:none!important}" +
    "@media (max-height:699px){#screen-premium .text-3xl{display:none}#screen-premium>div>*+*{margin-top:6px!important}#premium-offers .dp-t{padding-top:6px;padding-bottom:6px}#premium-offers details summary{min-height:36px}}" +
    "#dp-cad-slot #dii-cadeau-b{min-height:40px;margin-top:0;font-size:13px}";
  document.head.appendChild(css);
  function ligne(titre, droite, contenu, ouvert) {
    return '<details' + (ouvert ? ' open' : '') + '><summary><span>' + titre + '</span><span class="dp-px">' + droite + '</span></summary><div style="' + DETAIL + '">' + contenu + '</div></details>';
  }
  function msg(cle, defaut) { return (window.DIISOO_CONFIG || {})[cle] || defaut; }
  function wa(texte) { window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(texte), "_blank", "noopener"); }
  var enCours = false;
  function habiller() {
    var box = document.getElementById("premium-offers");
    if (!box || enCours) return;
    if (box.querySelector(".dp-t")) return;
    if (!box.children.length) return;
    enCours = true;
    try {
      var EN = enAnglais();
      var t = function (fr, en) { return EN ? en : fr; };
      box.innerHTML = "";
      /* Phrase statique de l'ancienne commande par WhatsApp : contredit le paiement PayTech */
      var vieux = box.parentNode && box.parentNode.querySelector("p.text-\\[10px\\]");
      if (vieux && /Après votre message WhatsApp/.test(vieux.textContent)) vieux.remove();

      var COCHE = "display:flex;align-items:center;gap:5px;font-size:12px;font-weight:700;color:#F6F1E7";
      var plus = el('<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px 8px">' +
        (EN ? ["General English", "Business", "Exams", "Correct me"] : ["Anglais général", "Business", "Examens", "Corrige-moi"]).map(function (c) {
          return '<div style="' + COCHE + '"><span style="color:#5FC98F;font-weight:900">✓</span>' + c + '</div>';
        }).join("") + '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-top:10px;padding-top:8px;border-top:1px solid #1E2740"><div style="font-size:13px;font-weight:800;color:#F6F1E7">' + t("Choisis ta durée", "Choose your duration") + '</div>' +
        '<div style="font-size:10px;color:#5FC98F">' + t("Sans renouvellement auto", "No auto-renewal") + '</div></div>' +
        '<div class="dp-seg" style="display:flex;gap:6px;margin-top:14px"></div>' +
        '<button type="button" class="dp-pay" style="margin-top:8px;' + BTN + '"></button>' +
        (EN ? '<div class="dp-env" style="font-size:11px;font-weight:700;color:#F3C77A;text-align:center;margin-top:5px"></div>' : "") +
        '<div style="' + SOUS + '">Wave, Orange Money, Visa, Mastercard.' +
          (new Date() < new Date("2027-01-01T00:00:00") ? t(" Tes jours commencent le 1er janvier 2027.", " Your days start on January 1, 2027.") : t(" Activation immédiate.", " Instant activation.")) +
          (function () { try { return lireAcces().commercants ? t(" Ton Business à vie reste à toi.", " Your lifetime Business access stays yours.") : ""; } catch (e) { return ""; } })() +
          (WA ? ' <button type="button" class="dp-pb" style="background:none;border:0;padding:0;color:#5FC98F;font-size:11px;text-decoration:underline">' + t("Un souci de paiement ? WhatsApp", "Payment problem? WhatsApp") + '</button>' : "") + '</div>', "margin-top:0");
      var seg = plus.querySelector(".dp-seg"), pay = plus.querySelector(".dp-pay");
      /* 18/12 (retour de Babacar) : seul lien WhatsApp paiement, discret sous le bouton Payer */
      var pb = plus.querySelector(".dp-pb");
      if (pb) pb.onclick = function () { wa(EN ? "Hello Diisoo, I have a payment problem." : msg("msgPaiement", "Bonjour Diisoo, j'ai un problème de paiement.")); };
      function maj() {
        var d = DUREES.filter(function (x) { return x.id === choix; })[0];
        Array.prototype.forEach.call(seg.children, function (b) {
          var on = b.getAttribute("data-id") === choix;
          b.style.borderColor = on ? "#F3A94E" : "#1E2740";
          b.style.background = on ? "#2A2113" : "#0B0F1C";
        });
        pay.textContent = t("💳 Payer ", "💳 Pay ") + d.prix;
        var env = plus.querySelector(".dp-env");
        if (env) env.textContent = environ(nombre(d.prix));
      }
      DUREES.forEach(function (d) {
        var b = document.createElement("button");
        b.type = "button"; b.setAttribute("data-id", d.id);
        b.style.cssText = "position:relative;flex:1;min-height:58px;border:1.5px solid #1E2740;border-radius:12px;color:#F6F1E7;padding:10px 2px 5px;font-size:12px;line-height:1.25";
        b.innerHTML = "<b>" + t(d.court, d.courtEn) + "</b><br><span style=\"font-size:11px;color:#F0906B\">" + d.prix.replace(" FCFA", " F") + "</span>" +
          "<br><span style=\"font-size:10px;color:#5FC98F\">" + (t(d.note, d.noteEn) || "&nbsp;") + "</span>" +
          (d.badge ? "<span style=\"position:absolute;top:-9px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:9px;font-weight:800;padding:1px 7px;border-radius:999px;background:#F3A94E;color:#1a1206\">⭐ " + t(d.badge, d.badgeEn) + "</span>" : "");
        b.onclick = function () { choix = d.id; maj(); };
        seg.appendChild(b);
      });
      pay.onclick = function () { payer(choix); };
      maj();
      box.appendChild(plus);

      /* Les autres forfaits : une ligne chacun, le detail au toucher */
      /* 18/12 : une seule offre Diisoo Pro (tout compris). Le pack a vie 5 000 F n'est plus vendu ;
         ceux qui l'ont deja achete gardent le Business a vie (acces "commercants" inchange). */
      var BTN_WA = '<button type="button" class="dp-wa-s" style="display:block;width:100%;min-height:40px;margin-top:8px;border:0;border-radius:12px;background:#25D366;color:#0B1220;font-size:13px;font-weight:800">' + t("💬 Je suis intéressé (WhatsApp)", "💬 I'm interested (WhatsApp)") + '</button>';
      var html = ligne(t("🏢 Entreprise : former tout un groupe", "🏢 Companies: train a whole group"), t("Voir", "See"),
        t("Tu veux former tes vendeurs ou toute ton équipe ? On te fait un prix pour le groupe.", "Want to train your sellers or your whole team? We'll give you a group price.") + BTN_WA);
      var serv = ["visa", "coaching", "pro"].map(function (id) {
        var o = offre(id); if (!o) return "";
        var e = (EN && SERV_EN[id]) || o;
        return '<div style="margin-top:6px"><b style="color:#F6F1E7">' + o.icone + " " + e.titre + '</b> <span style="color:#F0906B;white-space:nowrap">' + e.prix + '</span>' +
          (EN ? ' <span style="color:#F3C77A;white-space:nowrap">(' + environ(nombre(e.prix.split("/")[0])) + ')</span>' : "") + '<br>' + e.texte + '</div>';
      }).join("");
      if (serv) html += ligne("🤝 " + t(NOM_SERVICES.fr, NOM_SERVICES.en), t("Voir", "See"), t("Un accompagnement humain, en plus de l'appli.", "Human support, on top of the app.") + serv + BTN_WA);
      var liste = el(html, "padding:2px 12px");
      Array.prototype.forEach.call(liste.querySelectorAll(".dp-wa-s"), function (b) {
        b.onclick = function () { wa(EN ? "Hello Diisoo, I'm interested in your services." : msg("msgServices", "Bonjour Diisoo, je suis intéressé par vos services.")); };
      });
      /* Code Diisoo Pro : le montrer à celui qui l'a, sinon permettre de l'entrer */
      (function () {
        var actif = {}, code = ""; try { actif = lireAcces(); code = monCodePro(); } catch (e) { return; }
        var c;
        if ((actif.premium || actif.commercants) && code) {
          c = el('<div style="font-size:12px;color:#C9BFA8">' + t("Ton code Diisoo Pro. Garde-le : il ouvre ton accès sur un autre téléphone.", "Your Diisoo Pro code. Keep it: it opens your access on another phone.") + '</div>' +
            '<div class="dp-code" style="font-size:22px;font-weight:800;letter-spacing:.12em;color:#5FC98F;text-align:center;margin-top:4px;user-select:all;-webkit-user-select:all">' + code.slice(0, 5) + " " + code.slice(5) + '</div>', "border-color:#2F7D55");
        } else {
          c = el(ligne("🔑 " + t("J'ai déjà un code", "I already have a code"), t("Entrer", "Enter"),
            '<div style="display:flex;gap:6px"><input class="dp-ci" autocomplete="off" autocapitalize="characters" maxlength="14" aria-label="Code" placeholder="ABCDE 23456" style="flex:1;min-width:0;min-height:44px;font-size:16px;color:#F6F1E7;background:#0B0F1C;border:1px solid #2A3454;border-radius:12px;padding:0 12px"><button type="button" class="dp-cb" style="min-height:44px;padding:0 16px;border:0;border-radius:12px;font-weight:800;background:#25D366;color:#06210F">OK</button></div><div class="dp-ce" role="status" style="min-height:16px;margin-top:4px;color:#F0906B"></div>'), "padding:2px 12px");
          var dit = { forme: t("Le code a 10 lettres ou chiffres.", "The code has 10 letters or digits."), numero: t("Ajoute d'abord ton numéro WhatsApp, puis reviens ici.", "Add your WhatsApp number first, then come back."), reseau: t("Pas de connexion. Réessaie.", "No connection. Try again."), refus: t("Ce code ne va pas avec ton numéro. Vérifie les deux.", "This code does not match your number. Check both.") };
          c.querySelector(".dp-cb").onclick = function () {
            var b = this, e = c.querySelector(".dp-ce"); b.disabled = true; e.textContent = "...";
            entrerCodePro(c.querySelector(".dp-ci").value).then(function (r) {
              b.disabled = false; e.textContent = dit[r] || "";
              if (r === "ok") { try { toast(t("Diisoo Pro est ouvert sur ce téléphone.", "Diisoo Pro is open on this phone.")); renderPremium(); } catch (x) {} }
            });
          };
        }
        box.appendChild(c);
      })();
      box.appendChild(liste);
      /* un seul forfait ouvert a la fois, pour rester sans defilement */
      Array.prototype.forEach.call(box.querySelectorAll("details"), function (d) {
        d.addEventListener("toggle", function () {
          if (!d.open) return;
          Array.prototype.forEach.call(box.querySelectorAll("details"), function (x) { if (x !== d) x.open = false; });
        });
      });

      /* 18/12 (retour de Babacar) : plus de bloc WhatsApp ni de bouton Offrir en bas (repetition) */
    } catch (e) { console.error("[diisoo-premium]", e); }
    enCours = false;
  }

  var orig = window.renderPremium;
  if (typeof orig === "function") {
    window.renderPremium = function () {
      ajuster();
      var r = orig.apply(this, arguments);
      setTimeout(habiller, 50);
      return r;
    };
  }
  try {
    new MutationObserver(function () { setTimeout(habiller, 30); })
      .observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
  ajuster();

  window.DiisooPremium = { version: 7, prix: PRIX };
})();
