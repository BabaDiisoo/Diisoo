/* diisoo-chat.js v1 (26 déc. 2026) : « Chatter avec IA Diisoo », une vraie discussion en anglais, comme avec ChatGPT.
 * Demande de Babacar (25 déc.) : l'IA mène la discussion, suit une logique pour capter l'apprenant, raisonne, est proactive ;
 * l'apprenant doit voir qu'il y a une fonction « chatter » ; pendant la discussion l'écran ne doit pas se mettre en veille.
 * - Le rond « IA Diisoo » (barre du bas) ouvre maintenant cet écran : discussion libre ou 7 situations (se présenter, marché, voyage,
 *   entretien d'embauche, visa, taxi, restaurant). L'ancien coach (questions sur l'appli ou la grammaire) reste à un toucher.
 * - L'IA répond au fil des mots (serveur « ia-diisoo-chat »), garde le fil de la discussion, finit toujours par une question,
 *   corrige avec douceur sous le message de l'élève (règle en français), aide en français si l'élève bloque, propose 3 idées de réponse.
 * - Proactive : si l'élève ne répond pas, elle l'aide au bout de 25 s ; à la fin d'une situation, bilan (bravo, point à travailler,
 *   phrases à retenir, note sur 10).
 * - L'écran reste allumé tant que le chat est ouvert (Wake Lock, avec repli vidéo muette) ; on peut écrire pendant que l'IA répond
 *   (le message part juste après), l'écran ne saute pas (on ne défile que si l'élève est déjà en bas).
 * - Micro : un toucher pour parler, l'envoi se fait tout seul à la fin de la phrase. Mode « 🎧 voix » : l'IA lit sa réponse puis réécoute.
 * Interrupteur : ?chat=0 coupe sur ce téléphone (retour à l'ancien IA Diisoo), ?chat=1 rallume. Allumé par défaut. */
