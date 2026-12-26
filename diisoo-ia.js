/* diisoo-ia.js v1 : « IA Diisoo », le bouton rond en bas à droite de l'accueil (comme Meta AI sur WhatsApp).
 * Validé par Babacar le 20 déc. 2026 : remplace « Mes fautes » sur l'accueil.
 * Un appui ouvre une discussion type WhatsApp : l'élève écrit, ou parle au micro ; l'IA répond par écrit et lit sa réponse.
 * Serveur : fonction Supabase « ia-diisoo » (Gemma 4, même clé et même limite que Corrige-moi : élève connecté, 40 messages par jour).
 * Sans compte : 5 messages d'essai par jour et par téléphone (20 déc. 2026, « éliminer toute entrave »), puis « Continuer avec Google ».
 * L'IA connaît les fautes gardées sur le téléphone (Examens au Sénégal) et celles de Corrige-moi (côté serveur).
 * Le bouton « Installer » passe à gauche quand ce bouton est là. Interrupteur : ?ia=0 (pour la session). Ouverture directe : window.DiisooIA.ouvrir(). */
/* v2 (21 déc. 2026, Babacar : « comme WhatsApp » et « comme la conversation avec ChatGPT ») :
 * - micro comme WhatsApp : on maintient pour parler, on relâche pour envoyer, on glisse à gauche pour annuler ;
 * - réponse au fil des mots (flux du serveur), avec « IA Diisoo écrit… » tout de suite ;
 * - mode conversation à voix haute : Diisoo écoute, attend ~1,5 s de silence, réfléchit, répond en anglais à voix haute, puis réécoute.
 *   Un appui sur le rond coupe la parole à Diisoo. */
/* v8 (21 déc. 2026, Babacar : « l'IA doit agir en fonction de Diisoo ») :
 * - avant chaque question, le téléphone cherche les phrases des leçons Diisoo les plus proches et les envoie à l'IA (extraits) ;
 * - la réponse peut contenir une phrase wolof de Diisoo (seulement si elle a sa voix) et un bouton qui ouvre la bonne partie. */
