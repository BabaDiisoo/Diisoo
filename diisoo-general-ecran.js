/* diisoo-general-ecran.js v1 : écran Anglais général (une carte à la fois) rangé pour tenir sans défilement.
 * En haut : thème, puis 4 activités sur une seule ligne (Séance, Bilan, IA, Mission), aides, série, onglets, flèches, 3 réglages sur une ligne,
 * puis la carte. Si l'écran du téléphone est petit, la carte se compacte toute seule. Seule la mise en page change. Interrupteur : ?ecran2=0 */
(function () {
  "use strict";
  if (window.__diisooGenEcran) return; window.__diisooGenEcran = true;
  try { if (new URLSearchParams(location.search).get("ecran2") === "0") return; } catch (e) {}
  var S = "#screen-general:has(#general-content .fx-nav)", B = S + " #general-content";
  var css =
    S + "{justify-content:flex-start!important;gap:6px!important;overflow:visible!important}" +
    S + ">*{margin:0!important}" +
    S + ">button:not(.ga-b){min-height:34px!important;padding:6px 12px!important;font-size:12.5px!important;border-radius:12px!important}" +
    B + "{max-height:none!important;overflow:visible!important;padding:0!important;display:flex!important;flex-direction:column;gap:6px}" +
    B + ">*{margin:0!important}" +
    S + " .ga-acts{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}" +
    S + " .ga-acts>button{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:54px!important;padding:4px 2px!important;margin:0!important;font-size:0!important;line-height:1.1;border-radius:12px!important;width:auto!important}" +
    S + " .ga-acts>button>*{display:none!important}" +
    S + " .ga-acts>button::before{content:attr(data-ge);font-size:20px;line-height:1.1;display:block}" +
    S + " .ga-acts>button::after{content:attr(data-gl);font-size:11px;font-weight:800;color:#F6F1E7;display:block}" +
    B + " .aide-barre{min-height:0!important;padding:0!important;margin:0!important}" +
    B + " .aide-chip{min-height:32px!important;padding:2px 10px!important;font-size:12px!important}" +
    B + " .fx-nav{gap:0}" +
    B + " .fx-secs{margin-bottom:4px!important;gap:4px!important;flex-wrap:nowrap!important}" +
    B + " .fx-sec{flex:1;min-width:0;min-height:36px!important;padding:2px 2px!important;font-size:11px!important;line-height:1.1}" +
    B + " .fx-row{width:100%}" +
    B + " .fx-arr{min-height:34px!important;height:34px!important;width:60px!important}" +
    B + " .dii-auto-btn,#general-content .dii-pause-btn,#general-content .dii-micauto-btn{display:inline-block!important;width:calc(33.333% - 4px)!important;margin:4px 2px 0!important;min-height:32px!important;padding:0 2px!important;font-size:11px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    B + " .fx-em::before{font-size:34px!important;margin-bottom:2px!important}" +
    B + " [data-dii-lecon]{padding:10px 14px!important}" +
    B + " [data-dii-lecon]>*+*{margin-top:8px!important}" +
    "#screen-general.ga-s #general-content .fx-em::before{display:none!important}" +
    "#screen-general.ga-s #general-content [id^='gen-res-']:empty,#screen-general.ga-s #general-content [id^='gen-res-']{min-height:0!important}" +
    "#screen-general.ga-s #general-content [data-dii-lecon]{padding:8px 12px!important}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var ACTS = [[/S[ée]ance guid/i, "Séance"], [/Mini-bilan/i, "Bilan"], [/Converse avec/i, "Parle à l'IA"], [/^\W*Mission/i, "Mission"]];
  function emoji(t) { var m = /^\s*(\S+)/u.exec(t); return m ? m[1] : "•"; }
  function ranger(sc, box) {
    var cands = Array.prototype.slice.call(sc.children).filter(function (k) { return k.tagName === "BUTTON"; });
    var mp = box.querySelector("#mp-btn"); if (mp) cands.push(mp);
    var trouves = [];
    cands.forEach(function (k) {
      var t = (k.textContent || "").replace(/\s+/g, " ").trim();
      for (var i = 0; i < ACTS.length; i++) if (ACTS[i][0].test(t)) { trouves.push({ b: k, nom: ACTS[i][1], t: t }); return; }
    });
    if (trouves.length < 2) return;
    var ex = sc.querySelector(":scope>.ga-acts"); if (ex && ex.children.length === trouves.length) return;
    var g = ex || document.createElement("div"); g.className = "ga-acts";
    trouves.forEach(function (x) {
      x.b.classList.add("ga-b");
      x.b.setAttribute("data-ge", x.b.id === "mp-btn" ? "\uD83E\uDD1D" : emoji(x.t));
      x.b.setAttribute("data-gl", x.nom);
      g.appendChild(x.b);
    });
    sc.insertBefore(g, box);
  }
  function ajuster() {
    var sc = document.getElementById("screen-general"); if (!sc || sc.classList.contains("hidden")) return;
    var box = document.getElementById("general-content"); if (!box || !box.querySelector(".fx-nav")) return;
    ranger(sc, box);
    /* certains modules recréent leur bouton : on remet l'icône et le nom à chaque passage */
    var gb = sc.querySelectorAll(":scope>.ga-acts>button");
    for (var q = 0; q < gb.length; q++) {
      var bt = gb[q]; if (bt.getAttribute("data-gl")) continue;
      var tx = (bt.textContent || "").replace(/\s+/g, " ").trim();
      for (var r = 0; r < ACTS.length; r++) if (ACTS[r][0].test(tx)) { bt.setAttribute("data-ge", emoji(tx)); bt.setAttribute("data-gl", ACTS[r][1]); bt.classList.add("ga-b"); }
    }
    sc.classList.remove("ga-s");
    if (document.documentElement.scrollHeight > window.innerHeight + 2 || sc.scrollHeight > sc.clientHeight + 2) sc.classList.add("ga-s");
  }
  setInterval(function () { try { ajuster(); } catch (e) {} }, 500);
})();
