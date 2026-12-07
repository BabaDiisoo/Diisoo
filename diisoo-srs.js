/* Diisoo : memoire de repetition espacee (lecture seule sur l'existant).
   Observe bumpStat("diisoo_word_stats", cle, "correct"|"wrong") et tient, par phrase, {m: niveau 0..4, n: prochaine date}.
   Echec = J+1 | 1 succes = J+3 | 2 = J+7 | 3 = J+14 | 4 et plus = J+30.
   N'affiche rien. Interrupteur : ?srs=0. API : window.DiisooSRS */
(function () {
  "use strict";
  if (/[?&]srs=0/.test(location.search) || window.DiisooSRS) return;
  var CLE = "diisoo_srs", PAS = [1, 3, 7, 14, 30];
  function jour(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function plus(n) { var d = new Date(); d.setDate(d.getDate() + n); return jour(d); }
  function lire() { try { return JSON.parse(localStorage.getItem(CLE) || "{}") || {}; } catch (e) { return {}; } }
  function ecrire(o) { try { localStorage.setItem(CLE, JSON.stringify(o)); } catch (e) {} }
  function noter(cle, ok) {
    if (!cle) return;
    var o = lire(), e = o[cle] || { m: 0, n: plus(0), j: "" }, auj = jour();
    if (ok) {
      if (e.j === auj && e.ok) return;               /* un seul gain de niveau par jour et par phrase */
      e.m = Math.min(4, (e.m || 0) + 1); e.n = plus(PAS[e.m]); e.ok = 1;
    } else {
      e.m = 0; e.n = plus(1); e.ok = 0;
    }
    e.j = auj; o[cle] = e; ecrire(o);
  }
  function dues(max, filtre) {
    var o = lire(), auj = jour(), r = [];
    Object.keys(o).forEach(function (k) { if (o[k].n <= auj && (!filtre || filtre(k))) r.push(k); });
    r.sort(function (a, b) { return (o[a].m - o[b].m) || (o[a].n < o[b].n ? -1 : 1); });
    return typeof max === "number" ? r.slice(0, max) : r;
  }
  function pour(n, filtre) {                         /* nombre de phrases dues dans n jours */
    var o = lire(), lim = plus(n);
    return Object.keys(o).filter(function (k) { return o[k].n <= lim && (!filtre || filtre(k)); }).length;
  }
  window.DiisooSRS = { noter: noter, dues: dues, pour: pour, lire: lire };

  function brancher() {
    var f = window.bumpStat;
    if (typeof f !== "function" || f.__srs) return false;
    var g = function (store, cle, champ) {
      var r = f.apply(this, arguments);
      try { if (store === "diisoo_word_stats" && (champ === "correct" || champ === "wrong")) noter(cle, champ === "correct"); } catch (e) {}
      return r;
    };
    g.__srs = 1; try { for (var kk in f) if (/^__/.test(kk) && !(kk in g)) g[kk] = f[kk]; } catch (e) {} window.bumpStat = g; return true;
  }
  var n = 0, t = setInterval(function () { n++; if (brancher() || n > 60) clearInterval(t); }, 500);
  brancher();
})();