(function () {
  "use strict";
  if (window.DiisooIA) return;
  var actif = true;
  try {
    var q = new URLSearchParams(location.search).get("ia");
    if (q === "0") sessionStorage.setItem("diisoo_ia", "0");
    if (q === "1") sessionStorage.removeItem("diisoo_ia");
    actif = sessionStorage.getItem("diisoo_ia") !== "0";
  } catch (e) {}
  if (!actif) return;

  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var LSH = "diisoo_ia_fil", MAXH = 30;

  var CSS =
    "#ia-btn{position:fixed;right:14px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:31;width:60px;height:60px;border-radius:50%;border:0;padding:3px;display:none;" +
    "background:conic-gradient(from 200deg,#F3A94E,#E1693F,#C2366B,#7A4DD8,#2FA4E7,#25D366,#F3A94E);box-shadow:0 6px 20px rgba(0,0,0,.45)}" +
    "#ia-btn span{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;background:#0B0F1C;color:#fff;font:800 13px/1 system-ui,sans-serif;letter-spacing:.02em}" +
    "#ia-btn small{position:absolute;left:50%;transform:translateX(-50%);bottom:-15px;font:700 10.5px system-ui,sans-serif;color:#C9BFA8;white-space:nowrap}" +
    "body.ia-la #dii-installer{right:auto!important;left:12px!important}" +
    "#ia-ov{position:fixed;inset:0;z-index:99998;display:none;flex-direction:column;background:#0B141A;color:#E9EDEF;font-family:system-ui,sans-serif}" +
    "#ia-ov .ia-top{display:flex;align-items:center;gap:10px;padding:max(10px,env(safe-area-inset-top)) 12px 10px;background:#1F2C34}" +
    "#ia-ov .ia-top button{min-width:44px;min-height:44px;border:0;background:none;color:#E9EDEF;font-size:22px}" +
    "#ia-ov .ia-av{width:38px;height:38px;border-radius:50%;padding:2px;background:conic-gradient(from 200deg,#F3A94E,#E1693F,#C2366B,#7A4DD8,#2FA4E7,#25D366,#F3A94E)}" +
    "#ia-ov .ia-av i{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;background:#0B141A;font:800 11px system-ui;font-style:normal}" +
    "#ia-ov .ia-nom b{display:block;font-size:16px}#ia-ov .ia-nom small{font-size:12px;color:#8696A0}" +
    "#ia-fil{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 10px;display:flex;flex-direction:column;gap:6px}" +
    "#ia-fil .m{max-width:84%;padding:7px 10px 6px;border-radius:10px;font-size:15px;line-height:1.4;white-space:pre-wrap;word-wrap:break-word}" +
    "#ia-fil .m.moi{align-self:flex-end;background:#005C4B;border-top-right-radius:2px}" +
    "#ia-fil .m.ia{align-self:flex-start;background:#1F2C34;border-top-left-radius:2px}" +
    "#ia-fil .m.ia .en{display:block;margin-top:6px;padding:6px 8px;border-left:3px solid #25D366;background:rgba(37,211,102,.08);border-radius:4px;font-weight:700}" +
    "#ia-fil .m.ia .en.wo{border-left-color:#F3A94E;background:rgba(243,169,78,.1)}" +
    "#ia-fil .m .va{display:block;width:100%;margin-top:8px;min-height:44px;padding:8px 14px;border:0;border-radius:22px;background:#00A884;color:#fff;font-size:14.5px;font-weight:700;text-align:center}" +
    "#ia-fil .m .lire{display:inline-block;margin-top:6px;min-height:36px;padding:0 10px;border:1px solid #2A3942;border-radius:18px;background:none;color:#8696A0;font-size:13px}" +
    "#ia-fil .m.info{align-self:center;background:#182229;color:#8696A0;font-size:12.5px;text-align:center}" +
    "#ia-fil .puces{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start}" +
    "#ia-fil .puces button{min-height:40px;padding:0 12px;border:1px solid #2A3942;border-radius:20px;background:#111B21;color:#25D366;font-size:14px;font-weight:600}" +
    "#ia-ov .ia-bas{display:flex;align-items:flex-end;gap:8px;padding:8px 8px max(8px,env(safe-area-inset-bottom));background:#0B141A}" +
    "#ia-txt{flex:1 1 auto;min-height:46px;max-height:120px;padding:12px 14px;border:0;border-radius:24px;background:#1F2C34;color:#E9EDEF;font-size:16px;resize:none;outline:none}" +
    "#ia-ov .ia-rond{flex:none;width:48px;height:48px;border-radius:50%;border:0;background:#00A884;color:#fff;font-size:20px}" +
    "#ia-ov .ia-rond.ecoute{background:#E1693F;animation:iaPulse 1s infinite}" +
    "#ia-ov .ia-lg{flex:none;min-width:44px;height:48px;border:0;background:none;color:#8696A0;font-size:12px;font-weight:800}" +
    "@keyframes iaPulse{50%{transform:scale(1.08)}}" +
    /* micro comme WhatsApp */
    "#ia-ov .ia-rond.tient{background:#25D366;transform:scale(1.35);box-shadow:0 0 0 10px rgba(37,211,102,.18),0 0 0 22px rgba(37,211,102,.08);transition:transform .12s}" +
    "#ia-ov .ia-rond{touch-action:none;user-select:none;-webkit-user-select:none;transition:transform .12s}" +
    "#ia-ov .ia-rec{flex:1 1 auto;display:none;align-items:center;gap:10px;min-height:46px;padding:0 14px;border-radius:24px;background:#1F2C34;color:#E9EDEF;font-size:15px;overflow:hidden}" +
    "#ia-ov.rec .ia-rec{display:flex}#ia-ov.rec #ia-txt,#ia-ov.rec .ia-lg{display:none}" +
    "#ia-ov .ia-rec i{width:10px;height:10px;border-radius:50%;background:#F15C6D;animation:iaClign 1s infinite;flex:none}" +
    "#ia-ov .ia-rec b{font-variant-numeric:tabular-nums;flex:none}#ia-ov .ia-rec span{flex:1;color:#8696A0;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right}" +
    "#ia-ov .ia-rec.annule span{color:#F15C6D}" +
    "@keyframes iaClign{50%{opacity:.2}}" +
    "#ia-ov .ia-astuce{position:absolute;right:10px;bottom:calc(66px + env(safe-area-inset-bottom));background:#1F2C34;color:#E9EDEF;font-size:13.5px;padding:8px 12px;border-radius:10px;box-shadow:0 4px 14px rgba(0,0,0,.4)}" +
    /* « écrit… » */
    "#ia-fil .m.ia.ecrit{color:#8696A0}#ia-fil .points i{display:inline-block;width:7px;height:7px;margin:0 2px;border-radius:50%;background:#8696A0;animation:iaPt 1.2s infinite}" +
    "#ia-fil .points i:nth-child(2){animation-delay:.2s}#ia-fil .points i:nth-child(3){animation-delay:.4s}@keyframes iaPt{0%,60%,100%{opacity:.25}30%{opacity:1}}" +
    "#ia-fil .m.info.ia-sujet{font-size:14px;color:#E9EDEF;background:#13232B;border:1px solid #1F3A44;padding:10px 12px}#ia-fil .ia-sujet b{color:#F3C77A}" +
    "#ia-fil .ia-sujet button{margin-top:8px;min-height:40px;padding:0 14px;border:0;border-radius:20px;background:#00A884;color:#fff;font-size:14px;font-weight:700}" +
    "#ia-ov .ia-top .ia-conv-b{margin-left:auto;display:flex;white-space:nowrap;flex:none;align-items:center;gap:6px;min-height:40px;padding:0 12px;border-radius:20px;background:#00A884;color:#fff;font-size:14px;font-weight:700}" +
    /* mode conversation */
    "#ia-conv{position:fixed;inset:0;z-index:99999;display:none;flex-direction:column;align-items:center;justify-content:space-between;padding:max(18px,env(safe-area-inset-top)) 20px max(20px,env(safe-area-inset-bottom));background:radial-gradient(circle at 50% 38%,#1A2340,#070A12 70%);color:#F6F1E7;font-family:system-ui,sans-serif;text-align:center}" +
    "#ia-conv .cv-haut{width:100%;display:flex;justify-content:space-between;align-items:center;font-size:14px;color:#A69C86}" +
    "#ia-conv .cv-orbe{width:190px;height:190px;border-radius:50%;border:0;padding:5px;background:conic-gradient(from 200deg,#F3A94E,#E1693F,#C2366B,#7A4DD8,#2FA4E7,#25D366,#F3A94E);transition:transform .2s}" +
    "#ia-conv .cv-orbe span{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;background:#0B0F1C;font:800 30px system-ui;color:#fff}" +
    "#ia-conv[data-e=ecoute] .cv-orbe{animation:cvEcoute 1.4s ease-in-out infinite}" +
    "#ia-conv[data-e=pense] .cv-orbe{animation:cvTourne 1.6s linear infinite}" +
    "#ia-conv[data-e=parle] .cv-orbe{animation:cvParle .5s ease-in-out infinite alternate}" +
    "@keyframes cvEcoute{50%{transform:scale(1.07);box-shadow:0 0 0 18px rgba(37,211,102,.12)}}@keyframes cvTourne{to{transform:rotate(360deg)}}@keyframes cvParle{to{transform:scale(1.1)}}" +
    "#ia-conv .cv-etat{font-size:20px;font-weight:800;margin-top:22px;min-height:28px}" +
    "#ia-conv .cv-sous{font-size:16px;line-height:1.45;color:#C9BFA8;max-width:330px;min-height:70px;margin-top:10px}" +
    "#ia-conv .cv-moi{font-size:14px;color:#8696A0;max-width:330px;min-height:20px}" +
    "#ia-conv .cv-bas{display:flex;gap:12px;width:100%;max-width:340px}" +
    "#ia-conv .cv-bas button{flex:1;min-height:56px;border-radius:28px;border:1px solid #2A3454;background:#141A2B;color:#F6F1E7;font-size:16px;font-weight:700}" +
    "#ia-conv .cv-bas .fin{background:#3A1418;border-color:#6B2A30;color:#FFD9DC}";

  var bouton, ov, fil, champ, envoi, micro, lgBtn, recEl, langueMicro = "en-US", occupe = false, ecouteur = null;

  function surAccueil() { var d = $("screen-dashboard"); return !!(d && d.getClientRects().length && !d.classList.contains("hidden")); }
  function regler() {
    var voir = surAccueil() && (!ov || ov.style.display !== "flex") && !document.documentElement.classList.contains("ds-en-cours");
    if (bouton) bouton.style.display = voir ? "block" : "none";
    document.body.classList.toggle("ia-la", voir);
  }

  function monter() {
    if (bouton) return;
    var st = document.createElement("style"); st.id = "ia-css"; st.textContent = CSS; document.head.appendChild(st);
    bouton = el("button", null, "<span>IA</span><small>IA Diisoo</small>"); bouton.id = "ia-btn"; bouton.type = "button";
    bouton.setAttribute("aria-label", "IA Diisoo : discuter avec l'IA");
    bouton.onclick = ouvrir;
    document.body.appendChild(bouton);
    setInterval(regler, 700); regler();
  }

  /* ---------------- Discussion ---------------- */
  function histo() { try { return JSON.parse(localStorage.getItem(LSH) || "[]"); } catch (e) { return []; } }
  function garder(h) { try { localStorage.setItem(LSH, JSON.stringify(h.slice(-MAXH))); } catch (e) {} }
  /* 24 déc. 2026 (Babacar, « Ajouter les 3 ») : IA Diisoo se souvient des dernières corrections qu'elle a faites, même sans compte.
     Gardées sur le téléphone seulement (8 au plus), envoyées avec les fautes d'examen pour qu'elle les reprenne une à une. */
  /* Interrupteur (25 déc. 2026) : ?ia8=0 coupe la mémoire des corrections et le masque du wolof sur ce téléphone, ?ia8=1 les rallume. Allumé par défaut. */
  var IA8 = true;
  try { var mi8 = /[?&]ia8=([01])/.exec(location.search); if (mi8) localStorage.setItem("diisoo_ia8", mi8[1]); IA8 = (localStorage.getItem("diisoo_ia8") || "1") === "1"; } catch (e) {}
  var MOTS_EN = " i you he she we they it is am are was were be have has do does did want go went like my your the a an to of in on at and but with for this that what how where when why can will would please thank yes no not buy sell work market today yesterday ";
  function anglaisProbable(t) { var m = String(t || "").toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean); if (m.length < 3) return false; var n = m.filter(function (x) { return MOTS_EN.indexOf(" " + x + " ") >= 0; }).length; return n / m.length >= 0.3; }
  function simplifie(t) { return String(t || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
  /* Règle des voix : aucun wolof sans sa voix. Si le modèle écrit lui-même un mot wolof, la phrase qui le contient n'est pas affichée
     (le wolof vérifié, avec sa voix, arrive à part sur la ligne WO). */
  var WOLOF_IA = /(^|[^A-Za-zÀ-ÿ'])(na ?nga def|nanga def|j[aà]mm|diam|dalal|j[eë]r[eë]j[eë]f|maa? ?ngi|waaw|deedeet|ngu[eèé]ne|ba beneen|aleek?um|salaam)(?![A-Za-zÀ-ÿ])/i;
  function sansWolofIA(t) {
    t = String(t || ""); if (!IA8 || !WOLOF_IA.test(t)) return t;
    var p = t.match(/[^.!?…]+[.!?…]*\s*/g) || [t];
    var r = p.filter(function (x) { return !WOLOF_IA.test(x); }).join("").trim();
    return r || "Bonne question !";
  }
  function noterCorrection(dit, juste) {
    try {
      if (!IA8) return;
      dit = String(dit || "").replace(/^🎤\s*/, "").trim(); juste = String(juste || "").trim();
      if (!dit || !juste || !anglaisProbable(dit) || simplifie(dit) === simplifie(juste)) return;
      var l = JSON.parse(localStorage.getItem("diisoo_ia_fautes") || "[]") || [];
      l = l.filter(function (f) { return simplifie(f.d) !== simplifie(dit); }); l.unshift({ d: dit.slice(0, 160), j: juste.slice(0, 160), t: Date.now() });
      localStorage.setItem("diisoo_ia_fautes", JSON.stringify(l.slice(0, 8)));
    } catch (e) {}
  }
  var ETIQ_IA = "Discussion avec IA Diisoo"; /* étiquette en français, jamais lue à voix haute */
  function fautesIA() { if (!IA8) return []; try { return (JSON.parse(localStorage.getItem("diisoo_ia_fautes") || "[]") || []).slice(0, 5).map(function (f) { return { q: ETIQ_IA, donne: f.d || "", juste: f.j || "" }; }); } catch (e) { return []; } }
  function fautesLocales() { return fautesIA().concat(fautesExamens()).slice(0, 10); }
  function fautesExamens() {
    try { return (window.DiisooExamensSenegal && window.DiisooExamensSenegal.fautes ? window.DiisooExamensSenegal.fautes() : []).slice(0, 10).map(function (f) { return { q: f.k, donne: f.d || "", juste: f.j || "" }; }); } catch (e) { return []; }
  }
  function bas() { try { fil.scrollTop = fil.scrollHeight; } catch (e) {} }
  function bulleMoi(t) { var m = el("div", "m moi"); m.textContent = t; fil.appendChild(m); bas(); }
  function bulleInfo(t) { var m = el("div", "m info"); m.textContent = t; fil.appendChild(m); bas(); return m; }
  function bulleIA(texte, anglais, lireTout, plus) {
    var m = el("div", "m ia"); m.appendChild(document.createTextNode(texte || ""));
    if (anglais) { var e = el("span", "en"); e.textContent = anglais; m.appendChild(e); }
    var wolof = plus && plus.wolof, dest = plus && plus.ouvrir && destination(plus.ouvrir);
    if (wolof) { var w = el("span", "en wo"); w.textContent = wolof; m.appendChild(w); }
    var l = el("button", "lire", "🔊 Écouter"); l.type = "button"; l.onclick = function () { lire(texte, anglais); };
    m.appendChild(document.createElement("br")); m.appendChild(l);
    if (wolof) { var lw = el("button", "lire", "🔊 Wolof"); lw.type = "button"; lw.style.marginLeft = "6px"; lw.onclick = function () { try { speechSynthesis.cancel(); } catch (e) {} try { speakWolofOolel(wolof); } catch (e) {} }; m.appendChild(lw); }
    if (dest) { var va = el("button", "va"); va.type = "button"; va.textContent = "Ouvrir : " + dest.nom; va.onclick = function () { allerVers(dest, plus.ouvrir); }; m.appendChild(va); }
    fil.appendChild(m); bas();
    if (lireTout) lire(texte, anglais);
  }
  function puces(liste) {
    var p = el("div", "puces");
    liste.forEach(function (t) { var b = el("button", null, esc(t)); b.type = "button"; b.onclick = function () { p.remove(); envoyer(t); }; p.appendChild(b); });
    fil.appendChild(p); bas();
  }

  function voixFr(t) {
    return new Promise(function (ok) {
      try {
        if (!t || !window.speechSynthesis) return ok();
        /* jamais de français lu avec une voix anglaise : sans voix française, on ne lit pas */
        var trouver = window.voixFrancaise ? window.voixFrancaise() : Promise.resolve((speechSynthesis.getVoices() || []).filter(function (x) { return /^fr([-_]|$)/i.test(x.lang || ""); })[0] || null);
        trouver.then(function (v) {
          if (!v) return ok();
          var u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang || "fr-FR"; u.rate = 1;
          u.onend = u.onerror = function () { ok(); }; speechSynthesis.speak(u);
        }).catch(function () { ok(); });
      } catch (e) { ok(); }
    });
  }
  function voixEn(t) {
    try { if (typeof speak === "function") return Promise.resolve(speak(t, "en-GB", 0.9)); } catch (e) {}
    return new Promise(function (ok) {
      try { var u = new SpeechSynthesisUtterance(t); u.lang = "en-GB"; u.rate = 0.9; u.onend = u.onerror = function () { ok(); }; speechSynthesis.speak(u); } catch (e) { ok(); }
    });
  }
  function lire(texte, anglais) {
    try { speechSynthesis.cancel(); } catch (e) {}
    voixFr(texte).then(function () { if (anglais) return voixEn(anglais); });
  }

  function appareil() {
    try { var a = localStorage.getItem("diisoo_ia_appareil"); if (!a) { a = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("diisoo_ia_appareil", a); } return a; } catch (e) { return ""; }
  }
  /* 21 déc. 2026 (Babacar) : l'essai sans compte prévient avant de s'arrêter, puis demande de se connecter ou de créer un compte.
     Compteur sur le téléphone, aligné sur le serveur (5 messages par jour et par téléphone). */
  var ESSAI_MAX = 5;
  function jourJ() { return new Date().toISOString().slice(0, 10); }
  function essaisFaits() { try { var o = JSON.parse(localStorage.getItem("diisoo_ia_essai") || "null"); return o && o.j === jourJ() ? (+o.n || 0) : 0; } catch (e) { return 0; } }
  /* 23 déc. 2026 (plan durable) : un seul compteur, celui du serveur. Chaque réponse dit combien de messages il reste
     (en-tête x-diisoo-reste) ; le téléphone s'aligne dessus et prévient à 2 puis à 1. Sans cette information (ancien serveur), on compte ici comme avant. */
  var RESTE_SERVEUR = null;
  function noterReste(v) { if (v === null || v === undefined || v === "") return; var n = parseInt(v, 10); if (!isNaN(n)) RESTE_SERVEUR = n; }
  function alignerEssai() { if (RESTE_SERVEUR === null) return; try { localStorage.setItem("diisoo_ia_essai", JSON.stringify({ j: jourJ(), n: Math.max(0, ESSAI_MAX - Math.min(ESSAI_MAX, RESTE_SERVEUR)) })); } catch (e) {} }
  function majInfoEssai(reste) { try { var m = fil && fil.querySelector(".essai-info"); if (m) m.textContent = "Essai gratuit sans compte : il te reste " + reste + " message" + (reste > 1 ? "s" : "") + " aujourd'hui."; } catch (e) {} }
  function essaiPlus() { var n = essaisFaits() + 1; try { localStorage.setItem("diisoo_ia_essai", JSON.stringify({ j: jourJ(), n: n })); } catch (e) {} return n; }
  function boutonCompte(parent, texte) {
    var p = el("div", "puces"), g = el("button", null, texte || "Créer mon compte gratuit avec Google"); g.type = "button";
    g.onclick = function () { try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", "ia_compte_demande", String(essaisFaits())); } catch (e) {} try { if (typeof window.connexionGoogle === "function") window.connexionGoogle(); } catch (e) {} };
    p.appendChild(g); (parent || fil).appendChild(p); bas();
  }
  function finEssai() {
    try { localStorage.setItem("diisoo_ia_essai", JSON.stringify({ j: jourJ(), n: ESSAI_MAX })); } catch (e) {}
    var m = bulleInfo(""); m.innerHTML = "<b>Tes " + ESSAI_MAX + " messages d'essai d'aujourd'hui sont finis.</b><br>Pour continuer maintenant, crée ton compte gratuit en un toucher avec Google, ou connecte-toi. Avec un compte : 40 messages par jour.";
    boutonCompte(null, "Créer mon compte ou me connecter (Google)");
    try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", "ia_essai_fini", ""); } catch (e) {}
  }
  /* après chaque réponse sans compte : on prévient à 2 messages de la fin, puis au dernier */
  async function apresReponseEssai() {
    if (await jeton()) { if (RESTE_SERVEUR === 3) bulleInfo("Il te reste 3 messages avec IA Diisoo aujourd'hui."); return; }
    var reste;
    if (RESTE_SERVEUR !== null) { reste = Math.min(ESSAI_MAX, RESTE_SERVEUR); alignerEssai(); }
    else { var n = essaiPlus(); reste = ESSAI_MAX - n; }
    if (reste > 0) majInfoEssai(reste);
    if (reste === 2) { bulleInfo("Il te reste 2 messages d'essai aujourd'hui. Avec un compte gratuit, tu peux continuer sans t'arrêter (40 messages par jour)."); boutonCompte(); }
    else if (reste === 1) bulleInfo("Dernier message d'essai pour aujourd'hui. Ensuite, il faudra te connecter pour continuer.");
    else if (reste <= 0) finEssai();
  }
  async function essaiBloque() { if (essaisFaits() < ESSAI_MAX) return false; if (await jeton()) return false; finEssai(); return true; }
  function client() { try { return (typeof db !== "undefined" && db && db.functions) ? db : null; } catch (e) { return null; } }

  /* ---------- Étape 2 (21 déc. 2026) : mémoire de l'élève, sujet du jour, série de jours ---------- */
  var BUTS = { visa: "🛂 Visa ou voyage", travail: "💼 Travail", examen: "📝 Examen", commerce: "🛒 Commerce", plaisir: "😊 Pour le plaisir" };
  var BUTS_EN = { visa: "getting a visa or travelling abroad", travail: "work", examen: "passing an English exam", commerce: "business and selling", plaisir: "fun and personal growth" };
  /* un sujet par jour, le même pour tous : [libellé français, sujet pour l'IA] */
  var SUJETS = [
    ["Négocier un prix au marché", "bargaining at the market"], ["Te présenter à un inconnu", "introducing yourself to a new person"],
    ["Ta famille", "your family"], ["Prendre un taxi à Dakar", "taking a taxi in Dakar"], ["Ton travail ou tes études", "your job or your studies"],
    ["Le football", "football"], ["Commander au restaurant", "ordering food at a restaurant"], ["Ta ville", "your city"],
    ["Un entretien d'embauche", "a job interview"], ["Accueillir un touriste", "welcoming a tourist"], ["Tes projets pour l'année", "your plans for this year"],
    ["La Tabaski et les fêtes", "Tabaski and celebrations"], ["Appeler un client", "calling a customer on the phone"], ["À l'aéroport", "at the airport"],
    ["Ta journée d'hier", "what you did yesterday"], ["La cuisine sénégalaise", "Senegalese food"], ["Chez le médecin (sans conseils médicaux)", "at the doctor's: describing how you feel, simple words"],
    ["Ton rêve", "your dream"], ["Réserver un hôtel", "booking a hotel room"], ["Vendre un produit", "selling a product to a customer"],
    ["La musique", "music you like"], ["Le temps qu'il fait", "the weather"], ["Entretien pour un visa", "a visa interview at the embassy"],
    ["Ton meilleur ami", "your best friend"], ["Faire les courses", "shopping for groceries"], ["Les réseaux sociaux", "social media"],
    ["Un voyage que tu veux faire", "a trip you want to make"], ["Ta maison", "your home"], ["Le week-end", "your weekend"], ["Apprendre l'anglais", "learning English"]
  ];
  function jourNum() { var d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); }
  function sujetDuJour() { return SUJETS[jourNum() % SUJETS.length]; }
  function but() { try { return localStorage.getItem("diisoo_ia_but") || ""; } catch (e) { return ""; } }
  function niveau() {
    try { var n = window.DiisooOrga && window.DiisooOrga.niveau ? window.DiisooOrga.niveau("general") : null; if (n) return String(n).slice(0, 30); } catch (e) {}
    try { var x = typeof getXP === "function" ? getXP().total : 0; return x < 150 ? "beginner" : x < 600 ? "elementary" : "intermediate"; } catch (e) { return ""; }
  }
  function prenom() { try { var p = JSON.parse(localStorage.getItem("diisoo_profile") || "{}") || {}; var n = String(p.first_name || "").trim(); return n === "Ami" ? "" : n.slice(0, 30); } catch (e) { return ""; } }
  function profil() { return { prenom: prenom(), but: BUTS_EN[but()] || "", niveau: niveau() }; }
  /* série : jours où l'élève a parlé avec IA Diisoo */
  function jours() { try { return JSON.parse(localStorage.getItem("diisoo_ia_jours") || "[]") || []; } catch (e) { return []; } }
  function marquerJour() { var j = jours(), n = jourNum(); if (j[j.length - 1] !== n) { j.push(n); try { localStorage.setItem("diisoo_ia_jours", JSON.stringify(j.slice(-60))); } catch (e) {} } majSerie(); }
  function serie() { var j = jours(), n = jourNum(), c = 0; if (j[j.length - 1] !== n && j[j.length - 1] !== n - 1) return 0; for (var i = j.length - 1, k = j[j.length - 1]; i >= 0 && j[i] === k; i--, k--) c++; return c; }
  function majSerie() { var sm = ov && ov.querySelector(".ia-nom small"); if (!sm) return; var c = serie(); sm.textContent = c > 0 ? "Ton coach d'anglais · 🔥 " + c + (c > 1 ? " jours" : " jour") : "Ton coach d'anglais"; }

  /* ---------- v8 : l'IA s'appuie sur le contenu de Diisoo ---------- */
  function simple(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/[^a-z0-9ŋ]+/g, " ").trim(); }
  var VIDES = {}; ("le la les un une des du de d l et ou a au aux en dans sur pour par avec sans ce cet cette ces je j tu il elle on nous vous ils elles me m te t se s mon ma mes ton ta tes son sa ses moi toi est es suis sont ai as etre avoir fait faire que qu qui quoi quel quelle comment dit dire dis veux peux peut vais va faut bien plus tres ne n pas oui non " +
    "mot mots phrase phrases anglais wolof francais apprendre aide aider diisoo application lecon lecons donne donner explique expliquer parler parle " +
    "the an of to in on at for with and or i you he she it we they my your his her is am are was be do does did have has can could would will what how say english please this that").split(" ").forEach(function (m) { VIDES[m] = 1; });
  function racine(m) { return m.length > 4 ? m.replace(/(es|s|x)$/, "") : m; }
  function motsDe(t) { return simple(t).split(" ").filter(function (m) { return m.length > 1 && !VIDES[m]; }).map(racine); }
  function propre(t) { return String(t || "").replace(/^\s*N[123]\s*·\s*/, "").replace(/^[^0-9A-Za-zÀ-ÿ]+/, "").trim(); }
  function sansVoix(w) { try { return !SANS_VOIX_WO.size || sansVoixWo(w); } catch (e) { return true; } } /* liste pas encore lue : pas de wolof */
  var fonds = null;
  /* toutes les phrases des leçons, avec leur thème : construit à la première question */
  function contenu() {
    if (fonds) return fonds;
    var f = [];
    function prendre(code, titre, liste) {
      var mt = motsDe(titre);
      (liste || []).forEach(function (x) { if (x && x.en) f.push({ c: code, t: titre, en: x.en, fr: x.fr || "", wo: x.wo || "", mt: mt, m: motsDe(x.en + " " + (x.fr || "") + " " + (x.wo || "")) }); });
    }
    try { GENERAL_THEMES.forEach(function (t) { prendre("anglais/" + t.id, propre(t.title), (t.vocab || []).concat(t.dialogue || [])); }); } catch (e) {}
    try { WOLOF_THEMES.forEach(function (t) { prendre("wolof/" + t.id, propre(t.title), t.words); }); } catch (e) {}
    try { Object.keys(CHINA_TRADE_WOLOF).forEach(function (k) { prendre("business/" + k, propre(CHINA_TRADE_WOLOF[k].title), (CHINA_TRADE_WOLOF[k].vocab || []).concat(BUSINESS_DIALOGUES[k] || [])); }); } catch (e) {}
    if (f.length) {
      var nb = {}; f.forEach(function (x) { var vu = {}; x.m.concat(x.mt).forEach(function (m) { if (!vu[m]) { vu[m] = 1; nb[m] = (nb[m] || 0) + 1; } }); });
      f.poids = function (m) { return nb[m] ? Math.log(1 + f.length / nb[m]) : 0; };
      fonds = f;
    }
    return f;
  }
  /* les 10 lignes les plus proches de la question (mots rares d'abord, 4 lignes au plus par thème) */
  function extraits(question) {
    try {
      var f = contenu(), q = motsDe(question), vus = {}, enWo = /wolof/.test(simple(question)), q1 = q.filter(function (m) { if (vus[m]) return false; vus[m] = 1; return true; });
      if (!f.length || !q1.length) return [];
      var parTheme = {}, dits = {}, out = [];
      f.map(function (x) {
        var s = 0; q1.forEach(function (m) { if (x.m.indexOf(m) >= 0) s += f.poids(m); if (x.mt.indexOf(m) >= 0) s += f.poids(m) * 0.6; });
        if (s && enWo) s = x.wo && !sansVoix(x.wo) ? s * (x.c.indexOf("wolof/") === 0 ? 1.6 : 1.2) : s * 0.4; /* il demande du wolof : les phrases qui ont leur voix d'abord */
        return { x: x, s: s / (1 + x.m.length / 40) };
      }).filter(function (r) { return r.s > 1.5; }).sort(function (a, b) { return b.s - a.s; }).forEach(function (r) {
        var x = r.x, k = simple(x.en); if (out.length >= 10 || dits[k] || (parTheme[x.c] || 0) >= 4) return;
        dits[k] = 1; parTheme[x.c] = (parTheme[x.c] || 0) + 1;
        var o = { c: x.c, t: x.t, en: x.en.slice(0, 160), fr: x.fr.slice(0, 160) }; if (x.wo && !sansVoix(x.wo)) o.wo = x.wo.slice(0, 160);
        if (x.c.indexOf("anglais/") === 0 && !niveauOuvert(niveauTheme(x.c.slice(8)))) o.f = 1; /* niveau pas encore ouvert pour cet élève */
        out.push(o);
      });
      return out;
    } catch (e) { return []; }
  }
  /* question courte (« et en wolof ? ») : on cherche aussi avec la question d'avant */
  function questionDe(h) {
    var moi = h.filter(function (x) { return x.r === "moi"; }).slice(-2).map(function (x) { return x.t; });
    var d = moi[moi.length - 1] || ""; return motsDe(d).length < 2 && moi.length > 1 ? moi[0] + " " + d : d;
  }
  /* phrase wolof : affichée seulement si elle existe telle quelle dans Diisoo et qu'elle a sa voix */
  function wolofSur(w) {
    w = String(w || "").replace(/^["«\s]+|["»\s]+$/g, ""); var k = simple(w); if (!k) return "";
    var x = contenu().filter(function (y) { return y.wo && simple(y.wo) === k && !sansVoix(y.wo); })[0]; return x ? x.wo : "";
  }
  /* noms en une chaîne : ce sont des libellés français, pas des phrases à faire lire */
  var PARTIES = {}; "anglais=Anglais|wolof=Wolof|business=Business|examens=Examens|bac=BFEM, Bac et Concours Général|ielts=IELTS|toefl=TOEFL|toeic=TOEIC|cambridge=Cambridge|duolingo=Duolingo English Test|pte=PTE|revision=Ma révision|moi=Moi|pro=Diisoo Pro|installer=Installer Diisoo|whatsapp=WhatsApp Diisoo".split("|").forEach(function (x) { x = x.split("="); PARTIES[x[0]] = x[1]; });
  /* code de l'IA → partie de l'application, ou null si le code n'existe pas */
  function destination(code) {
    code = String(code || "").replace(/[\[\]\s."]/g, ""); var p = code.split("/"), k = p[0].toLowerCase();
    if (!PARTIES.hasOwnProperty(k)) return null;
    if (p[1] && (k === "anglais" || k === "wolof" || k === "business")) {
      var x = contenu().filter(function (y) { return y.c === k + "/" + p[1]; })[0];
      if (x) return { k: k, id: p[1], nom: PARTIES[k] + ", " + x.t };
    }
    return { k: k, id: "", nom: PARTIES[k] };
  }
  function niveauTheme(id) { try { var t = GENERAL_THEMES.filter(function (x) { return x.id === id; })[0], m = t && /^N([123])/.exec(t.title); return m ? +m[1] : 0; } catch (e) { return 0; } }
  function niveauOuvert(n) { try { return n <= (tierState().general.unlocked || 1); } catch (e) { return n <= 1; } }
  /* leçon d'un niveau encore fermé : on montre les niveaux et on l'explique, jamais une autre leçon à la place */
  function moduleSeul(k) { ({ anglais: window.openGeneralModule, wolof: window.openWolofModule, business: window.openBusinessModule })[k](); }
  function pasOuverte(d) { moduleSeul(d.k); setTimeout(function () { try { toast("🔒 Cette leçon est dans un niveau plus haut. Touche ce niveau pour passer le test et l'ouvrir."); } catch (e) {} }, 400); }
  function allerVers(d, code) {
    try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", "ia_ouvrir", String(code).slice(0, 40)); } catch (e) {}
    if (d.k === "whatsapp") { window.open("https://wa.me/221768426961", "_blank", "noopener"); return; }
    fermer();
    try {
      if (d.k === "anglais" || d.k === "wolof" || d.k === "business") {
        if (d.id && d.k === "anglais" && !niveauOuvert(niveauTheme(d.id))) pasOuverte(d);
        else if (d.id && window.DiisooVoixGuide) window.DiisooVoixGuide.aller({ type: d.k, cle: d.id, niv: d.k === "anglais" ? niveauTheme(d.id) : 0 }).then(function (x) { if (!x || !x.exact) pasOuverte(d); }, function () { moduleSeul(d.k); });
        else moduleSeul(d.k);
      }
      else if (d.k === "examens" || d.k === "revision" || d.k === "moi") window.DiisooOnglets.aller(d.k);
      else if (d.k === "bac") window.DiisooExamensSenegal.ouvrir();
      else if (d.k === "pro") window.openPremium();
      else if (d.k === "installer") window.DiisooInstaller.ouvrir();
      else window.DiisooVoixGuide.aller(d.k === "cambridge" ? { type: "exams" } : { type: "exam", cle: d.k });
    } catch (e) { try { window.changeScreen("screen-dashboard"); } catch (x) {} }
  }

  /* Appel du serveur. Avec flux : les morceaux arrivent un par un (onMorceau). Sans flux possible : réponse entière comme avant. */
  function adresse() { try { return typeof SUPABASE_URL !== "undefined" ? SUPABASE_URL : null; } catch (e) { return null; } }
  function cleSite() { try { return typeof SUPABASE_KEY !== "undefined" ? SUPABASE_KEY : null; } catch (e) { return null; } }
  async function jeton() {
    try { var sb = client(); if (!sb) return null; var r = await sb.auth.getSession(); return (r && r.data && r.data.session && r.data.session.access_token) || null; } catch (e) { return null; }
  }
  /* résultat : { ok, texte } ou { erreur: 429 | 401 | "ia" } */
  async function demander(h, mode, onMorceau, signal) {
    var corps = { messages: h.slice(-20), fautes: fautesLocales(), appareil: appareil(), flux: true, mode: mode || "discussion", profil: profil(), sujet: sujetDuJour()[1], extraits: extraits(questionDe(h)), actions: true };
    corps.messages = corps.messages.map(function (x) { return { r: x.r, t: x.t }; });
    var url = adresse(), cle = cleSite();
    if (url && cle && window.fetch && window.ReadableStream && window.TextDecoder) {
      try {
        var t = await jeton();
        var r = await fetch(url + "/functions/v1/ia-diisoo", {
          method: "POST", signal: signal,
          headers: { "Content-Type": "application/json", apikey: cle, Authorization: "Bearer " + (t || cle) },
          body: JSON.stringify(corps)
        });
        try { noterReste(r.headers.get("x-diisoo-reste")); } catch (e) {}
        if (r.status === 429) return { erreur: 429 };
        if (r.status === 401) return { erreur: 401 };
        var ct = r.headers.get("content-type") || "";
        if (r.ok && r.body && ct.indexOf("text/plain") === 0) {
          var lec = r.body.getReader(), dec = new TextDecoder(), tout = "";
          while (true) {
            var x = await lec.read(); if (x.done) break;
            var m = dec.decode(x.value, { stream: true }); if (!m) continue;
            tout += m; try { onMorceau && onMorceau(tout); } catch (e) {}
          }
          return tout.trim() ? { ok: true, texte: tout } : { erreur: "ia" };
        }
        if (r.ok && ct.indexOf("json") >= 0) { var d0 = await r.json(); if (d0 && d0.texte) return { ok: true, texte: d0.texte + (d0.anglais ? "\nEN: " + d0.anglais : "") }; }
        if (!r.ok && r.status !== 404) return { erreur: "ia" };
      } catch (e) { if (signal && signal.aborted) return { erreur: "stop" }; }
    }
    /* repli : ancienne réponse en une fois */
    var sb = client(); if (!sb) return { erreur: "serveur" };
    try {
      var rr = await sb.functions.invoke("ia-diisoo", { body: { messages: h.slice(-12), fautes: fautesLocales(), appareil: appareil() } });
      if (rr.error) { var st = rr.error.context && rr.error.context.status; return { erreur: st === 429 ? 429 : st === 401 ? 401 : "ia" }; }
      var d = rr.data || {}; noterReste(d.reste); if (!d.texte) return { erreur: "ia" };
      var tt = d.texte + (d.anglais ? "\nEN: " + d.anglais : ""); try { onMorceau && onMorceau(tt); } catch (e) {}
      return { ok: true, texte: tt };
    } catch (e) { return { erreur: "ia" }; }
  }
  /* « texte \n EN: phrase \n WO: phrase \n OUVRIR: code » → { texte, anglais, wolof, ouvrir } */
  function couper(t) {
    var o = { texte: "", anglais: "", wolof: "", ouvrir: "" }, txt = [];
    var L = String(t || "").replace(/\r/g, "").replace(/([^\n])\s+(EN|WO|OUVRIR)\s*:\s/g, "$1\n$2: ").split("\n");
    L.forEach(function (l, i) {
      var m = /^[\s*"-]*(EN|WO|OUVRIR)\s*:\s*(.*)$/.exec(l);
      if (m) { var v = m[2].replace(/\s+/g, " ").trim(); if (m[1] === "EN") o.anglais = v; else if (m[1] === "WO") o.wolof = v; else o.ouvrir = v; }
      else if (i === L.length - 1 && i > 0 && /^\s*(E|EN|W|WO|O|OU|OUV|OUVR|OUVRI|OUVRIR)\s*$/.test(l)) { /* début d'une ligne spéciale : on attend la suite */ }
      else txt.push(l);
    });
    o.texte = txt.join("\n").trim();
    return o;
  }
  function erreurInfo(e) {
    if (e === 429) bulleInfo("Tu as bien travaillé aujourd'hui ! IA Diisoo revient demain.");
    else if (e === 401) finEssai();
    else if (e === "serveur") bulleInfo("Connexion au serveur indisponible. Réessaie plus tard.");
    else if (e !== "stop") bulleInfo("IA Diisoo n'a pas pu répondre. Réessaie dans un instant.");
  }

  /* 20 déc. 2026 (Babacar) : vocal reçu = réponse lue à voix haute ; texte reçu = réponse écrite seulement (🔊 Écouter reste dispo).
     21 déc. : la réponse s'écrit au fil des mots. */
  async function envoyer(texte, parVoix) {
    texte = String(texte || "").replace(/\s+/g, " ").trim().slice(0, 500);
    if (texte && await essaiBloque()) return;
    if (!texte || occupe) return;
    var h = histo();
    bulleMoi((parVoix ? "🎤 " : "") + texte); h.push({ r: "moi", t: texte }); garder(h);
    champ.value = ""; majBoutons(); marquerJour();
    occupe = true;
    var b = el("div", "m ia ecrit", '<span class="points" aria-label="IA Diisoo écrit"><i></i><i></i><i></i></span>'); fil.appendChild(b); bas();
    try {
      var res = await demander(h, "discussion", function (tout) {
        var c = couper(tout); b.classList.remove("ecrit"); b.textContent = sansWolofIA(c.texte);
        if (c.anglais) { var e = el("span", "en"); e.textContent = c.anglais; b.appendChild(e); }
        bas();
      });
      b.remove();
      if (!res.ok) { erreurInfo(res.erreur); return; }
      var c = couper(res.texte), plus = { wolof: wolofSur(c.wolof), ouvrir: destination(c.ouvrir) ? c.ouvrir : "" };
      c.texte = sansWolofIA(c.texte);
      bulleIA(c.texte, c.anglais, !!parVoix, plus);
      noterCorrection(texte, c.anglais);
      h = histo(); h.push({ r: "ia", t: c.texte.replace(/\s*\n\s*/g, " ") + (c.anglais ? "\n" + c.anglais : ""), w: plus.wolof, o: plus.ouvrir }); garder(h);
      apresReponseEssai();
    } catch (e) { try { b.remove(); } catch (x) {} bulleInfo("IA Diisoo n'a pas pu répondre. Réessaie dans un instant."); }
    finally { occupe = false; }
  }

  /* ---------- micro comme WhatsApp : maintenir pour parler, relâcher pour envoyer, glisser à gauche pour annuler ---------- */
  var tenue = null;
  function astuce(t) {
    var a = el("div", "ia-astuce"); a.textContent = t; ov.appendChild(a);
    setTimeout(function () { try { a.remove(); } catch (e) {} }, 1800);
  }
  function vibrer(n) { try { navigator.vibrate && navigator.vibrate(n); } catch (e) {} }
  function debutTenue(ev) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { bulleInfo("Le micro ne marche pas sur ce navigateur. Utilise Chrome, ou écris ton message."); return; }
    if (tenue || occupe) return;
    try { ev.preventDefault(); micro.setPointerCapture && micro.setPointerCapture(ev.pointerId); } catch (e) {}
    try { speechSynthesis.cancel(); } catch (e) {}
    var rec = new SR(); rec.lang = langueMicro; rec.interimResults = true; rec.continuous = true; rec.maxAlternatives = 1;
    tenue = { rec: rec, x0: ev.clientX, t0: Date.now(), texte: "", annule: false, fini: false, minut: null, envoyer: false };
    ecouteur = rec;
    micro.classList.add("tient"); ov.classList.add("rec"); vibrer(25);
    recEl.classList.remove("annule");
    recEl.innerHTML = "<i></i><b>0:00</b><span>‹ Glisse pour annuler</span>";
    tenue.minut = setInterval(function () {
      if (!tenue) return; var s2 = Math.floor((Date.now() - tenue.t0) / 1000);
      var bb = recEl.querySelector("b"); if (bb) bb.textContent = Math.floor(s2 / 60) + ":" + ("0" + (s2 % 60)).slice(-2);
      if (s2 >= 60) finTenue(false); /* une minute au plus, comme un vocal court */
    }, 250);
    rec.onresult = function (e2) { var t = ""; for (var i = 0; i < e2.results.length; i++) t += e2.results[i][0].transcript; if (tenue) { tenue.texte = t; var sp = recEl.querySelector("span"); if (sp && !tenue.annule) sp.textContent = t || "‹ Glisse pour annuler"; } };
    rec.onerror = function () {};
    rec.onend = function () {
      var t = tenue; ecouteur = null;
      if (!t) return;
      if (!t.fini) { try { rec.start(); return; } catch (e) {} } /* le navigateur a coupé tout seul : on continue tant que le doigt est posé */
      nettoyerTenue();
      if (t.envoyer && t.texte.trim()) envoyer(t.texte, true);
      else if (t.envoyer) astuce("Je n'ai rien entendu. Maintiens et parle.");
    };
    try { rec.start(); } catch (e) { nettoyerTenue(); }
  }
  function bougeTenue(ev) {
    if (!tenue) return;
    var dx = ev.clientX - tenue.x0;
    if (dx < -90 && !tenue.annule) { tenue.annule = true; recEl.classList.add("annule"); var sp = recEl.querySelector("span"); if (sp) sp.textContent = "Annulé"; vibrer([20, 40, 20]); finTenue(false); }
  }
  function finTenue(envoi2) {
    if (!tenue || tenue.fini) return;
    var court = Date.now() - tenue.t0 < 450;
    tenue.fini = true; tenue.envoyer = !!envoi2 && !tenue.annule && !court;
    if (court && envoi2) astuce("Maintiens pour parler, relâche pour envoyer");
    try { tenue.rec.stop(); } catch (e) { var t = tenue; nettoyerTenue(); if (t.envoyer && t.texte.trim()) envoyer(t.texte, true); }
  }
  function nettoyerTenue() {
    if (tenue && tenue.minut) clearInterval(tenue.minut);
    tenue = null; ecouteur = null;
    micro.classList.remove("tient"); ov.classList.remove("rec"); majBoutons();
  }

  function majBoutons() {
    var vide = !champ.value.trim();
    envoi.style.display = vide ? "none" : "block";
    micro.style.display = vide ? "block" : "none";
  }

  function construire() {
    if (ov) return;
    ov = el("div"); ov.id = "ia-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "IA Diisoo");
    var top = el("div", "ia-top");
    var r = el("button", null, "←"); r.type = "button"; r.setAttribute("aria-label", "Revenir"); r.onclick = fermer;
    top.appendChild(r);
    top.appendChild(el("div", "ia-av", "<i>IA</i>"));
    top.appendChild(el("div", "ia-nom", "<b>IA Diisoo</b><small>Ton coach d'anglais</small>"));
    var cvb = el("button", "ia-conv-b", "🎧 Parler"); cvb.type = "button"; cvb.setAttribute("aria-label", "Conversation à voix haute"); cvb.onclick = function () { conversation(); };
    top.appendChild(cvb);
    ov.appendChild(top);
    fil = el("div"); fil.id = "ia-fil"; ov.appendChild(fil);
    var basEl = el("div", "ia-bas");
    lgBtn = el("button", "ia-lg", "🎤 EN"); lgBtn.type = "button"; lgBtn.setAttribute("aria-label", "Langue du micro");
    lgBtn.onclick = function () { langueMicro = langueMicro === "en-US" ? "fr-FR" : "en-US"; lgBtn.textContent = langueMicro === "en-US" ? "🎤 EN" : "🎤 FR"; };
    champ = el("textarea"); champ.id = "ia-txt"; champ.rows = 1; champ.placeholder = "Message"; champ.setAttribute("aria-label", "Ton message");
    champ.oninput = majBoutons;
    champ.onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); envoyer(champ.value); } };
    envoi = el("button", "ia-rond", "➤"); envoi.type = "button"; envoi.setAttribute("aria-label", "Envoyer"); envoi.onclick = function () { envoyer(champ.value); };
    micro = el("button", "ia-rond", "🎤"); micro.type = "button"; micro.setAttribute("aria-label", "Maintiens pour parler");
    micro.addEventListener("pointerdown", debutTenue);
    micro.addEventListener("pointermove", bougeTenue);
    micro.addEventListener("pointerup", function () { finTenue(true); });
    micro.addEventListener("pointercancel", function () { finTenue(false); });
    micro.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    recEl = el("div", "ia-rec"); recEl.setAttribute("aria-live", "polite");
    basEl.appendChild(lgBtn); basEl.appendChild(champ); basEl.appendChild(recEl); basEl.appendChild(envoi); basEl.appendChild(micro);
    ov.appendChild(basEl);
    document.body.appendChild(ov);
    majBoutons();
  }

  function carteSujet() {
    var sj = sujetDuJour(), c = el("div", "m info ia-sujet");
    c.innerHTML = "🗓️ Sujet du jour : <b>" + esc(sj[0]) + "</b>";
    var b = el("button", null, "🎧 En parler à voix haute"); b.type = "button"; b.onclick = function () { conversation(); };
    c.appendChild(document.createElement("br")); c.appendChild(b); fil.appendChild(c);
  }
  function demanderBut() {
    if (but()) return;
    bulleIA("Pour t'aider au mieux : pourquoi tu apprends l'anglais ?", "", false);
    var p = el("div", "puces");
    Object.keys(BUTS).forEach(function (k) {
      var b = el("button", null, esc(BUTS[k])); b.type = "button";
      b.onclick = function () { try { localStorage.setItem("diisoo_ia_but", k); } catch (e) {} p.remove(); bulleMoi(BUTS[k]); bulleIA("Noté ! Je vais adapter mes exemples à ça.", "", false); };
      p.appendChild(b);
    });
    fil.appendChild(p); bas();
  }
  function accueilFil() {
    fil.innerHTML = "";
    majSerie();
    var h = histo();
    if (h.length) {
      bulleInfo("Ta discussion avec IA Diisoo");
      h.slice(-MAXH).forEach(function (x) {
        if (x.r === "moi") bulleMoi(x.t);
        else { var parts = String(x.t).split("\n"); bulleIA(parts[0], parts.slice(1).join(" "), false, { wolof: x.w || "", ouvrir: x.o || "" }); }
      });
      carteSujet(); demanderBut(); bas();
      return;
    }
    var n = fautesLocales().length;
    bulleIA("Salut ! Je suis IA Diisoo, ton coach dans l'application. Écris-moi ou appuie sur le micro. Ici, personne ne juge. " +
      (n ? "On peut revoir ensemble tes questions ratées." : "Pose-moi une question, ou entraîne-toi à parler anglais avec moi."), "", false);
    /* libellés en français (pas des phrases anglaises à faire lire) : écrits en une chaîne pour que le contrôle des voix ne les prenne pas pour de l'anglais */
    puces((n ? "Revoir mes fautes|Par où commencer sur Diisoo ?|Négocier un prix au marché" : "Par où commencer sur Diisoo ?|Me présenter en anglais|Négocier un prix au marché").split("|"));
    carteSujet(); demanderBut();
  }

  /* ---------- Mode conversation à voix haute (comme ChatGPT) ---------- */
  var cv = null;
  var ETATS = { ecoute: "Je t'écoute…", pense: "Je réfléchis…", parle: "Diisoo parle…", pause: "En pause · touche le rond" };
  function voixAnglaise() {
    try {
      var vs = speechSynthesis.getVoices() || [];
      return vs.filter(function (v) { return /^en[-_]GB/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en[-_]US/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
    } catch (e) { return null; }
  }
  function cvEtat(e) {
    if (!cv) return; cv.etat = e; cv.el.setAttribute("data-e", e);
    cv.el.querySelector(".cv-etat").textContent = ETATS[e] || "";
    var p = cv.el.querySelector(".cv-pause"); if (p) p.textContent = e === "pause" ? "▶ Reprendre" : "⏸ Pause";
  }
  function cvDire(t) { if (cv) cv.el.querySelector(".cv-sous").textContent = t; }
  function cvMoi(t) { if (cv) cv.el.querySelector(".cv-moi").textContent = t ? "Toi : " + t : ""; }
  /* file de phrases à dire : Diisoo commence à parler dès la première phrase complète */
  function cvParler(phrase) { if (!cv) return; cv.file.push(phrase); if (!cv.parle) cvSuivante(); }
  function cvSuivante() {
    if (!cv) return;
    var ph = cv.file.shift();
    if (!ph) { cv.parle = false; if (cv.fluxFini && cv.etat !== "pause") cvEcouter(); return; }
    cv.parle = true; cvEtat("parle");
    try {
      var u = new SpeechSynthesisUtterance(ph), v = voixAnglaise(); if (v) u.voice = v; u.lang = (v && v.lang) || "en-GB"; u.rate = 0.95;
      var moi = cv.tour;
      u.onend = u.onerror = function () { if (cv && moi === cv.tour) cvSuivante(); };
      speechSynthesis.speak(u);
    } catch (e) { cv.parle = false; cvSuivante(); }
  }
  function cvStopParole() { if (!cv) return; cv.tour++; cv.file = []; cv.parle = false; try { speechSynthesis.cancel(); } catch (e) {} }
  function cvStopEcoute() { if (!cv) return; clearTimeout(cv.sil); clearTimeout(cv.rien); var r = cv.rec; cv.rec = null; if (r) { r.onend = null; try { r.stop(); } catch (e) {} } }
  function cvEcouter() {
    if (!cv) return;
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { cvDire("Le micro ne marche pas sur ce navigateur. Utilise Chrome."); cvEtat("pause"); return; }
    cvStopEcoute(); cvEtat("ecoute"); cvMoi("");
    var rec = new SR(); rec.lang = "en-US"; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
    cv.rec = rec; cv.entendu = "";
    /* temps de parole : on attend 1,5 s de silence après la dernière parole avant de répondre */
    rec.onresult = function (e) {
      var t = ""; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      cv.entendu = t; cvMoi(t); clearTimeout(cv.rien); clearTimeout(cv.sil);
      cv.sil = setTimeout(cvFinTour, 1500);
    };
    rec.onerror = function () {};
    rec.onend = function () { if (cv && cv.rec === rec) { try { rec.start(); } catch (e) {} } }; /* le navigateur coupe parfois tout seul : on reprend */
    cv.rien = setTimeout(function () { if (cv && cv.etat === "ecoute" && !cv.entendu) { cvStopEcoute(); cvEtat("pause"); } }, 15000);
    try { rec.start(); } catch (e) {}
  }
  function cvFinTour() {
    if (!cv) return;
    var t = String(cv.entendu || "").trim(); cvStopEcoute();
    if (!t) { cvEcouter(); return; }
    cvRepondre(t);
  }
  async function cvRepondre(t) {
    if (await essaiBloque()) { fermerConversation(); return; }
    if (!cv) return;
    cvEtat("pense"); cvMoi(t); cvDire("");
    var h = histo(); h.push({ r: "moi", t: t }); garder(h); bulleMoi("🎤 " + t); marquerJour();
    cv.fluxFini = false; cv.dit = 0; cv.tour++; var moi = cv.tour;
    try { cv.ctl = new AbortController(); } catch (e) { cv.ctl = null; }
    var res = await demander(h, "conversation", function (tout) {
      if (!cv || moi !== cv.tour) return;
      cvDire(tout.trim());
      /* une phrase est finie quand un point est suivi d'un espace : on la dit tout de suite */
      var reste = tout.slice(cv.dit), m;
      while ((m = reste.match(/^([\s\S]*?[.!?…])\s+/)) && m[1].trim().length > 1) {
        cvParler(m[1].trim()); cv.dit += m[0].length; reste = tout.slice(cv.dit);
      }
    }, cv.ctl ? cv.ctl.signal : undefined);
    if (!cv || moi !== cv.tour) return;
    try { var ws = res.ok && /We say:\s*([^.!?]+[.!?])/i.exec(res.texte || ""); if (ws) noterCorrection(t, ws[1]); } catch (e0) {}
    if (!res.ok) {
      var e = res.erreur; fermerConversation();
      erreurInfo(e); return;
    }
    var fin = res.texte.slice(cv.dit).trim(); if (fin) cvParler(fin);
    cvDire(res.texte.trim());
    h = histo(); h.push({ r: "ia", t: res.texte.trim() }); garder(h);
    bulleIA(res.texte.trim(), "", false);
    cv.fluxFini = true;
    if (!(await jeton())) { var nE = RESTE_SERVEUR !== null ? (alignerEssai(), ESSAI_MAX - Math.min(ESSAI_MAX, RESTE_SERVEUR)) : essaiPlus(); if (nE >= ESSAI_MAX) { var cvb = cv; setTimeout(function () { if (cv === cvb) fermerConversation(); finEssai(); }, 4000); return; } }
    if (!cv.parle && !cv.file.length) cvEcouter();
  }
  function conversation() {
    construire();
    if (cv) return;
    if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) { bulleInfo("Le mode conversation demande le micro de Chrome. Écris ton message, ou ouvre Diisoo dans Chrome."); return; }
    var d = $("ia-conv");
    if (!d) {
      d = el("div"); d.id = "ia-conv"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Conversation avec IA Diisoo");
      d.innerHTML = '<div class="cv-haut"><span>IA Diisoo · conversation en anglais</span><span>🇬🇧</span></div>' +
        '<div><button type="button" class="cv-orbe" aria-label="Parler ou couper la parole"><span>IA</span></button>' +
        '<div class="cv-etat"></div><div class="cv-sous" aria-live="polite"></div><div class="cv-moi"></div></div>' +
        '<div class="cv-bas"><button type="button" class="cv-pause">⏸ Pause</button><button type="button" class="fin">✕ Terminer</button></div>';
      document.body.appendChild(d);
    }
    cv = { el: d, etat: "", rec: null, sil: null, rien: null, file: [], parle: false, fluxFini: true, tour: 0, dit: 0, entendu: "", ctl: null };
    d.style.display = "flex";
    /* un appui sur le rond : coupe la parole à Diisoo, ou finit ton tour, ou reprend après une pause */
    d.querySelector(".cv-orbe").onclick = function () {
      if (!cv) return;
      if (cv.etat === "parle") { cvStopParole(); cvEcouter(); }
      else if (cv.etat === "ecoute") { if (cv.entendu) cvFinTour(); }
      else if (cv.etat === "pause") cvEcouter();
    };
    d.querySelector(".cv-pause").onclick = function () {
      if (!cv) return;
      if (cv.etat === "pause") { cvEcouter(); return; }
      cvStopParole(); cvStopEcoute(); try { cv.ctl && cv.ctl.abort(); } catch (e) {} cvEtat("pause");
    };
    d.querySelector(".fin").onclick = fermerConversation;
    try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", "ia_conversation", ""); } catch (e) {}
    /* Diisoo ouvre la conversation (sans appel au serveur) puis écoute */
    var pr = {}; try { pr = JSON.parse(localStorage.getItem("diisoo_profile") || "{}") || {}; } catch (e) {}
    var nm = String(pr.first_name || "").trim(); if (nm === "Ami") nm = "";
    var sj = sujetDuJour()[1];
    var salut = "Hi" + (nm ? " " + nm : "") + "! I'm Diisoo. Today's topic is " + sj + ". Are you ready? Tell me something about it.";
    var h = histo(); h.push({ r: "ia", t: salut }); garder(h); bulleIA(salut, "", false);
    cvDire(salut); cv.fluxFini = true; cvParler(salut);
  }
  function fermerConversation() {
    if (!cv) return;
    cvStopParole(); cvStopEcoute(); try { cv.ctl && cv.ctl.abort(); } catch (e) {}
    cv.el.style.display = "none"; cv = null;
  }

  function ouvrir() {
    construire(); accueilFil();
    jeton().then(function (t) {
      if (t) return; var n = essaisFaits();
      if (n >= ESSAI_MAX) finEssai();
      else if (!fil.querySelector(".essai-info")) { var m = bulleInfo("Essai gratuit sans compte : il te reste " + (ESSAI_MAX - n) + " message" + (ESSAI_MAX - n > 1 ? "s" : "") + " aujourd'hui."); m.classList.add("essai-info"); }
    });
    ov.style.display = "flex"; document.documentElement.style.overflow = "hidden"; regler();
    try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", "ia_ouverte", ""); } catch (e) {}
  }
  function fermer() {
    try { speechSynthesis.cancel(); } catch (e) {} try { if (ecouteur) ecouteur.stop(); } catch (e) {}
    try { if (tenue) finTenue(false); } catch (e) {}
    try { fermerConversation(); } catch (e) {}
    ov.style.display = "none"; document.documentElement.style.overflow = ""; regler();
  }

  window.DiisooIA = { ouvrir: ouvrir, fermer: fermer, conversation: function () { ouvrir(); conversation(); }, effacer: function () { garder([]); }, _test: { extraits: extraits, couper: couper, destination: destination, wolofSur: wolofSur } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", monter); else monter();
  /* 21 déc. : lien direct depuis les pages du site (ex. « Parler maintenant » sur la page commerçants) : /?parler=1 ouvre IA Diisoo */
  try {
    if (new URLSearchParams(location.search).get("parler") === "1") {
      var essais = 0, t = setInterval(function () {
        essais++;
        if (bouton && client() !== undefined && document.readyState === "complete") { clearInterval(t); if (!window.DiisooChat) setTimeout(ouvrir, 600); } /* 26 déc. : avec le chat, c'est diisoo-chat.js qui ouvre */
        else if (essais > 40) clearInterval(t);
      }, 250);
    }
    /* /?offre=pro ouvre la fenêtre Diisoo Pro (lien « Voir Diisoo Pro » des pages du site) */
    if (new URLSearchParams(location.search).get("offre") === "pro") {
      var n2 = 0, t2 = setInterval(function () { n2++; if (typeof window.openPremium === "function" && document.readyState === "complete") { clearInterval(t2); setTimeout(function () { try { window.openPremium(); } catch (e) {} }, 900); } else if (n2 > 40) clearInterval(t2); }, 250);
    }
  } catch (e) {}
})();