(function () {
  "use strict";
  if (window.DiisooChat) return;
  var actif = true;
  try {
    var mq = /[?&]chat=([01])/.exec(location.search);
    if (mq) localStorage.setItem("diisoo_chat", mq[1]);
    actif = (localStorage.getItem("diisoo_chat") || "1") === "1";
  } catch (e) {}
  if (!actif) return;

  var LS = "diisoo_chat_v1", FIN_SCENE = 6, FIN_LIBRE = 8, MAXM = 40;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function noter(nom, d) { try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", nom, String(d == null ? "" : d).slice(0, 60)); } catch (e) {} }
  function idees(s) { return String(s || "").split("|").map(function (x) { return x.trim(); }).filter(Boolean); }

  /* Situations : o = première phrase de l'IA (anglais), f = sa traduction, i = idées de réponse (séparées par |) */
  var SC = {
    libre: { e: "💬", n: "Discussion libre", s: "On parle de ta vie, de tes projets, de ce que tu aimes",
      o: "Hi{N}! I'm IA Diisoo, your English friend. Let's chat like on WhatsApp. How is your day going?",
      f: "Salut ! Je suis IA Diisoo, ton ami pour l'anglais. On discute comme sur WhatsApp. Comment se passe ta journée ?",
      i: "My day is good, thank you!|I am a bit tired today.|I am at work right now." },
    presentation: { e: "🙋", n: "Se présenter", s: "Ton nom, ta ville, ton travail, ta famille",
      o: "Hi! I'm new at this workshop in Dakar. I'm Diisoo. What's your name?",
      f: "Salut ! Je suis nouveau à cet atelier à Dakar. Je m'appelle Diisoo. Comment tu t'appelles ?",
      i: "My name is {P}.|Nice to meet you, I'm {P}.|Hello! I'm {P}, from Thiès." },
    marche: { e: "🛍️", n: "Au marché", s: "Demander, comparer, négocier le prix",
      o: "Welcome to my shop at Sandaga market! I have beautiful fabric, clothes and shoes. What are you looking for today?",
      f: "Bienvenue dans ma boutique au marché Sandaga ! J'ai du beau tissu, des habits et des chaussures. Tu cherches quoi aujourd'hui ?",
      i: "I'm looking for a shirt.|I want to buy wax fabric.|I'm just looking, thank you." },
    voyage: { e: "✈️", n: "À l'aéroport", s: "Enregistrement, bagages, siège, voyage",
      o: "Good morning, welcome to Blaise Diagne airport. Can I see your passport, please? Where are you flying today?",
      f: "Bonjour, bienvenue à l'aéroport Blaise Diagne. Ton passeport, s'il te plaît ? Tu pars où aujourd'hui ?",
      i: "Here is my passport. I'm going to Paris.|I am flying to New York.|I'm going to Canada for my studies." },
    entretien: { e: "💼", n: "Entretien d'embauche", s: "Expérience, qualités, motivation",
      o: "Good morning, please have a seat. Thank you for coming. Which job are you applying for today?",
      f: "Bonjour, asseyez-vous. Merci d'être venu. Pour quel poste postulez-vous aujourd'hui ?",
      i: "I'm applying for the receptionist job.|I want the sales assistant job.|I'm here for the driver position." },
    visa: { e: "🛂", n: "Entretien visa", s: "Motif, durée, qui paie, retour au Sénégal",
      o: "Good morning, please have a seat. This is a practice visa interview. What is the purpose of your trip?",
      f: "Bonjour, asseyez-vous. C'est un entretien de visa pour s'entraîner. Quel est le motif de votre voyage ?",
      i: "I am going to visit my family.|I'm travelling for business.|I want to study abroad." },
    taxi: { e: "🚕", n: "En taxi", s: "Destination, prix, petite discussion",
      o: "Hello, get in! Where are you going today?",
      f: "Bonjour, monte ! Tu vas où aujourd'hui ?",
      i: "I'm going to the airport, please.|Take me to Sandaga market.|How much to go to Thiès?" },
    restaurant: { e: "🍽️", n: "Au restaurant", s: "Commander, demander, payer",
      o: "Good evening and welcome! A table for how many people?",
      f: "Bonsoir et bienvenue ! Une table pour combien de personnes ?",
      i: "A table for two, please.|Just me, thank you.|We are four people." }
  };
  var ORDRE = ["presentation", "marche", "voyage", "entretien", "visa", "taxi", "restaurant"];

  var CSS =
    "#dch{position:fixed;inset:0;z-index:99998;display:none;flex-direction:column;background:#0B141A;color:#E9EDEF;font-family:system-ui,-apple-system,sans-serif;overscroll-behavior:contain}" +
    "#dch *{box-sizing:border-box}" +
    "#dch .ch-top{flex:none;display:flex;align-items:center;gap:8px;padding:max(8px,env(safe-area-inset-top)) 8px 8px;background:#1F2C34}" +
    "#dch .ch-top button{min-width:44px;min-height:44px;border:0;background:none;color:#E9EDEF;font-size:21px;border-radius:22px}" +
    "#dch .ch-av{flex:none;width:40px;height:40px;border-radius:50%;padding:2px;background:conic-gradient(from 200deg,#F3A94E,#E1693F,#C2366B,#7A4DD8,#2FA4E7,#25D366,#F3A94E)}" +
    "#dch .ch-av i{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;background:#0B141A;font:800 12px system-ui;font-style:normal}" +
    "#dch .ch-nom{flex:1 1 auto;min-width:0}#dch .ch-nom b{display:block;font-size:16px}" +
    "#dch .ch-nom small{display:block;font-size:12.5px;color:#8696A0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "#dch .ch-nom small.ecrit{color:#25D366}" +
    "#dch .ch-top .ch-voix[aria-pressed=true]{background:#00A884}" +
    "#dch .ch-prog{flex:none;height:3px;background:#1F2C34}#dch .ch-prog i{display:block;height:100%;width:0;background:#25D366;transition:width .4s}" +
    "#dch .ch-fil{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 10px 8px;display:flex;flex-direction:column;gap:6px;overflow-anchor:auto}" +
    "#dch .m{max-width:86%;padding:8px 11px 7px;border-radius:12px;font-size:15.5px;line-height:1.42;white-space:pre-wrap;word-wrap:break-word}" +
    "#dch .m.moi{align-self:flex-end;background:#005C4B;border-top-right-radius:3px}" +
    "#dch .m.ia{align-self:flex-start;background:#1F2C34;border-top-left-radius:3px}" +
    "#dch .m.ia .fr{display:block;margin-top:6px;font-size:13.5px;line-height:1.35;color:#A8B4BA;font-style:italic}" +
    "#dch .m .lire{display:flex;width:max-content;align-items:center;margin-top:6px;min-height:34px;padding:0 10px;border:1px solid #2A3942;border-radius:17px;background:none;color:#8696A0;font-size:13px}" +
    "#dch .corr{align-self:flex-end;max-width:86%;margin-top:-2px;padding:7px 10px;border-radius:10px;background:#13232B;border:1px solid #1F3A44;font-size:13.5px;line-height:1.4;color:#C9D1D5}" +
    "#dch .corr b{color:#7EE2B8;font-weight:700}#dch .corr span{display:block;color:#8696A0;margin-top:3px}" +
    "#dch .corr button{margin-top:5px;min-height:32px;padding:0 10px;border:1px solid #2A3942;border-radius:16px;background:none;color:#8696A0;font-size:12.5px}" +
    "#dch .m.info{align-self:center;max-width:92%;background:#182229;color:#8696A0;font-size:13px;text-align:center}" +
    "#dch .m.info button{display:block;margin:8px auto 0;min-height:42px;padding:0 16px;border:0;border-radius:21px;background:#00A884;color:#fff;font-size:14.5px;font-weight:700}" +
    "#dch .m.aide{align-self:flex-start;background:#2A2416;color:#F3D9A4;border:1px solid #4A3B1C;font-size:14px}" +
    "#dch .points i{display:inline-block;width:7px;height:7px;margin:0 2px;border-radius:50%;background:#8696A0;animation:chPt 1.2s infinite}" +
    "#dch .points i:nth-child(2){animation-delay:.2s}#dch .points i:nth-child(3){animation-delay:.4s}@keyframes chPt{0%,60%,100%{opacity:.25}30%{opacity:1}}" +
    "#dch .fin{align-self:stretch;margin:6px 4px;padding:12px;border-radius:14px;background:linear-gradient(135deg,#17303A,#1B2A20);border:1px solid #24504A;text-align:center}" +
    "#dch .fin p{margin:0 0 8px;font-size:15px}#dch .fin button{min-height:44px;margin:3px;padding:0 16px;border:0;border-radius:22px;background:#00A884;color:#fff;font-size:14.5px;font-weight:700}" +
    "#dch .fin button.sec{background:#26343C;color:#E9EDEF}" +
    "#dch .bilan{align-self:stretch;margin:6px 2px;padding:14px;border-radius:14px;background:#111E24;border:1px solid #24504A;font-size:14.5px;line-height:1.45}" +
    "#dch .bilan h3{margin:0 0 6px;font-size:17px}#dch .bilan .note{font-size:22px;letter-spacing:2px;color:#F3C77A}" +
    "#dch .bilan .lg{margin-top:8px}#dch .bilan .lg b{display:block;font-size:12.5px;color:#8696A0;text-transform:uppercase;letter-spacing:.04em}" +
    "#dch .bilan .ret{display:flex;align-items:center;gap:8px;margin-top:5px;padding:7px 9px;border-radius:9px;background:#18282F}" +
    "#dch .bilan .ret span{flex:1}#dch .bilan .ret button{flex:none;min-width:40px;min-height:36px;border:1px solid #2A3942;border-radius:18px;background:none;color:#C9D1D5}" +
    "#dch .ch-idees{flex:none;display:flex;gap:6px;overflow-x:auto;padding:6px 8px 0;scrollbar-width:none;-webkit-overflow-scrolling:touch}" +
    "#dch .ch-idees::-webkit-scrollbar{display:none}#dch .ch-idees:empty{display:none}" +
    "#dch .ch-idees small{flex:none;align-self:center;color:#8696A0;font-size:12.5px}" +
    "#dch .ch-idees button{flex:none;min-height:40px;max-width:78vw;padding:0 13px;border:1px solid #2A3942;border-radius:20px;background:#111B21;color:#7EE2B8;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "#dch .ch-idees.bouge button{animation:chBouge .7s 2}@keyframes chBouge{30%{transform:translateY(-4px)}60%{transform:translateY(1px)}}" +
    "#dch .ch-bas{flex:none;display:flex;align-items:flex-end;gap:8px;padding:8px 8px max(8px,env(safe-area-inset-bottom))}" +
    "#dch textarea{flex:1 1 auto;min-height:46px;max-height:120px;padding:12px 15px;border:0;border-radius:24px;background:#1F2C34;color:#E9EDEF;font-size:16px;line-height:1.35;resize:none;outline:none;font-family:inherit}" +
    "#dch .ch-rond{flex:none;width:48px;height:48px;border-radius:50%;border:0;background:#00A884;color:#fff;font-size:20px}" +
    "#dch .ch-rond.ecoute{background:#E1693F;animation:chPulse 1s infinite}@keyframes chPulse{50%{transform:scale(1.1)}}" +
    /* écran d'accueil du chat */
    "#dch .ch-acc{flex:1 1 auto;overflow-y:auto;padding:16px 14px max(20px,env(safe-area-inset-bottom))}" +
    "#dch .ch-hero{padding:16px;border-radius:16px;background:linear-gradient(140deg,#123A33,#1B2440);border:1px solid #2A4B57}" +
    "#dch .ch-hero h2{margin:0 0 6px;font-size:21px}#dch .ch-hero p{margin:0;color:#C9D1D5;font-size:14.5px;line-height:1.45}" +
    "#dch .ch-go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:54px;margin-top:12px;border:0;border-radius:27px;background:#25D366;color:#06281A;font-size:17px;font-weight:800}" +
    "#dch .ch-rep{display:block;width:100%;min-height:48px;margin-top:10px;border:1px solid #2A4B57;border-radius:24px;background:#13232B;color:#E9EDEF;font-size:15px;font-weight:600}" +
    "#dch .ch-t{margin:18px 2px 8px;font-size:14px;font-weight:700;color:#A8B4BA}" +
    "#dch .ch-grille{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    "#dch .ch-grille button{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-height:86px;padding:11px;border:1px solid #23333C;border-radius:14px;background:#111B21;color:#E9EDEF;text-align:left}" +
    "#dch .ch-grille button i{font-style:normal;font-size:22px}#dch .ch-grille button b{font-size:14.5px}#dch .ch-grille button small{font-size:12px;color:#8696A0;line-height:1.3}" +
    "#dch .ch-liens{margin-top:16px;display:flex;flex-direction:column;gap:8px}" +
    "#dch .ch-liens button{min-height:46px;border:0;border-radius:12px;background:#16232A;color:#C9D1D5;font-size:14.5px;text-align:left;padding:0 14px}";

  var ov, fil, champ, envoi, micro, barreIdees, sousTitre, prog, boutonVoix, acc, zoneChat;
  var etat = null;          /* { sc, m: [...], tour, fini } */
  var occupe = false, attente = [], voixAuto = false, ecoute = null, minuteur = null, aidesDonnees = 0, ctl = null;
  var gen = 0;    /* change à chaque nouvelle discussion ou sortie : une réponse en retard d'une ancienne discussion est ignorée */
  var parole = 0; /* numéro de la dernière phrase lue : seule elle peut relancer le micro */
  function couper() { gen++; try { ctl && ctl.abort(); } catch (e) {} ctl = null; occupe = false; attente = []; }

  /* ---------- mémoire de la discussion (sur le téléphone) ---------- */
  function lireEtat() { try { var x = JSON.parse(localStorage.getItem(LS) || "null"); return x && SC[x.sc] && Array.isArray(x.m) ? x : null; } catch (e) { return null; } }
  function garder() { try { if (etat) { etat.m = etat.m.slice(-MAXM); localStorage.setItem(LS, JSON.stringify(etat)); } } catch (e) {} }

  /* ---------- l'élève ---------- */
  var BUTS_EN = { visa: "getting a visa or travelling abroad", travail: "work", examen: "passing an English exam", commerce: "business and selling", plaisir: "fun and personal growth" };
  function prenom() { try { var p = JSON.parse(localStorage.getItem("diisoo_profile") || "{}") || {}; var n = String(p.first_name || "").trim(); return n === "Ami" ? "" : n.slice(0, 30); } catch (e) { return ""; } }
  function niveau() {
    try { var n = window.DiisooOrga && window.DiisooOrga.niveau ? window.DiisooOrga.niveau("general") : null; if (n) return String(n).slice(0, 30); } catch (e) {}
    try { var x = typeof getXP === "function" ? getXP().total : 0; return x < 150 ? "beginner" : x < 600 ? "elementary" : "intermediate"; } catch (e) { return "beginner"; }
  }
  function debutant() { return /begin|d[ée]but|^1$|a1|a2|elementary/i.test(niveau()); }
  function profil() { var b = ""; try { b = BUTS_EN[localStorage.getItem("diisoo_ia_but") || ""] || ""; } catch (e) {} return { prenom: prenom(), but: b, niveau: niveau() }; }
  function fautes() {
    var l = [];
    try { l = (JSON.parse(localStorage.getItem("diisoo_ia_fautes") || "[]") || []).slice(0, 4).map(function (f) { return { donne: f.d || "", juste: f.j || "" }; }); } catch (e) {}
    try { if (window.DiisooExamensSenegal && DiisooExamensSenegal.fautes) l = l.concat(DiisooExamensSenegal.fautes().slice(0, 2).map(function (f) { return { donne: f.d || "", juste: f.j || "" }; })); } catch (e) {}
    return l.slice(0, 6);
  }
  function simplifie(t) { return String(t || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
  function garderFaute(dit, juste) {
    try {
      dit = String(dit || "").trim(); juste = String(juste || "").trim();
      if (!dit || !juste || simplifie(dit) === simplifie(juste)) return;
      var l = JSON.parse(localStorage.getItem("diisoo_ia_fautes") || "[]") || [];
      l = l.filter(function (f) { return simplifie(f.d) !== simplifie(dit); }); l.unshift({ d: dit.slice(0, 160), j: juste.slice(0, 160), t: Date.now() });
      localStorage.setItem("diisoo_ia_fautes", JSON.stringify(l.slice(0, 8)));
    } catch (e) {}
  }
  function appareil() { try { var a = localStorage.getItem("diisoo_ia_appareil"); if (!a) { a = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("diisoo_ia_appareil", a); } return a; } catch (e) { return ""; } }

  /* ---------- écran toujours allumé ---------- */
  var verrou = null, videoRepli = null;
  function garderEcran() {
    if (!ov || ov.style.display !== "flex" || document.hidden) return;
    try {
      if (navigator.wakeLock && navigator.wakeLock.request) {
        if (verrou) return;
        navigator.wakeLock.request("screen").then(function (l) { verrou = l; l.addEventListener("release", function () { verrou = null; }); }).catch(repliEcran);
        return;
      }
    } catch (e) {}
    repliEcran();
  }
  /* repli (anciens iPhone) : une petite vidéo muette qui tourne en boucle empêche la mise en veille */
  function repliEcran() {
    try {
      if (videoRepli) { videoRepli.play().catch(function () {}); return; }
      var c = document.createElement("canvas"); c.width = c.height = 2; if (!c.captureStream) return;
      var cx = c.getContext("2d"), n = 0; setInterval(function () { if (videoRepli && !videoRepli.paused) { cx.fillStyle = (n++ % 2) ? "#000" : "#010101"; cx.fillRect(0, 0, 2, 2); } }, 1000);
      var v = document.createElement("video"); v.muted = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.loop = true;
      v.style.cssText = "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-10px;top:-10px";
      v.srcObject = c.captureStream(1); document.body.appendChild(v); videoRepli = v; v.play().catch(function () {});
    } catch (e) {}
  }
  function libererEcran() { try { if (verrou) verrou.release(); } catch (e) {} verrou = null; try { if (videoRepli) videoRepli.pause(); } catch (e) {} }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { verrou = null; garderEcran(); } });

  /* ---------- voix ---------- */
  function voixAnglaise() {
    try { var vs = speechSynthesis.getVoices() || []; return vs.filter(function (v) { return /^en[-_]GB/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en[-_]US/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null; } catch (e) { return null; }
  }
  function dire(t, ensuite) {
    try {
      var id = ++parole; speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(t || "").replace(/[\u{1F300}-\u{1FAFF}]/gu, "")), v = voixAnglaise();
      if (v) u.voice = v; u.lang = (v && v.lang) || "en-GB"; u.rate = debutant() ? 0.88 : 0.97;
      u.onend = u.onerror = function () { if (id === parole && ensuite) ensuite(); };
      speechSynthesis.speak(u);
    } catch (e) { if (ensuite) ensuite(); }
  }
  function boutonLire(t) { var b = el("button", "lire", "🔊 Écouter"); b.type = "button"; b.onclick = function () { dire(t); }; return b; }

  /* ---------- affichage ---------- */
  function enBas() { return !fil || fil.scrollHeight - fil.scrollTop - fil.clientHeight < 90; }
  function descendre(force) { if (fil && (force || enBas())) fil.scrollTop = fil.scrollHeight; }
  function bulleMoi(t, voix) { var m = el("div", "m moi"); m.textContent = (voix ? "🎤 " : "") + t; fil.appendChild(m); descendre(true); return m; }
  function bulleInfo(t, bouton, action) {
    var m = el("div", "m info"); m.textContent = t;
    if (bouton) { var b = el("button", null, esc(bouton)); b.type = "button"; b.onclick = function () { m.remove(); action(); }; m.appendChild(b); }
    fil.appendChild(m); descendre(true); return m;
  }
  function remplirIA(m, texte, fr) {
    m.textContent = texte;
    if (fr) { var f = el("span", "fr"); f.textContent = "🇫🇷 " + fr; m.appendChild(f); }
  }
  function bulleIA(texte, fr, place) { var m = el("div", "m ia"); remplirIA(m, texte, fr); m.appendChild(boutonLire(texte)); if (place && place.parentNode === fil) fil.insertBefore(m, place); else fil.appendChild(m); return m; }
  function carteCorr(apres, c) {
    if (!c || !c.b) return;
    var d = el("div", "corr"); d.innerHTML = "✏️ Plus juste : <b>" + esc(c.b) + "</b>" + (c.r ? "<span>" + esc(c.r) + "</span>" : "");
    d.appendChild(boutonLire(c.b)).className = ""; d.lastChild.textContent = "🔊 Écouter";
    if (apres && apres.parentNode === fil) fil.insertBefore(d, apres.nextSibling); else fil.appendChild(d);
  }
  function montrerIdees(liste) {
    barreIdees.innerHTML = ""; barreIdees.classList.remove("bouge");
    if (!liste || !liste.length) return;
    barreIdees.appendChild(el("small", null, "💡"));
    liste.slice(0, 3).forEach(function (t) {
      var b = el("button"); b.type = "button"; b.textContent = t;
      b.onclick = function () { champ.value = t.indexOf("{P}") >= 0 ? t.replace("{P}", prenom() || "...") : t; majBoutons(); champ.focus(); try { champ.setSelectionRange(champ.value.length, champ.value.length); } catch (e) {} noter("chat_idee", etat && etat.sc); };
      barreIdees.appendChild(b);
    });
  }
  function majProgres() {
    if (!prog || !etat) return; var max = etat.sc === "libre" ? FIN_LIBRE : FIN_SCENE;
    prog.firstChild.style.width = Math.min(100, Math.round(100 * etat.tour / max)) + "%";
  }
  function statut(t, ecrit) { if (!sousTitre) return; sousTitre.textContent = t; sousTitre.classList.toggle("ecrit", !!ecrit); }
  function statutRepos() { if (etat) statut(SC[etat.sc].e + " " + SC[etat.sc].n + (etat.sc === "libre" ? "" : " · " + Math.min(etat.tour, FIN_SCENE) + "/" + FIN_SCENE)); }

  /* « texte \n CORR: a => b || règle \n FR: ... \n IDEES: x | y | z \n RELANCE: ... » */
  function lignes(tout, premier) {
    var o = { texte: "", corr: null, fr: "", idees: [], relance: "" }, txt = [];
    var L = String(tout || "").replace(/\r/g, "").replace(/([^\n])\s+(CORR|FR|IDEES|RELANCE)\s*:\s/g, "$1\n$2: ").split("\n");
    L.forEach(function (l, i) {
      var m = /^[\s*"-]*(CORR|FR|IDEES|RELANCE)\s*:\s*(.*)$/.exec(l);
      if (m) {
        var v = m[2].trim();
        if (m[1] === "CORR") { var p = v.split("||"), ab = (p[0] || "").split("=>"); if (ab[1]) o.corr = { a: ab[0].trim().replace(/^["«\s]+|["»\s]+$/g, ""), b: ab[1].trim().replace(/^["«\s]+|["»\s]+$/g, ""), r: (p[1] || "").trim() }; }
        else if (m[1] === "FR") o.fr = v; else if (m[1] === "IDEES") o.idees = idees(v); else o.relance = v;
      }
      else if (i === L.length - 1 && i > 0 && /^\s*(C|CO|COR|CORR|F|FR|ID|IDE|IDEE|IDEES|R|RE|REL|RELA|RELAN|RELANC|RELANCE)\s*$/.test(l)) { /* début d'une ligne spéciale : on attend la suite */ }
      else txt.push(l);
    });
    var t = txt.join(" ").replace(/[*_]{1,2}/g, "").replace(/\s+/g, " ").trim();
    if (!premier) { var t2 = t.replace(/^(hi|hello|hey|salut|bonjour|welcome)(\s+[A-Za-zÀ-ÿ'-]+){0,3}\s*[!.,]\s*/i, ""); if (t2.length >= 15) t = t2; }
    if (o.relance) t = (t + " " + o.relance).trim();
    o.texte = t;
    return o;
  }

  /* ---------- serveur ---------- */
  function adresse() { try { return typeof SUPABASE_URL !== "undefined" ? SUPABASE_URL : null; } catch (e) { return null; } }
  function cleSite() { try { return typeof SUPABASE_KEY !== "undefined" ? SUPABASE_KEY : null; } catch (e) { return null; } }
  async function jeton() { try { if (typeof db === "undefined" || !db || !db.auth) return null; var r = await db.auth.getSession(); return (r && r.data && r.data.session && r.data.session.access_token) || null; } catch (e) { return null; } }
  /* l'IA revoit ses corrections déjà données (sinon elle corrigeait encore une ancienne phrase) */
  function histoServeur() {
    var L = etat.m.filter(function (x) { return x.r === "moi" || x.r === "ia"; }), out = [];
    L.forEach(function (x, i) { var t = x.t, p = L[i - 1]; if (x.r === "ia" && p && p.r === "moi" && p.c && p.c.b) t += "\nCORR: " + (p.c.a || p.t) + " => " + p.c.b; out.push({ r: x.r, t: t }); });
    return out.slice(-24);
  }
  /* une correction ne vaut que si elle parle du DERNIER message de l'élève */
  function corrSurMessage(c, texte) {
    if (!c || !c.b) return false; var a = simplifie(c.a).split(" ").filter(Boolean), m = " " + simplifie(texte) + " ";
    if (!a.length) return true; var n = a.filter(function (w) { return m.indexOf(" " + w + " ") >= 0; }).length; return n / a.length >= 0.6;
  }
  async function demander(corps, onMorceau) {
    var url = adresse(), cle = cleSite();
    if (!url || !cle || !window.fetch) return { erreur: "serveur" };
    var moi = null, delai = null, tropLong = false;
    try { moi = new AbortController(); ctl = moi; delai = setTimeout(function () { tropLong = true; try { moi.abort(); } catch (e) {} }, 30000); } catch (e) { moi = null; }
    try {
      var t = await jeton();
      var r = await fetch(url + "/functions/v1/ia-diisoo-chat", { method: "POST", signal: moi ? moi.signal : undefined, headers: { "Content-Type": "application/json", apikey: cle, Authorization: "Bearer " + (t || cle) }, body: JSON.stringify(corps) });
      var reste = r.headers.get("x-diisoo-reste");
      if (r.status === 429) return { erreur: 429 };
      if (r.status === 401) return { erreur: 401 };
      if (!r.ok) return { erreur: "ia" };
      var tout = "";
      if (r.body && r.body.getReader && window.TextDecoder) {
        var lec = r.body.getReader(), dec = new TextDecoder();
        while (true) { var x = await lec.read(); if (x.done) break; var s = dec.decode(x.value, { stream: true }); if (!s) continue; tout += s; try { onMorceau && onMorceau(tout); } catch (e) {} }
      } else { tout = await r.text(); try { onMorceau && onMorceau(tout); } catch (e) {} }
      clearTimeout(delai);
      return tout.trim() ? { ok: true, texte: tout, reste: reste === null ? null : parseInt(reste, 10) } : { erreur: "ia" };
    } catch (e) { clearTimeout(delai); return { erreur: tropLong ? "ia" : (moi && moi.signal.aborted ? "stop" : "ia") }; }
  }
  function erreur(e, refaire) {
    if (e === 429) bulleInfo("Tu as bien parlé aujourd'hui ! Tes 40 messages du jour sont utilisés. On continue demain.");
    else if (e === 401) { bulleInfo("Tes messages d'essai sans compte sont finis pour aujourd'hui. Crée ton compte gratuit en un toucher pour continuer la discussion.", "Continuer avec Google", function () { noter("chat_compte_demande", ""); try { window.connexionGoogle(); } catch (x) {} }); noter("chat_essai_fini", ""); }
    else if (e !== "stop") { bulleInfo("Petit souci de connexion.", "↻ Réessayer", refaire); noter("chat_erreur", String(e)); }
  }

  /* ---------- discussion ---------- */
  async function envoyer(texte, voix) {
    texte = String(texte || "").replace(/\s+/g, " ").trim().slice(0, 500);
    if (!texte || !etat) return;
    if (occupe) { attente.push([texte, voix]); champ.value = ""; majBoutons(); bulleMoi(texte, voix).classList.add("attente"); return; } /* l'élève peut écrire pendant que l'IA répond */
    stopAide(); stopEcoute();
    var bm = fil.querySelector(".m.moi.attente:not(.parti)");
    if (bm && bm.textContent.replace(/^🎤 /, "") === texte) { bm.classList.add("parti"); bm.classList.remove("attente"); } else bm = bulleMoi(texte, voix);
    champ.value = ""; majBoutons(); montrerIdees([]);
    etat.m.push({ r: "moi", t: texte }); etat.tour++; garder(); majProgres();
    noter("chat_message", etat.sc + "|" + etat.tour);
    occupe = true; statut("écrit…", true);
    var b = el("div", "m ia", '<span class="points" aria-label="IA Diisoo écrit"><i></i><i></i><i></i></span>'); fil.appendChild(b); descendre(true);
    var premier = !etat.m.some(function (x, i) { return x.r === "ia" && i > 0; }), g = gen;
    var res = await demander({ messages: histoServeur(), scenario: etat.sc, tour: etat.tour, profil: profil(), fautes: fautes(), appareil: appareil() }, function (tout) {
      if (g !== gen) return; var c = lignes(tout, premier); if (!c.texte) return; var bas = enBas(); remplirIA(b, c.texte, ""); if (bas) descendre(true);
    });
    if (g !== gen) { try { b.remove(); } catch (e) {} return; }
    occupe = false;
    if (!res.ok) {
      b.remove(); etat.m.pop(); etat.tour--; garder(); majProgres(); statutRepos();
      erreur(res.erreur, function () { envoyer(texte, voix); });
      suite(); return;
    }
    var c = lignes(res.texte, premier);
    if (c.corr && !corrSurMessage(c.corr, texte)) c.corr = null;
    if (!c.texte) c.texte = "Tell me more!";
    var bi = bulleIA(c.texte, c.fr, b); b.remove(); descendre(true); /* à la place des « … », même si l'élève a déjà écrit la suite */
    if (c.corr) { carteCorr(bm, c.corr); garderFaute(c.corr.a || texte, c.corr.b); noter("chat_corr", etat.sc); }
    etat.m.push({ r: "ia", t: c.texte, fr: c.fr, i: c.idees.join("|") });
    if (c.corr) { for (var k = etat.m.length - 2; k >= 0; k--) if (etat.m[k].r === "moi") { etat.m[k].c = c.corr; break; } }
    garder(); statutRepos(); montrerIdees(c.idees);
    setTimeout(function () { descendre(true); }, 60); /* après la correction et les idées, qui changent la hauteur */
    if (typeof res.reste === "number" && res.reste >= 0 && res.reste <= 3 && !(await jeton())) bulleInfo(res.reste === 0 ? "C'était ton dernier message d'essai aujourd'hui." : "Essai sans compte : encore " + res.reste + " message" + (res.reste > 1 ? "s" : "") + " aujourd'hui.");
    var lu = voix || voixAuto;
    if (lu) dire(c.texte, function () { if (voixAuto && ov.style.display === "flex" && !occupe && !attente.length) ecouter(); });
    if (!etat.fini && !etat.carteVue && etat.tour >= (etat.sc === "libre" ? FIN_LIBRE : FIN_SCENE)) { etat.carteVue = true; garder(); carteFin(); }
    else if (!lu) lancerAide();
    suite();
    void bi;
  }
  function suite() { if (attente.length) { var x = attente.shift(); setTimeout(function () { envoyer(x[0], x[1]); }, 150); } }

  /* proactive : l'élève ne répond pas, l'IA l'aide (2 fois au plus par discussion) */
  function stopAide() { clearTimeout(minuteur); minuteur = null; }
  function lancerAide() {
    stopAide(); if (aidesDonnees >= 2) return;
    minuteur = setTimeout(function () {
      if (!ov || ov.style.display !== "flex" || document.hidden || occupe || champ.value.trim() || ecoute) return;
      aidesDonnees++;
      var m = el("div", "m aide"); m.textContent = "💡 Pas d'inspiration ? Touche une idée en bas et change-la un peu, ou écris en français : je t'aide à le dire en anglais.";
      fil.appendChild(m); descendre(true); barreIdees.classList.add("bouge"); noter("chat_aide", etat && etat.sc);
    }, 25000);
  }

  function carteFin() {
    var d = el("div", "fin", "<p>🏁 Bien joué, tu as tenu toute la discussion !</p>");
    var b1 = el("button", null, "📊 Voir mon bilan"); b1.type = "button"; b1.onclick = function () { d.remove(); bilan(); };
    var b2 = el("button", "sec", "Continuer à parler"); b2.type = "button"; b2.onclick = function () { d.remove(); etat.fini = true; garder(); champ.focus(); };
    d.appendChild(b1); d.appendChild(b2); fil.appendChild(d); descendre(true);
  }
  async function bilan() {
    if (!etat || occupe) return;
    if (etat.m.filter(function (x) { return x.r === "moi"; }).length < 2) { bulleInfo("Échange encore un peu avec moi, puis je te ferai ton bilan."); return; }
    occupe = true; stopAide(); stopEcoute(); montrerIdees([]); statut("prépare ton bilan…", true); var g = gen;
    var b = el("div", "m ia", '<span class="points"><i></i><i></i><i></i></span>'); fil.appendChild(b); descendre(true);
    var res = await demander({ messages: histoServeur(), scenario: etat.sc, bilan: true, profil: profil(), appareil: appareil() });
    if (g !== gen) { try { b.remove(); } catch (e) {} return; }
    occupe = false; b.remove(); statutRepos();
    if (!res.ok) { erreur(res.erreur, bilan); suite(); return; }
    var o = {}; String(res.texte).replace(/\r/g, "").split("\n").forEach(function (l) { var m = /^\s*(BRAVO|A_TRAVAILLER|A_RETENIR|NOTE|SUITE)\s*:\s*(.*)$/.exec(l); if (m) o[m[1]] = m[2].replace(/[*_]{1,2}/g, "").trim(); });
    var note = Math.max(1, Math.min(10, parseInt(o.NOTE, 10) || 6)), etoiles = Math.round(note / 2);
    var d = el("div", "bilan");
    d.innerHTML = "<h3>📊 Ton bilan · " + esc(SC[etat.sc].n) + "</h3><div class='note'>" + "★★★★★".slice(0, etoiles) + "<span style='opacity:.3'>" + "★★★★★".slice(etoiles) + "</span> <small style='font-size:15px;letter-spacing:0'>" + note + "/10</small></div>" +
      (o.BRAVO ? "<div class='lg'><b>👏 Bravo</b>" + esc(o.BRAVO) + "</div>" : "") +
      (o.A_TRAVAILLER ? "<div class='lg'><b>🎯 À travailler</b>" + esc(o.A_TRAVAILLER) + "</div>" : "");
    var ret = idees(o.A_RETENIR);
    if (ret.length) {
      var lg = el("div", "lg", "<b>📌 À retenir</b>");
      ret.slice(0, 3).forEach(function (p) { var r = el("div", "ret"); var s = el("span"); s.textContent = p; var bt = el("button", null, "🔊"); bt.type = "button"; bt.setAttribute("aria-label", "Écouter"); bt.onclick = function () { dire(p); }; r.appendChild(s); r.appendChild(bt); lg.appendChild(r); });
      d.appendChild(lg);
    }
    if (o.SUITE) d.appendChild(el("div", "lg", "<b>➡️ La suite</b>" + esc(o.SUITE)));
    var bas = el("div", "fin"); bas.style.background = "none"; bas.style.border = "0";
    var n1 = el("button", null, "Nouvelle situation"); n1.type = "button"; n1.onclick = function () { accueil(); };
    var n2 = el("button", "sec", "Continuer à parler"); n2.type = "button"; n2.onclick = function () { bas.remove(); etat.fini = true; garder(); champ.focus(); };
    bas.appendChild(n1); bas.appendChild(n2); d.appendChild(bas);
    fil.appendChild(d); descendre(true);
    etat.fini = true; etat.m.push({ r: "bilan", t: res.texte }); garder();
    noter("chat_bilan", etat.sc + "|" + note);
    suite();
  }

  /* ---------- micro : un toucher, l'envoi part tout seul à la fin de la phrase ---------- */
  function stopEcoute() { if (ecoute) { var r = ecoute; ecoute = null; try { r.onend = null; r.stop(); } catch (e) {} } micro.classList.remove("ecoute"); majBoutons(); }
  function ecouter() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { bulleInfo("Le micro ne marche pas sur ce navigateur. Ouvre Diisoo dans Chrome, ou écris ton message."); return; }
    if (ecoute) { stopEcoute(); return; }
    stopAide(); parole++; try { speechSynthesis.cancel(); } catch (e) {}
    var r = new SR(); r.lang = "en-US"; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    var dit = ""; ecoute = r; micro.classList.add("ecoute"); statut("je t'écoute… parle en anglais", true);
    r.onresult = function (e) { dit = ""; for (var i = 0; i < e.results.length; i++) dit += e.results[i][0].transcript; champ.value = dit; };
    r.onerror = function () {};
    r.onend = function () { if (ecoute !== r) return; ecoute = null; micro.classList.remove("ecoute"); statutRepos(); if (dit.trim()) { noter("chat_voix", etat && etat.sc); envoyer(dit, true); } else majBoutons(); };
    try { r.start(); } catch (e) { ecoute = null; micro.classList.remove("ecoute"); }
  }
  function majBoutons() { var vide = !champ.value.trim(); envoi.style.display = vide ? "none" : "block"; micro.style.display = vide ? "block" : "none"; champ.style.height = "auto"; champ.style.height = Math.min(120, champ.scrollHeight) + "px"; }

  /* ---------- construction ---------- */
  function construire() {
    if (ov) return;
    var st = document.createElement("style"); st.id = "dch-css"; st.textContent = CSS; document.head.appendChild(st);
    ov = el("div"); ov.id = "dch"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Chatter avec IA Diisoo");
    var top = el("div", "ch-top");
    var r = el("button", null, "←"); r.type = "button"; r.setAttribute("aria-label", "Revenir"); r.onclick = retour; top.appendChild(r);
    top.appendChild(el("div", "ch-av", "<i>IA</i>"));
    var nom = el("div", "ch-nom", "<b>IA Diisoo</b><small>Chatte avec moi en anglais</small>"); top.appendChild(nom); sousTitre = nom.querySelector("small");
    boutonVoix = el("button", "ch-voix", "🎧"); boutonVoix.type = "button"; boutonVoix.setAttribute("aria-label", "Mode voix : l'IA lit ses réponses puis t'écoute"); boutonVoix.setAttribute("aria-pressed", "false");
    boutonVoix.onclick = function () { voixAuto = !voixAuto; boutonVoix.setAttribute("aria-pressed", String(voixAuto)); noter("chat_mode_voix", voixAuto ? "1" : "0"); if (voixAuto && etat && !occupe) { bulleInfo("Mode voix : je lis mes réponses à voix haute, puis je t'écoute. Parle en anglais."); ecouter(); } else stopEcoute(); };
    var bf = el("button", "ch-finb", "🏁"); bf.type = "button"; bf.setAttribute("aria-label", "Terminer et voir mon bilan"); bf.onclick = function () { bilan(); };
    top.appendChild(boutonVoix); top.appendChild(bf);
    ov.appendChild(top);
    prog = el("div", "ch-prog", "<i></i>"); ov.appendChild(prog);
    acc = el("div", "ch-acc"); ov.appendChild(acc);
    zoneChat = el("div"); zoneChat.style.cssText = "flex:1 1 auto;display:flex;flex-direction:column;min-height:0";
    fil = el("div", "ch-fil"); fil.setAttribute("aria-live", "polite"); zoneChat.appendChild(fil);
    barreIdees = el("div", "ch-idees"); zoneChat.appendChild(barreIdees);
    var bas = el("div", "ch-bas");
    champ = el("textarea"); champ.rows = 1; champ.placeholder = "Écris en anglais (ou en français si tu bloques)"; champ.setAttribute("aria-label", "Ton message");
    champ.oninput = function () { majBoutons(); stopAide(); };
    champ.onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); envoyer(champ.value); } };
    envoi = el("button", "ch-rond", "➤"); envoi.type = "button"; envoi.setAttribute("aria-label", "Envoyer"); envoi.onclick = function () { envoyer(champ.value); champ.focus(); };
    micro = el("button", "ch-rond", "🎤"); micro.type = "button"; micro.setAttribute("aria-label", "Parler (un toucher)"); micro.onclick = ecouter;
    bas.appendChild(champ); bas.appendChild(envoi); bas.appendChild(micro); zoneChat.appendChild(bas);
    ov.appendChild(zoneChat);
    document.body.appendChild(ov);
    majBoutons();
  }
  function voir(chat) {
    acc.style.display = chat ? "none" : "block"; zoneChat.style.display = chat ? "flex" : "none"; prog.style.visibility = chat ? "visible" : "hidden";
    boutonVoix.style.display = chat ? "" : "none"; ov.querySelector(".ch-finb").style.display = chat ? "" : "none";
  }
  function accueil() {
    stopAide(); stopEcoute(); try { speechSynthesis.cancel(); } catch (e) {}
    voir(false); statut("Chatte avec moi en anglais");
    var ancien = lireEtat(), n = prenom();
    acc.innerHTML = "";
    var h = el("div", "ch-hero", "<h2>💬 Chatter avec IA Diisoo</h2><p>" + (n ? esc(n) + ", on" : "On") + " discute vraiment, en anglais, comme sur WhatsApp. Je te pose des questions, je te corrige avec douceur, et je t'aide en français si tu bloques.</p>");
    var go = el("button", "ch-go", "▶ Commencer à discuter"); go.type = "button"; go.onclick = function () { demarrer("libre"); }; h.appendChild(go);
    if (ancien && ancien.m.length > 1 && !ancien.fini) { var rp = el("button", "ch-rep", "↩ Reprendre : " + esc(SC[ancien.sc].e + " " + SC[ancien.sc].n)); rp.type = "button"; rp.onclick = function () { reprendre(ancien); }; h.appendChild(rp); }
    acc.appendChild(h);
    acc.appendChild(el("div", "ch-t", "Ou entraîne-toi pour une vraie situation :"));
    var g = el("div", "ch-grille");
    ORDRE.forEach(function (k) { var b = el("button", null, "<i>" + SC[k].e + "</i><b>" + esc(SC[k].n) + "</b><small>" + esc(SC[k].s) + "</small>"); b.type = "button"; b.onclick = function () { demarrer(k); }; g.appendChild(b); });
    acc.appendChild(g);
    var li = el("div", "ch-liens");
    var v = el("button", null, "🎧 Parler à voix haute (mains libres)"); v.type = "button"; v.onclick = function () { demarrer("libre"); if (!voixAuto) boutonVoix.click(); }; li.appendChild(v);
    if (window.DiisooIA && DiisooIA.ouvrirCoach) { var q = el("button", null, "❓ Poser une question (l'appli, un mot, la grammaire)"); q.type = "button"; q.onclick = function () { fermer(); DiisooIA.ouvrirCoach(); noter("chat_vers_coach", ""); }; li.appendChild(q); }
    acc.appendChild(li);
  }
  function demarrer(k) {
    couper();
    var s = SC[k], n = prenom();
    etat = { sc: k, m: [], tour: 0, fini: false, d: Date.now() };
    aidesDonnees = 0; attente = [];
    voir(true); fil.innerHTML = ""; majProgres(); statutRepos();
    var o = s.o.replace("{N}", n ? " " + n : "");
    bulleInfo(s.e + " " + s.n + (k === "libre" ? "" : " · je joue le rôle, toi tu réponds") + ". Écris ou touche 🎤 pour parler.");
    var fr = debutant() ? s.f : "";
    bulleIA(o, fr); etat.m.push({ r: "ia", t: o, fr: fr, i: s.i }); garder();
    montrerIdees(idees(s.i));
    noter("chat_scenario", k);
    if (voixAuto) dire(o, function () { if (voixAuto) ecouter(); }); else lancerAide();
    setTimeout(function () { try { if (!("ontouchstart" in window)) champ.focus(); } catch (e) {} }, 200);
  }
  function reprendre(x) {
    couper();
    etat = x; aidesDonnees = 0; attente = [];
    voir(true); fil.innerHTML = ""; majProgres(); statutRepos();
    bulleInfo("On reprend où on s'était arrêtés.");
    var dernierMoi = null;
    etat.m.forEach(function (m) {
      if (m.r === "moi") { dernierMoi = bulleMoi(m.t); if (m.c) carteCorr(dernierMoi, m.c); }
      else if (m.r === "ia") bulleIA(m.t, m.fr);
    });
    var der = etat.m[etat.m.length - 1]; montrerIdees(der && der.r === "ia" ? idees(der.i) : []);
    descendre(true); noter("chat_reprise", etat.sc);
  }
  function retour() { if (zoneChat.style.display !== "none" && acc) { couper(); accueil(); } else fermer(); }

  function ouvrir() {
    construire(); accueil();
    ov.style.display = "flex"; document.documentElement.style.overflow = "hidden";
    garderEcran(); noter("chat_ouvert", "");
    try { if (window.DiisooIA && DiisooIA.fermer) { var io = $("ia-ov"); if (io && io.style.display === "flex") DiisooIA.fermer(); } } catch (e) {}
  }
  function fermer() {
    stopAide(); stopEcoute(); parole++; try { speechSynthesis.cancel(); } catch (e) {} couper();
    if (ov) ov.style.display = "none"; document.documentElement.style.overflow = ""; libererEcran();
  }

  /* Le rond « IA Diisoo » ouvre le chat ; l'ancien coach reste accessible (DiisooIA.ouvrirCoach). */
  function brancher() {
    var IA = window.DiisooIA;
    if (IA && !IA.ouvrirCoach) { IA.ouvrirCoach = IA.ouvrir; IA.ouvrir = ouvrir; }
    else if (!IA) window.DiisooIA = { ouvrir: ouvrir, fermer: fermer };
    document.addEventListener("click", function (e) { var b = e.target && e.target.closest && e.target.closest("#ia-btn"); if (b) { e.preventDefault(); e.stopPropagation(); ouvrir(); } }, true);
  }
  window.DiisooChat = { ouvrir: ouvrir, fermer: fermer, demarrer: function (k) { ouvrir(); demarrer(SC[k] ? k : "libre"); }, _test: { lignes: lignes } };
  brancher();
  /* ?parler=1 (lien des pages du site) : ouvre directement la discussion */
  try {
    if (new URLSearchParams(location.search).get("parler") === "1") {
      var essais = 0, t = setInterval(function () { essais++; if (document.readyState === "complete" && document.body) { clearInterval(t); setTimeout(function () { window.DiisooChat.demarrer("libre"); }, 700); } else if (essais > 40) clearInterval(t); }, 250);
    }
  } catch (e) {}
})();
