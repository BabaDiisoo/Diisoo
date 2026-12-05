/* diisoo-wolof-ecran.js v1 : écran Anglais Wolof en 3 zones (comme l'Anglais général).
 * Haut : ← + thème + ⋯ (tiroir : Séance guidée, Auto, Pause, Micro, Accueil). Centre : la carte. Bas : 🔊 Wolof | 🔊 English | 🎤 Maintiens, puis ‹ n/total ›.
 * Les boutons d'origine sont conservés (cachés) : le tiroir et les flèches les actionnent. Interrupteur : ?ecranw=0 */
(function () {
  "use strict";
  if (window.__diisooWoEcran) return; window.__diisooWoEcran = true;
  try { if (new URLSearchParams(location.search).get("ecranw") === "0") return; } catch (e) {}
  var S = "#screen-wolof:has(#lexicon-container:not(.lvl-hide) .fx-nav)", B = S + " #lexicon-container", G = B + " .fx-nav+div>.grid.grid-cols-3";
  var css =
    S + "{justify-content:flex-start!important;gap:8px!important;overflow:visible!important;padding-bottom:96px!important}" +
    S + ">*{margin:0!important}" +
    S + " #dsn-btn-wolof," + S + " #dcv-btn-wolof," + S + " .dsn-go," + S + " .dcv-go," + S + " #step-wolof," + B + " .dii-auto-btn," + B + " .dii-pause-btn," + B + " .dii-micauto-btn," + B + " .fx-dot," + B + " .fx-lab," + B + " .fx-bar{display:none!important}" +
    S + ">button.wo-cache{display:none!important}" +
    "#screen-wolof:not(:has(#lexicon-container:not(.lvl-hide) .fx-nav)) .wo-top," + "#screen-wolof:not(:has(#lexicon-container:not(.lvl-hide) .fx-nav)) .wo-row{display:none!important}" +
    ".max-w-md.mx-auto.min-h-screen:has(#screen-wolof #lexicon-container:not(.lvl-hide) .fx-nav){justify-content:flex-start!important}" +
    S + " .wo-top{display:flex;gap:8px;align-items:stretch;margin-left:50px!important;max-width:calc(100% - 50px);box-sizing:border-box}" +
    S + " .wo-top>button{min-height:40px!important;border-radius:12px;font-size:12.5px;font-weight:700}" +
    S + " .wo-top>.wo-theme{flex:1;min-width:0;text-align:left;padding:6px 12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:auto!important}" +
    S + " .wo-acts{display:flex;gap:8px;margin-left:0!important}" +
    S + " .wo-acts>button{flex:1 1 0;min-width:0;min-height:44px;border-radius:12px;font-size:12.5px;font-weight:800;line-height:1.15;padding:6px 8px;text-align:center}" +
    S + " .wo-acts>.wo-g1{background:linear-gradient(135deg,#F59E5B,#D9622B);color:#fff;border:0}" +
    S + " .wo-acts>.wo-g2{background:#10301F;color:#7BE3A8;border:1px solid #2FA56A}" +
    S + " .wo-ctl{display:flex;gap:8px;margin-left:0!important}" +
    S + " .wo-ctl>button{flex:1 1 0;min-width:0;min-height:42px;border-radius:12px;background:#141A2B;border:1px solid #2A3454;color:#F6F1E7;font-size:12.5px;font-weight:700;padding:6px 8px}" +
    S + " .wo-more{width:44px;background:#141A2B;border:1px solid #1E2740;color:#F6F1E7;font-size:22px;line-height:1}" +
    B + "{max-height:none!important;overflow:visible!important;padding:0!important;display:flex!important;flex-direction:column;gap:6px;min-height:calc(100dvh - 300px)}" +
    B + ">*{margin:0!important}" +
    B + " .fx-nav{flex:0 0 auto}" +
    B + " .dii-serie{font-size:11px!important;font-weight:600!important;text-align:center;opacity:.85;margin:0 0 4px!important}" +
    B + " .fx-nav+div{margin-top:clamp(4px,calc((100dvh - 640px) / 4),60px)!important;padding:18px 16px!important;text-align:center}" +
    B + " .fx-nav+div>.flex{justify-content:center!important;text-align:center}" +
    B + " .fx-nav+div>.flex>*{text-align:center}" +
    B + " .fx-nav+div .text-lg{font-size:30px!important;line-height:1.15}" +
    G + "{margin-top:12px!important;gap:10px;grid-template-columns:1fr 1fr 1.5fr!important}" +
    G + ">button{min-height:60px!important;border-radius:14px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;padding:0!important;opacity:1!important;font-size:12px!important}" +
    G + ">button:not(:last-child){background:#1E2740!important;border:1px solid #4A5A8C!important;color:#F6F1E7!important}" +
    G + ">button .dii-i{font-size:22px!important;line-height:1}" +
    G + ">button .dii-c{font-size:12px!important;font-weight:700}" +
    G + ">button .dii-x{display:none!important}" +
    S + " .wo-row{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:60;display:flex;gap:10px;align-items:center}" +
    S + " .wo-row>button{flex:1;height:48px;border-radius:14px;background:#141A2B;border:1px solid #1E2740;color:#C9BFA8;font-size:22px}" +
    S + " .wo-row>span{min-width:64px;text-align:center;font-size:12px;font-weight:700;color:#8C8064}" +
    S + "::after{content:'';position:fixed;left:0;right:0;bottom:0;height:130px;background:linear-gradient(rgba(11,15,28,0),#0B0F1C 40%);pointer-events:none;z-index:55}" +
    "body.wo-on #dnav-back{width:40px;min-height:40px!important;height:40px;padding:0!important;justify-content:center;font-size:0!important;gap:0!important}" +
    "body.wo-on #dnav-back::before{content:'\\2190';font-size:20px;line-height:1;color:#F6F1E7}" +
    "body.wo-on #am-ctl{display:none!important}" +
    "body.wo-on #am-bar{bottom:calc(12px + env(safe-area-inset-bottom,0px))!important}" +
    "#wo-sheet{position:fixed;inset:0;z-index:10040;background:rgba(0,0,0,.55);display:flex;align-items:flex-end}" +
    "#wo-sheet .wo-p{width:100%;max-height:82vh;overflow:auto;background:#141A2B;border-radius:22px 22px 0 0;padding:14px 14px 20px;display:flex;flex-direction:column;gap:8px}" +
    "#wo-sheet h3{font-size:11px;letter-spacing:.14em;color:#8C8064;font-weight:800;margin:6px 2px 0}" +
    "#wo-sheet .wo-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    "#wo-sheet button{min-height:52px;border-radius:14px;border:1px solid #1E2740;background:#0B0F1C;color:#F6F1E7;font-size:13.5px;font-weight:700;padding:8px 10px;text-align:left}" +
    "#wo-sheet button.wo-x{background:transparent;text-align:center;color:#A69C86;min-height:44px}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function txt(el) { return (el && el.textContent || "").replace(/\s+/g, " ").trim(); }
  function q(s, r) { return (r || document).querySelector(s); }

  function entete(sc) {
    var top = q(":scope>.wo-top", sc), th = q("#thbar-wolof", sc);
    if (top) { if (th && th.parentElement !== top) { th.classList.add("wo-theme"); var t0 = q(".wo-theme", top); if (t0 && t0 !== th) t0.remove(); top.insertBefore(th, top.firstChild); } return; }
    if (!th) return;
    top = document.createElement("div"); top.className = "wo-top";
    th.classList.add("wo-theme");
    var more = document.createElement("button"); more.type = "button"; more.className = "wo-more"; more.setAttribute("aria-label", "Plus d'options"); more.textContent = "⋯";
    more.onclick = ouvrirTiroir;
    sc.insertBefore(top, th); top.appendChild(th); top.appendChild(more);
  }
  function actions(sc) {
    var top = q(":scope>.wo-top", sc); if (!top) return;
    var a = q(":scope>.wo-acts", sc);
    var o1 = q("#dsn-btn-wolof", sc), o2 = q("#dcv-btn-wolof", sc), ia = !o2 && window.DiisooConversation && window.DiisooConversation.demarrer, n = (o1 ? 1 : 0) + (o2 || ia ? 1 : 0);
    if (a && a.getAttribute("data-n") == String(n)) return;
    if (a) a.remove();
    if (!n) return;
    a = document.createElement("div"); a.className = "wo-acts"; a.setAttribute("data-n", String(n));
    function mk(o, cl, lib) { if (!o) return; var b = document.createElement("button"); b.type = "button"; b.className = cl; b.textContent = lib; b.onclick = function () { try { o.click(); } catch (e) {} }; a.appendChild(b); }
    mk(o1, "wo-g1", "\u25B6\uFE0F S\u00E9ance guid\u00E9e"); mk(o2, "wo-g2", "\uD83D\uDCAC Converse avec l'IA");
    if (ia) mk({ click: function () {
      var t = "Conversation", th = q(".wo-theme", sc); if (th) t = txt(th).split(/\s*:\s*/)[0].replace(/^[^A-Za-z\u00C0-\u017F]+/, "") || t;
      var niv = "A2"; try { niv = ["A1", "A2", "B1"][window.DiisooOrga.niveau("wolof") - 1] || "A2"; } catch (e) {}
      window.DiisooConversation.demarrer("You are a friendly person chatting with the learner about this topic: " + t + ". Ask simple questions about it.", niv, t);
    } }, "wo-g2", "\uD83D\uDCAC Converse avec l'IA");
    top.insertAdjacentElement("afterend", a);
  }
  function controles(sc) {
    var a = q(":scope>.wo-acts", sc), top = q(":scope>.wo-top", sc), anc = a || top; if (!anc) return;
    var c = q(":scope>.wo-ctl", sc);
    var o1 = q(".dii-auto-btn", sc), o2 = q(".dii-pause-btn", sc);
    if (!o1 && !o2) { if (c) c.remove(); return; }
    if (!c) {
      c = document.createElement("div"); c.className = "wo-ctl";
      [o1, o2].forEach(function (o, i) { var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-i", i); b.onclick = function () { var orig = q(i ? ".dii-pause-btn" : ".dii-auto-btn", sc); if (orig) { try { orig.click(); } catch (e) {} } }; c.appendChild(b); });
      anc.insertAdjacentElement("afterend", c);
    } else if (c.previousElementSibling !== anc) anc.insertAdjacentElement("afterend", c);
    Array.prototype.forEach.call(c.children, function (b, i) { var orig = q(i ? ".dii-pause-btn" : ".dii-auto-btn", sc), t = orig ? txt(orig) : ""; if (b.textContent !== t) b.textContent = t; b.style.display = orig ? "" : "none"; });
  }
  function fermerTiroir() { var s = document.getElementById("wo-sheet"); if (s) s.remove(); }
  function proxy(parent, orig, fermer, libre) {
    if (!orig) return;
    var b = document.createElement("button"); b.type = "button"; b.textContent = libre || txt(orig);
    b.onclick = function () { try { orig.click(); } catch (e) {} if (fermer) fermerTiroir(); else setTimeout(function () { if (!libre) b.textContent = txt(orig); }, 120); };
    parent.appendChild(b);
  }
  function ouvrirTiroir() {
    fermerTiroir();
    var sc = document.getElementById("screen-wolof"); if (!sc) return;
    var ov = document.createElement("div"); ov.id = "wo-sheet";
    ov.addEventListener("click", function (e) { if (e.target === ov) fermerTiroir(); });
    var p = document.createElement("div"); p.className = "wo-p"; ov.appendChild(p);
    function titre(t) { var h = document.createElement("h3"); h.textContent = t; p.appendChild(h); }
    function grille() { var g = document.createElement("div"); g.className = "wo-g"; p.appendChild(g); return g; }
    var g1 = null; 
    titre("RÉGLAGES"); var g2 = grille();
    [".dii-auto-btn", ".dii-pause-btn", ".dii-micauto-btn"].forEach(function (s) { proxy(g2, q(s, sc), false, null); });
    titre("THÈME"); var g3 = grille(); proxy(g3, q(".wo-theme", sc), true, "📚 Changer de thème");
    var kids = sc.children, ac = null;
    for (var i = kids.length - 1; i >= 0; i--) if (kids[i].tagName === "BUTTON" && /Accueil|Home/.test(txt(kids[i]))) { ac = kids[i]; break; }
    if (ac) { ac.classList.add("wo-cache"); proxy(g3, ac, true, "⬅️ Accueil"); }
    var x = document.createElement("button"); x.type = "button"; x.className = "wo-x"; x.textContent = "Fermer"; x.onclick = fermerTiroir; p.appendChild(x);
    document.body.appendChild(ov);
  }

  function dots() { return Array.prototype.slice.call(document.querySelectorAll("#lexicon-container .fx-dot")); }
  function pos() { var d = dots(), c = 0; for (var i = 0; i < d.length; i++) if (d[i].classList.contains("fx-on")) { c = i; break; } return { d: d, c: c }; }
  function rangee(sc) {
    var row = q(":scope>.wo-row", sc);
    if (!row) {
      row = document.createElement("div"); row.className = "wo-row";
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
    var sc = document.getElementById("screen-wolof");
    if (!sc || sc.classList.contains("hidden")) { document.body.classList.remove("wo-on"); fermerTiroir(); return; }
    var box = document.getElementById("lexicon-container");
    if (!box || !box.querySelector(".fx-nav") || box.classList.contains("hidden") || box.classList.contains("lvl-hide")) { document.body.classList.remove("wo-on"); return; }
    entete(sc); rangee(sc); actions(sc); controles(sc);
    document.body.classList.add("wo-on");
    try { var tp = q(".wo-top", sc), bk = document.getElementById("dnav-back"); if (tp && bk) { var r = tp.getBoundingClientRect(); if (r.height) bk.style.setProperty("top", Math.max(4, Math.round(r.top + (r.height - 40) / 2)) + "px", "important"); } } catch (e) {}
    var kids = sc.children;
    for (var i = kids.length - 1; i >= 0; i--) if (kids[i].tagName === "BUTTON" && /Accueil|Home/.test(txt(kids[i]))) { kids[i].classList.add("wo-cache"); break; }
  }
  setInterval(function () { try { ajuster(); } catch (e) {} }, 500);
})();
