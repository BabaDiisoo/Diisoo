/* diisoo-premium.js v6 : ecran Premium court, une seule offre Diisoo Pro (tout compris), detail au toucher. Prix : voir PRIX. */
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
    { id: "plus30", court: "30 jours", prix: PRIX.plus30, note: "" },
    { id: "plus90", court: "90 jours", prix: PRIX.plus90, note: "soit 2 000 F/mois", badge: "Le plus choisi" },
    { id: "plus365", court: "1 an", prix: PRIX.plus365, note: "soit 1 667 F/mois" }
  ];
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
      box.innerHTML = "";
      /* Phrase statique de l'ancienne commande par WhatsApp : contredit le paiement PayTech */
      var vieux = box.parentNode && box.parentNode.querySelector("p.text-\\[10px\\]");
      if (vieux && /Après votre message WhatsApp/.test(vieux.textContent)) vieux.remove();

      var COCHE = "display:flex;align-items:center;gap:5px;font-size:12px;font-weight:700;color:#F6F1E7";
      var plus = el('<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px 8px">' +
        ["Anglais général", "Business", "Examens", "Corrige-moi"].map(function (t) {
          return '<div style="' + COCHE + '"><span style="color:#5FC98F;font-weight:900">✓</span>' + t + '</div>';
        }).join("") + '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-top:10px;padding-top:8px;border-top:1px solid #1E2740"><div style="font-size:13px;font-weight:800;color:#F6F1E7">Choisis ta durée</div>' +
        '<div style="font-size:10px;color:#5FC98F">Sans renouvellement auto</div></div>' +
        '<div class="dp-seg" style="display:flex;gap:6px;margin-top:14px"></div>' +
        '<button type="button" class="dp-pay" style="margin-top:8px;' + BTN + '"></button>' +
        '<div style="' + SOUS + '">Wave, Orange Money, Visa, Mastercard.' +
          (new Date() < new Date("2027-01-01T00:00:00") ? " Tes jours commencent le 1er janvier 2027." : " Activation immédiate.") +
          (function () { try { return lireAcces().commercants ? " Ton Business à vie reste à toi." : ""; } catch (e) { return ""; } })() + '</div>', "margin-top:0");
      var seg = plus.querySelector(".dp-seg"), pay = plus.querySelector(".dp-pay");
      function maj() {
        var d = DUREES.filter(function (x) { return x.id === choix; })[0];
        Array.prototype.forEach.call(seg.children, function (b) {
          var on = b.getAttribute("data-id") === choix;
          b.style.borderColor = on ? "#F3A94E" : "#1E2740";
          b.style.background = on ? "#2A2113" : "#0B0F1C";
        });
        pay.textContent = "💳 Payer " + d.prix;
      }
      DUREES.forEach(function (d) {
        var b = document.createElement("button");
        b.type = "button"; b.setAttribute("data-id", d.id);
        b.style.cssText = "position:relative;flex:1;min-height:58px;border:1.5px solid #1E2740;border-radius:12px;color:#F6F1E7;padding:4px 2px;font-size:12px;line-height:1.25";
        b.innerHTML = "<b>" + d.court + "</b><br><span style=\"font-size:11px;color:#F0906B\">" + d.prix.replace(" FCFA", " F") + "</span>" +
          "<br><span style=\"font-size:10px;color:#5FC98F\">" + (d.note || "&nbsp;") + "</span>" +
          (d.badge ? "<span style=\"position:absolute;top:-9px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:9px;font-weight:800;padding:1px 7px;border-radius:999px;background:#F3A94E;color:#1a1206\">⭐ " + d.badge + "</span>" : "");
        b.onclick = function () { choix = d.id; maj(); };
        seg.appendChild(b);
      });
      pay.onclick = function () { payer(choix); };
      maj();
      box.appendChild(plus);

      /* Les autres forfaits : une ligne chacun, le detail au toucher */
      /* 18/12 : une seule offre Diisoo Pro (tout compris). Le pack a vie 5 000 F n'est plus vendu ;
         ceux qui l'ont deja achete gardent le Business a vie (acces "commercants" inchange). */
      var html = ligne("🏢 Entreprise : former tout un groupe", "Voir",
        "Tu veux former tes vendeurs ou toute ton équipe ? On te fait un prix pour le groupe." +
        '<button type="button" class="dp-wa-s" style="display:block;width:100%;min-height:40px;margin-top:8px;border:0;border-radius:12px;background:#25D366;color:#0B1220;font-size:13px;font-weight:800">💬 Je suis intéressé (WhatsApp)</button>');
      var serv = ["visa", "coaching", "pro"].map(function (id) {
        var o = offre(id); if (!o) return "";
        return '<div style="margin-top:6px"><b style="color:#F6F1E7">' + o.icone + " " + o.titre + '</b> <span style="color:#F0906B;white-space:nowrap">' + o.prix + '</span><br>' + o.texte + '</div>';
      }).join("");
      if (serv) html += ligne("🤝 Services ABC-GLOBAL", "Voir", "Un accompagnement humain, en plus de l'appli." + serv +
        '<button type="button" class="dp-wa-s" style="display:block;width:100%;min-height:40px;margin-top:8px;border:0;border-radius:12px;background:#25D366;color:#0B1220;font-size:13px;font-weight:800">💬 Je suis intéressé (WhatsApp)</button>');
      var liste = el(html, "padding:2px 12px");
      Array.prototype.forEach.call(liste.querySelectorAll(".dp-wa-s"), function (b) {
        b.onclick = function () { wa(msg("msgServices", "Bonjour Diisoo, je suis intéressé par vos services.")); };
      });
      box.appendChild(liste);
      /* un seul forfait ouvert a la fois, pour rester sans defilement */
      Array.prototype.forEach.call(box.querySelectorAll("details"), function (d) {
        d.addEventListener("toggle", function () {
          if (!d.open) return;
          Array.prototype.forEach.call(box.querySelectorAll("details"), function (x) { if (x !== d) x.open = false; });
        });
      });

      var slot = document.createElement("div");
      slot.id = "dp-cad-slot"; slot.className = "dp-t"; slot.style.marginTop = "10px";
      box.appendChild(slot);

      if (WA) {
        var w = document.createElement("div");
        w.className = "dp-t";
        w.style.cssText = "margin-top:10px";
        var SB = "flex:1;min-height:40px;border:1px solid #25D366;border-radius:12px;background:transparent;color:#5FC98F;font-size:11.5px;font-weight:800;line-height:1.2;padding:4px";
        /* 18/12 : un seul bouton WhatsApp ; au toucher, on choisit le motif */
        w.innerHTML = '<button type="button" data-q="o" style="display:block;width:100%;' + SB + '">💬 Une question ? Écris-nous sur WhatsApp</button>' +
          '<div data-q="c" hidden style="margin-top:6px"><div style="font-size:11px;color:#A69C86;text-align:center;margin-bottom:5px">C\'est pour quoi ?</div>' +
          '<div style="display:flex;gap:6px"><button type="button" data-q="p" style="' + SB + '">💳 Problème de paiement</button>' +
          '<button type="button" data-q="s" style="' + SB + '">🤝 Intéressé par nos services</button></div></div>';
        w.querySelector('[data-q="o"]').onclick = function () { var c = w.querySelector('[data-q="c"]'); c.hidden = !c.hidden; };
        w.querySelector('[data-q="p"]').onclick = function () { wa(msg("msgPaiement", "Bonjour Diisoo, j'ai un problème de paiement.")); };
        w.querySelector('[data-q="s"]').onclick = function () { wa(msg("msgServices", "Bonjour Diisoo, je suis intéressé par vos services.")); };
        box.appendChild(w);
      }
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

  window.DiisooPremium = { version: 6, prix: PRIX };
})();
