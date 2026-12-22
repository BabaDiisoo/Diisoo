/* diisoo-revision-wo.js v1 : révision des mots WOLOF pour la version anglaise (20 déc. 2026, choix de Babacar : 3 onglets en anglais).
 * La révision d'origine (openRevision) révise l'anglais avec le français : elle ne sert pas à un anglophone qui apprend le wolof.
 * Ici : 6 questions sur les mots wolof déjà travaillés, avec leur voix enregistrée (playWolof), réponse à choisir en anglais.
 * Règle des voix : un mot sans voix enregistrée (SANS_VOIX_WO) n'est jamais proposé. En français, rien ne change. */
(function () {
  "use strict";
  if (window.DiisooRevWo) return;
  function en() { return document.documentElement.getAttribute("data-lang") === "en"; }
  var M = "Wolof review|Question|of|Listen|What does it mean?|Next|Well done!|You got|right|Back to my lessons|Nothing to review yet. Do your first Wolof lesson first.|Close|Correct!|The answer is".split("|");
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function json(k) { try { return JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { return {}; } }

  function lexique() {
    try {
      var cats = {}; WOLOF_THEMES.forEach(function (t) { cats[t.id] = 1; });
      var sans = (typeof SANS_VOIX_WO !== "undefined") ? SANS_VOIX_WO : new Set();
      var out = [];
      LEXICON.forEach(function (w, i) { if (cats[w.cat] && w.wo && w.en && !sans.has(w.wo)) out.push({ i: i, wo: w.wo, en: w.en }); });
      return out;
    } catch (e) { return []; }
  }
  function vus() {
    var s = {}; try { s = getWordStats() || {}; } catch (e) {}
    var r = json("diisoo_srs"), v = {};
    Object.keys(s).concat(Object.keys(r)).forEach(function (k) { if (k.indexOf("wo:") === 0) v[k.slice(3)] = 1; });
    return v;
  }
  function melanger(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var css =
    "#dii-revwo{position:fixed;inset:0;z-index:9500;background:#0B1020;color:#F4EFE6;display:flex;flex-direction:column;padding:calc(14px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom));overflow-y:auto}" +
    "#dii-revwo .rw-h{display:flex;align-items:center;justify-content:space-between;gap:10px}" +
    "#dii-revwo .rw-h b{font-size:20px}#dii-revwo .rw-x{min-height:40px;padding:8px 14px;border-radius:999px;border:1px solid #2A3454;background:#141A2B;color:#F4EFE6;font-weight:700}" +
    "#dii-revwo .rw-p{height:6px;border-radius:9px;background:#1E2740;margin:14px 0 6px;overflow:hidden}#dii-revwo .rw-p i{display:block;height:100%;background:#F3A94E}" +
    "#dii-revwo .rw-n{font-size:13px;color:#A8A08C;text-align:center}" +
    "#dii-revwo .rw-c{margin:18px 0;padding:22px 16px;border-radius:20px;background:#141A2B;border:1px solid #232C46;text-align:center}" +
    "#dii-revwo .rw-wo{font-size:28px;font-weight:800;margin-bottom:14px}" +
    "#dii-revwo .rw-ec{min-height:48px;padding:10px 22px;border-radius:14px;border:0;background:#0E8A4A;color:#fff;font-weight:800;font-size:16px}" +
    "#dii-revwo .rw-q{margin:14px 0 0;color:#A8A08C;font-size:14px}" +
    "#dii-revwo .rw-o{display:block;width:100%;text-align:left;min-height:54px;margin:10px 0;padding:12px 16px;border-radius:14px;border:1px solid #2A3454;background:#141A2B;color:#F4EFE6;font-size:16px}" +
    "#dii-revwo .rw-o.ok{border-color:#3FBF7F;background:#0F2A1C}#dii-revwo .rw-o.ko{border-color:#E05A4F;background:#2A1414}" +
    "#dii-revwo .rw-f{min-height:22px;text-align:center;font-weight:700;margin-top:6px}" +
    "#dii-revwo .rw-s{margin-top:auto;min-height:52px;border-radius:16px;border:0;background:#F3A94E;color:#14100A;font-weight:800;font-size:17px}" +
    "#dii-revwo .rw-fin{text-align:center;margin:auto 0}#dii-revwo .rw-fin b{display:block;font-size:30px;margin-bottom:8px}";
  var st = document.createElement("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  var s = null;
  function fermer() { var o = $("dii-revwo"); if (o) o.remove(); s = null; document.body.classList.remove("rw-on"); }
  function jouer(q) { try { playWolof(q.i); } catch (e) {} }
  function rendre() {
    var o = $("dii-revwo"); if (!o || !s) return;
    if (s.k >= s.qs.length) {
      o.innerHTML = '<div class="rw-h"><b>' + M[0] + '</b></div><div class="rw-fin"><b>' + M[6] + "</b>" + M[7] + " " + s.bon + " / " + s.qs.length + " " + M[8] + '.</div><button type="button" class="rw-s" data-rw="fin">' + M[9] + "</button>";
      return;
    }
    var q = s.qs[s.k];
    o.innerHTML = '<div class="rw-h"><b>' + M[0] + '</b><button type="button" class="rw-x" data-rw="fin">' + M[11] + "</button></div>" +
      '<div class="rw-p"><i style="width:' + Math.round(100 * s.k / s.qs.length) + '%"></i></div><div class="rw-n">' + M[1] + " " + (s.k + 1) + " " + M[2] + " " + s.qs.length + "</div>" +
      '<div class="rw-c"><div class="rw-wo">' + esc(q.wo) + '</div><button type="button" class="rw-ec" data-rw="ecoute">🔊 ' + M[3] + '</button><p class="rw-q">' + M[4] + "</p></div>" +
      q.opts.map(function (t, j) { return '<button type="button" class="rw-o" data-rw="o" data-j="' + j + '">' + esc(t) + "</button>"; }).join("") +
      '<div class="rw-f" aria-live="polite"></div>';
    setTimeout(function () { jouer(q); }, 250);
  }
  function ouvrir() {
    if (!en()) { try { return window.__revOrigine && window.__revOrigine(); } catch (e) { return; } }
    var tout = lexique(), v = vus(), pris = tout.filter(function (w) { return v[w.en]; });
    if (pris.length < 3) { try { window.toast(M[10]); } catch (e) {} return false; }
    var qs = melanger(pris).slice(0, 6).map(function (w) {
      var autres = melanger(tout.filter(function (x) { return x.en !== w.en; })).slice(0, 2).map(function (x) { return x.en; });
      return { i: w.i, wo: w.wo, en: w.en, opts: melanger([w.en].concat(autres)), fait: false };
    });
    s = { qs: qs, k: 0, bon: 0 };
    var o = $("dii-revwo"); if (!o) { o = document.createElement("div"); o.id = "dii-revwo"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", M[0]); document.body.appendChild(o); }
    document.body.classList.add("rw-on");
    rendre(); return true;
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("#dii-revwo [data-rw]") : null; if (!b || !s) return;
    var a = b.getAttribute("data-rw"), q = s.qs[s.k];
    if (a === "fin") { fermer(); try { if (typeof window.changeScreen === "function") window.changeScreen("screen-dashboard"); } catch (e) {} return; }
    if (a === "ecoute") { jouer(q); return; }
    if (a === "suite") { s.k++; rendre(); return; }
    if (a === "o" && !q.fait) {
      q.fait = true;
      var t = q.opts[+b.getAttribute("data-j")], bon = t === q.en, f = $("dii-revwo").querySelector(".rw-f");
      [].forEach.call($("dii-revwo").querySelectorAll(".rw-o"), function (x) { if (x.textContent === q.en) x.classList.add("ok"); });
      if (bon) s.bon++; else b.classList.add("ko");
      f.textContent = bon ? M[12] : M[13] + " : " + q.en;
      var n = document.createElement("button"); n.type = "button"; n.className = "rw-s"; n.setAttribute("data-rw", "suite"); n.textContent = M[5] + " →";
      $("dii-revwo").appendChild(n);
    }
  });
  /* En anglais, « Review » ouvre la révision wolof partout (onglet et carte de l'accueil). */
  var branche = false;
  function brancher() {
    if (typeof window.openRevision === "function" && !window.openRevision.__wo) {
      /* 22 déc. : chaque branchement garde SA fonction d'origine. Avant, elle était partagée : le suivi d'usage l'entourait, puis on la rebranchait
         et la révision s'appelait elle-même sans fin (« Révision du jour » ne s'ouvrait plus en français). */
      if (branche) return; branche = true;
      var origine = window.openRevision;
      var f = function () { if (en()) return ouvrir(); return origine.apply(this, arguments); };
      f.__wo = true; window.openRevision = f;
    }
  }
  brancher(); setTimeout(brancher, 1500);
  window.DiisooRevWo = { ouvrir: ouvrir, fermer: fermer };
})();
