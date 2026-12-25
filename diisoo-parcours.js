/* diisoo-parcours.js v1 : un seul écran pour Anglais, Anglais Wolof et Business.
 * Niveaux, bouton « Continuer ma leçon », tous les thèmes visibles avec leur barre de progression.
 * Aucun nombre de mots ou de questions n'est montré. L'ancien menu reste dans la page (caché) : ce fichier le pilote.
 * Interrupteur : ?parcours=0 */
(function () {
  "use strict";
  if (window.__diisooParcours) return; window.__diisooParcours = true;
  try { if (new URLSearchParams(location.search).get("parcours") === "0") return; } catch (e) {}

  var NOMS = ["Débutant", "Intermédiaire", "Avancé"];
  var CODES = ["debutant", "intermediaire", "avance"];
  var TITRES = { general: "Anglais", wolof: "Wolof ↔ Anglais", business: "Business" };
  var vue = { general: 0, wolof: 0, business: 0 };
  var ORDRE_BIZ = ["colobane", "sandaga", "electronique", "agriculture", "chine", "bazar",
    "biz_peche", "biz_btp", "biz_coiffure", "biz_fonds",
    "tour_hotel", "tour_resto", "tour_transport", "tour_guide", "tour_artisanat", "tour_agence", "tour_plage"];
  var GROUPES_BIZ = [["Commerce et logistique", "🛒"], ["Métiers et entreprise", "🛠️"], ["Tourisme", "🏝️"]];
  var grpBiz = "", outilsBiz = false;

  var st = document.createElement("style");
  st.textContent =
    "body.dp-general #screen-general>*:not(.dp),body.dp-wolof #screen-wolof>*:not(.dp),body.dp-business #screen-business>*:not(.dp){display:none!important}" +
    "body.dp-general [role=main],body.dp-wolof [role=main],body.dp-business [role=main]{justify-content:flex-start!important;padding-top:60px!important;min-height:0!important}" +
    "body.dp-general #screen-general,body.dp-wolof #screen-wolof,body.dp-business #screen-business{justify-content:flex-start!important;margin:0!important;padding-top:0!important;min-height:0!important}" +
    ".dp{display:flex;flex-direction:column;gap:7px;width:100%;text-align:left;color:#F6F1E7}" +
    ".dp h2{margin:0;text-align:center;font-size:20px;font-weight:800}" +
    ".dp h3{margin:4px 0 0;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#C9BFA8}" +
    ".dp button{font-family:inherit;margin:0;cursor:pointer}" +
    ".dp-niv{display:flex;gap:6px}" +
    ".dp-niv>button{flex:1;min-width:0;min-height:44px;border-radius:12px;border:1px solid #25304F;background:#141A2B;color:#C9BFA8;font-size:11px;font-weight:700;padding:4px 1px;white-space:nowrap}" +
    ".dp-niv>button.on{background:#F6F1E7;border-color:#F6F1E7;color:#0B0F1C;font-weight:800}" +
    ".dp-aide{margin:0;text-align:center;font-size:11px;color:#A69C86}" +
    ".dp-go{display:flex;align-items:center;gap:12px;width:100%;border:0;border-radius:18px;padding:12px 14px;background:#F3A94E;color:#1A0F06;text-align:left}" +
    ".dp-go i{width:44px;height:44px;flex:none;border-radius:999px;background:#0B0F1C;color:#F6F1E7;display:flex;align-items:center;justify-content:center;font-style:normal}" +
    ".dp-go b{display:block;font-size:17px}.dp-go small{display:block;font-size:12.5px;font-weight:700}" +
    ".dp-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}" +
    ".dp-g.serre{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}" +
    ".dp-t{display:flex;flex-direction:column;justify-content:center;gap:4px;min-height:54px;padding:6px 9px;border-radius:13px;border:1px solid #25304F;background:#141A2B;color:#F6F1E7;text-align:left;font-size:13px;font-weight:700;line-height:1.15;overflow-wrap:anywhere}" +
    ".dp-g.serre .dp-t{min-height:48px;font-size:11px;padding:4px 6px}" +
    /* 22 déc. : petits téléphones, tout l'écran Anglais et Wolof sans défiler */
    ".dp-outils{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.dp-outils>button{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px!important;padding:4px!important;font-size:12px!important;line-height:1.15;text-align:center;border-radius:13px}.dp-outils small{font-size:10.5px!important}" +
    "@media (max-height:719px){.dp{gap:5px}.dp-go{padding:8px 12px}.dp-general .dp-g:not(.serre){grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.dp-general .dp-t{min-height:50px;font-size:11.5px;padding:4px 7px}.dp h3{margin-top:2px;margin-bottom:0}.dp-lock{min-height:44px;padding:6px 12px}.dp-lock small{display:none}}" +
    "@media (min-height:720px){.dp-g:not(.serre){gap:9px}.dp-g:not(.serre) .dp-t{min-height:clamp(54px,8.6vh,86px);font-size:14px}}" +
    ".dp-t.fini{border-color:#2F7D55;background:#10261A}.dp-t.cours{border:2px solid #F3A94E}" +
    ".dp-t em{font-style:normal;font-size:10.5px;font-weight:800;color:#F3A94E}.dp-t.fini em{color:#7FD9A8}.dp-t em.dp-av{color:#7C8AA8;font-weight:700}.dp-t em.dp-re{color:#C9B27A}" +
    ".dp-bar{display:block;height:4px;border-radius:4px;background:#2A3450;overflow:hidden}.dp-bar>span{display:block;height:4px;background:#F3A94E}.dp-t.fini .dp-bar>span{background:#5FC98F}" +
    ".dp-lock{width:100%;min-height:56px;text-align:left;border-radius:14px;border:1px dashed #3A456B;background:#0F1526;color:#A69C86;padding:10px 12px;display:flex;flex-direction:column;gap:2px}" +
    ".dp-lock b{font-size:13px;color:#C9BFA8}" +
    ".dp-lock small{font-size:11.5px;line-height:1.3;color:#8C8064}" +
    ".dp-g.dp-grp{grid-template-columns:1fr}.dp-g.dp-grp .dp-t{flex-direction:row;align-items:center;justify-content:space-between;min-height:58px;font-size:15px;padding:8px 14px}.dp-grp .dp-t em{font-size:12px;white-space:nowrap;margin-left:8px}" +
    ".dp-rev{display:flex;align-items:center;justify-content:space-between;width:100%;min-height:46px;padding:0 14px;border-radius:13px;border:1px solid #25304F;background:#141A2B;color:#F6F1E7;font-size:14px;font-weight:800}.dp-rev small{color:#A69C86;font-size:12px;font-weight:700}" +
        /* 20 déc. 2026 (Babacar : « pas de bouton de retour dans les pages ») : un vrai « ← Retour » en haut à gauche, comme dans les autres sous-pages */
        ".dp-back{position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);left:12px;z-index:999;display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:9px 16px;border-radius:999px;border:1px solid #2A3454;background:#141A2B;color:#F4EFE6;font-size:15px;font-weight:800;box-shadow:0 4px 14px rgba(0,0,0,.35)}" +
    ".dp-home{align-self:flex-start;display:inline-flex;align-items:center;min-height:44px;padding:9px 16px;border-radius:999px;border:1px solid #2A3454;background:#141A2B;color:#F4EFE6;font-size:14px;font-weight:700;margin:0 0 2px!important}" +
    ".dp-sous{background:#0B1A12;font-weight:700}" +
    ".dp-plus{width:100%;min-height:44px;border-radius:13px;border:1px solid #3FAE74;background:#10251A;color:#7FD9A8;font-size:13px;font-weight:800}" +
    /* Compteurs « 3 / 18 » des cartes : remplacés par une barre, sans nombre */
    ".wo-row>span.dp-jauge,.bz-row>span.dp-jauge,.ga-row>span.dp-jauge,.fx-rowlab.dp-jauge{color:transparent!important;font-size:0!important;align-self:center;height:5px;min-width:60px;border-radius:5px;background:linear-gradient(90deg,#F3A94E var(--dp),#2A3450 var(--dp))!important}";
  document.head.appendChild(st);

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function propre(t) { return String(t || "").replace(/^N\d\s*·\s*/, "").replace(/^🏝️\s*/, ""); }
  function ouvertJusqua(k) { try { return tierState()[k].unlocked || 1; } catch (e) { return 1; } }
  function lireJson(c) { try { return JSON.parse(localStorage.getItem(c) || "null") || {}; } catch (e) { return {}; } }
  function mots() {
    var s = {}; try { s = getWordStats() || {}; } catch (e) {}
    var r = lireJson("diisoo_srs");
    /* 25 déc. 2026 : les mots écoutés sans micro (diisoo_vus, écrit par la séance) comptent aussi pour la barre du thème.
       Avant, une leçon faite sans parler laissait le thème à « Prochain ». ?progfix=0 coupe sur ce téléphone. */
    var v = {}; try { var mpf = /[?&]progfix=([01])/.exec(location.search); if (mpf) localStorage.setItem("diisoo_progfix", mpf[1]); if ((localStorage.getItem("diisoo_progfix") || "1") === "1") v = lireJson("diisoo_vus"); } catch (e) {}
    return function (cle) { return !!(s[cle] || r[cle] || v[cle]); };
  }

  /* ---------- Les thèmes d'une partie, avec leur niveau, leur groupe et leurs mots ---------- */
  function groupeGeneral(id, niv) {
    if (/^(tour-|travel$|hotel$)/.test(id)) return "Voyage et tourisme";
    if (/^(work|school|freelance)$/.test(id)) return "Travail et études";
    if (/^(banking|phone|admin|bills|diaspora)$/.test(id)) return "Services et démarches";
    return niv === 1 ? "Moi et les miens" : niv === 2 ? "La vie courante" : "Travail et projets";
  }
  function themes(k) {
    try {
      if (k === "general") {
        return GENERAL_THEMES.map(function (t, i) {
          var m = /N([123])\b/.exec(t.title), niv = m ? +m[1] : 1;
          return { id: t.id, i: i, niv: niv, titre: propre(t.title), groupe: groupeGeneral(t.id, niv), cles: (t.vocab || []).map(function (w) { return "gen:" + t.id + ":" + w.en; }) };
        });
      }
      if (k === "wolof") {
        var n = WOLOF_THEMES.length, parts = ["Les premiers échanges", "La vie de tous les jours", "Travail et démarches"];
        return WOLOF_THEMES.map(function (t, i) {
          var niv = Math.min(3, Math.floor(i / Math.ceil(n / 3)) + 1);
          return { id: t.id, i: i, niv: niv, titre: propre(t.title), groupe: parts[niv - 1], cles: LEXICON.filter(function (w) { return w.cat === t.id; }).map(function (w) { return "wo:" + w.en; }) };
        });
      }
      /* Ordre décidé avec Babacar (20 déc. 2026) : du plus utile au moins utile pour le Sénégal. Commerce d'abord, puis métiers, puis tourisme. */
      var ordre = ORDRE_BIZ, rang = function (x) { var i = ordre.indexOf(x); return i < 0 ? 99 : i; };
      var out = [];
      Object.keys(BUSINESS_SECTORS).filter(function (x) { return CHINA_TRADE_WOLOF[x] && CHINA_TRADE_WOLOF[x].vocab.length; })
        .sort(function (a, b) { return rang(a) - rang(b); })
        .forEach(function (x) {
          [1, 2, 3].forEach(function (niv) {
            var v = CHINA_TRADE_WOLOF[x].vocab.filter(function (w) { return w.niveau === CODES[niv - 1]; });
            if (v.length) out.push({ id: x, niv: niv, titre: BUSINESS_SECTORS[x].titre, icone: BUSINESS_SECTORS[x].icon, groupe: /^tour_/.test(x) ? "Tourisme" : /^biz_/.test(x) ? "Métiers et entreprise" : "Commerce et logistique", cles: v.map(function (w) { return "biz:" + x + ":" + w.en; }) });
          });
        });
      return out;
    } catch (e) { return []; }
  }
  function avance(t, vu) {
    if (!t.cles.length) return 0;
    return t.cles.filter(vu).length / t.cles.length;
  }

  /* Le thème de « Continuer » : le dernier travaillé s'il n'est pas fini, sinon le premier à faire */
  function choisirSuite(k, liste, niv, vu) {
    var ici = liste.filter(function (t) { return t.niv === niv; });
    var type = k === "general" ? "gen" : k === "wolof" ? "wo" : "biz";
    var f = null; try { f = revFocus(); } catch (e) {}
    if (f && f.type === type) {
      var d = ici.filter(function (t) { return t.id === f.id && avance(t, vu) < 1; })[0];
      if (d) return d;
    }
    return ici.filter(function (t) { var a = avance(t, vu); return a > 0 && a < 1; })[0] ||
      ici.filter(function (t) { return avance(t, vu) === 0; })[0] || ici[0];
  }
  function niveauDepart(k, liste) {
    var max = ouvertJusqua(k), type = k === "general" ? "gen" : k === "wolof" ? "wo" : "biz";
    var d = lireJson("diisoo_dernier");
    if (k === "business" && d.type === "business" && d.niv <= max) return d.niv;
    var f = null; try { f = revFocus(); } catch (e) {}
    if (f && f.type === type) { var t = liste.filter(function (x) { return x.id === f.id; })[0]; if (t && t.niv <= max) return t.niv; }
    return 1;
  }

  /* ---------- Ouvrir un thème par les boutons d'origine ---------- */
  function boutonNiveau(k, niv) { var p = $("lvl-" + k); return p ? p.querySelectorAll(".lvl-btn")[niv - 1] : null; }
  function tuileBiz(test) {
    var g = $("biz-grid"); if (!g) return null;
    return Array.prototype.filter.call(g.children, test)[0] || null;
  }
  function ouvrir(k, t, seance) {
    var bn = boutonNiveau(k, t.niv); if (bn) bn.click();
    if (k === "business") {
      if (/^tour_/.test(t.id)) { var tour = tuileBiz(function (b) { return b.className === "bz-t"; }); if (tour) tour.click(); }
      var b = tuileBiz(function (x) { var n = x.querySelector(".bz-nm"); return n && n.firstChild && n.firstChild.textContent === t.titre; });
      if (b) b.click();
    } else {
      var box = $(k + "-tabs"), tab = box && box.children[t.i];
      if (tab) tab.click();
    }
    if (seance) setTimeout(function () { try { window.DiisooSeance.demarrer(k, 0, true); } catch (e) {} }, 350);
  }

  /* ---------- Dessin de l'écran ---------- */
  function dessiner(k) {
    var ecran = $("screen-" + k); if (!ecran) return;
    var liste = themes(k); if (!liste.length) return;
    var max = ouvertJusqua(k);
    if (!vue[k] || vue[k] > max) vue[k] = niveauDepart(k, liste);
    var niv = vue[k], vu = mots(), suite = choisirSuite(k, liste, niv, vu);
    var ici = liste.filter(function (t) { return t.niv === niv; });
    var sig = niv + "|" + max + "|" + suite.id + "|" + (k === "business" ? grpBiz + "|" + outilsBiz + "|" : "") + ici.map(function (t) { return t.id + Math.round(avance(t, vu) * 100); }).join(",");
    var el = ecran.querySelector(":scope > .dp");
    if (el && el.getAttribute("data-sig") === sig) return;
    if (!el) { el = document.createElement("div"); el.className = "dp"; ecran.insertBefore(el, ecran.firstChild); }
    el.setAttribute("data-sig", sig);

    var h = "<h2>" + TITRES[k] + '</h2><div class="dp-niv">' + [1, 2, 3].map(function (n) {
      return '<button type="button" data-niv="' + n + '" class="' + (n === niv ? "on" : "") + '"' + (n > max ? ' aria-label="' + NOMS[n - 1] + ', verrouillé : passer le test"' : "") + ">" + NOMS[n - 1] + (n > max ? " 🔒" : "") + "</button>";
    }).join("") + "</div>";
    if (max < 3) h += '<p class="dp-aide">🔒 Touche un niveau fermé pour passer le test et le débloquer.</p>';
    var deja = liste.some(function (t) { return avance(t, vu) > 0; });
    var min = Math.max(2, Math.round(Math.min(suite.cles.length, 8) * 0.35));
    h += '<button type="button" class="dp-go"><i>▶</i><span><b>' + (deja ? "Continuer ma leçon" : "Commencer ma leçon") + "</b><small>" + esc(suite.titre) + (k === "business" ? "" : " · Leçon\u00a0" + (ici.indexOf(suite) + 1) + "\u00a0/\u00a0" + ici.length) + " · environ " + min + " min</small></span></button>";

    var groupes = [];
    ici.forEach(function (t) { if (groupes.indexOf(t.groupe) < 0) groupes.push(t.groupe); });
    /* Business allégé (20 déc. 2026) : 3 tuiles de groupe, les secteurs n'apparaissent qu'après un appui */
    if (k === "business") {
      groupes = GROUPES_BIZ.map(function (g) { return g[0]; }).filter(function (g) { return groupes.indexOf(g) >= 0; });
      if (grpBiz && groupes.indexOf(grpBiz) < 0) grpBiz = "";
      if (!grpBiz) {
        h += '<div class="dp-g dp-grp">' + groupes.map(function (g) {
          var n = ici.filter(function (t) { return t.groupe === g; }).length, ic = GROUPES_BIZ.filter(function (x) { return x[0] === g; })[0][1];
          return '<button type="button" class="dp-t" data-grp="' + esc(g) + '"><span>' + ic + " " + esc(g) + "</span><em>" + n + " secteurs</em></button>";
        }).join("") + "</div>";
        groupes = [];
      } else {
        h += '<button type="button" class="dp-back" data-grp="" aria-label="Retour aux groupes">← Retour</button>';
        groupes = [grpBiz];
      }
    }
    /* 22 déc. 2026 (Babacar : « pas de bouton retour à l'intérieur des menus ») : Anglais, Wolof et Business ont aussi un « ← Retour » vers l'accueil */
    if (!(k === "business" && grpBiz)) h = '<button type="button" class="dp-home" aria-label="Retour à l\'accueil">' + (document.documentElement.getAttribute("data-lang") === "en" ? "← Back" : "← Retour") + "</button>" + h;
    var serre = ici.length > 10 && k !== "business";
    groupes.forEach(function (g) {
      h += "<h3>" + esc(g) + '</h3><div class="dp-g' + (serre ? " serre" : "") + '">' + ici.filter(function (t) { return t.groupe === g; }).map(function (t) {
        var p = avance(t, vu), cur = t === suite && p < 1, c = p >= 1 ? " fini" : cur ? " cours" : "";
        return '<button type="button" class="dp-t' + c + '" data-id="' + t.id + '"><span>' + (t.icone ? t.icone + " " : "") + esc(t.titre) + "</span>" +
          (p >= 1 ? "<em>✓ Terminé</em>" : p > 0 ? (cur ? "<em>En cours</em>" : "<em class=\"dp-re\">À reprendre</em>") : (serre || k === "business") ? "" : cur ? "<em>Prochain</em>" : "<em class=\"dp-av\">À venir</em>") +
          '<span class="dp-bar"><span style="width:' + (p > 0 ? Math.max(8, Math.round(p * 100)) : 0) + '%"></span></span></button>';
      }).join("") + "</div>";
    });
    /* niveaux fermes : on montre ce qui attend la personne (les noms des themes), un appui ouvre le test de passage */
    if (k === "wolof") [2, 3].forEach(function (n) {
      if (n <= max) return;
      var noms = liste.filter(function (t) { return t.niv === n; }).map(function (t) { return "<span>" + esc(t.titre) + "</span>"; });
      if (!noms.length) return;
      h += '<button type="button" class="dp-lock" data-niv="' + n + '"><b>🔒 <span>' + NOMS[n - 1] + "</span></b><small>" + noms.slice(0, 4).join(", ") + (noms.length > 4 ? " …" : "") + "</small></button>";
    });
    /* Rangement du 19 déc. 2026 : la simulation pro (avant dans Examens) est dans Business ; Parle et Écoute (avant dans Examens) sont dans Anglais.
       20 déc. : les 3 outils Business sont regroupés derrière un seul bouton. */
    /* 20 déc. 2026 : la Révision du jour quitte l'accueil et vient dans l'écran Anglais, juste sous les leçons (en haut, elle poussait les leçons hors de l'écran) */
    if (k === "general") {
      h += '<div class="dp-outils">';
      try {
        var rv = $("dii-auj") && $("dii-auj").querySelectorAll("button")[0];
        if (rv && !rv.hidden) { var sm = rv.querySelector("small"); h += '<button type="button" class="dp-rev" data-rev="1"><span>🔁 Révision</span><small>' + esc(sm ? sm.textContent : "") + "</small></button>"; }
      } catch (e) {}
    }
    if (k === "business") h += '<button type="button" class="dp-plus" data-plus="outils">🧰 Outils pour s\'entraîner ' + (outilsBiz ? "▴" : "▾") + "</button>";
    if (k === "business" && outilsBiz) {
      if ($("fx-biz-btn")) h += '<button type="button" class="dp-plus dp-sous" data-plus="simu">🎯 Simulation : vends, achète, négocie</button>';
      h += '<button type="button" class="dp-plus dp-sous" data-plus="marches">🛒 Anglais des marchés</button>';
      if (window.DiisooExams2) h += '<button type="button" class="dp-plus dp-sous" data-plus="pro">🎙️ Simulation pro avec ta voix</button>';
    }
    if (k === "general" && window.DiisooExams2) h += '<button type="button" class="dp-plus" data-plus="parle"><span>🗣️ Parler</span><small>avec correction</small></button>';
    if (k === "general" && typeof openListeningModule === "function") h += '<button type="button" class="dp-plus" data-plus="ecoute"><span>👂 Écoute</span><small>comprendre</small></button>';
    if (k === "general") h += "</div>";
    el.innerHTML = h;

    el.querySelectorAll("[data-niv]").forEach(function (b) {
      b.onclick = function () {
        var n = +b.getAttribute("data-niv");
        if (n > ouvertJusqua(k)) { var o = boutonNiveau(k, n); if (o) o.click(); return; }
        vue[k] = n; dessiner(k);
      };
    });
    el.querySelector(".dp-go").onclick = function () { ouvrir(k, suite, true); };
    el.querySelectorAll("[data-rev]").forEach(function (b) { b.onclick = function () { try { $("dii-auj").querySelectorAll("button")[0].click(); } catch (e) {} }; });
    el.querySelectorAll(".dp-home").forEach(function (b) { b.onclick = function () { if (typeof window.changeScreen === "function") window.changeScreen("screen-dashboard"); }; });
    el.querySelectorAll("[data-grp]").forEach(function (b) {
      b.onclick = function () { grpBiz = b.getAttribute("data-grp"); el.removeAttribute("data-sig"); dessiner(k); };
    });
    el.querySelectorAll("[data-id]").forEach(function (b) {
      b.onclick = function () { ouvrir(k, ici.filter(function (t) { return t.id === b.getAttribute("data-id"); })[0], false); };
    });
    el.querySelectorAll("[data-plus]").forEach(function (b) {
      b.onclick = function () {
        if (b.getAttribute("data-plus") === "outils") { outilsBiz = !outilsBiz; el.removeAttribute("data-sig"); dessiner(k); return; }
        if (b.getAttribute("data-plus") === "simu") { $("fx-biz-btn").click(); return; }
        if (b.getAttribute("data-plus") === "pro") { try { window.DiisooExams2.ouvrir("business"); } catch (e) {} return; }
        if (b.getAttribute("data-plus") === "parle") { try { window.DiisooExams2.ouvrir("parle"); } catch (e) {} return; }
        if (b.getAttribute("data-plus") === "ecoute") { try { openListeningModule(); } catch (e) {} return; }
        var bn = boutonNiveau(k, niv); if (bn) bn.click();
        var m = tuileBiz(function (x) { return x.className === "bz-m"; }); if (m) m.click();
      };
    });
  }

  /* ---------- Quand montrer l'écran : à la place du choix du niveau et du choix du thème ---------- */
  function auChoix(k) {
    var p = $("lvl-" + k), niveaux = !!p && p.style.display !== "none";
    var etape = k === "business" ? !!$("bizstep") : !!$("step-" + k);
    return niveaux || etape;
  }
  function jauges() {
    var els = document.querySelectorAll(".wo-row>span,.bz-row>span,.ga-row>span,.fx-rowlab");
    for (var i = 0; i < els.length; i++) {
      var m = /(\d+)\s*(?:\/|sur)\s*(\d+)/.exec(els[i].textContent);
      if (!m || !+m[2]) continue;
      var v = Math.round(100 * m[1] / m[2]) + "%";
      if (els[i].style.getPropertyValue("--dp") !== v) els[i].style.setProperty("--dp", v);
      els[i].classList.add("dp-jauge");
      els[i].setAttribute("aria-label", "Progression");
    }
  }
  function maj() {
    ["general", "wolof", "business"].forEach(function (k) {
      try {
        var ecran = $("screen-" + k); if (!ecran) return;
        var montrer = !ecran.classList.contains("hidden") && auChoix(k);
        if (montrer) dessiner(k);
        else { var el = ecran.querySelector(":scope > .dp"); if (el) el.remove(); }
        document.body.classList.toggle("dp-" + k, montrer && !!ecran.querySelector(":scope > .dp"));
      } catch (e) { document.body.classList.remove("dp-" + k); console.warn("[diisoo] parcours", e); }
    });
    jauges();
  }
  var prevu = false;
  function planifier() { if (prevu) return; prevu = true; setTimeout(function () { prevu = false; maj(); }, 40); }
  try { new MutationObserver(planifier).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"], characterData: true }); } catch (e) {}
  planifier();
})();
