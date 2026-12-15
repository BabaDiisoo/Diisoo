/* diisoo-business-ecran.js v1 : écran Business en 3 zones (comme Anglais général et Wolof).
 * Haut : ← + secteur + ⋯ (tiroir : Séance guidée, Converse avec l'IA, Mission, Auto, Pause, Micro, Plus, niveau, Accueil). Centre : la carte.
 * Bas : 🔊 English | 🔊 Wolof, 🎤 Maintiens, puis ‹ n/total ›. Les boutons d'origine restent (cachés) : le tiroir et les flèches les actionnent. Interrupteur : ?ecranb=0 */
(function () {
  "use strict";
  if (window.__diisooBzEcran) return; window.__diisooBzEcran = true;
  try { if (new URLSearchParams(location.search).get("ecranb") === "0") return; } catch (e) {}
  var S = "#screen-business:has(#business-content:not(.lvl-hide) .fx-nav)", B = S + " #business-content", C = B + " .bz-card";
  var css =
    S + "{justify-content:flex-start!important;gap:8px!important;overflow:visible!important;padding-bottom:96px!important}" +
    S + ">*{margin:0!important}" +
    S + " #dsn-btn-business," + S + " #dcv-btn-business," + S + " .dsn-go," + S + " .dcv-go," + S + " #bizback-lvl," + S + " .bz-cache," + B + " .dii-auto-btn," + B + " .dii-pause-btn," + B + " .dii-micauto-btn," + B + " .fx-dot," + B + " .fx-lab," + B + " .fx-bar," + C + " .dl-plus," + C + " .dl-sec{display:none!important}" +
    "#screen-business:not(:has(#business-content:not(.lvl-hide) .fx-nav)) .bz-top,#screen-business:not(:has(#business-content:not(.lvl-hide) .fx-nav)) .bz-row{display:none!important}" +
    ".max-w-md.mx-auto.min-h-screen:has(#screen-business #business-content:not(.lvl-hide) .fx-nav){justify-content:flex-start!important}" +
    S + " .bz-top{display:flex;gap:8px;align-items:stretch;margin-left:50px!important;width:calc(100% - 50px);max-width:calc(100% - 50px);box-sizing:border-box;overflow:hidden}" +
    S + " .bz-top>button{min-height:44px!important;border-radius:12px;font-size:12.5px;font-weight:700}" +
    S + " .bz-top>.bz-theme{flex:1 1 0;min-width:0;text-align:left;padding:6px 12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:auto!important;display:block!important}" +
    S + " .bz-acts{display:flex;gap:8px;margin-left:0!important}" +
    S + " .bz-acts>button{flex:1 1 0;min-width:0;min-height:44px;border-radius:12px;font-size:12.5px;font-weight:800;line-height:1.15;padding:6px 8px;text-align:center}" +
    S + " .bz-acts>.bz-g1{background:linear-gradient(135deg,#F59E5B,#D9622B);color:#fff;border:0}" +
    S + " .bz-acts>.bz-g2{background:#10301F;color:#7BE3A8;border:1px solid #2FA56A}" +
    S + " .bz-ctl{display:flex;gap:8px;margin-left:0!important}" +
    S + " .bz-ctl>button{flex:1 1 0;min-width:0;min-height:44px;border-radius:12px;background:#141A2B;border:1px solid #2A3454;color:#F6F1E7;font-size:11.5px;font-weight:700;padding:6px 4px;white-space:nowrap}" +
    S + " .bz-more{flex:0 0 44px;width:44px;background:#141A2B;border:1px solid #1E2740;color:#F6F1E7;font-size:22px;line-height:1}" +
    B + "{max-height:none!important;overflow:visible!important;padding:0!important;display:flex!important;flex-direction:column;gap:6px;min-height:calc(100dvh - 300px)}" +
    B + ">*{margin:0!important}" +
    B + " .fx-nav{flex:0 0 auto}" +
    B + " .dii-serie{font-size:11px!important;font-weight:600!important;text-align:center;opacity:.85;margin:0 0 4px!important}" +
    C + "{margin-top:clamp(4px,calc((100dvh - 640px) / 4),60px)!important;padding:18px 16px!important;text-align:center}" +
    C + " .text-sm{font-size:26px!important;line-height:1.15}" +
    C + ">.grid.grid-cols-2{margin:12px 0 0!important;gap:10px}" +
    C + ">.grid.grid-cols-2>button{min-height:52px!important;border-radius:14px!important;background:#1E2740!important;border:1px solid #4A5A8C!important;color:#F6F1E7!important;font-size:14px!important;font-weight:700!important;opacity:1!important}" +
    C + ">button.mt-1{width:100%!important;margin:10px 0 0!important;min-height:56px!important;border-radius:14px!important;background:linear-gradient(135deg,#5FC98F,#2FA56A)!important;color:#fff!important;font-size:15px!important;font-weight:800!important}" +
    S + " .bz-row{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:60;display:flex;gap:10px;align-items:center}" +
    S + " .bz-row>button{flex:1;height:48px;border-radius:14px;background:#141A2B;border:1px solid #1E2740;color:#C9BFA8;font-size:22px}" +
    S + " .bz-row>span{min-width:64px;text-align:center;font-size:12px;font-weight:700;color:#8C8064}" +
    S + "::after{content:'';position:fixed;left:0;right:0;bottom:0;height:130px;background:linear-gradient(rgba(11,15,28,0),#0B0F1C 45%);pointer-events:none;z-index:55}" +
    "body.bz-on #dnav-back{width:40px;min-height:40px!important;height:40px;padding:0!important;justify-content:center;font-size:0!important;gap:0!important}" +
    "body.bz-on #dnav-back::before{content:'\\2190';font-size:20px;line-height:1;color:#F6F1E7}" +
    "body.bz-on #am-ctl{display:none!important}" +
    "body.bz-on #am-bar{bottom:calc(12px + env(safe-area-inset-bottom,0px))!important}" +
    "#bz-sheet{position:fixed;inset:0;z-index:10040;background:rgba(0,0,0,.55);display:flex;align-items:flex-end}" +
    "#bz-sheet .bz-p{width:100%;max-height:84vh;overflow:auto;background:#141A2B;border-radius:22px 22px 0 0;padding:14px 14px 20px;display:flex;flex-direction:column;gap:8px}" +
    "#bz-sheet h3{font-size:11px;letter-spacing:.14em;color:#8C8064;font-weight:800;margin:6px 2px 0}" +
    "#bz-sheet .bz-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    "#bz-sheet button{min-height:52px;border-radius:14px;border:1px solid #1E2740;background:#0B0F1C;color:#F6F1E7;font-size:13.5px;font-weight:700;padding:8px 10px;text-align:left}" +
    "#bz-sheet button.bz-x{background:transparent;text-align:center;color:#A69C86;min-height:44px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function txt(el) { return (el && el.textContent || "").replace(/\s+/g, " ").trim(); }
  function q(s, r) { return (r || document).querySelector(s); }
  function court(el, n) { var t = txt(el).split(/\s*:\s*/)[0]; return t.length > n ? t.slice(0, n) : t; }

  /* titre lisible : on garde le nom du secteur et une fleche, au lieu d'un « changer de secteur » coupe */
  function racourcir(th) { if (!th || th.getAttribute("data-bzc")) return; var t = txt(th).split(/\s*:\s*/)[0]; if (t) { th.textContent = t + " \u25BE"; th.setAttribute("data-bzc", "1"); } }
  function entete(sc) {
    var top = q(":scope>.bz-top", sc), th = q("#bizback-sec", sc);
    racourcir(th);
    if (top) { if (th && th.parentElement !== top) { th.classList.add("bz-theme"); top.insertBefore(th, top.firstChild); } return; }
    if (!th) return;
    top = document.createElement("div"); top.className = "bz-top";
    th.classList.add("bz-theme");
    var more = document.createElement("button"); more.type = "button"; more.className = "bz-more"; more.setAttribute("aria-label", "Plus d'options"); more.textContent = "⋯";
    more.onclick = ouvrirTiroir;
    sc.insertBefore(top, th); top.appendChild(th); top.appendChild(more);
  }
  function actions(sc) {
    var top = q(":scope>.bz-top", sc); if (!top) return;
    var a = q(":scope>.bz-acts", sc);
    var o1 = q("#dsn-btn-business", sc), o2 = q("#dcv-btn-business", sc), n = (o1 ? 1 : 0) + (o2 ? 1 : 0);
    if (a && a.getAttribute("data-n") == String(n)) return;
    if (a) a.remove();
    if (!n) return;
    a = document.createElement("div"); a.className = "bz-acts"; a.setAttribute("data-n", String(n));
    function mk(o, cl, lib) { if (!o) return; var b = document.createElement("button"); b.type = "button"; b.className = cl; b.textContent = lib; b.onclick = function () { try { o.click(); } catch (e) {} }; a.appendChild(b); }
    mk(o1, "bz-g1", "\u25B6\uFE0F S\u00E9ance guid\u00E9e"); mk(o2, "bz-g2", "\uD83D\uDCAC Converse avec l'IA");
    top.insertAdjacentElement("afterend", a);
  }
  function controles(sc) {
    var a = q(":scope>.bz-acts", sc), top = q(":scope>.bz-top", sc), anc = a || top; if (!anc) return;
    var c = q(":scope>.bz-ctl", sc);
    var SEL = [".dii-auto-btn", ".dii-pause-btn", ".dii-micauto-btn"];
    if (!SEL.some(function (x) { return q(x, sc); })) { if (c) c.remove(); return; }
    if (!c) {
      c = document.createElement("div"); c.className = "bz-ctl";
      SEL.forEach(function (x) { var b = document.createElement("button"); b.type = "button"; b.onclick = function () { var orig = q(x, sc); if (orig) { try { orig.click(); } catch (e) {} } }; c.appendChild(b); });
      anc.insertAdjacentElement("afterend", c);
    } else if (c.previousElementSibling !== anc) anc.insertAdjacentElement("afterend", c);
    Array.prototype.forEach.call(c.children, function (b, i) { var orig = q(SEL[i], sc), t = orig ? txt(orig) : ""; if (b.textContent !== t) b.textContent = t; b.style.display = orig ? "" : "none"; });
  }
  function fermerTiroir() { var s = document.getElementById("bz-sheet"); if (s) s.remove(); }
  function proxy(parent, orig, fermer, libre) {
    if (!orig) return;
    var b = document.createElement("button"); b.type = "button"; b.textContent = libre || txt(orig);
    b.onclick = function () { try { orig.click(); } catch (e) {} if (fermer) fermerTiroir(); else setTimeout(function () { if (!libre) b.textContent = txt(orig); }, 120); };
    parent.appendChild(b);
  }
  function ouvrirTiroir() {
    fermerTiroir();
    var sc = document.getElementById("screen-business"); if (!sc) return;
    var ov = document.createElement("div"); ov.id = "bz-sheet";
    ov.addEventListener("click", function (e) { if (e.target === ov) fermerTiroir(); });
    var p = document.createElement("div"); p.className = "bz-p"; ov.appendChild(p);
    function titre(t) { var h = document.createElement("h3"); h.textContent = t; p.appendChild(h); }
    function grille() { var g = document.createElement("div"); g.className = "bz-g"; p.appendChild(g); return g; }
    var bc = q("#business-content", sc), c = bc && q(".fx-nav+div", bc);
    titre("ACTIVITÉS"); var g1 = grille();
    proxy(g1, q("#dsn-btn-business", sc), true, "▶️ Séance guidée");
    proxy(g1, q("#dcv-btn-business", sc), true, "💬 Converse avec l'IA");
    var mi = q("#mcb-btn", sc); if (mi) proxy(g1, mi, true, "🎯 Mission");
    titre("RÉGLAGES"); var g2 = grille();
    [".dii-auto-btn", ".dii-pause-btn", ".dii-micauto-btn"].forEach(function (s) { proxy(g2, q(s, sc), false, null); });
    if (c) { var pl = q(".dl-plus", c); if (pl) proxy(g2, pl, true, "⋯ Plus d'options"); }
    titre("NAVIGATION"); var g3 = grille();
    proxy(g3, q("#bizback-sec", sc), true, "📚 Changer de secteur");
    proxy(g3, q("#bizback-lvl", sc), true, "🌱 Changer de niveau");
    var ac = null, all = sc.querySelectorAll("button");
    for (var i = all.length - 1; i >= 0; i--) if (/Accueil/.test(txt(all[i])) && !all[i].closest(".bz-top")) { ac = all[i]; break; }
    if (ac) proxy(g3, ac, true, "⬅️ Accueil");
    var x = document.createElement("button"); x.type = "button"; x.className = "bz-x"; x.textContent = "Fermer"; x.onclick = fermerTiroir; p.appendChild(x);
    document.body.appendChild(ov);
  }

  function dots() { return Array.prototype.slice.call(document.querySelectorAll("#business-content .fx-dot")); }
  function pos() { var d = dots(), c = 0; for (var i = 0; i < d.length; i++) if (d[i].classList.contains("fx-on")) { c = i; break; } return { d: d, c: c }; }
  function rangee(sc) {
    var row = q(":scope>.bz-row", sc);
    if (!row) {
      row = document.createElement("div"); row.className = "bz-row";
      var p = document.createElement("button"); p.type = "button"; p.textContent = "‹"; p.setAttribute("aria-label", "Précédent");
      var l = document.createElement("span");
      var n = document.createElement("button"); n.type = "button"; n.textContent = "›"; n.setAttribute("aria-label", "Suivant");
      p.onclick = function () { var x = pos(); if (x.d[x.c - 1]) x.d[x.c - 1].click(); };
      n.onclick = function () { var x = pos(); if (x.d[x.c + 1]) x.d[x.c + 1].click(); };
      row.appendChild(p); row.appendChild(l); row.appendChild(n); sc.appendChild(row);
    }
    var x = pos(); var lab = q("span", row); var t = (x.c + 1) + " / " + x.d.length; if (lab.textContent !== t) lab.textContent = t;
  }
  function ajuster() {
    var sc = document.getElementById("screen-business");
    if (!sc || sc.classList.contains("hidden")) { document.body.classList.remove("bz-on"); fermerTiroir(); return; }
    var box = document.getElementById("business-content");
    if (!box || !box.querySelector(".fx-nav") || box.classList.contains("hidden") || box.classList.contains("lvl-hide")) { document.body.classList.remove("bz-on"); return; }
    entete(sc); rangee(sc); actions(sc); controles(sc);
    (function () { var nv = q(".fx-nav", box), k = nv && nv.nextElementSibling, c = null;
      while (k) { if (k.querySelector && (k.querySelector("button.mt-1") || k.querySelector(".grid.grid-cols-2")) && k.offsetParent !== null) { c = k; break; } k = k.nextElementSibling; }
      Array.prototype.forEach.call(box.querySelectorAll(".bz-card"), function (x) { if (x !== c) x.classList.remove("bz-card"); });
      if (c) c.classList.add("bz-card"); })();
    document.body.classList.add("bz-on");
    /* tout ce qui precede la barre de navigation (titre du secteur, mission) est range dans le tiroir */
    var nav = q(".fx-nav", box), k = box.firstElementChild;
    while (k && k !== nav) { k.classList.add("bz-cache"); k = k.nextElementSibling; }
    try { var tp = q(".bz-top", sc), bk = document.getElementById("dnav-back"); if (tp && bk) { var r = tp.getBoundingClientRect(); if (r.height) bk.style.setProperty("top", Math.max(4, Math.round(r.top + (r.height - 40) / 2)) + "px", "important"); } } catch (e) {}
    var kids = sc.children;
    for (var i = kids.length - 1; i >= 0; i--) { var w = kids[i]; if (w.classList.contains("bz-top") || w.classList.contains("bz-row")) continue; var bs = w.tagName === "BUTTON" ? [w] : w.querySelectorAll("button"); if (bs.length && Array.prototype.every.call(bs, function (b) { return /Accueil|Changer de secteur/.test(txt(b)); })) w.classList.add("bz-cache"); }
  }
  setInterval(function () { try { ajuster(); } catch (e) {} }, 500);
})();
