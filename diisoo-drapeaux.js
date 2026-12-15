/* diisoo-drapeaux.js : de vrais drapeaux dessines a la place des drapeaux emoji.
 * Pourquoi : sous Windows, les drapeaux emoji s'affichent en lettres (SN, GB). Une personne qui ne sait pas lire
 * doit voir le drapeau du Senegal. Le texte d'origine reste dans la page (textContent inchange), seule l'image est ajoutee.
 * Interrupteur : ?drapeaux=0 coupe, ?drapeaux=1 remet. */
(function () {
  "use strict";
  if (window.DiisooDrapeaux) return;
  try {
    var q = new URLSearchParams(location.search);
    if (q.get("drapeaux") === "0") localStorage.setItem("diisoo_drapeaux", "0");
    if (q.get("drapeaux") === "1") localStorage.setItem("diisoo_drapeaux", "1");
    if (localStorage.getItem("diisoo_drapeaux") === "0") return;
  } catch (e) {}

  function etoile(cx, cy, R, r) {
    var p = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R;
      p.push((cx + rr * Math.cos(a)).toFixed(3) + "," + (cy + rr * Math.sin(a)).toFixed(3));
    }
    return p.join(" ");
  }
  function bandesV(c) { return c.map(function (x, i) { return '<rect x="' + i + '" width="1.01" height="2" fill="' + x + '"/>'; }).join(""); }
  function bandesH(c, h) { var y = 0; return c.map(function (x, i) { var e = '<rect y="' + y + '" width="3" height="' + h[i] + '.01" fill="' + x + '"/>'; y += h[i]; return e; }).join(""); }

  function usa() {
    var s = "";
    for (var i = 0; i < 13; i++) s += '<rect y="' + (i * 2 / 13).toFixed(3) + '" width="3" height="' + (2 / 13 + 0.005).toFixed(3) + '" fill="' + (i % 2 ? "#fff" : "#B22234") + '"/>';
    s += '<rect width="1.35" height="' + (7 * 2 / 13).toFixed(3) + '" fill="#3C3B6E"/>';
    for (var r = 0; r < 5; r++) for (var c = 0; c < 6; c++) s += '<circle cx="' + (0.12 + c * 0.2).toFixed(2) + '" cy="' + (0.11 + r * 0.2).toFixed(2) + '" r="0.036" fill="#fff"/>';
    return s;
  }

  var DESSINS = {
    SN: bandesV(["#00853F", "#FDEF42", "#E31B23"]) + '<polygon points="' + etoile(1.5, 1.02, 0.34, 0.13) + '" fill="#00853F"/>',
    FR: bandesV(["#0055A4", "#FFFFFF", "#EF4135"]),
    IT: bandesV(["#009246", "#FFFFFF", "#CE2B37"]),
    BE: bandesV(["#000000", "#FAE042", "#ED2939"]),
    DE: bandesH(["#000000", "#DD0000", "#FFCE00"], [0.667, 0.667, 0.666]),
    ES: bandesH(["#AA151B", "#F1BF00", "#AA151B"], [0.5, 1, 0.5]),
    CN: '<rect width="3" height="2" fill="#DE2910"/><polygon points="' + etoile(0.5, 0.52, 0.3, 0.115) + '" fill="#FFDE00"/>' +
        '<polygon points="' + etoile(1.0, 0.2, 0.09, 0.035) + '" fill="#FFDE00"/><polygon points="' + etoile(1.2, 0.42, 0.09, 0.035) + '" fill="#FFDE00"/>' +
        '<polygon points="' + etoile(1.2, 0.72, 0.09, 0.035) + '" fill="#FFDE00"/><polygon points="' + etoile(1.0, 0.94, 0.09, 0.035) + '" fill="#FFDE00"/>',
    CA: '<rect width="3" height="2" fill="#fff"/><rect width="0.75" height="2" fill="#E8112D"/><rect x="2.25" width="0.75" height="2" fill="#E8112D"/>' +
        '<polygon points="1.5,0.3 1.62,0.62 1.9,0.5 1.8,0.92 2.02,1.02 1.64,1.3 1.66,1.56 1.5,1.48 1.34,1.56 1.36,1.3 0.98,1.02 1.2,0.92 1.1,0.5 1.38,0.62" fill="#E8112D"/>',
    US: usa(),
    GB: '<rect width="3" height="2" fill="#012169"/><path d="M0,0 L3,2 M3,0 L0,2" stroke="#fff" stroke-width="0.34"/>' +
        '<path d="M0,0 L3,2 M3,0 L0,2" stroke="#C8102E" stroke-width="0.14"/><path d="M1.5,0 V2 M0,1 H3" stroke="#fff" stroke-width="0.6"/>' +
        '<path d="M1.5,0 V2 M0,1 H3" stroke="#C8102E" stroke-width="0.36"/>'
  };
  var NOMS = {
    fr: { SN: "Sénégal", FR: "France", GB: "Royaume-Uni", US: "États-Unis", CN: "Chine", ES: "Espagne", DE: "Allemagne", IT: "Italie", BE: "Belgique", CA: "Canada" },
    en: { SN: "Senegal", FR: "France", GB: "United Kingdom", US: "United States", CN: "China", ES: "Spain", DE: "Germany", IT: "Italy", BE: "Belgium", CA: "Canada" }
  };
  function langue() { try { return localStorage.getItem("diisoo_lang") === "en" ? "en" : "fr"; } catch (e) { return "fr"; } }

  var css = ".dflag{display:inline-block;width:1.45em;height:1em;vertical-align:-.14em;border-radius:.14em;background-size:100% 100%;background-repeat:no-repeat;" +
    "color:transparent;text-indent:-9999px;overflow:hidden;white-space:nowrap;line-height:1;font-size:inherit;box-shadow:0 0 0 1px rgba(255,255,255,.28),0 1px 3px rgba(0,0,0,.35)}";
  Object.keys(DESSINS).forEach(function (k) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2" preserveAspectRatio="none">' + DESSINS[k] + "</svg>";
    css += ".dflag.f" + k + '{background-image:url("data:image/svg+xml,' + encodeURIComponent(svg) + '")}';
  });
  var vars = ":root{";
  ["SN", "GB", "FR"].forEach(function (k) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 2" preserveAspectRatio="none">' + DESSINS[k] + "</svg>";
    vars += "--dflag-" + k.toLowerCase() + ':url("data:image/svg+xml,' + encodeURIComponent(svg) + '");';
  });
  css = vars + "}" + css;
  var st = document.createElement("style"); st.id = "diisoo-drapeaux-css"; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  var RE = /[\u{1F1E6}-\u{1F1FF}]{2}/gu;
  function code(paire) {
    var a = paire.codePointAt(0) - 0x1F1E6 + 65, b = paire.codePointAt(2) - 0x1F1E6 + 65;
    return String.fromCharCode(a, b);
  }
  var IGNORE = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, NOSCRIPT: 1, TITLE: 1, SELECT: 1 };
  function traiterTexte(n) {
    var p = n.parentNode;
    if (!p || !(p.closest && p.closest("#ds-panel")) || IGNORE[p.nodeName] || (p.classList && p.classList.contains("dflag")) || (p.isContentEditable)) return;
    var t = n.nodeValue; if (!t || t.length < 4) return;
    RE.lastIndex = 0; if (!RE.test(t)) return;
    RE.lastIndex = 0;
    var frag = document.createDocumentFragment(), dernier = 0, m, n1 = NOMS[langue()], touche = false;
    while ((m = RE.exec(t))) {
      var c = code(m[0]);
      if (!DESSINS[c]) continue;
      if (m.index > dernier) frag.appendChild(document.createTextNode(t.slice(dernier, m.index)));
      var s = document.createElement("span");
      s.className = "dflag f" + c; s.setAttribute("role", "img"); s.setAttribute("aria-label", n1[c] || c);
      s.textContent = m[0];
      frag.appendChild(s); dernier = m.index + m[0].length; touche = true;
    }
    if (!touche) return;
    if (dernier < t.length) frag.appendChild(document.createTextNode(t.slice(dernier)));
    p.replaceChild(frag, n);
  }
  function parcourir(racine) {
    if (!racine) return;
    if (racine.nodeType === 3) { traiterTexte(racine); return; }
    if (racine.nodeType !== 1 || IGNORE[racine.nodeName]) return;
    var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, null), liste = [], x;
    while ((x = w.nextNode())) { if (x.nodeValue && x.nodeValue.length >= 4) liste.push(x); }
    for (var i = 0; i < liste.length; i++) traiterTexte(liste[i]);
  }

  var file = [], minuterie = 0;
  function vider() {
    minuterie = 0;
    var l = file; file = [];
    for (var i = 0; i < l.length; i++) { try { if (l[i].isConnected !== false) parcourir(l[i]); } catch (e) {} }
  }
  function planifier(n) { file.push(n); if (!minuterie) minuterie = setTimeout(vider, 40); }
  function demarrer() {
    parcourir(document.body);
    try {
      new MutationObserver(function (ms) {
        for (var i = 0; i < ms.length; i++) {
          var m = ms[i];
          if (m.type === "characterData") planifier(m.target);
          else for (var j = 0; j < m.addedNodes.length; j++) planifier(m.addedNodes[j]);
        }
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
  }
  if (document.body) demarrer(); else document.addEventListener("DOMContentLoaded", demarrer);

  window.DiisooDrapeaux = { parcourir: parcourir, codes: Object.keys(DESSINS) };
})();
