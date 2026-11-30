/* diisoo-dialogue-test.js v1 : mini-test à la fin de la section Dialogue (Anglais général).
 * Un bouton « 🎯 Mini-test du dialogue » apparaît sous le dialogue. 4 questions « que répond l'autre personne ? », 80 % pour valider.
 * Utilise le même style que le mini-test des mots (diisoo-micauto.js). Interrupteur : ?dlgtest=0. Fichier autonome. */
(function () {
  "use strict";
  if (window.__diisooDlgTest) return; window.__diisooDlgTest = true;
  try { if (new URLSearchParams(location.search).get("dlgtest") === "0") return; } catch (e) {}

  var st = document.createElement("style");
  st.textContent =
    "#dt-btn{width:100%;min-height:48px;margin-top:8px;border-radius:14px;border:0;background:linear-gradient(135deg,#E1693F,#C2542D);color:#fff;font-weight:800;font-size:14px}" +
    "#dt-ov{position:fixed;inset:0;z-index:10050;background:#0B0F1C;color:#F6F1E7;display:flex;flex-direction:column;gap:12px;padding:18px 16px;overflow:auto}" +
    "#dt-ov .bk{align-self:flex-start;background:#141A2B;border:1px solid #1E2740;color:#F6F1E7;border-radius:999px;padding:9px 16px;font-size:14px;font-weight:700;min-height:40px}" +
    "#dt-ov h2{font-size:18px;font-weight:800;margin:0}#dt-ov .pg{font-size:12px;color:#8C8064}" +
    "#dt-ov .q{font-size:18px;font-weight:800;text-align:center;margin:10px 0}" +
    "#dt-ov .o{width:100%;text-align:left;background:#141A2B;border:1px solid #1E2740;border-radius:14px;padding:14px;font-size:15px;color:#F6F1E7;min-height:52px}" +
    "#dt-ov .o.v{background:rgba(63,174,116,.14);border-color:#3FAE74}#dt-ov .o.f{background:rgba(229,98,138,.14);border-color:#E5628A}" +
    "#dt-ov .p{width:100%;border:0;border-radius:14px;padding:14px;font-size:15px;font-weight:800;color:#fff;background:linear-gradient(135deg,#E1693F,#C2542D);min-height:52px}" +
    "#dt-ov .s{width:100%;border:1px solid #1E2740;border-radius:14px;padding:12px;font-size:14px;font-weight:700;color:#A69C86;background:transparent}";
  document.head.appendChild(st);

  function G(n) { try { return (0, eval)(n); } catch (e) { return undefined; } }
  function melanger(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function norm(s) { return String(s || "").replace(/[🔊\s]+/g, " ").trim().toLowerCase(); }
  function dire(en) { try { window.Diisoo.voix.jouer(en, "en"); } catch (e) { try { window.speak(en, "en-US", 0.85); } catch (x) {} } }

  function theme() {
    var T = G("GENERAL_THEMES"), l0 = document.getElementById("dlg-l-0");
    if (!T || !l0) return null;
    var txt = norm(l0.textContent);
    for (var i = 0; i < T.length; i++) {
      var d = T[i].dialogue; if (d && d.length && txt.indexOf(norm(d[0].en)) > -1) return T[i];
    }
    return null;
  }

  function questions(th) {
    var d = th.dialogue, qs = [];
    for (var i = 0; i < d.length - 1; i++) {
      if (d[i].who === d[i + 1].who) continue;
      var bonne = d[i + 1].en;
      var autres = melanger(d.filter(function (x, k) { return k !== i + 1 && x.en !== bonne && x.en !== d[i].en; })).slice(0, 2);
      if (autres.length < 2) continue;
      qs.push({ a: d[i].en, ok: bonne, opts: melanger([bonne].concat(autres.map(function (x) { return x.en; }))) });
    }
    return melanger(qs).slice(0, 4);
  }

  function ouvrir(th) {
    var qs = questions(th); if (qs.length < 2) return;
    try { window.DiisooAuto && window.DiisooAuto.stop(); window.Diisoo.voix.arreter(); } catch (e) {}
    var ov = document.createElement("div"); ov.id = "dt-ov"; document.body.appendChild(ov);
    var i = 0, bon = 0;
    function fin() {
      var ok = bon / qs.length >= 0.8;
      if (ok) { try { var L = JSON.parse(localStorage.getItem("diisoo_dlg_ok") || "{}"); L[th.id] = Date.now(); localStorage.setItem("diisoo_dlg_ok", JSON.stringify(L)); } catch (e) {} }
      ov.innerHTML = "<h2>" + (ok ? "✅ Dialogue validé !" : "Presque") + '</h2><p class="q">' + bon + " / " + qs.length + "</p>" +
        '<p class="pg" style="text-align:center">' + (ok ? "Tu as bien compris « " + th.title + " »." : "Réécoute le dialogue puis réessaie.") + "</p>";
      var b = document.createElement("button"); b.type = "button"; b.className = "p";
      b.textContent = ok ? "Continuer" : "🔁 Refaire le test";
      b.onclick = function () { ov.remove(); if (!ok) ouvrir(th); };
      ov.appendChild(b);
      if (!ok) { var s = document.createElement("button"); s.type = "button"; s.className = "s"; s.textContent = "Revoir le dialogue"; s.onclick = function () { ov.remove(); }; ov.appendChild(s); }
    }
    function question() {
      if (i >= qs.length) return fin();
      var q = qs[i];
      ov.innerHTML = "<h2>Mini-test : dialogue</h2>" + '<div class="pg">Question ' + (i + 1) + " sur " + qs.length + "</div>";
      var bk = document.createElement("button"); bk.type = "button"; bk.className = "bk"; bk.textContent = "\u2190 Retour"; bk.onclick = function () { ov.remove(); }; ov.insertBefore(bk, ov.firstChild);
      var t = document.createElement("div"); t.className = "q"; t.textContent = "« " + q.a + " » Que répond l'autre personne ?"; ov.appendChild(t);
      q.opts.forEach(function (o) {
        var b = document.createElement("button"); b.type = "button"; b.className = "o"; b.textContent = o;
        b.onclick = function () {
          var juste = o === q.ok; if (juste) bon++;
          Array.prototype.forEach.call(ov.querySelectorAll(".o"), function (x) { x.disabled = true; if (x.textContent === q.ok) x.classList.add("v"); });
          if (!juste) b.classList.add("f");
          dire(q.ok);
          setTimeout(function () { i++; question(); }, 1500);
        };
        ov.appendChild(b);
      });
    }
    question();
  }

  function poser() {
    var fil = document.getElementById("dlg-fil"), b = document.getElementById("dt-btn");
    if (!fil) { if (b) b.remove(); return; }
    var vis = !!(fil.offsetParent !== null && fil.getClientRects().length);
    if (b && b.previousElementSibling === fil) { b.style.display = vis ? "block" : "none"; return; }
    if (b) b.remove();
    b = document.createElement("button"); b.type = "button"; b.id = "dt-btn"; b.textContent = "🎯 Mini-test du dialogue";
    b.onclick = function () { var th = theme(); if (th) ouvrir(th); };
    fil.parentNode.insertBefore(b, fil.nextSibling); b.style.display = vis ? "block" : "none";
  }
  setInterval(function () { try { poser(); } catch (e) {} }, 700);
  window.DiisooDlgTest = { version: 1, theme: theme, questions: questions };
})();
