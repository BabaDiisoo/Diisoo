/* diisoo-seance.js v1 : séance guidée (Anglais et Wolof ↔ Anglais)
   Un bouton « Séance guidée » dans chaque thème. La voix dit le mot, l'apprenant répète, l'app corrige avec bienveillance
   et passe seule au mot suivant. Mini-quiz, bilan, puis le thème suivant. Rien à chercher, rien à faire défiler. */
(function () {
  "use strict";
  if (window.DiisooSeance) return;
  var $ = function (id) { return document.getElementById(id); };
  function pause(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function norm(s) { return String(s || "").toLowerCase().replace(/[^a-z\s']/g, " ").replace(/\s+/g, " ").trim(); }
  function melanger(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- données du thème en cours ---------- */
  function themeCourant(key) {
    try {
      if (key === "general") {
        var t = GENERAL_THEMES.filter(function (x) { return x.id === generalThemeId; })[0];
        if (!t) return null;
        return { titre: t.title.replace(/🏝️?\s*/g, ""), mots: (t.vocab || []).map(function (v) { return { en: v.en, fr: v.fr, wo: v.wo }; }), key: key, id: t.id };
      }
      if (key === "business") {
        var sk = window.DiisooBiz && DiisooBiz.secteur(), nv = window.DiisooBiz && DiisooBiz.niveau();
        var mod = sk && CHINA_TRADE_WOLOF[sk]; if (!mod || !nv) return null;
        var code = ["debutant", "intermediaire", "avance"][nv - 1];
        var mots = mod.vocab.filter(function (v) { return v.niveau === code; }).map(function (v) { return { en: v.en, fr: v.fr, wo: v.wo }; });
        return { titre: mod.title, mots: mots, key: key, id: sk };
      }
      var W = WOLOF_THEMES.filter(function (x) { return x.id === wolofCat; })[0];
      if (!W) return null;
      return { titre: W.title, mots: LEXICON.filter(function (w) { return w.cat === wolofCat; }), key: key, id: W.id };
    } catch (e) { return null; }
  }

  /* ---------- interface ---------- */
  function css() {
    if ($("dsn-css")) return;
    var s = document.createElement("style"); s.id = "dsn-css";
    s.textContent =
      ".dsn-go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;margin:8px 0;border-radius:16px;border:0;" +
      "background:linear-gradient(135deg,#F3A94E,#E1693F);color:#241505;font-weight:800;font-size:15px}" +
      "#dsn{position:fixed;inset:0;z-index:95;background:#0B0F1C;color:#F6F1E7;display:flex;flex-direction:column;padding:68px 18px 18px;overflow-y:auto}" +
      "#dsn.hidden{display:none}" +
      "#dsn .dsn-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-left:52px}body.en-lecon #dsn .dsn-top{padding-left:0}" +
      "#dsn:has(#dsn-inst) .dsn-top{visibility:hidden}body:has(#dsn:not(.hidden) #dsn-inst) #dnav-back{display:none!important}" +
      "#dsn .dsn-x{min-height:44px;min-width:44px;border-radius:14px;background:#141A2B;border:1px solid #1E2740;color:#C9BFA8;font-size:13px;padding:0 14px}" +
      "#dsn .dsn-bar{flex:1;height:8px;border-radius:99px;background:#1E2740;overflow:hidden}#dsn .dsn-bar i{display:block;height:100%;background:linear-gradient(90deg,#F3A94E,#E1693F);width:0;transition:width .4s}" +
      "#dsn .dsn-c{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px;padding:10px 0}" +
      "@media (max-height:620px){#dsn:has(#dsn-avis){padding-top:20px}#dsn:has(#dsn-avis) .dsn-c{gap:6px;padding:4px 0}}" + /* ecran final : tient sans defiler sur 568 px */
      "#dsn .dsn-lab{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#8C8064}" +
      "#dsn .dsn-big{font-size:34px;font-weight:900;line-height:1.15;max-width:320px}" +
      "#dsn .dsn-wo{font-size:26px;font-weight:800;color:#5FC98F}" +
      "#dsn .dsn-fr{font-size:16px;color:#A69C86}" +
      "#dsn .dsn-orb{width:104px;height:104px;border-radius:50%;margin:14px 0 4px;display:flex;align-items:center;justify-content:center;font-size:44px;background:#141A2B;border:2px solid #1E2740}" +
      "#dsn .dsn-orb.on{background:linear-gradient(135deg,#F3A94E,#E1693F);border-color:transparent;animation:dsnp 1s infinite}" +
      "#dsn .dsn-orb.ok{background:#2C8F5C;border-color:transparent}" +
      "@keyframes dsnp{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(225,105,63,.5)}50%{transform:scale(1.07);box-shadow:0 0 0 18px rgba(225,105,63,0)}}" +
      "#dsn .dsn-msg{min-height:44px;font-size:15px;font-weight:700;max-width:320px}" +
      "#dsn .dsn-row{display:flex;gap:10px;width:100%}" +
      "#dsn .dsn-b{flex:1;min-height:56px;border-radius:16px;font-weight:800;font-size:15px;background:#141A2B;border:1px solid #1E2740;color:#F6F1E7}" +
      "#dsn .dsn-b.p{background:linear-gradient(135deg,#F3A94E,#E1693F);color:#241505;border:0}" +
      "#dsn .dsn-opt{display:block;width:100%;min-height:56px;margin-top:10px;border-radius:16px;background:#141A2B;border:2px solid #1E2740;color:#F6F1E7;font-weight:700;font-size:16px;padding:10px 14px}" +
      "#dsn .dsn-opt.bon{border-color:#3FAE74;background:#12301f}#dsn .dsn-opt.mal{border-color:#C2542D;background:#33170e}" +
      "#dsn .dsn-stars{font-size:44px;letter-spacing:6px}";
    document.head.appendChild(s);
  }

  var ov = null, S = null;

  function monter() {
    css();
    if (ov) return;
    ov = document.createElement("div"); ov.id = "dsn"; ov.className = "hidden"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Séance guidée");
    document.body.appendChild(ov);
  }
  function entete() {
    return '<div class="dsn-top"><button class="dsn-x" type="button" id="dsn-quit" aria-label="Arrêter la séance">✕ Arrêter</button>' +
      '<div class="dsn-bar"><i id="dsn-prog" style="width:' + S.pct + '%"></i></div></div>';
  }
  /* 21 déc. 2026 (consignes de Babacar) : le rappel se propose après un temps d'utilisation défini,
     l'avis 5 jours après la première visite, jamais dès la première leçon. */
  var RAPPEL_APRES_MIN = 30, AVIS_APRES_JOURS = 5, PRENOM_APRES_MIN = 5; /* 22 déc. (Babacar) : le prénom après 5 min, le rappel et l'installation restent à 30 min */
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function premiereVisite() { var d = ls("diisoo_1re_visite"); if (!d) { d = new Date().toISOString().slice(0, 10); ls("diisoo_1re_visite", d); } return d; }
  function joursDepuis(d) { var t = Date.parse(d); return isNaN(t) ? 0 : Math.floor((Date.now() - t) / 864e5); }
  function tempsAjouter() { if (!S || !S.t0 || S.tCompte) return; S.tCompte = 1; var sec = Math.min(1800, Math.max(0, Math.round((Date.now() - S.t0) / 1000))); ls("diisoo_temps_s", String((+ls("diisoo_temps_s") || 0) + sec)); }
  function tempsMin() { return Math.floor((+ls("diisoo_temps_s") || 0) / 60); }
  function aPrenom() { try { var p = JSON.parse(ls("diisoo_profile") || "{}") || {}; var n = String(p.first_name || "").trim(); return !!n && !/^(ami|friend)$/i.test(n); } catch (e) { return false; } }
  function prenomMur() { return tempsMin() >= PRENOM_APRES_MIN && !aPrenom() && !ls("diisoo_prenom_propose"); }
  function rappelMur() { var o = null; try { o = JSON.parse(ls("diisoo_obj") || "null"); } catch (e) {} return tempsMin() >= RAPPEL_APRES_MIN && !ls("diisoo_rappel_propose") && !(o && o.heure); }
  /* 24 déc. (cahier « Rétention ») : fin de leçon = raison de revenir. Ce que tu sais faire, ta série, et la mission de demain en aperçu verrouillé. */
  function blocDemain(key, n) {
    var th = null; try { th = themeCourant(key); } catch (e) {}
    var titre = th && th.titre ? String(th.titre).replace(/^[^A-Za-zÀ-ÿ0-9]+/, "").replace(/^N\d+\s*[·:-]\s*/, "") : "";
    var serie = 0; try { serie = ((JSON.parse(ls("diisoo_streak") || "null")) || {}).count || 0; } catch (e) {}
    try { if (window.DiisooMission && DiisooMission.sauterVues && th) DiisooMission.sauterVues(th.mots.slice(0, Math.max(n || 0, 2))); } catch (e) {} /* 24 déc. : pas de « Demain » déjà appris aujourd'hui */
    var dem = null; try { dem = window.DiisooMission && DiisooMission.demain(); } catch (e) {}
    var e = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    trace("fin_demain_vu", dem ? String(dem.n) : "");
    return '<div id="dsn-demain" style="width:100%;margin-top:12px;border:1px solid #2A3454;border-radius:16px;padding:12px 14px;text-align:left;background:#111727">' +
      '<div style="font-size:14.5px;font-weight:700;color:#F6F1E7">✅ Tu sais maintenant ' + (n ? n + " mots" : "de nouveaux mots") + (titre ? " de « " + e(titre) + " »" : "") + '.</div>' +
      (serie ? '<div style="font-size:14px;font-weight:700;color:#FFAA3C;margin-top:4px">🔥 Série : ' + serie + ' jour' + (serie > 1 ? "s" : "") + '</div>' : "") +
      (dem ? '<div style="font-size:14px;color:#C9BFA8;margin-top:6px">🔒 <b style="color:#F6F1E7">Demain : ' + e(dem.theme) + '</b> (mission de 2 min)</div>' : "") +
      '</div>';
  }
  function avisMur() { return joursDepuis(premiereVisite()) >= AVIS_APRES_JOURS && !ls("diisoo_avis_1re"); }
  function fin() {
    if (!S) return;
    S.jeton++;
    try { if (S.h && S.h.stop) S.h.stop(); } catch (e) {}
    try { if (typeof stopAllAudio === "function") stopAllAudio(); } catch (e) {}
    if (ov) ov.classList.add("hidden");
    S = null;
  }
  function liens() { var q = $("dsn-quit"); if (q) q.onclick = fin; }
  function maj(pct) { S.pct = pct; var b = $("dsn-prog"); if (b) b.style.width = pct + "%"; }
  /* 24 déc. (diagnostic général) : si le téléphone ne lit rien (fin en moins de 0,25 s pour une vraie phrase), on le dit et l'élève continue en lisant. */
  var muetVu = 0;
  function dire(t, l) {
    var t0 = Date.now();
    var fin = function () {
      try {
        if (String(t || "").length > 3 && Date.now() - t0 < 250 && !(S && S.muet)) {
          var m = $("dsn-msg"); if (m && !$("dsn-muet")) { var x = document.createElement("div"); x.id = "dsn-muet"; x.className = "dsn-fr"; x.style.color = "#FFAA3C"; x.textContent = "🔇 Pas de son ? Lis-le à voix haute."; m.parentNode.insertBefore(x, m.nextSibling); }
          if (!muetVu) { muetVu = 1; trace("voix_muette", (l || "") + "|" + (window.speechSynthesis ? "synth" : "sans_synth")); }
        }
      } catch (e) {}
    };
    try { return Promise.resolve(speak(t, l, l === "en-US" ? 0.85 : undefined)).catch(function () {}).then(fin); } catch (e) { fin(); return Promise.resolve(); }
  }

  /* ---------- la répétition d'un mot ---------- */
  function ecouterMot(cible, mon) {
    return new Promise(function (res) {
      var h;
      try {
        h = startListening("en-US", 7000, false, function (t) {
          if ((!S || mon !== S.jeton)) return;
          var el = $("dsn-heard"); if (el) el.textContent = "« " + t + " »";
          try { if (voixJuste(norm(t), norm(cible))) h.stop(); } catch (e) {}
        });
      } catch (e) { res({ text: "", indispo: true }); return; }
      S.h = h;
      h.promise.then(function (r) {
        r = r || {};
        if (r.unsupported || r.error === "not-allowed" || r.error === "service-not-allowed") r.indispo = true;
        res(r);
      });
    });
  }
  /* v9 : mode anglais. L'apprenant parle anglais et apprend le WOLOF : il repete le wolof, jamais l'anglais.
     Aucun navigateur ne reconnait le wolof : la tentative compte (micro entendu), et la personne juge elle-meme si elle savait. */
  function estEN() { return document.documentElement.getAttribute("data-lang") === "en" || /[?&]lang=en/.test(location.search); }
  function repWo() { return !!S && S.key === "wolof" && estEN(); }
  function ecouterTentative(mon) {
    return new Promise(function (res) {
      var h, coupe = null;
      try {
        h = startListening("fr-FR", 7000, false, function (t) {
          if ((!S || mon !== S.jeton) || coupe || !t) return;
          coupe = setTimeout(function () { try { h.stop(); } catch (e) {} }, 1400);
        });
      } catch (e) { res({ text: "", indispo: true }); return; }
      S.h = h;
      h.promise.then(function (r) {
        if (coupe) clearTimeout(coupe);
        r = r || {};
        if (r.unsupported || r.error === "not-allowed" || r.error === "service-not-allowed") r.indispo = true;
        res(r);
      });
    });
  }
  function reveler(w, mon) {
    var rep = $("dsn-rep"), msg = $("dsn-msg"), orb = $("dsn-orb"), barre = $("dsn-rv");
    if (rep) rep.textContent = "\u{1F1F8}\u{1F1F3} " + w.wo;
    if (orb) { orb.textContent = "\u{1F50A}"; orb.className = "dsn-orb"; }
    if (msg) msg.textContent = "Did you remember it?";
    if (barre) barre.innerHTML = '<button class="dsn-b" type="button" id="dsn-non">\u{1F4AA} Not yet</button><button class="dsn-b p" type="button" id="dsn-oui">✅ I knew it</button>';
    return new Promise(function (res) {
      var fini = false, t = setInterval(function () { if (!S || mon !== S.jeton) { clearInterval(t); res("stop"); } }, 300);
      function choix(v) { return function () { if (fini) return; fini = true; clearInterval(t); try { stopAllAudio(); } catch (e) {} res(v); }; }
      if ($("dsn-non")) $("dsn-non").onclick = choix("non");
      if ($("dsn-oui")) $("dsn-oui").onclick = choix("oui");
      dire(w.wo, "wo");
    });
  }
  function demandeWolof(w, mon, lab, sauter) {
    ov.innerHTML = entete() + '<div class="dsn-c"><div class="dsn-lab">' + lab + '</div>' +
      '<div class="dsn-fr">Say it in Wolof</div><div class="dsn-big">' + esc(w.en) + '</div>' +
      '<div class="dsn-big" id="dsn-rep" style="font-size:30px;color:#F3A94E;min-height:40px"></div>' +
      '<div class="dsn-orb" id="dsn-orb" role="img" aria-label="Mic">\u{1F50A}</div><div class="dsn-msg" id="dsn-msg">Listen...</div></div>' +
      '<div class="dsn-row" id="dsn-rv"><button class="dsn-b" type="button" id="dsn-skip">' + sauter + '</button><button class="dsn-b" type="button" id="dsn-voir">\u{1F440} Show answer</button></div>';
    liens();
    var etat = "";
    $("dsn-skip").onclick = function () { etat = "skip"; try { S.h && S.h.stop(); stopAllAudio(); } catch (e) {} };
    $("dsn-voir").onclick = function () { etat = "voir"; try { S.h && S.h.stop(); stopAllAudio(); } catch (e) {} };
    function attendre() { return new Promise(function (res) { var t = setInterval(function () { if (!S || mon !== S.jeton) { clearInterval(t); res("stop"); } else if (etat) { clearInterval(t); res(etat); } }, 250); }); }
    return dire(w.en, "en-US").then(function () {
      if (!S || mon !== S.jeton) return "stop";
      if (etat) return etat;
      var orb = $("dsn-orb"), msg = $("dsn-msg");
      if (S.micOff) { if (msg) msg.textContent = "Say it out loud, then tap Show answer"; if (orb) orb.textContent = "\u{1F5E3}️"; return attendre(); }
      if (orb) { orb.textContent = "\u{1F399}️"; orb.className = "dsn-orb on"; }
      if (msg) msg.textContent = "Your turn: say it in Wolof";
      return ecouterTentative(mon).then(function (r) {
        if (!S || mon !== S.jeton) return "stop";
        if (r && r.indispo) { S.micOff = true; var m2 = $("dsn-msg"); if (m2) m2.textContent = "Say it out loud, then tap Show answer"; return etat || attendre(); }
        return etat || "voir";
      });
    }).then(function (e) {
      if (e === "stop" || e === "skip") return e;
      return reveler(w, mon);
    });
  }
  function questionOraleWo(w, k, n, tour, mon) {
    maj(Math.round(k / n * 100));
    return demandeWolof(w, mon, "Flash test " + (k + 1) + " of " + n + (tour > 0 ? " · 2nd try" : ""), "Later").then(function (e) {
      if (e === "stop") return "stop";
      if (e === "skip") return "later";
      var bon = e === "oui"; note(w, bon);
      return bon ? "ok" : "rate";
    });
  }
  function revoirAvantWo(liste, k, mon) {
    var it = liste[k];
    return demandeWolof(it.w, mon, "To review " + (k + 1) + " of " + liste.length, "Skip").then(function (e) {
      if (e === "stop") return "stop";
      if (e === "oui" || e === "non") noterRevision(it, e === "oui");
      return revoirAvant(liste, k + 1, mon);
    });
  }
  function note(w, bon) {
    try {
      if (S.key === "general") bumpStat("diisoo_word_stats", "gen:" + S.id + ":" + w.en, bon ? "correct" : "wrong");
      else if (S.key === "business") bumpStat("diisoo_word_stats", "biz:" + S.id + ":" + w.en, bon ? "correct" : "wrong");
      else { bumpWordStat(w.en, bon ? "correct" : "wrong"); if (window.DiisooSRS) DiisooSRS.noter("wo:" + w.en, bon); }
      if (bon) { addXP(3); bumpDailyGoal(1); }
    } catch (e) {}
  }

  /* 25 déc. 2026 (diagnostic, priorité 2) : une leçon faite sans micro, ou son quiz, ne laissait aucune trace.
     Le thème restait « Prochain » et les réponses fausses du quiz n'allaient pas dans « Mes fautes ».
     Mot écouté sans micro : gardé dans diisoo_vus (compte pour la barre du thème, pas comme réussi).
     Quiz : bonne ou mauvaise réponse notée comme un mot dit (sans XP en plus) ; réponse fausse gardée dans diisoo_lecon_fautes.
     Interrupteur : ?progfix=0 coupe sur ce téléphone, ?progfix=1 rallume. Allumé par défaut. */
  var PROGFIX = true;
  try { var mpf = /[?&]progfix=([01])/.exec(location.search); if (mpf) localStorage.setItem("diisoo_progfix", mpf[1]); PROGFIX = (localStorage.getItem("diisoo_progfix") || "1") === "1"; } catch (e) {}
  function cleMot(w) { var pre = S.key === "general" ? "gen:" + S.id + ":" : S.key === "business" ? "biz:" + S.id + ":" : "wo:"; return pre + w.en; }
  function marquerVu(w) {
    if (!PROGFIX || !S || !w || !w.en) return;
    try {
      var v = JSON.parse(localStorage.getItem("diisoo_vus") || "{}") || {}, c = cleMot(w);
      if (!v[c]) { v[c] = new Date().toISOString().slice(0, 10); localStorage.setItem("diisoo_vus", JSON.stringify(v)); }
    } catch (e) {}
  }
  function noterQuiz(w, bon, question, donne, juste) {
    if (!PROGFIX || !S || !w || !w.en) return;
    try {
      if (S.key === "general" || S.key === "business") bumpStat("diisoo_word_stats", cleMot(w), bon ? "correct" : "wrong");
      else { bumpWordStat(w.en, bon ? "correct" : "wrong"); if (window.DiisooSRS) DiisooSRS.noter("wo:" + w.en, bon); }
    } catch (e) {}
    try {
      var c = cleMot(w), l = JSON.parse(localStorage.getItem("diisoo_lecon_fautes") || "[]") || [];
      l = l.filter(function (f) { return f.c !== c; });
      if (!bon) l.unshift({ c: c, k: String(question || "").slice(0, 160), d: String(donne || "").slice(0, 120), j: String(juste || "").slice(0, 120), t: Date.now() });
      localStorage.setItem("diisoo_lecon_fautes", JSON.stringify(l.slice(0, 40)));
    } catch (e) {}
  }

  /* micro refusé ou absent : on le dit clairement et la personne choisit (rien ne change sans son toucher) */
  function microBloque(absent, mon) {
    return new Promise(function (res) {
      var orb = $("dsn-orb"), msg = $("dsn-msg"), skip = $("dsn-skip");
      var rang = skip && skip.parentNode; if (!rang) { res("suite"); return; }
      if (orb) { orb.textContent = "🔇"; orb.className = "dsn-orb"; }
      /* Navigateur de TikTok, Instagram, Facebook... : le micro ne se debloque pas (pas de cadenas). On continue sans parler, sans impasse. */
      var social = /musical_ly|TikTok|Bytedance|Instagram|FBAN|FBAV|Snapchat/i.test(navigator.userAgent || "");
      var sans = !!absent || social;
      if (msg) msg.textContent = sans ? "Pas de micro ici : on continue sans parler." : "Micro bloqué. Autorise-le (cadenas à côté de l'adresse), ou continue sans parler.";
      rang.style.flexDirection = "column";
      rang.innerHTML = '<button class="dsn-b p" type="button" id="dsn-micro-non">▶️ Continuer sans parler</button>' + (sans ? "" : '<button class="dsn-b" type="button" id="dsn-micro-oui">🎙️ Réessayer le micro</button>');
      var ok = function (v) { return function () { res((!S || mon !== S.jeton) ? "stop" : v); }; };
      var fait = false;
      var go = function (auto) { if (fait) return; fait = true; if (S) { S.muet = true; S.sansOral = true; } trace("seance_sans_parler", (S && S.id) + (auto === true ? "|auto" : "")); ok("suite")(); };
      if ($("dsn-micro-oui")) $("dsn-micro-oui").onclick = function () { if (fait) return; fait = true; ok("encore")(); };
      $("dsn-micro-non").onclick = function () { go(); };
      if (sans) setTimeout(function () { if (!fait && S && mon === S.jeton) go(true); }, 2200);
    });
  }
  function carte(w, i, essai, mon) {
    var n = S.mots.length, rw = repWo() && !!w.wo;
    if (S.court) trace("etape_mot", S.id + "|" + (i + 1) + "/" + n + "|essai" + essai); /* mesure anonyme : ou la premiere lecon s'arrete */
    maj(Math.max(S.court ? 12 : 0, Math.round(i / (n + S.quiz.length) * 100)));
    ov.innerHTML = entete() +
      '<div class="dsn-c"><div class="dsn-lab">' + (rw ? "Word" : "Mot") + '</div>' + jauge(i + 1, n) +
      (rw ? '<div class="dsn-fr">' + esc(w.en) + '</div><div class="dsn-big">🇸🇳 ' + esc(w.wo) + '</div>' : (S.key !== "general" && w.wo ? '<div class="dsn-wo">🇸🇳 ' + esc(w.wo) + '</div>' : "") +
      '<div class="dsn-big">' + esc(w.en) + '</div><div class="dsn-fr">' + esc(w.fr || "") + '</div>') +
      (S.key === "general" && w.wo ? '<div class="dsn-fr" style="color:#5FC98F">🗣️ ' + esc(w.wo) + '</div>' : "") +
      '<div class="dsn-orb" id="dsn-orb" role="img" aria-label="Micro">🔊</div><div class="dsn-msg" id="dsn-msg">Écoute...</div><div id="dsn-heard" class="dsn-fr"></div></div>' +
      '<div class="dsn-row"><button class="dsn-b" type="button" id="dsn-skip">Passer</button><button class="dsn-b" type="button" id="dsn-again">🔁 Réécouter</button>' + (rw ? '<button class="dsn-b" type="button" id="dsn-said">✅ I said it</button>' : "") + '</div>';
    liens();
    var passer = false, reecouter = false, said = false;
    $("dsn-skip").onclick = function () { passer = true; try { S.h && S.h.stop(); } catch (e) {} };
    $("dsn-again").onclick = function () { reecouter = true; try { S.h && S.h.stop(); stopAllAudio(); } catch (e) {} };
    if ($("dsn-said")) $("dsn-said").onclick = function () { said = true; try { S.h && S.h.stop(); stopAllAudio(); } catch (e) {} };
    var dit = rw ? dire(w.wo, "wo") : (S.key !== "general" && w.wo && essai === 0) ? dire(w.wo, "wo").then(function () { return (S && mon === S.jeton) && pause(250); }) : Promise.resolve();
    return dit.then(function () { return (S && mon === S.jeton) && (rw ? true : dire(w.en, "en-US")); }).then(function () {
      if ((!S || mon !== S.jeton)) return "stop";
      var orb = $("dsn-orb"), msg = $("dsn-msg");
      if (S.muet) { if (orb) orb.textContent = "👂"; if (msg) msg.textContent = S.premiere ? (rw ? "Your turn: say it out loud" : "À toi : répète à voix haute") : rw ? "Listen, then repeat in your head" : "Écoute, puis répète dans ta tête"; return pause(1800).then(function () { return (S && mon === S.jeton) ? { muet: true } : "stop"; }); }
      if (orb) { orb.textContent = "🎙️"; orb.className = "dsn-orb on"; }
      if (rw && (passer || reecouter || said)) return { text: "" };
      if (msg) msg.textContent = rw ? "Your turn: say it in Wolof" : "À toi : répète en anglais";
      return rw ? ecouterTentative(mon) : ecouterMot(w.en, mon);
    }).then(function (r) {
      if (r === "stop" || (!S || mon !== S.jeton)) return "stop";
      var orb = $("dsn-orb"), msg = $("dsn-msg");
      if (reecouter) return carte(w, i, 1, mon);
      if (r && r.muet) marquerVu(w);
      if (passer || r.muet) return "suite";
      if (S.court) trace("etape_micro", S.id + "|" + (i + 1) + "|" + (r.indispo ? "indispo" : (norm(r.text || "") ? "entendu" : "rien")) + "|essai" + essai);
      if (r.indispo) { S.micOff = true; return microBloque(r.unsupported, mon).then(function (choix) { return choix === "encore" ? carte(w, i, 1, mon) : choix; }); }
      var heard = norm(r.text), bon = rw ? (said || !!heard) : (heard && voixJuste(heard, norm(w.en)));
      /* première leçon : les deux premiers mots comptent dès la tentative (le premier succès compte plus que l'exactitude) */
      var osé = !bon && heard && S.court && i < 2;
      if (bon || osé) {
        S.bons++; note(w, true);
        if (orb) { orb.textContent = "✅"; orb.className = "dsn-orb ok"; }
        var ok = ""; try { ok = osé ? "Bravo, tu as osé parler !" : encourageMsg(); } catch (e) { ok = "Bravo !"; }
        if (rw) ok = "Great, you said it in Wolof!";
        if (msg) msg.textContent = ok;
        return pause(1100).then(function () { return "suite"; });
      }
      if (essai === 0) {
        if (orb) { orb.textContent = "💪"; orb.className = "dsn-orb"; }
        if (msg) msg.textContent = rw ? "I did not hear you. Listen again and try." : heard ? "J'ai entendu « " + heard + " ». Écoute encore et réessaie." : "Je n'ai rien entendu. On réessaie.";
        return pause(900).then(function () { return carte(w, i, 1, mon); });
      }
      if (!rw) note(w, false); S.revoir.push(w);
      if (msg) msg.textContent = rw ? "No problem, we will see it again: " + w.wo : "Pas grave, on le reverra. Ça se dit : " + w.en;
      return pause(1300).then(function () { return "suite"; });
    });
  }

  /* ---------- le quiz ---------- */
  function questions() {
    var M = S.mots, out = [];
    var rw = repWo();
    var base = melanger(rw ? M.filter(function (x) { return x.wo; }) : M).slice(0, Math.min(5, M.length));
    base.forEach(function (w) {
      var champ = rw ? "wo" : S.key === "general" ? "fr" : "en";
      var autres = melanger(M.filter(function (x) { return x !== w && x[champ] && x[champ] !== w[champ]; })).slice(0, 2);
      if (autres.length < 1) return;
      var opts = melanger([w[champ]].concat(autres.map(function (x) { return x[champ]; })));
      out.push({ q: rw ? "How do you say « " + w.en + " » in Wolof?" : S.key === "wolof" ? "Comment dit-on « " + w.wo + " » en anglais ?" : S.key === "business" ? "Comment dit-on « " + w.fr + " » en anglais ?" : "Que veut dire « " + w.en + " » ?", bonne: w[champ], opts: opts, mot: w });
    });
    return out;
  }
  function questionQCM(k, mon) {
    var Q = S.quiz[k], n = S.mots.length;
    if (S.court) trace("etape_quiz", S.id + "|" + (k + 1) + "/" + S.quiz.length);
    maj(Math.round((n + k) / (n + S.quiz.length) * 100));
    ov.innerHTML = entete() + '<div class="dsn-c" style="justify-content:flex-start;padding-top:28px"><div class="dsn-lab">Mini-quiz</div>' + jauge(k + 1, S.quiz.length) +
      '<div class="dsn-big" style="font-size:24px">' + esc(Q.q) + '</div><div style="width:100%" id="dsn-opts"></div><div class="dsn-msg" id="dsn-msg"></div></div>';
    liens();
    return new Promise(function (res) {
      Q.opts.forEach(function (o) {
        var b = document.createElement("button"); b.type = "button"; b.className = "dsn-opt"; b.textContent = o;
        b.onclick = function () {
          var tous = $("dsn-opts").querySelectorAll("button"); for (var i = 0; i < tous.length; i++) tous[i].disabled = true;
          var bon = o === Q.bonne;
          b.className = "dsn-opt " + (bon ? "bon" : "mal");
          if (!bon) Array.prototype.forEach.call(tous, function (x) { if (x.textContent === Q.bonne) x.className = "dsn-opt bon"; });
          if (bon) { S.qbons++; try { addXP(2); } catch (e) {} }
          noterQuiz(Q.mot, bon, Q.q, o, Q.bonne);
          $("dsn-msg").textContent = repWo() ? (bon ? "✅ Correct!" : "Not quite. It was: " + Q.bonne) : (bon ? "✅ Exact !" : "Pas tout à fait. C'était : " + Q.bonne);
          var l = S.key === "wolof" ? "en-US" : "en-US";
          (repWo() ? dire(Q.mot.wo, "wo") : dire(Q.mot.en, l)).then(function () { return pause(700); }).then(res);
        };
        $("dsn-opts").appendChild(b);
      });
    }).then(function () { return (S && mon === S.jeton) ? "suite" : "stop"; });
  }

  /* v5 : question posée à voix haute, l'apprenant répond à voix haute (groupe A). Les boutons de réponse restent en secours. */
  function question(k, mon) {
    if (!S || S.test !== "A" || S.micOff || S.sansOral || repWo()) return questionQCM(k, mon);
    var Q = S.quiz[k], n = S.mots.length, w = Q.mot;
    if (S.court) trace("etape_quiz", S.id + "|" + (k + 1) + "/" + S.quiz.length);
    var langRep = S.key === "general" ? "fr-FR" : "en-US";
    var parle = S.key === "general" ? Q.q : (w.fr ? "Comment dit-on « " + w.fr + " » en anglais ?" : Q.q);
    maj(Math.round((n + k) / (n + S.quiz.length) * 100));
    ov.innerHTML = entete() + '<div class="dsn-c"><div class="dsn-lab">Question</div>' + jauge(k + 1, S.quiz.length) +
      '<div class="dsn-big" style="font-size:24px">' + esc(Q.q) + '</div>' +
      '<div class="dsn-orb" id="dsn-orb" role="img" aria-label="Micro">🔊</div><div class="dsn-msg" id="dsn-msg">Écoute la question...</div><div id="dsn-heard" class="dsn-fr"></div></div>' +
      '<div class="dsn-row"><button class="dsn-b" type="button" id="dsn-choix">Choisir parmi des réponses</button><button class="dsn-b" type="button" id="dsn-said">✅ Je l\'ai dit</button></div>';
    liens();
    var etat = "";
    function coupe(e) { return function () { etat = e; try { S.h && S.h.stop(); stopAllAudio(); } catch (x) {} }; }
    $("dsn-choix").onclick = coupe("choix"); $("dsn-said").onclick = coupe("said");
    var poser = (S.key === "wolof" && w.wo)
      ? dire("Comment dit-on", "fr-FR").then(function () { return (S && mon === S.jeton && !etat) && dire(w.wo, "wo"); }).then(function () { return (S && mon === S.jeton && !etat) && dire("en anglais ?", "fr-FR"); })
      : dire(parle, "fr-FR");
    return poser.then(function () {
      if (!S || mon !== S.jeton) return "stop";
      if (etat) return etat;
      var orb = $("dsn-orb"), msg = $("dsn-msg");
      if (orb) { orb.textContent = "🎙️"; orb.className = "dsn-orb on"; }
      if (msg) msg.textContent = S.key === "general" ? "À toi : réponds en français" : "À toi : réponds en anglais";
      return new Promise(function (res) {
        var h;
        try {
          h = startListening(langRep, 6000, false, function (t) {
            if (!S || mon !== S.jeton) return;
            var el = $("dsn-heard"); if (el) el.textContent = "« " + t + " »";
            try { if (voixJuste(norm(t), norm(Q.bonne))) h.stop(); } catch (e) {}
          });
        } catch (e) { res({ text: "", indispo: true }); return; }
        S.h = h;
        h.promise.then(function (r) { r = r || {}; if (r.unsupported || r.error === "not-allowed" || r.error === "service-not-allowed") r.indispo = true; res(r); });
      });
    }).then(function (r) {
      if (!S || mon !== S.jeton || r === "stop") return "stop";
      if (r && r.indispo) { S.micOff = true; return "qcm"; }
      if (etat === "choix") return "qcm";
      var bon = etat === "said" || !!(r && r.text && voixJuste(norm(r.text), norm(Q.bonne)));
      var orb = $("dsn-orb"), msg = $("dsn-msg");
      if (!bon && !etat && !(r && r.text)) return "qcm";
      trace("quiz_oral", S.id + "|" + (bon ? "ok" : "ko"));
      noterQuiz(w, bon, Q.q, r && r.text ? r.text : "", Q.bonne);
      if (bon) { S.qbons++; try { addXP(2); } catch (e) {} }
      if (orb) { orb.textContent = bon ? "✅" : "💪"; orb.className = "dsn-orb" + (bon ? " ok" : ""); }
      if (msg) msg.textContent = bon ? "Exact : " + Q.bonne : "C'était : " + Q.bonne;
      return dire(w.en, "en-US").then(function () { return pause(700); }).then(function () { return "suite"; });
    }).then(function (r) {
      if (r === "qcm") return questionQCM(k, mon);
      return r;
    });
  }

  /* ---------- le bilan et le thème suivant ---------- */
  function suivantExiste(key) { return !!boutonSuivant(key); }
  function boutonSuivant(key) {
    if (key === "business") return null;
    var box = $(key === "general" ? "general-tabs" : "wolof-tabs"); if (!box) return null;
    var btns = Array.prototype.slice.call(box.children).filter(function (b) { return b.style.display !== "none"; });
    var th = themeCourant(key); if (!th) return null;
    var titre = String(th.titre).replace(/\s+/g, " ").trim().toLowerCase();
    for (var i = 0; i < btns.length; i++) {
      var tb = btns[i].textContent.replace(/🏝️?/g, "").replace(/N[123]\s*·?/, "").replace(/\s+/g, " ").trim().toLowerCase();
      if (tb.indexOf(titre) >= 0 || titre.indexOf(tb) >= 0) return btns[i + 1] || null;
    }
    return null;
  }
  /* Fin de la toute premiere seance : victoire, promesse du lendemain, puis choix libre de ce que la personne veut faire. */
  function allerA(motif) {
    fin();
    var acc = null; Array.prototype.forEach.call(document.querySelectorAll("button"), function (b) { if (!acc && b.offsetParent && /Accueil|Home/.test(b.textContent)) acc = b; });
    if (acc) acc.click();
    setTimeout(function () {
      var cible = null; Array.prototype.forEach.call(document.querySelectorAll("#screen-dashboard button, #screen-dashboard a"), function (b) { if (!cible && b.offsetParent && motif.test(b.textContent)) cible = b; });
      if (cible) cible.click();
    }, 600);
  }
  function bilanPremier(n, key, plusTard) {
    var vraiePremiere = ls("diisoo_premiere_faite") !== "1";
    var EN = document.documentElement.getAttribute("data-lang") === "en" || /[?&]lang=en/.test(location.search);
    try { localStorage.setItem("diisoo_premiere_faite", "1"); } catch (e) {} /* fin de la première leçon : l'accueil complet s'ouvre */
    ov.innerHTML = entete() + '<div class="dsn-c"><div class="dsn-stars">🎉</div><div class="dsn-big">Bravo !</div>' +
      /* 24 déc. : la phrase « N mots découverts. Ta série commence » répétait le bloc juste en dessous (mots, série) : on garde le bloc seul */
      blocDemain(key, n) +
      '<div id="dsn-rappel" style="width:100%">' +
      '<div class="dsn-lab" style="margin-top:14px">🔔 Je te rappelle demain à quelle heure ?</div>' +
      '<div class="dsn-row" style="margin-top:8px"><button class="dsn-b" type="button" data-h="06:30" id="dsn-h1">🌅 6h30</button><button class="dsn-b" type="button" data-h="12:30" id="dsn-h2">☀️ 12h30</button><button class="dsn-b" type="button" data-h="20:30" id="dsn-h3">🌙 20h30</button></div></div>' +
      '</div>' +
      '<div class="dsn-msg" id="dsn-hmsg" style="margin-bottom:12px"></div>' +
      '<div class="dsn-row" id="dsn-sans-rang" style="flex-direction:column"><button class="dsn-b" type="button" id="dsn-sans">Sans rappel, continuer</button></div>' +
      '<div class="dsn-row" id="dsn-inst" style="flex-direction:column;display:none">' +
      '<div id="dsn-inst-t" style="text-align:center;font-size:16px;font-weight:700">Pour retrouver Diisoo demain</div>' +
      '<button class="dsn-b p" type="button" id="dsn-installer" style="min-height:68px;font-size:19px">📲 Installer Diisoo</button>' +
      '<button class="dsn-b" type="button" id="dsn-inst-non" style="background:none;border:0;font-size:14px">Plus tard</button></div>' +
      '<div class="dsn-row" id="dsn-suite" style="flex-direction:column;display:none">' +
      '<button class="dsn-b p" type="button" id="dsn-p-en" style="min-height:68px;font-size:19px">' + (vraiePremiere ? (EN ? "▶️ Lesson 2 · 2 min" : "▶️ Leçon 2 · 2 min") : S && S.court ? (EN ? "▶️ 2 more minutes" : "▶️ Encore 2 minutes") : key === "wolof" ? (EN ? "▶️ Continue Wolof" : "▶️ Continuer le wolof") : "▶️ Continuer l\'anglais") + '</button>' +
      '<button class="dsn-b" type="button" id="dsn-end">' + (EN ? "📚 All topics" : "📚 Tous les thèmes") + '</button>' +
      '<button class="dsn-b" type="button" id="dsn-p-inst" style="display:none">' + (EN ? "📲 Keep Diisoo on my phone" : "📲 Garder Diisoo sur mon téléphone") + '</button></div>';
    liens();
    /* Avis apres la premiere lecon, une seule fois par personne : 5 etoiles + « Laisser un avis ».
       Connecte : table diisoo_avis_lecon (une ligne par compte, RLS) ; sinon table avis comme avant. Rien a ecrire. */
    var avis1 = function () {
      try { if (localStorage.getItem("diisoo_avis_1re") || !avisMur()) return; } catch (e) { return; }
      var c = ov.querySelector(".dsn-c"); if (!c || $("dsn-avis")) return;
      var marquer = function (n) { try { localStorage.setItem("diisoo_avis_1re", String(n)); } catch (e) {} };
      var session = function () {
        try { if (typeof db === "undefined" || !db || !db.auth) return Promise.resolve(null); return db.auth.getSession().then(function (r) { return (r && r.data && r.data.session) || null; }, function () { return null; }); }
        catch (e) { return Promise.resolve(null); }
      };
      var montrer = function () {
        if ($("dsn-avis") || !ov.contains(c)) return;
        var a = document.createElement("div"); a.id = "dsn-avis"; a.style.cssText = "width:100%;margin-top:14px";
        a.innerHTML = '<div class="dsn-lab" style="text-transform:none;letter-spacing:0;font-size:14px;color:#F6F1E7">' + (EN ? "You have been learning with Diisoo for a few days. What do you think?" : "Tu apprends avec Diisoo depuis quelques jours. Qu\'est-ce que tu en penses ?") + '</div>' +
          '<div class="dsn-row" style="margin-top:8px;gap:4px" role="radiogroup" aria-label="' + (EN ? "Your rating" : "Ta note") + '">' +
          [1, 2, 3, 4, 5].map(function (k) { return '<button class="dsn-b" type="button" data-n="' + k + '" role="radio" aria-checked="false" aria-label="' + k + (EN ? " star" : " étoile") + (k > 1 ? "s" : "") + '" style="font-size:26px;min-height:50px;padding:0;color:#F3A94E">☆</button>'; }).join("") + '</div>' +
          '<div class="dsn-row" style="margin-top:8px"><button class="dsn-b p" type="button" id="dsn-avis-ok" disabled style="opacity:.5">' + (EN ? "Leave a review" : "Laisser un avis") + '</button></div>';
        c.appendChild(a);
        if (window.innerHeight < 700) { var st = ov.querySelector(".dsn-stars"), fr = ov.querySelector(".dsn-fr"); if (st) st.style.display = "none"; if (fr) fr.style.display = "none"; Array.prototype.forEach.call(a.querySelectorAll("[data-n]"), function (x) { x.style.minHeight = "44px"; }); } /* petit ecran : on garde le tout sans defiler */
        var note = 0, ok = $("dsn-avis-ok"), etoiles = a.querySelectorAll("[data-n]");
        Array.prototype.forEach.call(etoiles, function (bt) {
          bt.onclick = function () {
            note = +bt.getAttribute("data-n");
            Array.prototype.forEach.call(etoiles, function (x) { var on = +x.getAttribute("data-n") <= note; x.textContent = on ? "★" : "☆"; x.setAttribute("aria-checked", +x.getAttribute("data-n") === note ? "true" : "false"); });
            ok.disabled = false; ok.style.opacity = "1";
          };
        });
        ok.onclick = function () {
          if (!note) return;
          var n = note; marquer(n);
          a.innerHTML = '<div class="dsn-lab" style="font-size:16px">' + (EN ? "Thank you 🙏" : "Merci 🙏") + '</div>';
          try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", "avis_1re", String(n)); } catch (e) {}
          var lecon = ""; try { var th = themeCourant(key); lecon = String((key || "") + ":" + ((th && (th.id || th.titre)) || "")).slice(0, 80); } catch (e) {}
          session().then(function (s) {
            try {
              if (s) { db.from("diisoo_avis_lecon").insert({ note: n, lecon: lecon || null }).then(function () {}, function () {}); return; }
              var pr = {}; try { pr = JSON.parse(localStorage.getItem("diisoo_profile") || "{}") || {}; } catch (e2) {}
              var pn = String(pr.first_name || "").trim(); if (pn === "Ami") pn = "";
              if (typeof db !== "undefined" && db) db.from("avis").insert({ rating: n, comment: "[1re leçon]", first_name: pn || null, created_at: new Date().toISOString() }).then(function () {}, function () {});
            } catch (e) {}
          });
        };
      };
      /* Compte connecte : deja note sur un autre appareil ? Alors on ne redemande pas. */
      session().then(function (s) {
        if (!s) return montrer();
        try {
          db.from("diisoo_avis_lecon").select("note").limit(1).then(function (r) {
            var d = r && r.data && r.data[0];
            if (d) { marquer(d.note); return; }
            montrer();
          }, function () { montrer(); });
        } catch (e) { montrer(); }
      });
    };
    var aInstaller = !!(window.DiisooInstallerApp && window.DiisooInstallerApp.possible());
    var social = /musical_ly|TikTok|Bytedance|Instagram|FBAN|FBAV|Snapchat/i.test(navigator.userAgent || "");
    var rappelPush = function () { try { return !social && !!(window.DiisooRappel && DiisooRappel.ok && DiisooRappel.ok()); } catch (e) { return false; } };
    /* 26 déc. (diagnostic : 8 personnes sur 28 voyaient l'heure du rappel, 0 rappel enregistré depuis le 23) : sans notifications (iPhone hors appli, navigateurs sans push), le rappel va dans l'agenda */
    var rappelAgenda = function () { try { if (/[?&]agenda=0/.test(location.search)) localStorage.setItem("diisoo_agenda_off", "1"); if (/[?&]agenda=1/.test(location.search)) localStorage.removeItem("diisoo_agenda_off"); if (localStorage.getItem("diisoo_agenda_off")) return false; return !social && !rappelPush() && !!(window.DiisooObjectif && DiisooObjectif.rappelCalendrier); } catch (e) { return false; } };
    var rappelPossible = function () { return rappelPush() || rappelAgenda(); };
    var modeRappel = function () { return rappelPush() ? "push" : "agenda"; };
    var etapeFin = function () { ["dsn-nom", "dsn-inst", "dsn-rappel", "dsn-sans-rang"].forEach(function (id) { var x = $(id); if (x) x.style.display = "none"; }); var s = $("dsn-suite"); if (s) s.style.display = "flex"; var hm = $("dsn-hmsg"); if (hm && !String(hm.textContent || "").trim()) hm.style.display = "none"; /* ligne vide de 44 px */ avis1(); };
    var rappelFait = false;
    var apresRappel = function () { rappelFait = true; ["dsn-rappel", "dsn-sans-rang"].forEach(function (id) { var x = $(id); if (x) x.style.display = "none"; }); if (rappelPremiere) return etapeFin(); /* 1re leçon : rien d'autre après l'heure */ trace("bravo_etape", "prenom"); suite(); };
    var etapeRappel = function () { if (rappelFait || !rappelPossible()) return etapeFin(); var b = $("dsn-inst"), h = $("dsn-rappel"), r = $("dsn-sans-rang"); if (b) b.style.display = "none"; if (h) h.style.display = ""; if (r) r.style.display = "flex"; trace("bravo_etape", "rappel"); try { localStorage.setItem("diisoo_obj_plus", new Date().toISOString().slice(0, 10)); } catch (e) {} /* question deja posee : pas de 2e fois sur l'accueil aujourd'hui */ };
    var seulPrenom = false;
    var suite2 = function () {
      var nm = $("dsn-nom"); if (nm) nm.style.display = "none";
      if (!aInstaller || seulPrenom) return etapeFin();
      var pr = {}; try { pr = JSON.parse(localStorage.getItem("diisoo_profile") || "{}") || {}; } catch (e) {}
      var pnm = String(pr.first_name || "").trim(), tt = $("dsn-inst-t");
      if (tt && pnm && pnm !== "Ami") tt.textContent = pnm + (EN ? ", to find Diisoo again tomorrow" : ", pour retrouver Diisoo demain");
      var s = $("dsn-inst"); if (s) s.style.display = "flex"; trace("bravo_etape", "installer"); window.DiisooInstallerApp.voix();
    };
    /* Le prénom se demande ici, une seule fois, quand la personne a déjà goûté à Diisoo (« Plus tard » possible) */
    var suite = function () {
      var p = {}; try { p = JSON.parse(localStorage.getItem("diisoo_profile") || "{}") || {}; } catch (e) {}
      var pn = String(p.first_name || "").trim();
      if (pn && pn !== "Ami") return suite2();
      var r = $("dsn-sans-rang"), h = $("dsn-rappel"); if (r) r.style.display = "none"; if (h) h.style.display = "none";
      var z = document.createElement("div"); z.id = "dsn-nom"; z.className = "dsn-row"; z.style.cssText = "flex-direction:column;gap:10px";
      z.innerHTML = '<div style="text-align:center;font-size:17px;font-weight:700">' + (EN ? "What is your name?" : "Comment t\'appelles-tu ?") + '</div>' +
        '<input id="dsn-nom-in" type="text" autocomplete="given-name" maxlength="30" placeholder="' + (EN ? "Your first name" : "Ton prénom") + '" style="width:100%;min-height:52px;border-radius:14px;border:1px solid #2A3454;background:#141A2B;color:#F6F1E7;font-size:18px;text-align:center;padding:0 12px">' +
        '<button class="dsn-b p" type="button" id="dsn-nom-ok" style="min-height:56px;font-size:18px">' + (EN ? "Done" : "Valider") + '</button>' +
        '<button class="dsn-b" type="button" id="dsn-nom-non" style="background:none;border:0;font-size:14px">' + (EN ? "Later" : "Plus tard") + '</button>';
      if (r) r.parentNode.insertBefore(z, r.nextSibling); else ov.appendChild(z);
      var ok = function () {
        var v = String(($("dsn-nom-in") || {}).value || "").replace(/[<>"&\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 30);
        if (v) { p.first_name = v; try { localStorage.setItem("diisoo_profile", JSON.stringify(p)); } catch (e) {} var wt = $("welcome-tag"); if (wt) wt.textContent = "Bonjour " + v; }
        suite2();
      };
      $("dsn-nom-ok").onclick = ok; $("dsn-nom-non").onclick = suite2;
      var inp = $("dsn-nom-in"); if (inp) inp.onkeydown = function (e) { if (e.key === "Enter") ok(); };
    };
    $("dsn-installer").onclick = function () { window.DiisooInstallerApp.lancer("bilan"); };
    $("dsn-inst-non").onclick = function () { aInstaller = false; var pi = $("dsn-p-inst"); if (pi) pi.style.display = "none"; etapeFin(); }; /* 21 déc. : pas de 2e bouton Installer juste après « Plus tard » */
    $("dsn-sans").onclick = function () { if (rappelFait) etapeFin(); else apresRappel(); };
    ["dsn-h1", "dsn-h2", "dsn-h3"].forEach(function (id) {
      var bt = $(id); if (!bt) return;
      bt.onclick = function () {
        var h = bt.getAttribute("data-h"); apresRappel();
        try { var o = JSON.parse(localStorage.getItem("diisoo_obj") || "null") || {}; o.heure = h; if (!o.debut) o.debut = new Date().toISOString().slice(0, 10); localStorage.setItem("diisoo_obj", JSON.stringify(o)); } catch (e) {}
        var m = $("dsn-hmsg"); if (m) { m.style.display = ""; m.textContent = "⏳ Un instant…"; } /* 26 déc. : le message restait caché (etapeFin le masquait avant qu'il soit écrit) */
        var fini = function (bon) { var mm = $("dsn-hmsg"), perm = ""; try { perm = Notification.permission; } catch (e) {} if (mm) mm.style.display = ""; if (mm) mm.textContent = bon ? "✅ C'est noté : rappel à " + h.replace(":", "h") : perm === "denied" ? (EN ? "🔕 Notifications are blocked on this phone." : "🔕 Les notifications sont bloquées sur ce téléphone.") : (EN ? "🔔 The reminder did not work on this phone." : "🔔 Le rappel n'a pas marché sur ce téléphone."); };
        if (m) m.textContent = EN ? "⏳ Your phone will ask: tap « Allow »." : "⏳ Ton téléphone va demander : touche « Autoriser ».";
        var mode = modeRappel(); trace("rappel_heure_touchee", h + "|" + mode);
        var agenda = function (auto) {
          try { DiisooObjectif.rappelCalendrier({ heure: h, duree: 30, rythme: 5 }); trace("rappel_agenda", h + (auto ? "|apres_echec" : "")); } catch (e) {}
          var mm = $("dsn-hmsg"); if (mm) mm.style.display = ""; if (mm) mm.textContent = EN ? "📅 Your calendar opens: tap « Add » to get the reminder at " + h + "." : "📅 Ton agenda s'ouvre : touche « Ajouter » pour le rappel à " + h.replace(":", "h") + ".";
        };
        var bilanPush = function (bon) {
          var perm = ""; try { perm = Notification.permission; } catch (e) {}
          trace(bon ? "rappel_enregistre" : perm === "denied" ? "rappel_refuse" : "rappel_echec", h + "|" + perm);
          fini(bon);
          if (!bon && window.DiisooObjectif && DiisooObjectif.rappelCalendrier) {
            var mm = $("dsn-hmsg");
            if (mm && !$("dsn-agenda")) { var b2 = document.createElement("button"); b2.type = "button"; b2.id = "dsn-agenda"; b2.className = "dsn-b"; b2.style.cssText = "width:100%;margin-top:8px;flex:none;min-height:52px;height:auto"; b2.textContent = EN ? "📅 Put it in my calendar" : "📅 Mettre le rappel dans mon agenda"; b2.onclick = function () { b2.remove(); agenda(true); }; mm.parentNode.insertBefore(b2, mm.nextSibling); }
          }
        };
        if (mode === "agenda") { agenda(false); return; }
        try { if (window.DiisooRappel && DiisooRappel.activer) DiisooRappel.activer({ heure: h }).then(bilanPush); else bilanPush(false); } catch (e) { bilanPush(false); }
      };
    });
    $("dsn-end").onclick = function () { fin(); try { if (key === "wolof") openWolofModule(); else openGeneralModule(); } catch (e) {} };
    if (aInstaller && window.DiisooInstallerApp && window.DiisooInstallerApp.possible()) $("dsn-p-inst").style.display = "";
    $("dsn-p-inst").onclick = function () { window.DiisooInstallerApp.lancer("bravo"); };
    /* 24 déc. (diagnostic 1re entrée) : après la leçon de 20 s, la leçon 2 dure 2 min (5 mots nouveaux + quiz au toucher) ; la séance longue vient ensuite, au choix. Mesure : 43 commençaient la séance de 14 min, 9 la finissaient. */
    /* 24 déc. (objectif 9/10) : après une leçon courte, la suite est encore une leçon de 2 min avec des mots nouveaux (avant : séance de 14 min, 9 sur 43 la finissaient).
       La séance complète reste dans le thème (« Commencer ma leçon »). */
    var etaitCourt = !!(S && S.court);
    $("dsn-p-en").onclick = function () {
      var cle = "diisoo_court_vus_" + key, vus = []; try { vus = JSON.parse(sessionStorage.getItem(cle) || "[]") || []; } catch (e) {}
      (S && S.mots || []).forEach(function (w) { if (vus.indexOf(w.en) < 0) vus.push(w.en); });
      try { sessionStorage.setItem(cle, JSON.stringify(vus)); } catch (e) {}
      fin();
      if (vraiePremiere || etaitCourt) { trace(vraiePremiere ? "lecon2_courte" : "lecon_courte_suite", key + "|" + vus.length); demarrer(key, 5, vus.length ? vus : true); } else demarrer(key);
    };
    var h0 = $("dsn-rappel"), r0 = $("dsn-sans-rang"); if (h0) h0.style.display = "none"; if (r0) r0.style.display = "none";
    /* 21 déc. (Babacar) : rappel, prénom et installation seulement après RAPPEL_APRES_MIN minutes d'utilisation, une seule fois ;
       avant ce moment, « Bravo » puis tout de suite « Continuer » (une seule touche). */
    /* 24 déc. (cahier « Rétention » de Babacar) : l'heure du rappel se demande dès la fin de la 1re leçon, en 1 toucher (avant : après 30 min, presque personne ne la voyait) */
    var rappelPremiere = vraiePremiere && !ls("diisoo_rappel_propose") && rappelPossible() && (function () { try { var o = JSON.parse(ls("diisoo_obj") || "null"); return !(o && o.heure); } catch (e) { return true; } })();
    if (rappelPremiere) { ls("diisoo_rappel_propose", new Date().toISOString().slice(0, 10)); trace("rappel_propose", "premiere|" + modeRappel()); etapeRappel(); }
    else if (rappelMur()) { ls("diisoo_rappel_propose", new Date().toISOString().slice(0, 10)); trace("rappel_propose", String(tempsMin())); if (rappelPossible()) etapeRappel(); else { trace("bravo_etape", "prenom"); suite(); } }
    else if (prenomMur()) { ls("diisoo_prenom_propose", new Date().toISOString().slice(0, 10)); seulPrenom = true; trace("bravo_etape", "prenom5"); suite(); }
    else { /* 22 déc. : « Continuer » reste le grand bouton ; « Garder Diisoo » est un choix en dessous, sans étape en plus (les visites durent 2 min : à 30 min, presque personne ne le voyait) */
      if (aInstaller) trace("bravo_garder_vu", vraiePremiere ? "premiere" : "suite"); etapeFin(); }
    try { if (typeof speak === "function") speak("Bravo", "en-US"); } catch (e) {}
  }
  function bilan() {
    var n = S.mots.length, total = (S.muet ? 0 : n) + S.quiz.length, bons = S.bons + S.qbons;
    var pct = total ? Math.round(bons / total * 100) : 0;
    var etoiles = pct >= 85 ? "⭐⭐⭐" : pct >= 60 ? "⭐⭐" : "⭐";
    var phrase = pct >= 85 ? "Excellent ! Tu maîtrises ce thème." : pct >= 60 ? "Très bien ! Encore un peu et c'est parfait." : "Bon début ! Refais la séance pour progresser.";
    var key = S.key;
    maj(100);
    tempsAjouter();
    if (S.court) { bilanPremier(n, key); return; }
    if (rappelMur() || avisMur() || prenomMur()) { bilanPremier(n, key, true); return; } /* une fois : après 30 min d'utilisation (rappel) ou 5 jours (avis) */
    ov.innerHTML = entete() + '<div class="dsn-c"><div class="dsn-stars">' + etoiles + '</div><div class="dsn-big">' + pct + ' %</div>' +
      '<div class="dsn-msg">' + phrase + '</div><div class="dsn-fr">' + (S.muet ? n + ' mots écoutés' : S.bons + ' mots répétés') + ' · ' + S.qbons + ' bonnes réponses au quiz</div>' +
      (S.revoir.length ? '<div class="dsn-fr">À revoir : ' + esc(S.revoir.map(function (w) { return w.en; }).join(", ")) + '</div>' : "") + blocDemain(key, n) + '</div>' +
      '<div class="dsn-row" style="flex-direction:column">' +
      (suivantExiste(key) ? '<button class="dsn-b p" type="button" id="dsn-next">➡️ Thème suivant</button>' : "") +
      '<button class="dsn-b" type="button" id="dsn-redo">🔁 Refaire la séance</button><button class="dsn-b" type="button" id="dsn-end">Terminer</button></div>';
    liens();
    $("dsn-end").onclick = fin;
    $("dsn-redo").onclick = function () { fin(); demarrer(key); };
    var nx = $("dsn-next");
    if (nx) nx.onclick = function () {
      var b = boutonSuivant(key); fin();
      if (b) { b.click(); setTimeout(function () { demarrer(key); }, 900); }
    };
    try { if (typeof speak === "function") speak("Bravo", "en-US"); } catch (e) {}
  }

  /* ---------- v4 : test éclair après chaque série de 5 mots ----------
     La voix dit le mot en wolof (ou en français), l'apprenant répond en anglais. 4 bonnes réponses sur 5 pour réussir.
     Sinon : on revoit seulement les mots ratés, puis un second test (2 tours au plus, jamais de blocage définitif).
     Version douce : « Plus tard » toujours visible, « Je l'ai dit » si le micro ne comprend pas.
     Essai comparatif : la moitié des appareils reçoit le test (groupe A), l'autre non (groupe B). ?testoral=1 force A, ?testoral=0 force B. */
  function groupeTest() {
    try {
      var q = new URLSearchParams(location.search).get("testoral");
      if (q === "1" || q === "0") { var f = q === "1" ? "A" : "B"; try { localStorage.setItem("diisoo_ab_testoral", f); } catch (e2) {} return f; }
      var g = localStorage.getItem("diisoo_ab_testoral");
      if (g !== "A" && g !== "B") { g = Math.random() < 0.5 ? "A" : "B"; localStorage.setItem("diisoo_ab_testoral", g); }
      return g;
    } catch (e) { return "B"; }
  }
  function questionOrale(w, k, n, tour, mon) {
    if (repWo() && w.wo) return questionOraleWo(w, k, n, tour, mon);
    var wo = "", texte = (S.key === "wolof" && w.wo) ? w.wo : (w.fr || w.en), lang = "fr-FR";
    maj(Math.round(k / n * 100));
    ov.innerHTML = entete() +
      '<div class="dsn-c"><div class="dsn-lab">Test éclair ' + (k + 1) + ' sur ' + n + (tour > 0 ? " · 2e essai" : "") + '</div>' +
      '<div class="dsn-fr">Dis-le en anglais</div><div class="dsn-big">' + esc(texte) + '</div>' + 
      '<div class="dsn-orb" id="dsn-orb" role="img" aria-label="Micro">🔊</div><div class="dsn-msg" id="dsn-msg">Écoute...</div><div id="dsn-heard" class="dsn-fr"></div></div>' +
      '<div class="dsn-row"><button class="dsn-b" type="button" id="dsn-later">Plus tard</button><button class="dsn-b" type="button" id="dsn-said">✅ Je l\'ai dit</button></div>';
    liens();
    var etat = "";
    $("dsn-later").onclick = function () { etat = "later"; try { S.h && S.h.stop(); stopAllAudio(); } catch (e) {} };
    $("dsn-said").onclick = function () { etat = "said"; try { S.h && S.h.stop(); stopAllAudio(); } catch (e) {} };
    var dit = (S.key === "wolof" && w.wo) ? dire("Comment dit-on", "fr-FR").then(function () { return (S && mon === S.jeton && !etat) && dire(w.wo, "wo"); }).then(function () { return (S && mon === S.jeton && !etat) && dire("en anglais ?", "fr-FR"); }) : dire(texte, lang);
    return dit.then(function () {
      if (!S || mon !== S.jeton) return "stop";
      if (etat) return etat;
      var orb = $("dsn-orb"), msg = $("dsn-msg");
      if (orb) { orb.textContent = "🎙️"; orb.className = "dsn-orb on"; }
      if (msg) msg.textContent = "À toi : en anglais";
      return ecouterMot(w.en, mon);
    }).then(function (r) {
      if (!S || mon !== S.jeton || r === "stop") return "stop";
      if (etat === "later") return "later";
      var orb = $("dsn-orb"), msg = $("dsn-msg"), bon = etat === "said" || r === "said";
      if (!bon) {
        if (r && r.indispo) { if (msg) msg.textContent = "Micro indisponible : touche « Je l'ai dit »"; return new Promise(function (res) { var t = setInterval(function () { if (!S || mon !== S.jeton) { clearInterval(t); res("stop"); } else if (etat) { clearInterval(t); res(etat); } }, 300); }); }
        bon = !!(r && r.text && voixJuste(norm(r.text), norm(w.en)));
      }
      if (bon) { note(w, true); if (orb) { orb.textContent = "✅"; orb.className = "dsn-orb ok"; } if (msg) msg.textContent = "Exact : " + w.en; }
      else { note(w, false); if (orb) { orb.textContent = "💪"; orb.className = "dsn-orb"; } if (msg) msg.textContent = "C'était : " + w.en; }
      return pause(bon ? 900 : 1500).then(function () { return bon ? "ok" : "rate"; });
    });
  }
  function testEclair(bloc, mon, tour) {
    var bons = 0, rates = [], n = bloc.length;
    function suite(k) {
      if (!S || mon !== S.jeton) return Promise.resolve("stop");
      if (k >= n) return Promise.resolve("fini");
      return questionOrale(bloc[k], k, n, tour, mon).then(function (r) {
        if (r === "stop" || r === "later") return r;
        if (r === "ok") bons++; else rates.push(bloc[k]);
        return suite(k + 1);
      });
    }
    return suite(0).then(function (r) {
      if (r === "stop") return "stop";
      if (r === "later") { trace("testoral_plus_tard", S.id + "|tour" + tour); return "suite"; }
      var reussi = bons >= Math.min(4, n);
      trace("testoral_fin", S.id + "|tour" + tour + "|" + bons + "/" + n);
      if (reussi) {
        ov.innerHTML = entete() + '<div class="dsn-c"><div class="dsn-stars">🏅</div><div class="dsn-big">' + bons + ' / ' + n + '</div><div class="dsn-msg">Bien joué ! Ces mots sont à toi.</div></div>';
        liens(); try { addXP(5); } catch (e) {}
        return pause(1500).then(function () { return "suite"; });
      }
      var liste = rates.map(function (w) { return w.en; }).join(", ");
      ov.innerHTML = entete() + '<div class="dsn-c"><div class="dsn-stars">💪</div><div class="dsn-big">' + bons + ' / ' + n + '</div><div class="dsn-msg">' +
        (tour === 0 ? "Pas encore. On revoit seulement : " + esc(liste) : "Pas grave, on continue. Le test reviendra.") + '</div></div>';
      liens();
      if (tour > 0) return pause(1800).then(function () { return "suite"; });
      return pause(2000).then(function () {
        var m = 0;
        function revoir(j) {
          if (!S || mon !== S.jeton) return Promise.resolve("stop");
          if (j >= rates.length) return testEclair(bloc, mon, 1);
          return carte(rates[j], Math.max(0, S.mots.indexOf(rates[j])), 0, mon).then(function (r2) { return r2 === "stop" ? "stop" : revoir(j + 1); });
        }
        return revoir(0);
      });
    });
  }

  /* v6 : écran d'arrêt avant le défi oral. Jamais imposé : « Plus tard » continue la séance (QCM pour le quiz). */
  function porte(genre, mon) {
    var quiz = genre === "quiz";
    ov.innerHTML = entete() + '<div class="dsn-c"><div class="dsn-stars">🎯</div><div class="dsn-big">' + (repWo() ? (quiz ? "Challenge: find the Wolof word" : "Flash challenge") : (quiz ? "Défi : réponds à voix haute" : "Défi éclair")) + '</div>' +
      '<div class="dsn-msg">' + (repWo() ? (quiz ? "5 questions: tap the right Wolof word." : "5 words from memory: say each one in Wolof.") : (quiz ? "On te pose 5 questions, tu réponds à l\'oral." : "5 questions à l\'oral sur les mots que tu viens de voir.")) + '</div></div>' +
      '<div class="dsn-row" style="flex-direction:column"><button class="dsn-b p" type="button" id="dsn-go">🎙️ Je relève le défi</button><button class="dsn-b" type="button" id="dsn-later">Plus tard</button></div>';
    liens();
    trace("defi_propose", S.id + "|" + genre);
    return new Promise(function (res) {
      $("dsn-go").onclick = function () { trace("defi_accepte", (S ? S.id : "") + "|" + genre); res("go"); };
      $("dsn-later").onclick = function () { if (S) S.refus = (S.refus || 0) + 1; trace("defi_plus_tard", (S ? S.id : "") + "|" + genre); res("later"); };
    }).then(function (r) { return (!S || mon !== S.jeton) ? "stop" : r; });
  }

  /* ---------- v7 : la leçon commence par 3 mots à revoir (rappel actif : on les dit avant de les entendre) ---------- */
  var PREFIXE = { general: "gen:", business: "biz:" };
  function motsDus(key, th) {
    try {
      if (!window.DiisooSRS) return [];
      var pre = PREFIXE[key] || "wo:", index = {}, deja = {}, pris = {};
      if (key === "business") {
        Object.keys(CHINA_TRADE_WOLOF).forEach(function (id) {
          CHINA_TRADE_WOLOF[id].vocab.forEach(function (v) { index["biz:" + id + ":" + v.en] = v; });
        });
      } else revPool(null).forEach(function (it) { index[it.cle] = it; });
      th.mots.forEach(function (w) { deja[String(w.en).toLowerCase()] = 1; });
      return DiisooSRS.dues(undefined, function (k) { return k.indexOf(pre) === 0 && !!index[k]; }).map(function (k) { return { cle: k, w: index[k] }; }).filter(function (x) {
        var e = String(x.w.en).toLowerCase(); if (deja[e] || pris[e]) return false; pris[e] = 1; return true;
      }).slice(0, 3);
    } catch (e) { return []; }
  }
  function noterRevision(it, bon) {
    try {
      var av = DiisooSRS.lire()[it.cle];
      trace("revision_mot", "niveau" + ((av && av.m) || 0) + "|" + (bon ? "ok" : "rate"));
      if (S.key === "wolof") { bumpWordStat(it.w.en, bon ? "correct" : "wrong"); DiisooSRS.noter(it.cle, bon); }
      else bumpStat("diisoo_word_stats", it.cle, bon ? "correct" : "wrong");
      if (bon) { addXP(3); bumpDailyGoal(1); }
    } catch (e) {}
  }
  function revoirAvant(liste, k, mon) {
    if (!S || mon !== S.jeton) return Promise.resolve("stop");
    if (k >= liste.length) return Promise.resolve("suite");
    var it = liste[k], w = it.w, wolof = S.key === "wolof" && w.wo;
    if (repWo() && w.wo) return revoirAvantWo(liste, k, mon);
    ov.innerHTML = entete() + '<div class="dsn-c"><div class="dsn-lab">À revoir ' + (k + 1) + ' sur ' + liste.length + '</div>' +
      '<div class="dsn-fr">Tu te souviens ? Dis-le en anglais</div><div class="dsn-big">' + esc(wolof ? w.wo : w.fr) + '</div>' +
      (wolof ? '<div class="dsn-fr">' + esc(w.fr || "") + '</div>' : "") +
      '<div class="dsn-orb" id="dsn-orb" role="img" aria-label="Micro">🔊</div><div class="dsn-msg" id="dsn-msg">Écoute...</div><div id="dsn-heard" class="dsn-fr"></div></div>' +
      '<div class="dsn-row" id="dsn-rv"><button class="dsn-b" type="button" id="dsn-skip">Passer</button><button class="dsn-b" type="button" id="dsn-voir">👀 Voir la réponse</button></div>';
    liens();
    var etat = "", finAttente = null;
    function choisir(e) { return function () { etat = e; try { S.h && S.h.stop(); stopAllAudio(); } catch (x) {} if (finAttente) finAttente(); }; }
    $("dsn-skip").onclick = choisir("passer"); $("dsn-voir").onclick = choisir("voir");
    function suivant() { return revoirAvant(liste, k + 1, mon); }
    function reponse(texte, delai) {
      var orb = $("dsn-orb"), msg = $("dsn-msg");
      if (msg) msg.textContent = texte;
      if (orb) orb.className = "dsn-orb";
      return dire(w.en, "en-US").then(function () { return pause(delai); });
    }
    return dire(wolof ? w.wo : w.fr, wolof ? "wo" : "fr-FR").then(function () {
      if (!S || mon !== S.jeton) return "stop";
      if (etat) return { text: "" };
      var orb = $("dsn-orb"), msg = $("dsn-msg");
      if (S.micOff) { if (msg) msg.textContent = "Dis-le dans ta tête, puis vérifie."; return new Promise(function (res) { finAttente = function () { res({ text: "" }); }; }); }
      if (orb) { orb.textContent = "🎙️"; orb.className = "dsn-orb on"; }
      if (msg) msg.textContent = "À toi";
      return ecouterMot(w.en, mon);
    }).then(function (r) {
      if (r === "stop" || !S || mon !== S.jeton) return "stop";
      if (etat === "passer") return suivant();
      if (r.indispo) S.micOff = true;
      var heard = norm(r.text || ""), bon = !etat && heard && voixJuste(heard, norm(w.en)), orb = $("dsn-orb");
      if (bon) {
        noterRevision(it, true);
        if (orb) orb.textContent = "✅";
        return reponse("Tu t'en souviens : " + w.en, 700).then(suivant);
      }
      if (etat === "voir" && S.micOff) {
        /* sans micro : la personne dit elle-même si elle le savait */
        var barre = $("dsn-rv"), msg = $("dsn-msg");
        if (msg) msg.textContent = "Réponse : " + w.en;
        if (barre) barre.innerHTML = '<button class="dsn-b" type="button" id="dsn-non">Je ne savais pas</button><button class="dsn-b p" type="button" id="dsn-oui">✅ Je le savais</button>';
        dire(w.en, "en-US");
        return new Promise(function (res) {
          $("dsn-non").onclick = function () { noterRevision(it, false); res(); };
          $("dsn-oui").onclick = function () { noterRevision(it, true); res(); };
        }).then(suivant);
      }
      if (etat === "voir" || heard) noterRevision(it, false); /* micro silencieux : on montre sans pénaliser */
      if (orb) orb.textContent = "💪";
      return reponse("Ça se dit : " + w.en, 1100).then(suivant);
    });
  }

  /* ---------- déroulé ---------- */
  /* v8 : la progression est montrée par une barre, jamais par un nombre de mots */
  function jauge(i, n) { return '<div role="img" aria-label="Progression" style="width:160px;height:5px;border-radius:5px;background:#2A3450;margin:4px auto 8px;overflow:hidden"><div style="height:5px;background:#F3A94E;width:' + Math.round(100 * i / Math.max(1, n)) + '%"></div></div>'; }
  function motsSuite(key, th, n) {
    var s = {}; try { s = getWordStats() || {}; } catch (e) {}
    var pre = key === "general" ? "gen:" + th.id + ":" : key === "business" ? "biz:" + th.id + ":" : "wo:";
    var neufs = th.mots.filter(function (w) { return !s[pre + w.en]; }), vus = th.mots.filter(function (w) { return !!s[pre + w.en]; });
    return neufs.concat(vus).slice(0, n);
  }
  function demarrer(key, max, suite) {
    monter();
    var th = themeCourant(key);
    if (!th || !th.mots.length) { try { toast("Ouvre d'abord un thème"); } catch (e) {} return; }
    /* v10 (21 déc., Babacar) : la toute premiere lecon dure environ 15 secondes : 2 mots, pas de question */
    var premiere = false; if (max > 0) { try { premiere = localStorage.getItem("diisoo_premiere_faite") !== "1"; } catch (e) {} if (premiere) max = 2; } premiereVisite();
    /* v8 : « Continuer ma leçon » prend 8 mots, ceux pas encore travaillés d'abord */
    if (suite) { /* 24 déc. : leçon 2 courte = 5 mots nouveaux (suite peut donner les mots déjà entendus à la 1re leçon) */
      var dejaVus = Array.isArray(suite) ? suite : [], reste = th.mots.filter(function (w) { return dejaVus.indexOf(w.en) < 0; });
      th = { id: th.id, titre: th.titre, mots: motsSuite(key, reste.length >= 3 ? { id: th.id, titre: th.titre, mots: reste } : th, max > 0 ? max : 8) };
    }
    else if (max > 0 && th.mots.length > max) th = { id: th.id, titre: th.titre, mots: th.mots.slice(0, max) }; /* v2 : premiere seance courte */
    var court = max > 0;
    if (S) fin();
    S = { key: key, court: court, id: th.id, mots: th.mots, jeton: 1, bons: 0, qbons: 0, revoir: [], quiz: [], pct: 0, h: null, test: groupeTest() };
    var mon = S.jeton;
    trace("testoral_groupe", S.test + "|" + (court ? "court" : "normal"));
    var Qs = []; try { Qs = questions(); } catch (e) {}
    if (!S || mon !== S.jeton) return; /* v3 : la seance a pu etre fermee pendant la preparation du quiz */
    S.quiz = premiere ? [] : Qs; S.premiere = premiere;
    var dus = court ? [] : motsDus(key, th);
    /* Navigateur de TikTok, Instagram, Facebook : le micro ne s'y debloque pas. On le dit des le depart et on passe directement en ecoute + choix. */
    /* 22 déc. : même chose pour la toute première leçon, partout. Mesure : au premier mot, le micro échouait 21 fois sur 26 (bloqué ou rien entendu).
       On écoute et on répète à voix haute sans micro ; la correction au micro arrive à la leçon suivante. */
    /* 24 déc. (diagnostic 1re entrée) : en français, on demande d'abord si la personne peut parler ; « sans parler » est un vrai choix, pas un petit bouton */
    var social = premiere || /musical_ly|TikTok|Bytedance|Instagram|FBAN|FBAV|Snapchat/i.test(navigator.userAgent || "");
    var choixParler = !social && !repWo();
    ov.classList.remove("hidden");
        var lecon2 = court && !premiere; /* 24 déc. : écran de la leçon 2 réduit à l'essentiel (Babacar : « compréhensible par un enfant de 7 ans ») */
    ov.innerHTML = entete() + '<div class="dsn-c"><div class="dsn-lab">' + (lecon2 ? (repWo() ? "Lesson " : "Leçon ") + (Array.isArray(suite) ? Math.max(2, 2 + Math.floor((suite.length - 2) / 5)) : 2) : "Séance guidée") + '</div><div class="dsn-big">' + esc(lecon2 ? String(th.titre).replace(/^N\d+\s*·\s*/, "") : th.titre) + '</div>' +
      '<div class="dsn-fr">' + (premiere ? (repWo() ? "about 15 seconds" : "environ 15 secondes") : 'environ ' + Math.max(2, Math.round(th.mots.length * 0.35)) + ' min') + '</div>' +
      (lecon2 && choixParler ? "" : '<div class="dsn-fr">' + (repWo() ? (social ? "Listen, then pick the right answer. I move to the next word myself." : "Listen and repeat the Wolof out loud. I move to the next word myself.") : (social ? "Écoute, puis choisis la bonne réponse. Je passe seul au mot suivant." : "Écoute, répète à voix haute, je corrige. Je passe seul au mot suivant.")) + '</div>') +
      (dus.length ? '<div class="dsn-fr" style="color:#5FC98F">🧠 D\'abord ' + dus.length + (dus.length > 1 ? ' mots' : ' mot') + ' à revoir</div>' : "") +
      (court && social ? '<div class="dsn-fr" style="color:#F3A94E">Ici, pas besoin de micro : tu écoutes et tu choisis.</div>' : court && repWo() ? '<div class="dsn-fr" style="color:#F3A94E">Ton téléphone va demander le micro : touche « Autoriser ».</div>' : "") +
      (choixParler ? '<div class="dsn-lab" style="margin-top:12px;color:#F3A94E">Tu peux parler à voix haute maintenant ?</div>' : "") + '</div>' +
      '<div class="dsn-row" style="flex-direction:column"><button class="dsn-b p" type="button" id="dsn-go">' + (choixParler ? "🎙️ Oui, je parle" : court ? "▶️ C\'est parti" : "▶️ Commencer") + '</button>' +
      (choixParler ? '<button class="dsn-b" type="button" id="dsn-muet" style="min-height:56px;font-size:17px;font-weight:800">👆 Non : j\'écoute et je touche</button>' +
        '<div class="dsn-fr" style="font-size:13px;text-align:center">Si tu parles, ton téléphone demande le micro : touche « Autoriser ».</div>'
        : '<button class="dsn-b" type="button" id="dsn-muet">🤫 Je ne peux pas parler maintenant</button>') + '</div>';
    liens();
    if (social) { S.muet = true; S.micOff = true; S.sansOral = true; trace("seance_sans_parler", S.id + (premiere ? "|premiere" : "|social")); var mt = $("dsn-muet"); if (mt) mt.style.display = "none"; }
    /* Le toucher « Commencer » autorise le son et le micro du navigateur */
    $("dsn-muet").onclick = function () { S.muet = true; S.micOff = true; S.sansOral = true; trace("seance_sans_parler", S.id); $("dsn-go").onclick(); };
    $("dsn-go").onclick = function () {
      if (S && !S.t0) S.t0 = Date.now();
      revoirAvant(dus, 0, mon).then(function (r0) { if (r0 !== "stop") boucle(0); });
      function boucle(i) {
        if (!S || mon !== S.jeton) return;
        if (i >= S.mots.length) {
          if (S.court) { S.sansOral = true; suiteQuiz(0); }
          else if (S.test === "A" && !S.micOff && (S.refus || 0) < 2) { porte("quiz", mon).then(function (p) { if (p === "stop" || !S || mon !== S.jeton) return; if (p !== "go") S.sansOral = true; suiteQuiz(0); }); }
          else { S.sansOral = true; suiteQuiz(0); }
          return;
        }
        carte(S.mots[i], i, 0, mon).then(function (r) {
          if (r === "stop" || !S || mon !== S.jeton) return;
          if ((i + 1) % 5 === 0 && i + 1 < S.mots.length && !(S.test === "A" && !S.micOff && (S.refus || 0) < 2)) {
            var raison = S.test !== "A" ? "groupe" + S.test : S.micOff ? "micro" : "refus";
            trace("defi_non_propose", S.id + "|" + raison);
            try { if (/[?&]debugdefi=1/.test(location.search)) toast("Défi non proposé : " + raison); } catch (e) {}
          }
          if (S.test === "A" && !S.micOff && (S.refus || 0) < 2 && (i + 1) % 5 === 0 && i + 1 < S.mots.length) {
            porte("mots", mon).then(function (p) {
              if (p === "stop" || !S || mon !== S.jeton) return;
              if (p !== "go") { boucle(i + 1); return; }
              trace("testoral_debut", S.id + "|" + (i + 1));
              testEclair(S.mots.slice(i - 4, i + 1), mon, 0).then(function (r2) { if (r2 === "stop" || !S || mon !== S.jeton) return; boucle(i + 1); });
            });
          } else boucle(i + 1);
        });
      }
    };
    function suiteQuiz(k) {
      if (!S || mon !== S.jeton) return;
      if (k >= S.quiz.length) { bilan(); return; }
      question(k, mon).then(function (r) { if (r === "stop") return; suiteQuiz(k + 1); });
    }
    /* 21 déc. : la toute première leçon démarre seule si le toucher sur la tuile vient d'avoir lieu (son et micro encore autorisés) */
    try { if (premiere && navigator.userActivation && navigator.userActivation.isActive) { trace("premiere_auto", S.id); $("dsn-go").onclick(); } } catch (e) {}
  }

  /* ---------- le Mini-bilan : 5 questions, sans réapprendre, jamais obligatoire ---------- */
  function trace(nom, d) { try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", nom, d || ""); } catch (e) {} }
  function miniBilan(key) {
    monter();
    var th = themeCourant(key);
    if (!th || !th.mots.length) { try { toast("Ouvre d'abord un thème"); } catch (e) {} return; }
    if (S) fin();
    S = { key: key, court: false, id: th.id, mots: th.mots, jeton: 1, bons: 0, qbons: 0, revoir: [], quiz: [], pct: 0, h: null, mini: true, test: groupeTest() };
    var mon = S.jeton, Qs = []; try { Qs = questions(); } catch (e) {}
    if (!S || mon !== S.jeton) return;
    S.quiz = Qs.slice(0, 5);
    if (!S.quiz.length) { fin(); return; }
    S.mots = [];
    trace("minibilan_debut", th.id);
    ov.classList.remove("hidden");
    ov.innerHTML = entete() + '<div class="dsn-c"><div class="dsn-lab">Mini-bilan</div><div class="dsn-big">' + esc(th.titre) + '</div>' +
      '<div class="dsn-fr">' + S.quiz.length + ' questions · 1 minute</div></div>' +
      '<div class="dsn-row"><button class="dsn-b p" type="button" id="dsn-go">▶️ C\'est parti</button></div>';
    liens();
    $("dsn-go").onclick = function () { suite(0); };
    function suite(k) {
      if (!S || mon !== S.jeton) return;
      if (k >= S.quiz.length) { finMini(th); return; }
      question(k, mon).then(function (r) { if (r === "stop") return; suite(k + 1); });
    }
  }
  function finMini(th) {
    var n = S.quiz.length, b = S.qbons, key = S.key, ok = b >= Math.ceil(n * 0.8);
    maj(100); trace("minibilan_fin", th.id + "|" + b + "/" + n);
    ov.innerHTML = entete() + '<div class="dsn-c"><div class="dsn-stars">' + (ok ? "🏅" : "💪") + '</div><div class="dsn-big">' + b + ' / ' + n + '</div>' +
      '<div class="dsn-msg">' + (ok ? "Badge « " + esc(th.titre) + " » gagné !" : "Presque. Refais la séance guidée, puis retente.") + '</div></div>' +
      '<div class="dsn-row" style="flex-direction:column">' +
      (suivantExiste(key) ? '<button class="dsn-b p" type="button" id="dsn-next">➡️ Thème suivant</button>' : "") +
      '<button class="dsn-b" type="button" id="dsn-redo">🔁 Retenter</button><button class="dsn-b" type="button" id="dsn-end">Terminer</button></div>';
    liens();
    if (ok) { try { addXP(10); var o = JSON.parse(localStorage.getItem("diisoo_badges") || "{}"); o[key + ":" + th.id] = new Date().toISOString().slice(0, 10); localStorage.setItem("diisoo_badges", JSON.stringify(o)); } catch (e) {} }
    $("dsn-end").onclick = fin;
    $("dsn-redo").onclick = function () { fin(); miniBilan(key); };
    var nx = $("dsn-next");
    if (nx) nx.onclick = function () { var bt = boutonSuivant(key); fin(); if (bt) bt.click(); };
    try { if (typeof speak === "function") speak(ok ? "Bravo" : "Almost", "en-US"); } catch (e) {}
  }

  /* ---------- le bouton dans chaque thème ---------- */
  function poser() {
    ["general", "wolof", "business"].forEach(function (key) {
      var bar = $(key === "business" ? "bizback-sec" : "thbar-" + key), id = "dsn-btn-" + key;
      var ecran = $(key === "general" ? "screen-general" : key === "wolof" ? "screen-wolof" : "screen-business");
      var visible = ecran && !ecran.classList.contains("hidden");
      var b = $(id);
      if (!bar || !visible) { if (b) b.remove(); return; }
      var pil = key === "general" && window.generalThemeId === "intro" || (key === "general" && typeof generalThemeId !== "undefined" && generalThemeId === "intro"), mb = $("dsn-mb-" + key);
      if (mb && !pil) mb.remove();
      if (b && pil && !mb) { mb = document.createElement("button"); mb.type = "button"; mb.id = "dsn-mb-" + key; mb.className = "dsn-go"; mb.style.background = "#141A2B"; mb.style.color = "#F6F1E7"; mb.style.border = "1px solid #1E2740"; mb.innerHTML = "🎯 Mini-bilan : 5 questions, 1 minute"; mb.onclick = function () { miniBilan(key); }; b.parentNode.insertBefore(mb, b.nextSibling); }
      if (b) return;
      b = document.createElement("button"); b.type = "button"; b.id = id; b.className = "dsn-go";
      b.innerHTML = "▶️ Séance guidée : je te guide, tu répètes";
      b.onclick = function () { demarrer(key); };
      bar.parentNode.insertBefore(b, bar.nextSibling);
    });
  }
  css();
  setInterval(function () { try { poser(); } catch (e) {} }, 600);

  /* v7 : défi oral dans les leçons libres (onglet Mots, secteurs, thèmes wolof) : tous les 5 mots réussis et à la fin du thème.
     Même défi que dans la séance guidée : écran d'arrêt, 5 questions orales, jamais imposé. Groupe A seulement. */
  function defiLecon(key, ens, fintheme) {
    try {
      if (S) return false;
      if (groupeTest() !== "A") return false;
      monter();
      var th = themeCourant(key); if (!th || !th.mots.length) return false;
      var mots = th.mots.filter(function (m) { return ens.indexOf(m.en) >= 0; });
      if (fintheme || mots.length < 3) {
        var pool = th.mots.slice().sort(function () { return Math.random() - 0.5; });
        mots = pool.slice(0, Math.min(5, pool.length));
      }
      mots = mots.slice(0, 5);
      if (mots.length < 3) return false;
      S = { key: key, court: false, id: th.id, mots: th.mots, jeton: 1, bons: 0, qbons: 0, revoir: [], quiz: [], pct: 0, h: null, test: "A", refus: 0 };
      var mon = S.jeton;
      ov.classList.remove("hidden");
      trace("defi_lecon_propose", key + "|" + th.id + "|" + (fintheme ? "fin" : "5mots"));
      porte("mots", mon).then(function (p) {
        if (p === "stop" || !S || mon !== S.jeton) return;
        if (p !== "go") { window.__defiRefus = (window.__defiRefus || 0) + 1; fin(); return; }
        trace("testoral_debut", S.id + "|lecon");
        testEclair(mots, mon, 0).then(function (r) { if (r === "stop" || !S || mon !== S.jeton) return; fin(); });
      });
      return true;
    } catch (e) { return false; }
  }
  window.DiisooSeance = { version: 1, peutDefi: function () { return groupeTest() === "A" && (window.__defiRefus || 0) < 2; }, demarrer: demarrer, miniBilan: miniBilan, defi: defiLecon, taille: function (k) { var t = themeCourant(k); return t ? t.mots.length : 0; } };
})();
