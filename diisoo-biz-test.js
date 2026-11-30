/* diisoo-biz-test.js v1 : mini-test de fin de secteur Business (Colobane, Sandaga, Chine...).
 * Quand toutes les phrases d'un secteur sont réussies au micro, un mini-test de 5 questions s'ouvre (80 % pour valider).
 * Interrupteur : ?biztest=0. Fichier autonome. */
(function () {
  "use strict";
  if (window.__diisooBizTest) return; window.__diisooBizTest = true;
  try { if (new URLSearchParams(location.search).get("biztest") === "0") return; } catch (e) {}

  var st = document.createElement("style");
  st.textContent =
    "#bt-ov{position:fixed;inset:0;z-index:10050;background:#0B0F1C;color:#F6F1E7;display:flex;flex-direction:column;gap:12px;padding:18px 16px;overflow:auto}" +
    "#bt-ov .bk{align-self:flex-start;background:#141A2B;border:1px solid #1E2740;color:#F6F1E7;border-radius:999px;padding:9px 16px;font-size:14px;font-weight:700;min-height:40px}" +
    "#bt-ov h2{font-size:18px;font-weight:800;margin:0}#bt-ov .pg{font-size:12px;color:#8C8064}" +
    "#bt-ov .q{font-size:18px;font-weight:800;text-align:center;margin:10px 0}" +
    "#bt-ov .o{width:100%;text-align:left;background:#141A2B;border:1px solid #1E2740;border-radius:14px;padding:14px;font-size:15px;color:#F6F1E7;min-height:52px}" +
    "#bt-ov .o.v{background:rgba(63,174,116,.14);border-color:#3FAE74}#bt-ov .o.f{background:rgba(229,98,138,.14);border-color:#E5628A}" +
    "#bt-ov .p{width:100%;border:0;border-radius:14px;padding:14px;font-size:15px;font-weight:800;color:#fff;background:linear-gradient(135deg,#E1693F,#C2542D);min-height:52px}" +
    "#bt-ov .s{width:100%;border:1px solid #1E2740;border-radius:14px;padding:12px;font-size:14px;font-weight:700;color:#A69C86;background:transparent}";
  document.head.appendChild(st);

  function G(n) { try { return (0, eval)(n); } catch (e) { return undefined; } }
  function melanger(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function dire(en) { try { window.Diisoo.voix.jouer(en, "en"); } catch (e) { try { window.speak(en, "en-US", 0.85); } catch (x) {} } }

  var reussis = {}, teste = {}, vu = {};
  function ouvrir(sk) {
    var D = G("CHINA_TRADE_WOLOF"), sec = D && D[sk]; if (!sec || !sec.vocab || sec.vocab.length < 4) return;
    if (document.getElementById("bt-ov")) return;
    try { window.DiisooAuto && window.DiisooAuto.stop(); window.__waCancel = true; window.Diisoo.voix.arreter(); } catch (e) {}
    var V = sec.vocab, mots = melanger(V).slice(0, 5), ov = document.createElement("div"); ov.id = "bt-ov"; document.body.appendChild(ov);
    var i = 0, bon = 0, rate = [];
    function fin() {
      var ok = bon / mots.length >= 0.8;
      if (ok) { try { var L = JSON.parse(localStorage.getItem("diisoo_biz_ok") || "{}"); L[sk] = Date.now(); localStorage.setItem("diisoo_biz_ok", JSON.stringify(L)); } catch (e) {} }
      ov.innerHTML = "<h2>" + (ok ? "✅ Secteur validé !" : "Presque") + '</h2><p class="q">' + bon + " / " + mots.length + "</p>" +
        '<p class="pg" style="text-align:center">' + (ok ? "Tu as bien appris « " + (sec.title || sk) + " »." : "Reprends les phrases puis réessaie.") + "</p>";
      var b = document.createElement("button"); b.type = "button"; b.className = "p"; b.textContent = ok ? "Continuer" : "🔁 Refaire le test";
      b.onclick = function () { ov.remove(); if (!ok) ouvrir(sk); };
      ov.appendChild(b);
      if (!ok) { var s = document.createElement("button"); s.type = "button"; s.className = "s"; s.textContent = "Revoir les phrases"; s.onclick = function () { ov.remove(); delete reussis[sk]; teste[sk] = false; }; ov.appendChild(s); }
    }
    function question() {
      if (i >= mots.length) return fin();
      var w = mots[i], ecoute = i % 2 === 0;
      var autres = melanger(V.filter(function (x) { return x.en !== w.en && x.fr !== w.fr; })).slice(0, 2), opts = melanger([w].concat(autres));
      ov.innerHTML = "<h2>Mini-test : " + (sec.title || sk) + '</h2><div class="pg">Question ' + (i + 1) + " sur " + mots.length + "</div>";
      var bk = document.createElement("button"); bk.type = "button"; bk.className = "bk"; bk.textContent = "\u2190 Retour"; bk.onclick = function () { ov.remove(); }; ov.insertBefore(bk, ov.firstChild);
      var q = document.createElement("div"); q.className = "q"; ov.appendChild(q);
      if (ecoute) { q.textContent = "🔊 Écoute puis choisis le sens"; var r = document.createElement("button"); r.type = "button"; r.className = "s"; r.textContent = "🔊 Réécouter"; r.onclick = function () { dire(w.en); }; ov.appendChild(r); }
      else q.textContent = "Comment dit-on « " + w.fr + " » en anglais ?";
      opts.forEach(function (o) {
        var b = document.createElement("button"); b.type = "button"; b.className = "o"; b.textContent = ecoute ? o.fr : o.en;
        b.onclick = function () {
          var juste = o === w; if (juste) bon++; else rate.push(w.en);
          Array.prototype.forEach.call(ov.querySelectorAll(".o"), function (x) { x.disabled = true; if (x.textContent === (ecoute ? w.fr : w.en)) x.classList.add("v"); });
          if (!juste) b.classList.add("f");
          dire(w.en);
          setTimeout(function () { i++; question(); }, 1400);
        };
        ov.appendChild(b);
      });
      if (ecoute) dire(w.en);
    }
    question();
  }

  /* une phrase réussie = la zone de résultat biz-res-<secteur>-<n> contient ✅ */
  function balayer() {
    var zs = document.querySelectorAll("[id^='biz-res-']");
    for (var k = 0; k < zs.length; k++) {
      var m = /^biz-res-(.+)-(\d+)$/.exec(zs[k].id); if (!m) continue;
      if ((zs[k].textContent || "").indexOf("✅") < 0) continue;
      (reussis[m[1]] = reussis[m[1]] || {})[m[2]] = 1;
    }
    Object.keys(reussis).forEach(function (sk) {
      if (teste[sk]) return;
      var D = G("CHINA_TRADE_WOLOF"), sec = D && D[sk]; if (!sec || !sec.vocab) return;
      if (Object.keys(reussis[sk]).length >= sec.vocab.length) { teste[sk] = true; setTimeout(function () { ouvrir(sk); }, 1800); }
    });
  }
  setInterval(function () { try { balayer(); } catch (e) {} }, 800);
  window.DiisooBizTest = { version: 1, ouvrir: ouvrir };
})();
