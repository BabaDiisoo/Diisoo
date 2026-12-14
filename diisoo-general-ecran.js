/* diisoo-general-ecran.js v2 : écran Anglais général simplifié (une carte à la fois).
 * Au centre : le mot. En bas, dans la zone du pouce : Écouter + micro, puis les flèches. En haut : le thème et un bouton « ⋯ » qui ouvre un tiroir
 * avec tout le reste (Séance, Bilan, IA, Mission, réglages, aides, accueil). Les boutons d'origine sont conservés (cachés) : le tiroir les actionne.
 * Interrupteur : ?ecran2=0 (ancien affichage) */
(function () {
  "use strict";
  if (window.__diisooGenEcran) return; window.__diisooGenEcran = true;
  try { if (new URLSearchParams(location.search).get("ecran2") === "0") return; } catch (e) {}
  var VIS = ":not(.hidden):not(.lvl-hide):not([style*='display: none']):not([style*='display:none'])";
  var CSS_REC = "#ga-sheet .ga-rec{border-color:#E1693F!important;box-shadow:0 0 0 1px #E1693F inset;position:relative}#ga-sheet .ga-badge{display:block;margin-top:2px;font-size:10px;font-weight:800;color:#F3A94E;letter-spacing:.06em;text-transform:uppercase}";
  try { var stR = document.createElement("style"); stR.textContent = CSS_REC; document.head.appendChild(stR); } catch (e) {}
  var S = "#screen-general:has(#general-content" + VIS + " .fx-nav)", B = S + " #general-content";
  var css =
    S + "{justify-content:flex-start!important;gap:8px!important;overflow:visible!important;padding-bottom:132px!important}" +
    S + ">*{margin:0!important}" +
    S + " #dsn-btn-general," + S + " #dsn-mb-general," + S + " #dcv-btn-general," + B + " #mp-btn," + B + " .aide-barre," + B + " .fx-bar," + B + " .fx-rowlab{display:none!important}" +
    S + ">button.ga-cache{display:none!important}" +
    ".max-w-md.mx-auto.min-h-screen:has(#screen-general .fx-nav){justify-content:flex-start!important}" +
    "#screen-general:not(:has(#general-content" + VIS + " .fx-nav)) .ga-top{display:none!important}" +
    S + " .ga-top{width:100%;min-width:0;display:flex;gap:8px;align-items:stretch}" +
    S + " .ga-top>button{min-height:40px;border-radius:12px;font-size:12.5px;font-weight:700}" +
    S + " .ga-top>.ga-theme{flex:1;min-width:0;text-align:left;padding:6px 12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    S + " .ga-more{width:48px;background:#141A2B;border:1px solid #1E2740;color:#F6F1E7;font-size:22px;line-height:1}" +
    B + "{max-height:none!important;overflow:visible!important;padding:0!important;display:flex!important;flex-direction:column;gap:6px}" +
    B + ">*{margin:0!important}" +
    B + " .fx-nav{gap:0}" +
    B + " .fx-secs{margin-bottom:6px!important;gap:4px!important;flex-wrap:nowrap!important}" +
    B + " .fx-sec{flex:1;min-width:0;min-height:36px!important;padding:2px 2px!important;font-size:11px!important;line-height:1.1}" +
    B + " .fx-row{position:fixed;left:12px;right:12px;bottom:10px;z-index:60;display:flex;justify-content:space-between;gap:10px;width:auto}" +
    B + " .fx-arr{flex:1;height:48px!important;min-height:48px!important;width:auto!important;border-radius:14px!important;font-size:22px}" +
    B + " [data-dii-lecon]{padding:14px!important;text-align:left}" +
    B + " [data-dii-lecon]>.grid.grid-cols-2{position:fixed;left:12px;right:12px;bottom:68px;z-index:60;gap:10px}" +
    B + " [data-dii-lecon]>.grid.grid-cols-2>button{min-height:56px!important;font-size:14px!important;border-radius:14px!important}" +
    B + " .fx-em::before{font-size:44px!important;margin-bottom:4px!important}" +
    B + " [data-dii-lecon]>*+*{margin-top:8px!important}" +
    S + "::after{content:'';position:fixed;left:0;right:0;bottom:0;height:136px;background:linear-gradient(rgba(11,15,28,0),#0B0F1C 40%);pointer-events:none;z-index:55}" +
    "#screen-general.ga-s #general-content .fx-em::before{display:none!important}" +
    "#ga-sheet{position:fixed;inset:0;z-index:10040;background:rgba(0,0,0,.55);display:flex;align-items:flex-end}" +
    "#ga-sheet .ga-p{width:100%;max-height:82vh;overflow:auto;background:#141A2B;border-radius:22px 22px 0 0;padding:14px 14px 20px;display:flex;flex-direction:column;gap:8px}" +
    "#ga-sheet h3{font-size:11px;letter-spacing:.14em;color:#8C8064;font-weight:800;margin:6px 2px 0}" +
    "#ga-sheet .ga-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    "#ga-sheet button{min-height:52px;border-radius:14px;border:1px solid #1E2740;background:#0B0F1C;color:#F6F1E7;font-size:13.5px;font-weight:700;padding:8px 10px;text-align:left}" +
    "#ga-sheet button.ga-x{background:transparent;text-align:center;color:#A69C86;min-height:44px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---- v3 : refonte 3 zones ---- */
  var BK = "body.ga-on #dnav-back";
  var css3 =
    BK + "{width:40px;min-height:40px!important;height:40px;padding:0!important;justify-content:center;font-size:0!important;gap:0!important;top:calc(env(safe-area-inset-top,0px) + 12px)!important}" +
    BK + "::before{content:'\\2190';font-size:20px;line-height:1;color:#F6F1E7}" +
    S + " .ga-top{margin-left:50px!important;width:auto!important;align-self:stretch!important;max-width:calc(100% - 50px)!important;box-sizing:border-box;overflow:hidden}" +
    S + " .ga-top>button{min-height:40px!important}" +
    S + " .ga-more{width:44px}" +
    B + "{flex:1 1 auto;min-height:calc(100dvh - 300px)!important}" +
    B + "{justify-content:flex-start!important}" + B + " .fx-nav{flex:0 0 auto!important;display:flex!important;flex-direction:column!important;justify-content:flex-start!important;min-height:0;height:auto!important}" +
    B + " .dii-serie{font-size:11px!important;font-weight:600!important;text-align:center;opacity:.85;margin:0 0 4px!important;order:0}" +
    B + " .fx-secs{order:1}" +
    B + " [data-dii-lecon]{margin-top:clamp(8px,calc((100dvh - 520px) / 3),120px)!important;margin-bottom:0!important;padding:18px 16px!important;text-align:center}" +
    B + " [data-dii-lecon]>.flex{justify-content:center!important;text-align:center}" +
    B + " [data-dii-lecon]>.flex>*{text-align:center}" +
    B + " .fx-sec{border-radius:999px!important}" +
    S + ".ga-nodlg [data-practice='dlg-all']{display:none!important}" +
    B + " [data-dii-lecon]>.grid.grid-cols-2{grid-template-columns:76px 1fr!important;bottom:68px}" +
    B + " [data-dii-lecon]>.grid.grid-cols-2>button:first-child{min-height:60px!important;padding:0!important}" +
    B + " [data-dii-lecon]>.grid.grid-cols-2>button:first-child{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;background:#1E2740!important;border:1px solid #4A5A8C!important;color:#F6F1E7!important;opacity:1!important}" +
    B + " [data-dii-lecon]>.grid.grid-cols-2>button:first-child .dii-c{display:block!important;font-size:11px!important;font-weight:700}" +
    B + " [data-dii-lecon]>.grid.grid-cols-2>button:first-child .dii-i{font-size:22px!important;line-height:1}" +
    B + " [data-dii-lecon]>.grid.grid-cols-2>button:last-child{min-height:60px!important;font-size:15px!important}" +
    B + " .fx-row{bottom:10px}" +
    B + " .fx-arr{height:44px!important;min-height:44px!important}" +
    "body.ga-on #am-ctl{display:none!important}" +
    "body.ga-on #am-bar{bottom:10px!important}";

  var css4 =
    ".dlg-bulle p button[data-practice='dlg-line']{display:inline-flex!important;align-items:center;gap:6px;margin-left:8px;padding:6px 12px;border-radius:999px;background:#1E2740;border:1px solid #E1693F;color:#F6F1E7!important;font-size:14px!important;font-weight:700;vertical-align:middle;min-height:34px}" +
    ".dlg-bulle p button[data-practice='dlg-line']::after{content:'Écouter';font-size:12px}";
  var st4 = document.createElement("style"); st4.textContent = css4; document.head.appendChild(st4);
  var V3 = !/[?&]ecran3=0/.test(location.search);
  if (V3) { var st3 = document.createElement("style"); st3.textContent = css3; document.head.appendChild(st3); }

    function q(s, r) { return (r || document).querySelector(s); }
  function txt(el) { return (el && el.textContent || "").replace(/\s+/g, " ").trim(); }

  /* ---- en-tête : thème + ⋯ ---- */
  function entete(sc, box) {
    var top = sc.querySelector(":scope>.ga-top");
    var th = null, kids = sc.children;
    for (var i = 0; i < kids.length; i++) if (kids[i].tagName === "BUTTON" && /changer de th[eè]me|N\d\s*·/.test(txt(kids[i]))) { th = kids[i]; break; }
    if (top) { var t0 = top.querySelector(".ga-theme"); if (t0 && th && th !== t0) { /* bouton recréé par un autre module */ t0.replaceWith(th); th.classList.add("ga-theme"); } return; }
    if (!th) return;
    top = document.createElement("div"); top.className = "ga-top";
    th.classList.add("ga-theme");
    var more = document.createElement("button"); more.type = "button"; more.className = "ga-more"; more.setAttribute("aria-label", "Plus d'options"); more.textContent = "⋯";
    more.onclick = ouvrirTiroir;
    sc.insertBefore(top, th); top.appendChild(th); top.appendChild(more);
  }

  /* ---- activités visibles : mêmes places que sur Wolof et Business ---- */
  var ACTS = [["#dsn-btn-general", "\u25B6\uFE0F S\u00E9ance guid\u00E9e", "ga-g1"], ["#dcv-btn-general", "\uD83D\uDCAC Parle \u00E0 l'IA", "ga-g2"], ["#dsn-mb-general", "\uD83C\uDFAF Mini-bilan", ""], ["#mp-btn", "\uD83E\uDD1D Mission", ""]];
  function activites(sc) {
    var top = sc.querySelector(":scope>.ga-top"); if (!top) return;
    var a = sc.querySelector(":scope>.ga-acts");
    var la = ACTS.filter(function (x) { return q(x[0], sc); }), sig = la.map(function (x) { return x[0]; }).join();
    if (a && a.getAttribute("data-sig") === sig) return;
    if (!a) { a = document.createElement("div"); a.className = "ga-acts"; top.insertAdjacentElement("afterend", a); }
    a.setAttribute("data-sig", sig); a.innerHTML = "";
    la.forEach(function (x) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = x[1]; if (x[2]) b.className = x[2];
      b.onclick = function () { var o = q(x[0], sc); if (o) o.click(); };
      a.appendChild(b);
    });
  }
  var stA = document.createElement("style");
  stA.textContent = S + " .ga-acts{display:grid!important;grid-template-columns:1fr 1fr;gap:8px;width:100%}" +
    S + " .ga-acts>button:not([class]){min-height:36px!important;}" +
    S + " .ga-acts>button{min-height:44px;margin:0!important;border-radius:12px;font-size:12.5px;font-weight:800;line-height:1.15;padding:6px 8px;background:#141A2B;border:1px solid #2A3454;color:#F6F1E7}" +
    S + " .ga-acts>.ga-g1{background:linear-gradient(135deg,#F59E5B,#D9622B);color:#fff;border:0}" +
    S + " .ga-acts>.ga-g2{background:#10301F;color:#7BE3A8;border:1px solid #2FA56A}" +
    /* un seul grand bouton : la seance guidee ; les trois autres restent visibles, plus petits */
    S + " .ga-acts{grid-template-columns:1fr 1fr 1fr!important;gap:6px!important}" +
    S + " .ga-acts>.ga-g1{grid-column:1/-1;min-height:56px!important;font-size:16px}" +
    S + " .ga-acts>button:not(.ga-g1){min-height:38px!important;font-size:11.5px;padding:4px}" +
    "#screen-general:not(:has(#general-content" + VIS + " .fx-nav)) .ga-acts{display:none!important}";
  document.head.appendChild(stA);

  /* ---- tiroir : actionne les boutons d'origine (cachés) ---- */
  function proxy(parent, orig, fermer, libre) {
    if (!orig) return;
    var b = document.createElement("button"); b.type = "button";
    var t = libre || txt(orig); b.textContent = t;
    b.onclick = function () {
      try { orig.click(); } catch (e) {}
      if (fermer) fermerTiroir(); else setTimeout(function () { if (!libre) b.textContent = txt(orig); }, 120);
    };
    parent.appendChild(b);
  }
  function fermerTiroir() { var s = document.getElementById("ga-sheet"); if (s) s.remove(); }
  function ouvrirTiroir() {
    fermerTiroir();
    var sc = document.getElementById("screen-general"), box = document.getElementById("general-content"); if (!sc || !box) return;
    var ov = document.createElement("div"); ov.id = "ga-sheet";
    ov.addEventListener("click", function (e) { if (e.target === ov) fermerTiroir(); });
    var p = document.createElement("div"); p.className = "ga-p"; ov.appendChild(p);
    function titre(t) { var h = document.createElement("h3"); h.textContent = t; p.appendChild(h); }
    function grille() { var g = document.createElement("div"); g.className = "ga-g"; p.appendChild(g); return g; }
    var nJ = 0, themeOk = false;
    try { var oj = JSON.parse(localStorage.getItem("diisoo_reussis_jour") || "null"); if (oj && oj.d === new Date().toISOString().slice(0, 10)) nJ = oj.n | 0; } catch (e) {}
    try { var lo = JSON.parse(localStorage.getItem("diisoo_themes_ok") || "{}"), tj = new Date().toISOString().slice(0, 10); for (var kk in lo) if (new Date(lo[kk]).toISOString().slice(0, 10) === tj) themeOk = true; } catch (e) {}
    /* priorités : on ne montre que ce qui sert à ce moment-là */
    var rec = themeOk ? "#dcv-btn-general" : (nJ >= 5 ? "#dsn-mb-general" : "#dsn-btn-general");
    var acts = [["#dsn-btn-general", "\u25B6\uFE0F S\u00E9ance guid\u00E9e"], ["#dsn-mb-general", "\uD83C\uDFAF Mini-bilan"], ["#dcv-btn-general", "\uD83D\uDCAC Parle \u00E0 l'IA"], ["#mp-btn", "\uD83E\uDD1D Mission"]].filter(function (x) { return q(x[0], sc); });
    acts.sort(function (a, b) { return (b[0] === rec ? 1 : 0) - (a[0] === rec ? 1 : 0); });
    if (acts.length) {
      titre("ACTIVITÉS"); var g1 = grille();
      acts.forEach(function (x) {
        proxy(g1, q(x[0], sc), true, x[1]);
        if (x[0] === rec) { var b1 = g1.lastChild; if (b1) { b1.classList.add("ga-rec"); var sp = document.createElement("small"); sp.className = "ga-badge"; sp.textContent = "Conseillé"; b1.appendChild(sp); } }
      });
    }
    titre("RÉGLAGES"); var g2 = grille();
    [".dii-auto-btn", ".dii-pause-btn", ".dii-micauto-btn"].forEach(function (s) { proxy(g2, q(s, box), false, null); });
    titre("AIDES"); var g3 = grille();
    ["#aide-fr", "#aide-wo", "#aide-wolof"].forEach(function (s) { proxy(g3, q(s, box), false, null); });
    var th = q(".ga-theme", sc); titre("THÈME"); var g4 = grille(); proxy(g4, th, true, "📚 Changer de thème");
    var kids = sc.children, ac = null;
    for (var i = kids.length - 1; i >= 0; i--) if (kids[i].tagName === "BUTTON" && /Accueil/.test(txt(kids[i]))) { ac = kids[i]; break; }
    if (ac) { ac.classList.add("ga-cache"); proxy(g4, ac, true, "⬅️ Accueil"); }
    var x = document.createElement("button"); x.type = "button"; x.className = "ga-x"; x.textContent = "Fermer"; x.onclick = fermerTiroir; p.appendChild(x);
    document.body.appendChild(ov);
  }



  var G2 = B + " [data-dii-lecon]>.grid.grid-cols-2";
  var css5 =
    S + ".ga-ecoute " + G2.slice(S.length) + "{grid-template-columns:1fr 76px!important}" +
    S + ".ga-ecoute " + G2.slice(S.length) + ">button:first-child{flex-direction:row!important;gap:10px!important;background:linear-gradient(135deg,#F0A34F,#E1693F)!important;border:0!important;color:#1a1208!important}" +
    S + ".ga-ecoute " + G2.slice(S.length) + ">button:first-child .dii-c{font-size:16px!important;font-weight:800!important}" +
    S + ".ga-ecoute " + G2.slice(S.length) + ">button:first-child .dii-i{font-size:24px!important}" +
    S + ".ga-ecoute " + G2.slice(S.length) + ">button:last-child{background:#1E2740!important;border:1px solid #4A5A8C!important;color:#F6F1E7!important}" +
    S + ".ga-ecoute " + G2.slice(S.length) + ">button:last-child .dii-c{display:none!important}";
  if (V3) { var st5 = document.createElement("style"); st5.textContent = css5; document.head.appendChild(st5); }

  /* ---- bouton du dialogue : Démarrer / Arrêter / Réécouter ---- */
  function boutonDialogue() {
    var tb = document.querySelector("[data-practice='dlg-all']"); if (!tb) return;
    var actif = !!document.querySelector("#dlg-fil .dlg-bulle.dlg-actif");
    if (!tb.dataset.dlgInit) {
      tb.dataset.dlgInit = "1";
      tb.addEventListener("click", function (ev) {
        if (tb.dataset.dlgVu === "1" && document.querySelector("#dlg-fil .dlg-bulle.dlg-actif")) {
          ev.stopImmediatePropagation(); ev.preventDefault();
          try { window.stopAllAudio(); } catch (e) {} try { window.dlgSuivre(-1); } catch (e) {}
          try { window.Diisoo.voix.arreter(); } catch (e) {} try { window.speechSynthesis.cancel(); } catch (e) {}
          tb.dataset.dlgVu = "0"; tb.dataset.dlgFini = "1"; majLibelle(tb, "fini");
        }
      }, true);
    }
    if (actif) tb.dataset.dlgVu = "1";
    else if (tb.dataset.dlgVu === "1") { tb.dataset.dlgVu = "0"; tb.dataset.dlgFini = "1"; }
    majLibelle(tb, actif ? "joue" : (tb.dataset.dlgFini === "1" ? "fini" : "debut"));
  }
  function majLibelle(tb, etat) {
    var t = etat === "joue" ? "\u23F9 Arr\u00EAter le dialogue" : etat === "fini" ? "\uD83D\uDD01 R\u00E9\u00E9couter le dialogue" : "\u25B6\uFE0F D\u00E9marrer le dialogue";
    if (tb.textContent !== t) tb.textContent = t;
  }


  function modeEtape(sc) {
    var l = document.querySelector("[data-dii-lecon]"); if (!l) return;
    var k = (l.textContent || "").trim().slice(0, 50);
    if (sc.dataset.gaKey !== k) { sc.dataset.gaKey = k; sc.classList.add("ga-ecoute"); }
  }
  document.addEventListener("click", function (ev) {
    try {
      var b = ev.target && ev.target.closest && ev.target.closest("[data-dii-lecon]>.grid.grid-cols-2>button");
      var sc = document.getElementById("screen-general");
      if (b && sc) sc.classList.remove("ga-ecoute");
    } catch (e) {}
  }, true);

  function ajuster() {
    var sc = document.getElementById("screen-general");
    if (!sc || sc.classList.contains("hidden")) { document.body.classList.remove("ga-on"); fermerTiroir(); return; }
    var box = document.getElementById("general-content"); if (!box || !box.querySelector(".fx-nav") || box.classList.contains("hidden") || box.classList.contains("lvl-hide") || /display:\s*none/.test(box.getAttribute("style") || "")) return;
    try { var jb = document.querySelector("#jdr-zone>button"); if (jb && jb.offsetParent && /Jeu de r/.test(txt(jb)) && !jb.parentNode.dataset.jdrAuto) { jb.parentNode.dataset.jdrAuto = "1"; jb.click(); } } catch (e) {}
    try { boutonDialogue(); } catch (e) {}
    try { modeEtape(sc); } catch (e) {}
    setTimeout(function () { try { activites(sc); } catch (e) {} }, 0);
    entete(sc, box); document.body.classList.add("ga-on"); try { var tp = sc.querySelector(".ga-top"), bk = document.getElementById("dnav-back"); if (tp && bk) { var r = tp.getBoundingClientRect(); if (r.height) bk.style.setProperty("top", Math.max(4, Math.round(r.top + (r.height - 40) / 2)) + "px", "important"); } } catch (e) {}
    var kids = sc.children;
    for (var i = kids.length - 1; i >= 0; i--) if (kids[i].tagName === "BUTTON" && /Accueil/.test(txt(kids[i]))) { kids[i].classList.add("ga-cache"); break; }
    var on = box.querySelector(".fx-sec.on"); sc.classList.toggle("ga-nodlg", !(on && /Dialogue/i.test(txt(on))));
    sc.classList.remove("ga-s");
    if (document.documentElement.scrollHeight > window.innerHeight + 2) sc.classList.add("ga-s");
  }
  setInterval(function () { try { ajuster(); } catch (e) {} }, 500);
  setInterval(function () { try { boutonDialogue(); } catch (e) {} }, 150);

  /* Réglages visibles : Auto, Pause, Micro sur une seule ligne sous les flèches (ils restent aussi dans le menu ⋯). */
  (function () {
    var st = document.createElement("style");
    st.textContent = "#general-content .ga-reg{display:flex!important;gap:6px;width:100%;margin-top:6px}#general-content .ga-reg>button{flex:1;margin:0!important;width:auto!important;min-height:36px!important;padding:0 4px;font-size:12px!important;white-space:nowrap}";
    document.head.appendChild(st);
    setInterval(function () {
      try {
        var nav = document.querySelector("#general-content .fx-nav"); if (!nav) return;
        var bs = [".dii-auto-btn", ".dii-pause-btn", ".dii-micauto-btn"].map(function (q) { return nav.querySelector(q); });
        if (!bs[0] || !bs[1] || !bs[2]) return;
        var row = nav.querySelector(".ga-reg");
        if (!row) { row = document.createElement("div"); row.className = "ga-reg"; nav.appendChild(row); }
        bs.forEach(function (b) { if (b.parentNode !== row) row.appendChild(b); });
      } catch (e) {}
    }, 500);
  })();
})();
