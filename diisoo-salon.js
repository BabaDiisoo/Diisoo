/* diisoo-salon.js : le « salon d'honneur », l'accueil de l'application sur UN SEUL ecran, sans defilement.
 * Salutation, « Ta prochaine leçon », parcours d'Anglais, les 4 parties avec une barre d'avancement (sans nombre de questions).
 * Il masque le reste de l'ancien accueil, mais le bouton d'origine reste en dessous : les actions passent par les fonctions d'origine.
 * Interrupteur : ?salon=0 remet l'ancien accueil. Fichier autonome, aucun fichier existant modifie. */
(function () {
  "use strict";
  if (window.__salon) return; window.__salon = true;
  try { if (new URLSearchParams(location.search).get("salon") === "0") return; } catch (e) {}

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function json(c) { try { return JSON.parse(localStorage.getItem(c) || "null") || {}; } catch (e) { return {}; } }
  function propre(t) { return String(t || "").replace(/^N\d\s*·\s*/, "").replace(/^🏝️\s*/, ""); }
  function txt(id) { var e = $(id); return e ? String(e.textContent || "").replace(/\s+/g, " ").trim() : ""; }
  function appeler(nom) { try { if (typeof window[nom] === "function") window[nom](); } catch (e) {} }

  var st = document.createElement("style");
  st.textContent =
    "body.ds-on #screen-dashboard>*:not(.ds-keep):not(.ds){display:none!important}" +
    "body.ds-on #screen-dashboard{justify-content:flex-start!important;margin:0!important;padding-top:.25rem!important;gap:0!important}" +
    "body.ds-on #screen-dashboard:not(.hidden)>div.ds{order:0!important;margin-top:6px!important;padding:0 0 46px!important;flex:1 1 auto!important;min-height:0!important}" +
    "body.ds-on #screen-dashboard:not(.hidden){flex:1 1 auto!important;min-height:calc(100dvh - 150px)!important}" +
    ".ds{display:flex;flex-direction:column;gap:8px;width:100%;flex:1 1 auto;color:#F6F1E7;text-align:left}" +
    ".ds button{font-family:inherit;margin:0;cursor:pointer}" +
    ".ds-hello{display:flex;align-items:center;justify-content:space-between;gap:8px}" +
    ".ds-hello>div:first-child{min-width:0;flex:1 1 auto}.ds-hello b{display:block;font-size:17px;line-height:1.15;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ds-hello small{display:block;font-size:11px;color:#C9BFA8;font-weight:700;letter-spacing:.02em}" +
    ".ds-pill{display:flex;gap:5px;flex:none}.ds-pill button{position:relative}.ds-pill button::after{content:\"\";position:absolute;left:-4px;right:-4px;top:-9px;bottom:-9px}.ds-pill span,.ds-pill button{min-height:0;font-size:11px;font-weight:700;color:#A69C86;padding:4px 8px;border-radius:999px;border:1px solid #25304F;white-space:nowrap;background:none}" +
    ".ds-pill button.ds-rang{color:#F3A94E;border-color:rgba(243,169,78,.45);background:rgba(243,169,78,.08);font-weight:800}" +
    ".ds-go{display:flex;align-items:center;gap:12px;width:100%;min-height:68px;border:0;border-radius:18px;padding:10px 14px;background:linear-gradient(135deg,#E1693F,#F3A94E);color:#1A0F06;text-align:left}" +
    ".ds-go i{width:42px;height:42px;flex:none;border-radius:999px;background:#0B0F1C;color:#F6F1E7;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:17px}" +
    ".ds-go small{display:block;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;opacity:.8}" +
    ".ds-go b{display:block;font-size:17px;line-height:1.2}.ds-go em{display:block;font-style:normal;font-size:12px;font-weight:700;margin-top:1px}" +
    ".ds-path{display:flex;flex-direction:column;gap:4px}" +
    ".ds-path p{margin:0;display:flex;justify-content:space-between;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#C9BFA8}" +
    ".ds-path p span{color:#F3A94E}" +
    ".ds-en .ds-seg{display:none}.ds-st.ds-wide{grid-column:1/-1}" +
    ".ds-seg{display:flex;gap:3px}.ds-seg i{flex:1;height:7px;border-radius:4px;background:#2A3450}.ds-seg i.f{background:#5FC98F}.ds-seg i.c{background:#F3A94E}" +
    ".ds-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    ".ds-chip{display:flex;align-items:center;gap:8px;min-height:44px;padding:6px 10px;border-radius:13px;border:1px solid #25304F;background:#141A2B;color:#F6F1E7;font-size:12px;font-weight:700;text-align:left;line-height:1.2}" +
    ".ds-chip.vert{border-color:#2F7D55;background:#10261A;color:#7FD9A8}" +
    ".ds-g{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(54px,1fr);gap:8px;flex:1 1 auto}" +
    ".ds-tk-h{margin:0;width:100%;display:flex;justify-content:space-between;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#C9BFA8}.ds-tk-h span{color:#A69C86;font-weight:700;letter-spacing:0;text-transform:none}" +
    ".ds-rev{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:44px;padding:8px 14px;border-radius:13px;border:1px solid #25304F;background:#141A2B;color:#F6F1E7;font-size:14px;font-weight:800}.ds-rev small{font-size:12px;font-weight:700;color:#A69C86}.ds-rev.pret{border-color:#F3A94E;background:#241D0C}.ds-rev.ok{border-color:#2F7D55;background:#10261A}" +
    "body.ds-on:has(#dii-installer) #screen-dashboard:not(.hidden)>div.ds{padding-bottom:92px!important}" +
    ".ds-tk3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}" +
    ".ds-tk{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:54px;padding:5px 3px;border-radius:13px;border:1px solid #25304F;background:#141A2B;color:#F6F1E7;font-size:12px;font-weight:800;line-height:1.15}" +
    ".ds-tk b{font-size:18px;font-weight:400}.ds-tk small{font-size:10px;font-weight:700;color:#A69C86}" +
    ".ds-tk.ok{border-color:#2F7D55;background:#10261A}.ds-tk.pret{border-color:#F3A94E;background:#241D0C}" +
    ".ds-t{display:flex;flex-direction:column;justify-content:center;gap:5px;min-height:62px;padding:8px 10px;border-radius:14px;border:1px solid #25304F;background:#141A2B;color:#F6F1E7;text-align:left}" +
    ".ds-t b{display:flex;align-items:center;gap:6px;font-size:14px;line-height:1.15}.ds-t b u{text-decoration:none;font-size:18px}" +
    "@media (min-height:720px){.ds-t{gap:9px;padding:12px}.ds-t b{flex-direction:column;align-items:flex-start;gap:6px;font-size:15px}.ds-t b u{font-size:30px;line-height:1}.ds-bar{height:6px}.ds-bar>span{height:6px}}" +
    ".ds-t small{display:block;font-size:10.5px;color:#A69C86;line-height:1.2}" +
    ".ds-bar{display:block;height:4px;border-radius:4px;background:#2A3450;overflow:hidden}.ds-bar>span{display:block;height:4px;background:#F3A94E}" +
    ".ds-st{min-height:50px!important;padding:6px 10px!important;gap:5px!important;border-color:#2F7D55;background:#10261A}.ds-st.cur{border-color:#F3A94E;background:#241D0C;box-shadow:0 0 0 1px rgba(243,169,78,.55)}.ds-st.ok{border-color:#2F7D55;background:#123222}.ds-st b{flex-direction:row!important;align-items:center!important;gap:8px!important;font-size:14px!important}.ds-st b u{font-size:17px!important}.ds-st .ds-bar,.ds-st .ds-bar>span{height:4px!important}.ds-st .ds-bar>span{background:#1FB46A}.ds-st.cur .ds-bar>span{background:#F3A94E}" +
    "@media (max-height:700px){.ds-en .ds-path{display:none}.ds-en .ds-g{grid-auto-rows:minmax(44px,1fr)}.ds-en .ds-st{min-height:44px!important;padding:4px 10px!important}.ds-en .ds-all{min-height:42px}}" +
    "@media (max-width:420px){.ds-pill>span:nth-of-type(1){display:none}}" +
    "#ds-panel.ds .ds-t.ds-t4{justify-content:center!important;gap:4px!important;padding:8px 10px!important;min-height:56px!important}" +
    "#ds-panel.ds .ds-t.ds-t4 b{flex-direction:row!important;align-items:center!important;gap:7px!important;font-size:14px!important;white-space:nowrap}" +
    "#ds-panel.ds .ds-t.ds-t4 b u{font-size:20px!important;line-height:1!important;flex-shrink:0}" +
    "#ds-panel.ds .ds-t.ds-t4 .ds-bar.vide{visibility:hidden}" +
    "@media (max-height:620px){#ds-panel.ds .ds-t.ds-t4{min-height:0!important;padding:5px 10px!important;gap:3px!important}#ds-panel.ds .ds-t.ds-t4 .ds-bar.vide{display:none}}" +
    ".ds-all{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;border-radius:14px;border:0;background:#0E8A4A;color:#fff;font-size:15px;font-weight:800;box-shadow:0 2px 0 #086b39}.ds-all .dflag{font-size:20px}" +
    ".ds-t .ds-sub{display:block;margin-top:2px;font-size:11.5px;font-weight:600;line-height:1.25;color:#A69C86;text-align:left}" +
    ".ds-pill .ds-pro{flex:none;min-height:36px;padding:0 12px;border-radius:999px;border:1px solid #F3A94E;background:linear-gradient(135deg,#C2542D,#E1693F);color:#fff;font-size:12.5px;font-weight:800}" +
    ".ds-pill .ds-rang.ds-une{min-height:36px;padding:0 12px;border-radius:999px;font-size:12.5px;white-space:nowrap}" +
    ".ds-g.ds-g-net{flex:0 0 auto!important;grid-auto-rows:118px!important;gap:10px}.ds-g-net .ds-t b{font-size:17px!important}.ds-g-net .ds-t b u{font-size:26px!important}" +
    ".ds-hello b{overflow:visible!important}" +
    "body:has(#screen-dashboard:not(.hidden)) #dii-aide-wolof,body:has(#screen-dashboard:not(.hidden)) #dii-aide-bulle,body:has(#screen-dashboard:not(.hidden)) #dii-lang-dash{display:none!important}" +
    ".ds-duo{display:flex;gap:8px;width:100%}.ds-duo>button{flex:1 1 0;min-width:0;flex-direction:column;align-items:flex-start;justify-content:center;gap:0;padding:6px 12px;white-space:nowrap}" +
    ".ds-fautes{display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:44px;padding:8px 12px;border-radius:13px;border:1px solid #25304F;background:#141A2B;color:#F6F1E7;font-size:14px;font-weight:800}.ds-fautes small{font-size:12px;font-weight:700;color:#A69C86}" +
    ".ds-plus{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:38px;padding:6px 12px;border-radius:12px;border:1px solid #6B5A2A;background:#241D0C;color:#F3C77A;font-size:12px;font-weight:800;text-align:left}" +
    ".ds-plus span{font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;background:rgba(243,199,122,.16);flex-shrink:0}" +
    ".ds-plus b{display:block}.ds-plus small{display:block;margin-top:2px;font-size:10px;font-weight:600;line-height:1.3;color:#CDB783}" +
    ".ds-pack{display:flex;flex-direction:column;align-items:stretch;gap:2px;width:100%;padding:6px 12px;border-radius:12px;border:1px solid #8A4A2B;background:#22140D;text-align:left}"+
    ".ds-pack i,.ds-plus i{display:flex;align-items:center;justify-content:space-between;gap:8px;font-style:normal}"+
    ".ds-pack b{font-size:11.5px;font-weight:800;color:#F6F1E7;line-height:1.25}.ds-pack small{display:block;font-size:10.5px;font-weight:600;line-height:1.3;color:#C9A48F}"+
    ".ds-pack u{text-decoration:none;flex-shrink:0;font-size:10.5px;font-weight:800;padding:3px 9px;border-radius:999px;background:#E1693F;color:#fff}"+
    ".ds-plus{flex-direction:column;align-items:stretch;gap:2px}.ds-plus,.ds-pack{flex:none;min-height:0}@media (max-height:699px){.ds-pack{padding:4px 12px}.ds-pack small{display:none}#ds-panel:has(.ds-pack) .ds-t{min-height:44px!important;padding:4px 10px!important}}"+
    "#ds-panel:has(.ds-pack) .ds-t{padding:7px 12px!important;gap:4px!important}#ds-panel:has(.ds-pack) .ds-t b{gap:3px!important}#ds-panel:has(.ds-pack) .ds-t b u{font-size:24px!important}"+
    "body.dii-wa-on #ds-panel .ds-foot{margin-left:58px!important;max-width:calc(100% - 70px)!important}" +
    "@media (max-height:899px){body:has(#dii-installer) #ds-panel .ds-foot{max-width:calc(100% - 132px)!important}}" +
    "@media (max-height:699px){body:has(#dii-installer) #ds-panel .ds-plus small{display:none}body:has(#dii-installer) #ds-panel .ds-foot{max-width:calc(100% - 132px)!important}#dii-installer{padding:9px 14px!important;font-size:14px!important;bottom:calc(10px + env(safe-area-inset-bottom))!important}}" +
    ".ds-foot a{color:#F0906B;text-decoration:underline}" +
    ".ds-foot{margin:0;align-self:flex-start;width:fit-content;max-width:100%;text-align:left;font-size:10.5px;font-weight:700;color:#8C8064}";
  document.head.appendChild(st);

  /* ---------- Les etapes du parcours d'Anglais ---------- */
  function vusFn() {
    var s = {}; try { s = getWordStats() || {}; } catch (e) {}
    var r = json("diisoo_srs");
    return function (cle) { return !!(s[cle] || r[cle]); };
  }
  function enAnglais() { return document.documentElement.getAttribute("data-lang") === "en"; }
  /* Interface en anglais : la personne apprend le WOLOF (parcours Wolof, 3 niveaux par tiers de la liste) */
  function etapesWolof() {
    try {
      var n = WOLOF_THEMES.length, tiers = Math.ceil(n / 3);
      return WOLOF_THEMES.map(function (t, i) {
        return { id: t.id, i: i, niv: Math.min(3, Math.floor(i / tiers) + 1), titre: propre(t.title), cles: LEXICON.filter(function (w) { return w.cat === t.id; }).map(function (w) { return "wo:" + w.en; }) };
      });
    } catch (e) { return []; }
  }
  function etapes() {
    if (enAnglais()) return etapesWolof();
    try {
      return GENERAL_THEMES.map(function (t, i) {
        var m = /N([123])\b/.exec(t.title);
        return { id: t.id, i: i, niv: m ? +m[1] : 1, titre: propre(t.title), cles: (t.vocab || []).map(function (w) { return "gen:" + t.id + ":" + w.en; }) };
      });
    } catch (e) { return []; }
  }
  function part(t, vu) { return t.cles.length ? t.cles.filter(vu).length / t.cles.length : 0; }
  function nivMax() { try { return tierState()[enAnglais() ? "wolof" : "general"].unlocked || 1; } catch (e) { return 1; } }

  /* Avancement d'une partie, de 0 a 1 : mots deja travailles / mots de la partie */
  function avanceGlobal(prefixe, total) {
    var s = {}; try { s = getWordStats() || {}; } catch (e) {}
    var r = json("diisoo_srs"), n = 0;
    Object.keys(s).forEach(function (k) { if (k.indexOf(prefixe) === 0) n++; });
    Object.keys(r).forEach(function (k) { if (k.indexOf(prefixe) === 0 && !s[k]) n++; });
    return total > 0 ? Math.min(1, n / total) : 0;
  }
  function totalWolof() { try { return LEXICON.filter(function (w) { return WOLOF_THEMES.some(function (t) { return t.id === w.cat; }); }).length; } catch (e) { return 0; } }
  function totalBiz() {
    try { var n = 0; Object.keys(CHINA_TRADE_WOLOF).forEach(function (k) { n += (CHINA_TRADE_WOLOF[k].vocab || []).length; }); return n; } catch (e) { return 0; }
  }

  /* ---------- Les actions : toujours par les boutons et les fonctions d'origine ---------- */
  function lancerAnglais(t) {
    var k = enAnglais() ? "wolof" : "general";
    appeler(k === "wolof" ? "openWolofModule" : "openGeneralModule");
    setTimeout(function () {
      try {
        var p = $("lvl-" + k), b = p && p.querySelectorAll(".lvl-btn")[t.niv - 1]; if (b) b.click();
        var box = $(k + "-tabs"), tab = box && box.children[t.i]; if (tab) tab.click();
      } catch (e) {}
      setTimeout(function () { try { window.DiisooSeance.demarrer(k, 0, true); } catch (e) {} }, 350);
    }, 120);
  }

  var derniere = "";
  function dessiner() {
    var dash = $("screen-dashboard");
    if (!dash || dash.classList.contains("hidden")) { document.body.classList.remove("ds-on"); return; }
    var liste = etapes(); if (!liste.length) { document.body.classList.remove("ds-on"); return; }

    var profil = json("diisoo_profile"), prenom = String(profil.first_name || "").trim() || "Ami";
    var EN = enAnglais(), vu = vusFn(), max = Math.max(1, nivMax());
    /* Les etapes de son niveau : le premier niveau pas encore fini, dans la limite de ce qui est ouvert */
    var niv = 1;
    for (var n = 1; n <= max; n++) { niv = n; if (liste.filter(function (t) { return t.niv === n; }).some(function (t) { return part(t, vu) < 1; })) break; }
    var ici = liste.filter(function (t) { return t.niv === niv; }); if (!ici.length) { ici = liste; niv = 1; }
    var suite = ici.filter(function (t) { var a = part(t, vu); return a > 0 && a < 1; })[0] || ici.filter(function (t) { return part(t, vu) === 0; })[0] || ici[0];
    var rang = ici.indexOf(suite) + 1;
    var debut = ici.every(function (t) { return part(t, vu) === 0; });
    var fait = ici.filter(function (t) { return part(t, vu) >= 1; }).length;

    var seg = ici.map(function (t) { var a = part(t, vu); return '<i class="' + (a >= 1 ? "f" : t === suite ? "c" : "") + '"></i>'; }).join("");
    var nomNiv = (EN ? ["Beginner", "Intermediate", "Advanced"] : ["Débutant", "Intermédiaire", "Avancé"])[niv - 1] || (EN ? "Beginner" : "Débutant");
    var serie = txt("streak-counter") || "🔥 1 jour", niveau = txt("xp-label");
    var avant = new Date() < new Date("2027-01-01T00:00:00");
    var gr = EN
      ? (avant ? ["⭐ Free until 1 January 2027", "After that, the basic lessons stay free forever. Diisoo Pro stays paid."] : ["⭐ Basic lessons are free forever", "Diisoo Pro stays paid."])
      : (avant ? ["⭐ Gratuit jusqu'au 1er janvier 2027", "Après cette date, les leçons de base restent gratuites pour toujours. Diisoo Pro reste payant."] : ["⭐ Leçons de base gratuites pour toujours", "Diisoo Pro reste payant."]);
    var pe = function (v) { return Math.round(v * 100); };
    var aEn = fait / Math.max(1, liste.length) , aWo = avanceGlobal("wo:", totalWolof()), aBz = avanceGlobal("biz:", totalBiz());
    aEn = avanceGlobal("gen:", EN ? 0 : liste.reduce(function (s, t) { return s + t.cles.length; }, 0));
    if (EN) aWo = avanceGlobal("wo:", liste.reduce(function (s, t) { return s + t.cles.length; }, 0));

    /* Classement de la semaine : meme bouton que l'ancien accueil (ouvre le Top 10) */
    var rangTxt = "🏆";
    try { var lg = window.DiisooLigue && DiisooLigue.etat && DiisooLigue.etat(); if (lg && (lg.actifs | 0) >= 3 && lg.mon_rang) rangTxt += " " + lg.mon_rang + (lg.mon_rang === 1 ? (EN ? "st" : "er") : (EN ? (lg.mon_rang === 2 ? "nd" : lg.mon_rang === 3 ? "rd" : "th") : "e")); } catch (e) {}
    /* Les 3 petites taches du jour : les boutons d'origine (#dii-auj) restent la source, on les reflete et on les clique */
    var noms = EN ? ["Review", "Question", "Quest"] : ["Révision", "Question", "Quête"], tk = "", nbTk = 0;
    try {
      var bs = $("dii-auj") ? $("dii-auj").querySelectorAll("button") : [];
      for (var q = 0; q < Math.min(1, bs.length); q++) {
        if (bs[q].hidden) continue;
        var ic = bs[q].querySelector("b"), sm = bs[q].querySelector("small");
        var fait2 = /ok/.test(bs[q].className), pret = /pret/.test(bs[q].className);
        tk += '<button type="button" class="ds-rev ' + (fait2 ? "ok" : pret ? "pret" : "") + '" data-a="tk' + q + '"><span>' + esc(ic ? ic.textContent : "") + ' ' + noms[q] + '</span><small>' + esc(sm ? sm.textContent : "") + '</small></button>';
        nbTk++;
      }
    } catch (e) {}
    var T = EN
      ? { hello: "Hello", debut: "To begin", suite: "Your next lesson", nom: "Wolof", etape: "Lesson ", sur: " / ", chemin: "Your Wolof path", etapes: " lessons", rev: "Review my words", dis: "Tell me what you want to study", wo: "Wolof", tous: "All Wolof lessons", foot: '© Diisoo - ABC-GLOBAL, Thiès, Senegal · <a href="/about">About</a>' }
      : { hello: "Bonjour", debut: "Pour commencer", suite: "Ta prochaine leçon", nom: "Anglais", etape: "Leçon ", sur: " / ", chemin: "Ton parcours Anglais", etapes: " leçons", rev: "Réviser mes mots", dis: "Dis-moi ce que tu veux étudier", wo: "Wolof ↔ Anglais", tous: "", foot: '© Diisoo - ABC-GLOBAL, Thiès, Sénégal · <a href="/a-propos">À propos</a>' };
    var autres = ici.filter(function (t) { return t !== suite; });
    var tuiles = EN
      ? autres.map(function (t, k) { var av = part(t, vu); return '<button type="button" class="ds-t ds-st' + (av >= 1 ? " ok" : "") + (autres.length % 2 === 1 && k === autres.length - 1 ? " ds-wide" : "") + '" data-a="etape" data-id="' + esc(t.id) + '"><b><u>' + (av >= 1 ? "✅" : String(ici.indexOf(t) + 1)) + '</u>' + esc(t.titre) + '</b><span class="ds-bar"><span style="width:' + pe(av) + '%"></span></span></button>'; }).join("") +
        '<button type="button" class="ds-all" data-a="wo">🇸🇳 ' + T.tous + ' ›</button>'
      : '<button type="button" class="ds-t ds-t4" data-a="bz"><b><u>💼</u>Business</b><small class="ds-sub">' + nbSecteurs() + ' métiers et secteurs</small><span class="ds-bar"><span style="width:' + pe(aBz) + '%"></span></span></button>' +
        '<button type="button" class="ds-t ds-t4" data-a="ex"><b><u>✈️</u>Examens</b><small class="ds-sub">BFEM, Bac, IELTS, TOEFL…</small><span class="ds-bar vide"></span></button>' +
        '<button type="button" class="ds-t ds-t4" data-a="en"><b><u>📚</u>Anglais</b><small class="ds-sub">Leçons du débutant à l\'avancé</small><span class="ds-bar"><span style="width:' + pe(aEn) + '%"></span></span></button>' +
        '<button type="button" class="ds-t ds-t4" data-a="wo"><b><u>🇸🇳</u>' + T.wo + '</b><small class="ds-sub">Mots et phrases du quotidien</small><span class="ds-bar"><span style="width:' + pe(aWo) + '%"></span></span></button>';
    /* Rangement du 19 déc. 2026 : une seule entrée Diisoo Pro (la carte « Gratuit jusqu'au » est fondue dans la carte Pro) et une seule entrée « Mes fautes » */
    var fautesBtn = (!EN && window.DiisooExamensSenegal && window.DiisooExamensSenegal.ouvrirFautes) ? '<button type="button" class="ds-fautes" data-a="fautes"><span>📝 Mes fautes</span><small>' + esc(nbFautes()) + '</small></button>' : "";
    var pack = "";
    try {
      var ac = (typeof lireAcces === "function" && lireAcces()) || {};
      if (!ac.premium) pack = EN
        ? (window.innerHeight < 700 ? "" : '<button type="button" class="ds-pack ds-plus" data-a="pack"><i><b>🧰 Diisoo Pro - from 2 500 F, all included</b><u>See the offer</u></i><small>' + esc(gr[0].replace("⭐ ", "") + ". " + gr[1]) + '</small></button>')
        : '<button type="button" class="ds-pack ds-plus" data-a="pack"><i><b>🧰 Diisoo Pro - dès 2 500 F, tout compris</b><u>Voir l\'offre</u></i><small>' + esc(gr[0].replace("⭐ ", "") + ". " + gr[1]) + '</small></button>';
    } catch (e) {}
    var html;
    if (!EN) {
      /* Accueil épuré (20 déc. 2026, validé par Babacar) : une ligne de salut, une pastille série + classement, un badge Pro,
         la leçon, les 4 tuiles. Révision : écran Anglais. Mes fautes : bouton rond IA Diisoo. FR/EN, À propos, aide vocale : menu ☰. */
      var badgePro = pack ? '<button type="button" class="ds-pro" data-a="pack" aria-label="Diisoo Pro, voir l\'offre">⭐ Pro</button>' : "";
      html =
        '<div class="ds-hello"><div><b>' + T.hello + ' ' + esc(prenom) + ' 👋</b></div>' +
        '<div class="ds-pill">' + badgePro + '<button type="button" class="ds-rang ds-une" data-a="rang" aria-label="Ma série et le classement de la semaine">🔥 ' + esc((String(serie).match(/\d+/) || ["0"])[0]) + ' · ' + rangTxt + '</button></div></div>' +
        '<button type="button" class="ds-go" data-a="suite"><i>▶</i><span><small>' + (debut && fait === 0 ? T.debut : T.suite) + '</small><b>' + esc(suite.titre) + '</b><em>' + T.nom + ' · ' + T.etape + rang + T.sur + ici.length + ' · ' + esc(nomNiv) + '</em></span></button>' +
        '<div class="ds-g ds-g-net">' + tuiles.replace(/<small class="ds-sub">[^<]*<\/small>/g, "") + '</div>';
    } else html =
      '<div class="ds-hello"><div><small>Dalal ak jàmm</small><b>' + T.hello + ' ' + esc(prenom) + ' 👋</b></div>' +
      '<div class="ds-pill"><button type="button" class="ds-rang" data-a="rang" aria-label="' + (EN ? "Weekly ranking" : "Classement de la semaine") + '">' + rangTxt + '</button><button type="button" class="ds-serie" data-a="serie" aria-label="' + (EN ? "What is my streak?" : "C'est quoi ma série ?") + '">' + esc(serie) + '</button>' + (niveau ? '<span>' + esc(niveau) + '</span>' : "") + '</div></div>' +
      '<button type="button" class="ds-go" data-a="suite"><i>▶</i><span><small>' + (debut && fait === 0 ? T.debut : T.suite) + '</small><b>' + esc(suite.titre) + '</b><em>' + T.nom + ' · ' + T.etape + rang + T.sur + ici.length + ' · ' + esc(nomNiv) + '</em></span></button>' +
      '<div class="ds-path"><p>' + T.chemin + ' <span>' + fait + ' / ' + ici.length + T.etapes + '</span></p><div class="ds-seg">' + seg + '</div></div>' +
      '<div class="ds-g">' + tuiles + '</div>' +
      (fautesBtn ? '<div class="ds-duo">' + (nbTk ? tk : "") + fautesBtn + '</div>' : (nbTk ? tk : "")) +
      (pack || '<button type="button" class="ds-plus" data-a="plus"><i><b>' + esc(gr[0]) + '</b><span>Diisoo Pro</span></i><small>' + esc(gr[1]) + '</small></button>') +
      '<p class="ds-foot">' + T.foot + '</p>';

    var wa = $("wa-capture"); if (wa) wa.classList.toggle("ds-keep", !wa.classList.contains("hidden"));
    var tete = dash.firstElementChild; if (tete) tete.classList.add("ds-keep");

    var p = $("ds-panel");
    if (!p) { p = document.createElement("div"); p.id = "ds-panel"; p.className = "ds"; dash.appendChild(p); }
    if (derniere !== html || !p.firstChild) { p.innerHTML = html; derniere = html; }
    p.classList.toggle("ds-en", !!EN);
    p.dataset.suite = suite.id;
    document.body.classList.add("ds-on");
  }

  /* 20 déc. 2026 : « Dis-moi ce que tu veux étudier » quitte l'accueil et passe dans le menu ☰ */
  function disDansMenu() {
    try {
      var m = $("burger-menu"); if (!m || $("ds-menu-dis")) return;
      var ref = m.querySelector("button,a"); if (!ref) return;
      var b = document.createElement("button"); b.type = "button"; b.id = "ds-menu-dis"; b.setAttribute("role", "menuitem");
      b.className = ref.className; b.textContent = "🎙️ Dis-moi ce que tu veux étudier";
      b.onclick = function () { try { toggleBurgerMenu(); } catch (e) {} var d = $("dg-open"); if (d) d.click(); };
      ref.parentNode.insertBefore(b, ref);
    } catch (e) {}
  }
  /* remplacé par diisoo-menu.js (menu professionnel, 20 déc. 2026) : setTimeout(disDansMenu, 1500); setTimeout(disDansMenu, 5000); */

  /* 20 déc. 2026 : la langue, l'aide vocale en wolof et « À propos » passent dans le menu ☰ (l'accueil n'en montre plus) */
  function autresDansMenu() {
    try {
      var m = $("burger-menu"); if (!m || $("ds-menu-langue")) return;
      var ref = m.querySelector("button,a"); if (!ref) return;
      var mk = function (id, txt, fn) { var b = document.createElement("button"); b.type = "button"; b.id = id; b.setAttribute("role", "menuitem"); b.className = ref.className; b.textContent = txt; b.onclick = function () { try { toggleBurgerMenu(); } catch (e) {} fn(); }; return b; };
      var en = enAnglais();
      var lg = mk("ds-menu-langue", en ? "🌐 Language: Français" : "🌐 Langue : English", function () {
        var g = $("dii-lang-dash"); var cible = g && [].filter.call(g.querySelectorAll("button"), function (x) { return x.textContent.trim() === (en ? "FR" : "EN"); })[0];
        if (cible) cible.click();
      });
      var aide = mk("ds-menu-aide", "🔊 Aide vocale en wolof", function () { var a = $("dii-aide-wolof"); if (a) a.click(); });
      var ap = document.createElement("a"); ap.id = "ds-menu-apropos"; ap.setAttribute("role", "menuitem"); ap.className = ref.className; ap.href = en ? "/about" : "/a-propos"; ap.textContent = en ? "ℹ️ About Diisoo" : "ℹ️ À propos de Diisoo";
      ref.parentNode.insertBefore(lg, ref); ref.parentNode.insertBefore(aide, ref);
      m.appendChild(ap);
    } catch (e) {}
  }
  /* remplacé par diisoo-menu.js (menu professionnel, 20 déc. 2026) : setTimeout(autresDansMenu, 1500); setTimeout(autresDansMenu, 5000); */

  function nbSecteurs() {
    try { return Object.keys(BUSINESS_SECTORS).filter(function (k) { return CHINA_TRADE_WOLOF[k] && CHINA_TRADE_WOLOF[k].vocab.length; }).length; } catch (e) { return ""; }
  }
  function nbFautes() {
    try { var X = window.DiisooExamensSenegal, n = X.nbFautes ? X.nbFautes() : X.fautes().length; return n ? n + " à revoir" : "Aucune"; } catch (e) { return ""; } /* 25 déc. : compte aussi les fautes d'IA et des leçons */
  }

  function aideSerie() {
    var gel = /\u2744/.test(txt("streak-counter")), en = enAnglais(), ex = $("ds-aide");
    if (ex) ex.remove();
    var T = en
      ? ["\uD83D\uDD25 Your streak", "Every day you come to Diisoo, your streak grows by one day.", gel ? "\u2744\uFE0F Your grace day is ready: if you miss one day, it saves your streak. It comes back 7 days after it was used." : "Your grace day was used. It comes back 7 days later.", "OK"]
      : ["\uD83D\uDD25 Ta série", "Chaque jour où tu viens sur Diisoo, ta série grandit d'un jour.", gel ? "\u2744\uFE0F Ton jour de grâce est prêt : si tu rates un jour, il sauve ta série. Il revient 7 jours après avoir servi." : "Ton jour de grâce a servi. Il revient 7 jours après.", "OK"];
    var d = document.createElement("div"); d.id = "ds-aide"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.style.cssText = "position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147482000;display:flex;align-items:flex-end;justify-content:center;background:rgba(5,8,16,.72);padding:0 12px calc(12px + env(safe-area-inset-bottom))";
    d.innerHTML = '<div style="width:100%;max-width:420px;background:#141A2B;border:1px solid #25304F;border-radius:18px;padding:18px 16px;color:#F6F1E7;text-align:left">' +
      '<b style="display:block;font-size:17px;margin-bottom:10px">' + T[0] + '</b>' +
      '<p style="margin:0 0 8px;font-size:14px;line-height:1.45">' + T[1] + '</p>' +
      '<p style="margin:0 0 14px;font-size:14px;line-height:1.45;color:#C9BFA8">' + T[2] + '</p>' +
      '<button type="button" id="ds-aide-ok" style="width:100%;min-height:46px;border:0;border-radius:14px;background:#F3A94E;color:#1A1204;font-size:15px;font-weight:800">' + T[3] + '</button></div>';
    document.body.appendChild(d);
    d.addEventListener("click", function (e) { if (e.target === d || e.target.id === "ds-aide-ok") d.remove(); });
    try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", "serie_aide", gel ? "gel" : "sans_gel"); } catch (e) {}
  }

  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("#ds-panel [data-a]") : null; if (!b) return;
    var a = b.getAttribute("data-a");
    if (a === "suite") { var t = etapes().filter(function (x) { return x.id === $("ds-panel").dataset.suite; })[0]; if (t) lancerAnglais(t); }
    else if (a === "etape") { var id = b.getAttribute("data-id"), e2 = etapes().filter(function (x) { return x.id === id; })[0]; if (e2) lancerAnglais(e2); }
    else if (a === "rev") appeler("openRevision");
    else if (a === "dis") { var d = $("dg-open"); if (d) d.click(); }
    else if (a === "en") appeler("openGeneralModule");
    else if (a === "wo") appeler("openWolofModule");
    else if (a === "bz") appeler("openBusinessModule");
    else if (a === "ex") appeler("startTestSimulation");
    else if (a === "plus") appeler("openPremium");
    else if (a === "fautes") { try { window.DiisooExamensSenegal.ouvrirFautes(); } catch (e) {} }
    else if (a === "pack") { appeler("openPremium"); setTimeout(function () { try { var h = Array.prototype.filter.call(document.querySelectorAll("#screen-premium *"), function (e) { return !e.children.length && /Diisoo Pro/.test(e.textContent); })[0]; if (h) h.scrollIntoView({ block: "center" }); } catch (e) {} }, 450); }
    else if (a === "serie") aideSerie();
    else if (a === "rang") { try { window.DiisooLigue.ouvrir(); } catch (e) {} }
    else if (/^tk[0-2]$/.test(a)) { try { var o = $("dii-auj").querySelectorAll("button")[+a.slice(2)]; if (o) o.click(); } catch (e) {} }
  });

  setInterval(function () { try { dessiner(); } catch (e) {} }, 900);
  setTimeout(function () { try { dessiner(); } catch (e) {} }, 400);
})();
