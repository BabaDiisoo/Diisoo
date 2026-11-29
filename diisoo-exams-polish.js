/* diisoo-exams-polish.js v1 : mise en page plus sobre de l'écran « Format réel » des examens (liste des parties compacte, tests en cartes avec pastille numérotée).
 * CSS seulement : aucune action ne change. Interrupteur : ?polish=0. Fichier autonome. */
(function () {
  "use strict";
  if (window.__diisooExamsPolish) return; window.__diisooExamsPolish = true;
  try { if (new URLSearchParams(location.search).get("polish") === "0") return; } catch (e) {}
  var st = document.createElement("style");
  st.textContent =
    "#dii-fmt .fm-box{padding:14px 16px 20px}" +
    "#dii-fmt .fm-box h3{font-size:20px;line-height:1.2;margin:4px 0 10px;text-align:center;letter-spacing:-.01em}" +
    "#dii-fmt .fm-st{gap:6px;margin:0 0 10px}" +
    "#dii-fmt .fm-chip{padding:4px 10px;font-size:10.5px;background:#141A2B;border:1px solid #232C48;color:#B7C3E8}" +
    "#dii-fmt .fm-tl{margin:0 0 12px;border:1px solid #1E2740;border-radius:14px;background:#10162A;padding:2px 12px}" +
    "#dii-fmt .fm-tl div{padding:8px 0;font-size:13px;font-weight:600;color:#E4DCC9;border-bottom:1px solid #1B2542}" +
    "#dii-fmt .fm-tl div:last-child{border-bottom:0}" +
    "#dii-fmt .fm-tl em{font-size:11.5px;color:#8C8064;white-space:nowrap}" +
    "#dii-fmt .fm-grid{gap:8px;margin:6px 0 10px}" +
    "#dii-fmt .fm-tc{display:flex;align-items:center;gap:10px;min-height:60px;padding:8px 10px;border-radius:14px;border:1px solid #232C48;background:#121A30}" +
    "#dii-fmt .fm-tc b{flex:none;width:32px;height:32px;border-radius:50%;background:rgba(243,169,78,.14);border:1px solid rgba(243,169,78,.5);color:#F3A94E;font-size:14px;line-height:30px;text-align:center}" +
    "#dii-fmt .fm-tc small{font-size:12.5px;font-weight:600;color:#E4DCC9;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
    "#dii-fmt .fm-tc.l b{border-color:#3A4260;background:#171E36;font-size:12px}";
  st.textContent +=
    "#dii-fmt .fm-box h3{font-size:18px;line-height:1.25;padding:0 6px}" +
    "#dii-fmt .fm-tl div{display:grid!important;grid-template-columns:1fr auto;align-items:center;column-gap:12px}" +
    "#dii-fmt .fm-tl div span{min-width:0;line-height:1.3}" +
    "#dii-fmt .fm-tl em{margin:0!important;white-space:nowrap!important;min-width:56px;text-align:right;font-variant-numeric:tabular-nums}";
  document.head.appendChild(st);
})();
