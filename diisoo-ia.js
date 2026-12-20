/* diisoo-ia.js v1 : « IA Diisoo », le bouton rond en bas à droite de l'accueil (comme Meta AI sur WhatsApp).
 * Validé par Babacar le 20 déc. 2026 : remplace « Mes fautes » sur l'accueil.
 * Un appui ouvre une discussion type WhatsApp : l'élève écrit, ou parle au micro ; l'IA répond par écrit et lit sa réponse.
 * Serveur : fonction Supabase « ia-diisoo » (Gemma 4, même clé et même limite que Corrige-moi : élève connecté, 40 messages par jour).
 * Sans compte : 5 messages d'essai par jour et par téléphone (20 déc. 2026, « éliminer toute entrave »), puis « Continuer avec Google ».
 * L'IA connaît les fautes gardées sur le téléphone (Examens au Sénégal) et celles de Corrige-moi (côté serveur).
 * Le bouton « Installer » passe à gauche quand ce bouton est là. Interrupteur : ?ia=0 (pour la session). Ouverture directe : window.DiisooIA.ouvrir(). */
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
    "#ia-fil .m .lire{display:inline-block;margin-top:6px;min-height:36px;padding:0 10px;border:1px solid #2A3942;border-radius:18px;background:none;color:#8696A0;font-size:13px}" +
    "#ia-fil .m.info{align-self:center;background:#182229;color:#8696A0;font-size:12.5px;text-align:center}" +
    "#ia-fil .puces{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start}" +
    "#ia-fil .puces button{min-height:40px;padding:0 12px;border:1px solid #2A3942;border-radius:20px;background:#111B21;color:#25D366;font-size:14px;font-weight:600}" +
    "#ia-ov .ia-bas{display:flex;align-items:flex-end;gap:8px;padding:8px 8px max(8px,env(safe-area-inset-bottom));background:#0B141A}" +
    "#ia-txt{flex:1 1 auto;min-height:46px;max-height:120px;padding:12px 14px;border:0;border-radius:24px;background:#1F2C34;color:#E9EDEF;font-size:16px;resize:none;outline:none}" +
    "#ia-ov .ia-rond{flex:none;width:48px;height:48px;border-radius:50%;border:0;background:#00A884;color:#fff;font-size:20px}" +
    "#ia-ov .ia-rond.ecoute{background:#E1693F;animation:iaPulse 1s infinite}" +
    "#ia-ov .ia-lg{flex:none;min-width:44px;height:48px;border:0;background:none;color:#8696A0;font-size:12px;font-weight:800}" +
    "@keyframes iaPulse{50%{transform:scale(1.08)}}";

  var bouton, ov, fil, champ, envoi, micro, lgBtn, langueMicro = "en-US", occupe = false, ecouteur = null;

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
  function fautesLocales() {
    try { return (window.DiisooExamensSenegal && window.DiisooExamensSenegal.fautes ? window.DiisooExamensSenegal.fautes() : []).slice(0, 10).map(function (f) { return { q: f.k, donne: f.d || "", juste: f.j || "" }; }); } catch (e) { return []; }
  }
  function bas() { try { fil.scrollTop = fil.scrollHeight; } catch (e) {} }
  function bulleMoi(t) { var m = el("div", "m moi"); m.textContent = t; fil.appendChild(m); bas(); }
  function bulleInfo(t) { var m = el("div", "m info"); m.textContent = t; fil.appendChild(m); bas(); return m; }
  function bulleIA(texte, anglais, lireTout) {
    var m = el("div", "m ia"); m.appendChild(document.createTextNode(texte || ""));
    if (anglais) { var e = el("span", "en"); e.textContent = anglais; m.appendChild(e); }
    var l = el("button", "lire", "🔊 Écouter"); l.type = "button"; l.onclick = function () { lire(texte, anglais); };
    m.appendChild(document.createElement("br")); m.appendChild(l);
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
  /* fin des 5 messages d'essai sans compte : un seul bouton, la connexion Google (gratuite) */
  function finEssai() {
    bulleInfo("Tes 5 messages d'essai du jour sont finis. Avec un compte gratuit, tu continues avec IA Diisoo : 40 messages par jour.");
    var p = el("div", "puces"), g = el("button", null, "Continuer avec Google (gratuit)"); g.type = "button";
    g.onclick = function () { try { if (typeof window.connexionGoogle === "function") window.connexionGoogle(); } catch (e) {} };
    p.appendChild(g); fil.appendChild(p); bas();
  }
  function client() { try { return (typeof db !== "undefined" && db && db.functions) ? db : null; } catch (e) { return null; } }

  /* 20 déc. 2026 (Babacar) : vocal reçu = réponse lue à voix haute ; texte reçu = réponse écrite seulement (🔊 Écouter reste dispo). */
  async function envoyer(texte, parVoix) {
    texte = String(texte || "").replace(/\s+/g, " ").trim().slice(0, 500);
    if (!texte || occupe) return;
    var h = histo();
    bulleMoi((parVoix ? "🎤 " : "") + texte); h.push({ r: "moi", t: texte }); garder(h);
    champ.value = ""; majBoutons();
    var sb = client();
    if (!sb) { bulleInfo("Connexion au serveur indisponible. Réessaie plus tard."); return; }
    occupe = true; var attente = bulleInfo("IA Diisoo écrit…");
    try {
      var r = await sb.functions.invoke("ia-diisoo", { body: { messages: h.slice(-12), fautes: fautesLocales(), appareil: appareil() } });
      attente.remove();
      if (r.error) {
        var st = r.error.context && r.error.context.status;
        if (st === 429) bulleInfo("Tu as bien travaillé aujourd'hui ! IA Diisoo revient demain.");
        else if (st === 401) finEssai();
        else bulleInfo("IA Diisoo n'a pas pu répondre. Réessaie dans un instant.");
        return;
      }
      var d = r.data || {};
      if (!d.texte) { bulleInfo("IA Diisoo n'a pas pu répondre. Réessaie dans un instant."); return; }
      bulleIA(d.texte, d.anglais, !!parVoix);
      h = histo(); h.push({ r: "ia", t: d.texte + (d.anglais ? "\n" + d.anglais : "") }); garder(h);
    } catch (e) { try { attente.remove(); } catch (x) {} bulleInfo("IA Diisoo n'a pas pu répondre. Réessaie dans un instant."); }
    finally { occupe = false; }
  }

  /* micro : un appui pour parler, la phrase reconnue part toute seule */
  function ecouter() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { bulleInfo("Le micro ne marche pas sur ce navigateur. Utilise Chrome, ou écris ton message."); return; }
    if (ecouteur) { try { ecouteur.stop(); } catch (e) {} return; }
    try { speechSynthesis.cancel(); } catch (e) {}
    var rec = new SR(); rec.lang = langueMicro; rec.interimResults = true; rec.maxAlternatives = 1;
    ecouteur = rec; micro.classList.add("ecoute");
    var dernier = "";
    rec.onresult = function (ev) { var t = ""; for (var i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript; dernier = t; champ.value = t; };
    rec.onerror = function () {};
    rec.onend = function () { ecouteur = null; micro.classList.remove("ecoute"); majBoutons(); if (dernier.trim()) envoyer(dernier, true); };
    try { rec.start(); } catch (e) { ecouteur = null; micro.classList.remove("ecoute"); }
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
    top.appendChild(el("div", "ia-nom", "<b>IA Diisoo</b><small>Ton coach d'anglais · écris ou parle</small>"));
    ov.appendChild(top);
    fil = el("div"); fil.id = "ia-fil"; ov.appendChild(fil);
    var basEl = el("div", "ia-bas");
    lgBtn = el("button", "ia-lg", "🎤 EN"); lgBtn.type = "button"; lgBtn.setAttribute("aria-label", "Langue du micro");
    lgBtn.onclick = function () { langueMicro = langueMicro === "en-US" ? "fr-FR" : "en-US"; lgBtn.textContent = langueMicro === "en-US" ? "🎤 EN" : "🎤 FR"; };
    champ = el("textarea"); champ.id = "ia-txt"; champ.rows = 1; champ.placeholder = "Message"; champ.setAttribute("aria-label", "Ton message");
    champ.oninput = majBoutons;
    champ.onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); envoyer(champ.value); } };
    envoi = el("button", "ia-rond", "➤"); envoi.type = "button"; envoi.setAttribute("aria-label", "Envoyer"); envoi.onclick = function () { envoyer(champ.value); };
    micro = el("button", "ia-rond", "🎤"); micro.type = "button"; micro.setAttribute("aria-label", "Parler"); micro.onclick = ecouter;
    basEl.appendChild(lgBtn); basEl.appendChild(champ); basEl.appendChild(envoi); basEl.appendChild(micro);
    ov.appendChild(basEl);
    document.body.appendChild(ov);
    majBoutons();
  }

  function accueilFil() {
    fil.innerHTML = "";
    var h = histo();
    if (h.length) {
      bulleInfo("Ta discussion avec IA Diisoo");
      h.slice(-MAXH).forEach(function (x) {
        if (x.r === "moi") bulleMoi(x.t);
        else { var parts = String(x.t).split("\n"); bulleIA(parts[0], parts.slice(1).join(" "), false); }
      });
      return;
    }
    var n = fautesLocales().length;
    bulleIA("Salut ! Je suis IA Diisoo, ton coach d'anglais. Ici, personne ne juge : les fautes, c'est comme ça qu'on apprend. Écris-moi ou appuie sur le micro pour parler. " +
      (n ? "Je vois " + n + " question(s) ratée(s) dans tes exercices : on peut les revoir ensemble." : "Pose-moi une question, ou entraîne-toi à parler anglais avec moi."), "", false);
    /* libellés en français (pas des phrases anglaises à faire lire) : écrits en une chaîne pour que le contrôle des voix ne les prenne pas pour de l'anglais */
    puces((n ? "Revoir mes fautes|Parler anglais avec toi|J'ai une question" : "Parler anglais avec toi|Me présenter en anglais|J'ai une question").split("|"));
  }

  function ouvrir() {
    construire(); accueilFil();
    ov.style.display = "flex"; document.documentElement.style.overflow = "hidden"; regler();
    try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", "ia_ouverte", ""); } catch (e) {}
  }
  function fermer() {
    try { speechSynthesis.cancel(); } catch (e) {} try { if (ecouteur) ecouteur.stop(); } catch (e) {}
    ov.style.display = "none"; document.documentElement.style.overflow = ""; regler();
  }

  window.DiisooIA = { ouvrir: ouvrir, fermer: fermer, effacer: function () { garder([]); } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", monter); else monter();
})();
