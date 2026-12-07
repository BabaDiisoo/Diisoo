/* diisoo-suspense.js v4 (+ plus de nombres de contenu, bouton de niveau comme les thèmes) (+ plus de nombre de thèmes sur les niveaux) (+ série et mots réussis du jour dans la barre des cartes) : (1) plus de nombre de mots/questions affiché (« Mot 3 sur 12 » devient « Mot 3 », les points à venir sont cachés) ;
 * (2) anti-répétition : une même phrase demandée deux fois à la voix en moins de 2 s n'est jouée qu'une fois (waw, yes dits deux fois). Fichier autonome. */
(function () {
  "use strict";
  if (window.__diisooSuspense) return; window.__diisooSuspense = true;
  function norm(t) { return String(t || "").replace(/\s+/g, " ").trim().toLowerCase(); }

  /* ---- anti-répétition (se remet par-dessus les autres modules) ---- */
  var mon = null, der = { k: "", t: 0, p: null };
  function garde() {
    var V = window.Diisoo && window.Diisoo.voix;
    if (!V || typeof V.jouer !== "function" || V.jouer.__sus) return;
    var o = V.jouer;
    mon = function (texte, langue) {
      var k = langue + "|" + norm(texte), now = Date.now();
      if (k === der.k && now - der.t < 2000 && der.p) return der.p;
      var p = o.apply(this, arguments);
      der = { k: k, t: now, p: p };
      return p;
    };
    mon.__sus = 1;
    V.jouer = mon;
  }

  /* ---- suspense : on ne montre pas combien il en reste ---- */
  var RX = /\s+sur\s+\d+\s*$/i;
  function cacher() {
    var labs = document.querySelectorAll(".fx-lab,.fx-rowlab,#general-quiz-box p.text-center,.fx-sec");
    for (var i = 0; i < labs.length; i++) {
      var t = labs[i].textContent;
      if (/^(Mot|Question|Phrase|Carte|Etape|Étape)\b.*\s+sur\s+\d+\s*$/i.test(t.trim()) && labs[i].children.length === 0) labs[i].textContent = t.replace(RX, "");
    }
    var subs = document.querySelectorAll(".lvl-sub");
    for (var q = 0; q < subs.length; q++) { var u = subs[q].textContent; if (/\s\u00B7\s\d+\s/.test(u)) subs[q].textContent = u.replace(/\s\u00B7\s\d+\s.*$/, ""); }
    var bars = document.querySelectorAll(".fx-nav .fx-bar");
    for (var b = 0; b < bars.length; b++) bars[b].style.display = "none";
    var navs = document.querySelectorAll(".fx-nav");
    for (var n = 0; n < navs.length; n++) {
      var d = navs[n].querySelectorAll(".fx-dot"), vu = false;
      for (var k = 0; k < d.length; k++) {
        if (vu) d[k].style.display = "none"; else d[k].style.display = "";
        if (/fx-on/.test(d[k].className)) vu = true;
      }
    }
  }
  /* ---- série de jours + mots réussis aujourd'hui, dans la barre des cartes ---- */
  var KJ = "diisoo_reussis_jour", memJ = { d: "", n: 0 };
  function jour() { return new Date().toISOString().slice(0, 10); }
  function lireJ() { var o = memJ; try { o = JSON.parse(localStorage.getItem(KJ) || "null") || memJ; } catch (e) {} return o.d === jour() ? o : { d: jour(), n: 0 }; }
  function ecrireJ(o) { memJ = o; try { localStorage.setItem(KJ, JSON.stringify(o)); } catch (e) {} }
  function branche() {
    var bs = window.bumpStat;
    if (typeof bs !== "function" || bs.__su) return;
    window.bumpStat = function (a, k, f) {
      var r = bs.apply(this, arguments);
      try { if (f === "correct" && /^(gen|biz):/.test(String(k))) { var o = lireJ(); o.n++; ecrireJ(o); } } catch (e) {}
      return r;
    };
    window.bumpStat.__su = 1; try { for (var kk in bs) if (/^__/.test(kk) && !(kk in window.bumpStat)) window.bumpStat[kk] = bs[kk]; } catch (e) {} 
  }
  function serie() {
    try { var s = (typeof store !== "undefined" && store.get) ? store.get("diisoo_streak") : null; return (s && s.count) || 0; } catch (e) { return 0; }
  }
  function bandeau() {
    var nav = document.querySelector(".fx-nav"); if (!nav) return;
    var b = nav.querySelector(".dii-serie");
    if (!b) {
      b = document.createElement("div"); b.className = "dii-serie";
      b.style.cssText = "width:100%;text-align:center;font-size:12px;font-weight:700;color:#F0A24B;margin-top:4px";
      nav.insertBefore(b, nav.firstChild);
    }
    var n = serie(), m = lireJ().n;
    var t = "\uD83D\uDD25 " + n + (n > 1 ? " jours" : " jour") + " \u00B7 \u2705 " + m + (m > 1 ? " mots r\u00E9ussis" : " mot r\u00E9ussi") + " aujourd'hui";
    if (b.textContent !== t) b.textContent = t;
  }
  /* ---- plus aucun nombre de contenu (« 15 phrases », « · 6 thèmes », « 84 phrases »...), partout ---- */
  var U = "(?:phrases?|mots?|march\u00E9s?|th\u00E8mes?|tests?|exercices?|passages?|le\u00E7ons?|situations?)";
  var R1 = new RegExp("^\\s*\\d+\\s*" + U + "\\s*$", "i"), R2 = new RegExp("\\s*[\\u00B7\\u2022|]\\s*\\d+\\s*" + U + "\\s*$", "i");
  var sale = true;
  try { new MutationObserver(function () { sale = true; }).observe(document.documentElement, { childList: true, subtree: true, characterData: true }); } catch (e) {}
  function epurer() {
    if (!sale || !document.body) return; sale = false;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, lot = [];
    while ((n = w.nextNode())) { var v = n.nodeValue; if (v && v.length < 45 && /\d/.test(v)) lot.push(n); }
    for (var i = 0; i < lot.length; i++) {
      var nd = lot[i], v = nd.nodeValue, p = nd.parentNode; if (!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(p.tagName)) continue;
      if (R1.test(v)) { nd.nodeValue = ""; if (p.children.length === 0 && p.id !== "am-test") p.style.display = "none"; }
      else if (R2.test(v)) nd.nodeValue = v.replace(R2, "");
    }
  }
  var stN = document.createElement("style");
  stN.textContent = "button.lvl-back{background:#141A2B!important;border-color:#1E2740!important;color:#E4DCC9!important;text-align:left!important}";
  stN.textContent += "button.dii-acc{margin-left:0!important}";
  document.head.appendChild(stN);
  function aligner() {
    var bs = document.querySelectorAll("button.flex-1");
    for (var i = 0; i < bs.length; i++) if (!bs[i].classList.contains("dii-acc") && /Accueil|Home/.test(bs[i].textContent || "") && bs[i].parentElement && bs[i].parentElement.querySelectorAll("button").length <= 2) bs[i].classList.add("dii-acc");
  }
  setInterval(function () { try { garde(); cacher(); branche(); bandeau(); epurer(); aligner(); } catch (e) {} }, 300);
})();
