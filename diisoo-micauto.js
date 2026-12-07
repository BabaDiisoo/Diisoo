/* diisoo-micauto.js v1 : micro automatique style WhatsApp + pause + mini-test de fin de thème (anglais général).
 * 1) Après la lecture automatique (Wolof puis Anglais), le micro s'ouvre tout seul : une barre « Je t'écoute » avec chrono et ondes apparaît.
 *    La phrase est envoyée toute seule après un court silence (ou avec ✓). ✖ annule. Mal dit : une 2e chance automatique. Bien dit : carte suivante.
 * 2) Bouton « Pause » dans la barre des cartes : coupe lecture auto et micro auto jusqu'à « Reprendre ».
 * 3) La voix qui parle après un mot bien dit (question de relance) est supprimée. Le texte reste.
 * 4) Quand tous les mots d'un thème sont réussis : mini-test de 5 questions. 80 % : thème validé et bouton « Thème suivant ».
 * Interrupteurs : ?automic=0 (coupe le micro auto) ou le bouton « Micro auto » dans la barre des cartes. Fichier autonome. */
(function () {
  "use strict";
  if (window.__diisooMicAuto) return; window.__diisooMicAuto = true;
  var coupe = false;
  try { coupe = new URLSearchParams(location.search).get("automic") === "0"; } catch (e) {}
  var CLE = "diisoo_automic_off", mem = true;
  function actif() { if (coupe) return false; try { return localStorage.getItem(CLE) !== "1"; } catch (e) { return mem; } }
  function regler(on) { mem = !!on; try { if (on) localStorage.removeItem(CLE); else localStorage.setItem(CLE, "1"); } catch (e) {} }
  function pause(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function G(nom) { try { return (0, eval)(nom); } catch (e) { return undefined; } }

  var AM = { h: null, texte: "", dernier: 0, t0: 0, auto: false, btn: null, essais: 0, timer: null, fu: "", nbTouch: 0 };
  ["pointerdown", "touchstart", "keydown"].forEach(function (ev) {
    try { window.addEventListener(ev, function () { AM.nbTouch++; }, { capture: true, passive: true }); } catch (e) {}
  });

  /* ---------- CSS ---------- */
  var st = document.createElement("style");
  st.textContent =
    "#am-bar{position:fixed;left:10px;right:10px;bottom:14px;max-width:480px;margin:0 auto;z-index:10020;display:none;align-items:center;gap:10px;background:#1F2C34;color:#E9EDEF;padding:10px 12px 10px 16px;border-radius:999px;font-size:14px;box-shadow:0 6px 22px rgba(0,0,0,.5)}" +
    "#am-bar .dot{width:11px;height:11px;border-radius:50%;background:#F15C6D;flex:none;animation:amblink 1s infinite}" +
    "#am-bar .tm{font-variant-numeric:tabular-nums;font-weight:600;min-width:34px}" +
    "#am-bar .wv{display:flex;align-items:center;gap:3px;height:22px;flex:1}" +
    "#am-bar .wv i{display:block;width:3px;border-radius:2px;background:#25D366;height:6px;animation:amwave .9s ease-in-out infinite}" +
    "#am-bar .wv i:nth-child(2n){animation-delay:.15s}#am-bar .wv i:nth-child(3n){animation-delay:.3s}#am-bar .wv i:nth-child(5n){animation-delay:.45s}" +
    "#am-ctl{position:fixed;left:10px;right:10px;bottom:14px;max-width:480px;margin:0 auto;z-index:10019;display:none;gap:8px}" +
    "#am-ctl button{flex:1;min-height:46px;border:1px solid #2A3454;border-radius:14px;background:#141A2B;color:#E4DCC9;font-size:14px;font-weight:800}" +
    "#am-ctl .pr{flex:0 0 56px!important}#am-ctl .pa{background:linear-gradient(135deg,#E1693F,#C2542D);border:0;color:#fff}" +
    "#am-bar button{border:0;border-radius:50%;width:40px;height:40px;font-size:18px;font-weight:800;color:#fff;flex:none}" +
    "#am-bar .pv,#am-bar .nx{background:#2A3454;font-size:15px;width:36px!important;height:36px!important}#am-bar .ok{background:#25D366}#am-bar .no{background:#5A1A1A}" +
    "@keyframes amblink{0%,100%{opacity:1}50%{opacity:.25}}@keyframes amwave{0%,100%{height:5px}50%{height:20px}}" +
    ".dii-mini-btn{width:100%;margin-top:6px;min-height:34px;border-radius:10px;border:1px solid #1E2740;background:transparent;color:#A69C86;font-size:12px;font-weight:700}" +
    ".dii-mini-btn.on{border-color:#E1693F;color:#F0906B}" +
    "#am-test{position:fixed;inset:0;z-index:10050;background:#0B0F1C;color:#F6F1E7;display:flex;flex-direction:column;gap:12px;padding:18px 16px;overflow:auto}" +
    "#am-test h2{font-size:18px;font-weight:800;margin:0}#am-test .pg{font-size:12px;color:#8C8064}" +
    "#am-test .q{font-size:20px;font-weight:800;text-align:center;margin:10px 0}" +
    "#am-test .o{width:100%;text-align:left;background:#141A2B;border:1px solid #1E2740;border-radius:14px;padding:14px;font-size:15px;color:#F6F1E7;min-height:52px}" +
    "#am-test .o.v{background:rgba(63,174,116,.14);border-color:#3FAE74}#am-test .o.f{background:rgba(229,98,138,.14);border-color:#E5628A}" +
    "#am-test .p{width:100%;border:0;border-radius:14px;padding:14px;font-size:15px;font-weight:800;color:#fff;background:linear-gradient(135deg,#E1693F,#C2542D);min-height:52px}" +
    "#am-test .s{width:100%;border:1px solid #1E2740;border-radius:14px;padding:12px;font-size:14px;font-weight:700;color:#A69C86;background:transparent}";
  document.head.appendChild(st);

  /* ---------- 3) plus de voix après un mot bien dit ---------- */
  function filtres() {
    try {
      if (typeof window.pickFollowUp === "function" && !window.pickFollowUp.__am) {
        var pf = window.pickFollowUp;
        window.pickFollowUp = function () { var r = pf.apply(this, arguments); AM.fu = String(r || ""); return r; };
        window.pickFollowUp.__am = 1;
      }
      if (typeof window.speak === "function" && !window.speak.__am) {
        var sp = window.speak;
        window.speak = function (t) {
          if (AM.fu && String(t) === AM.fu) return Promise.resolve();
          return sp.apply(this, arguments);
        };
        window.speak.__am = 1;
      }
      var bs = window.bumpStat;
      if (typeof bs === "function" && !bs.__am) {
        window.bumpStat = function (store, key, champ) {
          var r = bs.apply(this, arguments);
          try { if (champ === "correct" && /^gen:/.test(String(key))) motReussi(String(key)); } catch (e) {}
          return r;
        };
        window.bumpStat.__am = 1; try { for (var kk in bs) if (/^__/.test(kk) && !(kk in window.bumpStat)) window.bumpStat[kk] = bs[kk]; } catch (e) {} 
      }
      var sg = window.setGeneralTheme;
      if (typeof sg === "function" && !sg.__am) {
        window.setGeneralTheme = function (id) { try { delete reussis[id]; teste[id] = false; } catch (e) {} return sg.apply(this, arguments); };
        window.setGeneralTheme.__am = 1;
      }
    } catch (e) {}
  }

  /* ---------- 1) micro automatique ---------- */
  var bar = null;
  function barre() {
    if (bar) return bar;
    bar = document.createElement("div"); bar.id = "am-bar";
    bar.innerHTML = '<span class="dot"></span><span class="tm">0:00</span><span class="wv"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>' +
      '<button type="button" class="pv" aria-label="Question précédente">⏮</button><button type="button" class="nx" aria-label="Passer">⏭</button><button type="button" class="no" aria-label="Annuler">✖</button><button type="button" class="ok" aria-label="Envoyer">✓</button>';
    bar.querySelector(".pv").onclick = function () { arreterTout(); precedent(); };
    bar.querySelector(".nx").onclick = function () { arreterTout(); suivant(); };
    bar.querySelector(".ok").onclick = function () { try { AM.h && AM.h.stop(); } catch (e) {} };
    bar.querySelector(".no").onclick = function () { window.__waCancel = true; AM.auto = false; try { AM.h && AM.h.stop(); } catch (e) {} };
    document.body.appendChild(bar);
    return bar;
  }
  function fmt(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
  function fermerBarre() { clearInterval(AM.timer); AM.timer = null; if (bar) bar.style.display = "none"; }

  function envelopper() {
    var o = window.startListening;
    if (typeof o !== "function" || o.__am) return;
    var w = function () {
      if (!AM.auto || AM.pris) return o.apply(this, arguments);
      AM.pris = true;
      var a = Array.prototype.slice.call(arguments);
      AM.texte = ""; AM.dernier = 0; AM.t0 = Date.now();
      if (typeof a[3] !== "function") a[3] = function (t) { if (t !== AM.texte) { AM.texte = t; AM.dernier = Date.now(); } };
      var h = o.apply(this, a);
      AM.pris = false;
      AM.h = h;
      var b = barre(); b.style.display = "flex"; b.querySelector(".tm").textContent = "0:00";
      clearInterval(AM.timer);
      AM.timer = setInterval(function () {
        var now = Date.now();
        b.querySelector(".tm").textContent = fmt(now - AM.t0);
        try {
          if (AM.texte && AM.dernier && now - AM.dernier > 1400) { h.stop(); AM.dernier = 0; }       /* silence après la phrase : envoi */
          else if (!AM.texte && now - AM.t0 > 12000) { h.stop(); }                                  /* rien entendu */
        } catch (e) {}
      }, 200);
      if (h && h.promise && h.promise.then) h.promise.then(function () { fermerBarre(); }, function () { fermerBarre(); });
      return h;
    };
    w.__am = 1; window.startListening = w;
  }

  function zoneRes(btn) {
    var n = btn;
    for (var i = 0; i < 5 && n; i++, n = n.parentElement) {
      var z = n.querySelector && n.querySelector('[id*="res"]');
      if (z) return z;
    }
    return null;
  }
  function idxActif() {
    var d = document.querySelectorAll(".fx-nav .fx-dot");
    for (var i = 0; i < d.length; i++) if (/fx-on/.test(d[i].className)) return i;
    var l = document.querySelector(".fx-nav .fx-rowlab"); return l ? l.textContent : -1;
  }
  function modele(btn) {  /* rejoue la voix anglaise du modèle */
    var box = btn; for (var i = 0; i < 6 && box && !(box.matches && box.matches("[data-dii-lecon]")); i++) box = box.parentElement;
    var bs = (box || document).querySelectorAll("button");
    for (var k = 0; k < bs.length; k++) if (/(^|\s)(English|Écouter)$/i.test((bs[k].textContent || "").replace(/\s+/g, " ").trim())) { try { bs[k].click(); } catch (e) {} return; }
  }
  var ctl = null, joue = 0, finVoix = 0;
  function suivreVoix() {
    try {
      var V = window.Diisoo && window.Diisoo.voix;
      if (!V || typeof V.jouer !== "function" || V.jouer.__am2) return;
      var j = V.jouer;
      V.jouer = function () {
        joue++;
        var r; try { r = j.apply(this, arguments); } catch (e) { joue--; finVoix = Date.now(); throw e; }
        Promise.resolve(r).then(function () { joue = Math.max(0, joue - 1); finVoix = Date.now(); }, function () { joue = Math.max(0, joue - 1); finVoix = Date.now(); });
        return r;
      };
      V.jouer.__am2 = 1;
    } catch (e) {}
  }
  setInterval(suivreVoix, 500);
  function commande() {
    if (!ctl) {
      ctl = document.createElement("div"); ctl.id = "am-ctl";
      ctl.innerHTML = '<button type="button" class="pr" aria-label="Question précédente">⏮</button><button type="button" class="re">🔁 Réécouter</button><button type="button" class="pa">⏭ Passer</button>';
      ctl.querySelector(".pr").onclick = function () { arreterTout(); precedent(); };
      ctl.querySelector(".re").onclick = function () {
        window.__waCancel = true; AM.auto = false; AM.nbTouch++; try { AM.h && AM.h.stop(); } catch (e) {}
        try { window.DiisooAuto && window.DiisooAuto.relancer(); } catch (e) {}
        modele(AM.btn || document.querySelector("[data-dii-lecon] button"));
      };
      ctl.querySelector(".pa").onclick = function () {
        window.__waCancel = true; AM.auto = false; AM.nbTouch++; try { AM.h && AM.h.stop(); } catch (e) {}
        try { window.Diisoo.voix.arreter(); } catch (e) {}
        suivant();
      };
      document.body.appendChild(ctl);
    }
    var nav = document.querySelector(".fx-nav"), ok = !!(nav && nav.offsetParent !== null) && actif() && !window.__diiPause && !document.getElementById("am-test") && !(bar && bar.style.display === "flex") && (AM.auto || joue > 0 || Date.now() - finVoix < 1200);
    ctl.style.display = ok ? "flex" : "none";
  }
  setInterval(function () { try { commande(); } catch (e) {} }, 400);
  function precedent() {
    var nav = document.querySelector(".fx-nav"); if (!nav) return false;
    var a = nav.querySelector('.fx-arr[aria-label="Précédent"]') || nav.querySelector('.fx-arr[aria-label="Precedent"]');
    if (a) { a.click(); return true; }
    var d = nav.querySelectorAll(".fx-dot");
    for (var i = 1; i < d.length; i++) if (/fx-on/.test(d[i].className)) { d[i - 1].click(); return true; }
    return false;
  }
  function arreterTout() { window.__waCancel = true; AM.auto = false; AM.nbTouch++; try { AM.h && AM.h.stop(); } catch (e) {} try { window.Diisoo.voix.arreter(); } catch (e) {} }
  function suivant() {
    var nav = document.querySelector(".fx-nav"); if (!nav) return false;
    var a = nav.querySelector('.fx-arr[aria-label="Suivant"]');
    if (a) { a.click(); return true; }
    var d = nav.querySelectorAll(".fx-dot");
    for (var i = 0; i < d.length - 1; i++) if (/fx-on/.test(d[i].className)) { d[i + 1].click(); return true; }
    return false;
  }

  async function ecouter(btn, nt) {
    if (!actif() || window.__diiPause || document.hidden) return;
    if (!btn || !document.body.contains(btn)) return;
    if (document.getElementById("am-test")) return;
    AM.btn = btn; AM.auto = true; window.__waCancel = false; AM.essais = 1;
    var res = zoneRes(btn), i0 = idxActif(), reussi = false, bloque = false;
    var essais = 0, silences = 0;
    while (essais < 3 && silences < 2) {
      AM.texte = "";
      try { btn.click(); } catch (e) { break; }
      await pause(400);
      var t = Date.now();
      while (bar && bar.style.display === "flex" && Date.now() - t < 25000) await pause(200);
      await pause(500);
      if (!AM.auto || window.__diiPause || nt !== AM.nbTouch) { AM.auto = false; return; }
      var txt = res ? (res.textContent || "") : "";
      if (txt.indexOf("✅") > -1) { reussi = true; break; }
      if (/Micro bloqué|pas disponible/i.test(txt)) { bloque = true; break; }
      if (!AM.texte) { silences++; await pause(600); continue; }   /* rien entendu : ce n'est pas un échec, on te laisse le temps */
      essais++;
      if (essais < 3) { await pause(700); modele(btn); await pause(2600); if (!AM.auto || window.__diiPause || nt !== AM.nbTouch) { AM.auto = false; return; } }
    }
    if (!bloque && reussi) {
      await pause(1700);
      /* l'application avance déjà seule après une réussite : on avance seulement si la carte n'a pas changé */
      if (AM.auto && !window.__diiPause && nt === AM.nbTouch && idxActif() === i0) suivant();
    }
    /* échec après 3 essais : on RESTE sur la phrase. Dès que l'apprenant réussit en maintenant le bouton, on passe à la suivante */
    if (!bloque && !reussi && essais >= 3 && idxActif() === i0) {
      AM.echec = { i: i0, btn: btn, res: res, fait: false };
      try { var L = JSON.parse(localStorage.getItem("diisoo_arevoir") || "[]"); var ph = ((btn.closest("[data-dii-lecon]") || {}).textContent || "").trim().slice(0, 80); if (ph && L.indexOf(ph) < 0) { L.push(ph); localStorage.setItem("diisoo_arevoir", JSON.stringify(L.slice(-100))); } } catch (e) {}
    }
    AM.auto = false;
    if (btn && btn.classList && document.body.contains(btn)) { btn.classList.remove("dii-pulse"); void btn.offsetWidth; btn.classList.add("dii-pulse"); }
  }


  /* réussite manuelle après un échec : on avance */
  setInterval(function () {
    var E = AM.echec; if (!E || E.fait) return;
    if (idxActif() !== E.i) { AM.echec = null; return; }
    var r = E.res && document.body.contains(E.res) ? E.res : zoneRes(E.btn);
    if (r && (r.textContent || "").indexOf("✅") > -1) {
      E.fait = true;
      setTimeout(function () { if (idxActif() === E.i && !window.__diiPause) suivant(); AM.echec = null; }, 1700);
    }
  }, 400);

  /* appelé par diisoo-auto.js quand l'anglais est fini */
  function demarrer(btn) {
    envelopper(); filtres();
    if (!actif() || window.__diiPause) return;
    var nt = AM.nbTouch;
    setTimeout(function () { if (nt === AM.nbTouch) ecouter(btn, nt); }, 350);
  }

  /* ---------- 2) pause et interrupteur ---------- */
  function boutons() {
    var nav = document.querySelector(".fx-nav"); if (!nav) return;
    var p = nav.querySelector(".dii-pause-btn");
    var tp = window.__diiPause ? "▶ Reprendre" : "⏸ Pause";
    if (!p) {
      p = document.createElement("button"); p.type = "button"; p.className = "dii-mini-btn dii-pause-btn";
      p.onclick = function (e) {
        e.stopPropagation();
        window.__diiPause = !window.__diiPause;
        if (window.__diiPause) {
          AM.auto = false; window.__waCancel = true; try { AM.h && AM.h.stop(); } catch (x) {}
          try { window.DiisooAuto && window.DiisooAuto.stop(); } catch (x) {}
          try { window.Diisoo.voix.arreter(); } catch (x) {}
        } else { try { window.DiisooAuto && window.DiisooAuto.relancer(); } catch (x) {} }
        p.textContent = window.__diiPause ? "▶ Reprendre" : "⏸ Pause"; p.classList.toggle("on", !!window.__diiPause);
      };
      nav.appendChild(p);
    }
    if (p.textContent !== tp) p.textContent = tp;
    var m = nav.querySelector(".dii-micauto-btn"), tm = actif() ? "🎙️ Micro : oui" : "🎙️ Micro : non";
    if (!m) {
      m = document.createElement("button"); m.type = "button"; m.className = "dii-mini-btn dii-micauto-btn";
      m.onclick = function (e) { e.stopPropagation(); regler(!actif()); m.textContent = actif() ? "🎙️ Micro : oui" : "🎙️ Micro : non"; };
      nav.appendChild(m);
    }
    if (m.textContent !== tm) m.textContent = tm;
  }

  /* ---------- 4) mini-test de fin de thème ---------- */
  var reussis = {}, teste = {};
  function motReussi(key) {
    var m = /^gen:([^:]+):(.*)$/.exec(key); if (!m) return;
    var th = null; try { th = GENERAL_THEMES.filter(function (t) { return t.id === m[1]; })[0]; } catch (e) {}
    if (!th || !th.vocab || th.vocab.length < 3) return;
    (reussis[th.id] = reussis[th.id] || {})[m[2]] = 1;
    var tous = th.vocab.every(function (w) { return reussis[th.id][w.en]; });
    if (tous && !teste[th.id]) { teste[th.id] = true; setTimeout(function () { ouvrirTest(th); }, 1800); }
  }
  function melanger(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function dire(en) { try { window.Diisoo.voix.jouer(en, "en"); } catch (e) { try { window.speak(en, "en-US", 0.85); } catch (x) {} } }
  function ouvrirTest(th) {
    if (document.getElementById("am-test")) return;
    var dsn = document.getElementById("dsn"); if (dsn && !dsn.classList.contains("hidden")) { setTimeout(function () { ouvrirTest(th); }, 1000); return; }  /* le défi oral passe d'abord */
    AM.auto = false; window.__waCancel = true; try { AM.h && AM.h.stop(); } catch (e) {}
    var mots = melanger(th.vocab).slice(0, Math.min(5, th.vocab.length));
    var ov = document.createElement("div"); ov.id = "am-test"; document.body.appendChild(ov);
    var i = 0, bon = 0, rate = [];
    function fin() {
      var ok = bon / mots.length >= 0.8, idx = -1, suiv = null;
      try { idx = GENERAL_THEMES.findIndex(function (t) { return t.id === th.id; }); suiv = GENERAL_THEMES[idx + 1] || null; } catch (e) {}
      if (ok) { try { var L = JSON.parse(localStorage.getItem("diisoo_themes_ok") || "{}"); L[th.id] = Date.now(); localStorage.setItem("diisoo_themes_ok", JSON.stringify(L)); } catch (e) {} try { window.addXP(10); } catch (e) {} try { window.celebrate(); } catch (e) {} }
      ov.innerHTML = '<h2>' + (ok ? "✅ Thème validé !" : "Presque") + '</h2><p class="q">' + bon + " / " + mots.length + "</p>" +
        '<p class="pg" style="text-align:center">' + (ok ? "Tu as bien appris « " + th.title + " »." : (rate.length ? "À revoir : " + rate.join(", ") : "")) + "</p>";
      var b = document.createElement("button"); b.type = "button"; b.className = "p";
      if (ok && suiv) { b.textContent = "➡️ Thème suivant : " + suiv.title; b.onclick = function () { ov.remove(); try { window.setGeneralTheme(suiv.id); } catch (e) {} }; }
      else if (ok) { b.textContent = "Fermer"; b.onclick = function () { ov.remove(); }; }
      else { b.textContent = "🔁 Refaire le test"; b.onclick = function () { ov.remove(); teste[th.id] = false; ouvrirTest(th); teste[th.id] = true; }; }
      ov.appendChild(b);
      var s = document.createElement("button"); s.type = "button"; s.className = "s"; s.textContent = ok ? "Rester sur ce thème" : "Revoir les mots";
      s.onclick = function () { ov.remove(); if (!ok) { try { window.setGeneralTheme(th.id); } catch (e) {} } };
      ov.appendChild(s);
      if (ok && suiv) { var dm = document.createElement("p"); dm.className = "pg"; dm.style.textAlign = "center"; dm.textContent = "\uD83C\uDF05 Reviens demain pour garder ta s\u00E9rie : " + suiv.title + " t'attend."; ov.appendChild(dm); }
    }
    function question() {
      if (i >= mots.length) return fin();
      var w = mots[i], ecoute = i % 2 === 0;
      var autres = melanger(th.vocab.filter(function (x) { return x.en !== w.en && x.fr !== w.fr; })).slice(0, 2);
      var opts = melanger([w].concat(autres));
      ov.innerHTML = '<h2>Mini-test : ' + th.title + '</h2><div class="pg">Question ' + (i + 1) + " sur " + mots.length + "</div>";
      var q = document.createElement("div"); q.className = "q";
      if (ecoute) { q.textContent = "🔊 Écoute puis choisis le sens"; var r = document.createElement("button"); r.type = "button"; r.className = "s"; r.textContent = "🔊 Réécouter"; r.onclick = function () { dire(w.en); }; ov.appendChild(q); ov.appendChild(r); }
      else { q.textContent = "Comment dit-on « " + w.fr + " » en anglais ?"; ov.appendChild(q); }
      opts.forEach(function (o) {
        var b = document.createElement("button"); b.type = "button"; b.className = "o"; b.textContent = ecoute ? o.fr : o.en;
        b.onclick = function () {
          var juste = o === w;
          if (juste) bon++; else rate.push(w.en);
          Array.prototype.forEach.call(ov.querySelectorAll(".o"), function (x) { x.disabled = true; });
          b.classList.add(juste ? "v" : "f");
          if (!juste) Array.prototype.forEach.call(ov.querySelectorAll(".o"), function (x) { if (x.textContent === (ecoute ? w.fr : w.en)) x.classList.add("v"); });
          dire(w.en);
          setTimeout(function () { i++; question(); }, 1400);
        };
        ov.appendChild(b);
      });
      if (ecoute) dire(w.en);
    }
    question();
  }

  window.DiisooMicAuto = { version: 1, demarrer: demarrer, actif: actif, regler: regler, test: ouvrirTest };
  var essais = 0, t = setInterval(function () { essais++; envelopper(); filtres(); if (essais > 40) clearInterval(t); }, 500);
  setInterval(function () { try { boutons(); } catch (e) {} }, 700);
})();
