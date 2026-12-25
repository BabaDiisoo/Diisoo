/* diisoo-question-jour.js v2 : « Ta mission du jour » (2 minutes, à voix haute) en haut de l'accueil + serie de jours.
 * v2 (24 déc. 2026, cahier « Rétention » de Babacar) : une mission par jour dans un ordre fixe (5 questions faciles, puis marché, métier, ville, visa, études),
 * carte unique en haut de l'accueil, ouverture directe avec ?mission=1 (lien des rappels), fin de mission : ce que tu sais faire, ta série, la mission de demain.
 * Mêmes phrases qu'en v1 (aucune nouvelle phrase anglaise). Traces : mission_vue, mission_commencee, mission_terminee, rappel_clique, retour_j1/j3/j7.
 * Interrupteur : ?mission=0 (pour la session) remet l'accueil d'avant. */
(function () {
  "use strict";
  var Q = [
    ["Why do you want to study in Canada?", "I want to study in Canada because I want to improve my skills."],
    ["What is your name and where are you from?", "My name is Awa and I am from Senegal."],
    ["What do you do for a living?", "I work in a travel agency in Thies."],
    ["Why do you want to visit France?", "I want to visit France to see my family and discover the country."],
    ["How long will you stay?", "I will stay for two weeks."],
    ["Who will pay for your trip?", "I will pay for the trip myself."],
    ["Do you have family in the country you want to visit?", "Yes, I have a cousin who lives there."],
    ["What is the purpose of your visit?", "The purpose of my visit is tourism."],
    ["Where will you stay?", "I will stay at a hotel in the city center."],
    ["Do you have a return ticket?", "Yes, I have a return ticket for the same month."],
    ["Do you have a job in your country?", "Yes, I have a job and my family is in Senegal."],
    ["Are you married?", "Yes, I am married and I have two children."],
    ["Why should you receive this scholarship?", "I should receive it because I am motivated and I want to help my community."],
    ["What will you study?", "I will study business management."],
    ["Why did you choose this university?", "I chose this university because it has a good program."],
    ["How will you pay for your studies?", "My family will pay for my studies."],
    ["What are your plans after your studies?", "After my studies, I will come back to Senegal and start my business."],
    ["Have you travelled abroad before?", "Yes, I travelled to Gambia last year."],
    ["Tell me about your job.", "I work in a travel agency. I help customers book flights and hotels."],
    ["How is your English?", "My English is good and I practise every day."],
    ["Why do you want to learn English?", "I want to learn English for my studies and my work."],
    ["Can you describe your family?", "I have a big family. I live with my parents and my two sisters."],
    ["What do you do in your free time?", "In my free time, I like football and music."],
    ["Tell me about your hometown.", "I come from Thies. It is a busy city near Dakar."],
    ["What is your favourite food?", "My favourite food is chicken with rice."],
    ["What time do you get up?", "I get up at six o'clock every morning."],
    ["Can you introduce your business?", "I sell clothes and I want to grow my business."],
    ["How much does this cost?", "This costs ten thousand francs."],
    ["Can you give me a discount?", "Can you give me a better price, please?"],
    ["Where is the nearest bank?", "The bank is next to the market, on the left."]
  ];
  var FR = ["Pourquoi veux-tu étudier au Canada ?", "Comment t'appelles-tu et d'où viens-tu ?", "Que fais-tu comme travail ?", "Pourquoi veux-tu visiter la France ?", "Combien de temps vas-tu rester ?", "Qui paiera ton voyage ?", "As-tu de la famille dans le pays que tu veux visiter ?", "Quel est le but de ta visite ?", "Où vas-tu loger ?", "As-tu un billet retour ?", "As-tu un emploi dans ton pays ?", "Es-tu marié(e) ?", "Pourquoi devrais-tu recevoir cette bourse ?", "Qu'est-ce que tu vas étudier ?", "Pourquoi as-tu choisi cette université ?", "Comment vas-tu payer tes études ?", "Quels sont tes projets après tes études ?", "As-tu déjà voyagé à l'étranger ?", "Parle-moi de ton travail.", "Comment est ton anglais ?", "Pourquoi veux-tu apprendre l'anglais ?", "Peux-tu décrire ta famille ?", "Que fais-tu pendant ton temps libre ?", "Parle-moi de ta ville natale.", "Quel est ton plat préféré ?", "À quelle heure te lèves-tu ?", "Peux-tu présenter ton entreprise ?", "Combien ça coûte ?", "Peux-tu me faire une réduction ?", "Où est la banque la plus proche ?"];
  /* Les 5 premières questions sont des questions de départ très simples, avec la traduction. Ensuite, une question par jour. */
  var FACILE = [
    ["What is your name?", "My name is Awa.", "Comment t'appelles-tu ?"],
    ["Where are you from?", "I am from Senegal.", "D'où viens-tu ?"],
    ["How are you today?", "I am fine, thank you.", "Comment vas-tu aujourd'hui ?"],
    ["Do you like football?", "Yes, I like football.", "Aimes-tu le football ?"],
    ["What do you eat in the morning?", "I eat bread and coffee.", "Que manges-tu le matin ?"]
  ];
  function lire(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ecrire(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  /* v2 : le suivi se charge parfois après ce fichier ; on garde la trace et on réessaie quelques secondes */
  var attente = [];
  function noter(n, d) {
    try {
      if (window.DiisooSuivi && DiisooSuivi.noter) { while (attente.length) { var a = attente.shift(); DiisooSuivi.noter("action", a[0], a[1]); } DiisooSuivi.noter("action", n, d || ""); return; }
      if (attente.push([n, d || ""]) === 1) { var k = 0; (function encore() { if (window.DiisooSuivi && DiisooSuivi.noter) { var b = attente.shift(); if (b) noter(b[0], b[1]); return; } if (++k < 30) setTimeout(encore, 1000); })(); }
    } catch (e) {}
  }
  function jour(dec) { var d = new Date(); d.setDate(d.getDate() + (dec || 0)); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function idx() { var d = new Date(); var n = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 86400000); return ((n % Q.length) + Q.length) % Q.length; }
  function etat() { var e; try { e = JSON.parse(lire("diisoo_qj") || "{}"); } catch (x) { e = {}; } return { last: e.last || "", serie: e.serie || 0, tot: e.tot || 0 }; }
  function serieActive() { var e = etat(); return (e.last === jour(0) || e.last === jour(-1)) ? e.serie : 0; }
  function faitAujourdhui() { return etat().last === jour(0); }

  var st = document.createElement("style");
  st.textContent =
    "#dqj{order:3;display:flex;align-items:center;gap:10px;width:100%;min-height:50px;padding:6px 14px;border-radius:16px;border:1px solid #2A3454;background:#141A2B;color:#F6F1E7;text-align:left}" +
    "#dqj .a{font-size:22px}#dqj .t{flex:1;font-size:14.5px;font-weight:800;line-height:1.2}#dqj .t small{display:block;font-size:12px;font-weight:600;color:#A69C86}" +
    "#dqj .s{font-size:13px;font-weight:800;color:#FFAA3C;white-space:nowrap}#dqj.ok{border-color:#25D366}#dqj.ok .s{color:#25D366}" +
    "@media (max-height:700px){#screen-dashboard:not(.hidden) .grid.grid-cols-2{grid-template-rows:repeat(2,142px)!important}}" +
    "#dqo{position:fixed;inset:0;z-index:99991;background:linear-gradient(180deg,#0B0F1C,#1B1426);color:#F6F1E7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;text-align:center}" +
    "#dqo .k{font-size:12.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#F0906B}" +
    "#dqo .q{background:#F6F1E7;color:#141828;border-radius:20px;padding:14px 18px;font-size:20px;font-weight:800;line-height:1.25;max-width:320px}" +
    "#dqo .r{min-height:62px;font-size:17px;font-weight:700;line-height:1.3;max-width:320px}" +
    "#dqo button{border:0;border-radius:18px;font-weight:800;min-height:50px;padding:10px 18px;font-size:16px;width:100%;max-width:320px}" +
    "#dqo .b1{background:linear-gradient(135deg,#C2542D,#E1693F);color:#fff}#dqo .b2{background:#141A2B;color:#F6F1E7;border:1px solid #2A3454}#dqo .b3{background:transparent;color:#A69C86;min-height:40px;font-size:14px}" +
    "#dqo .m{width:88px;height:88px;border-radius:50%;max-width:88px;padding:0;font-size:34px;background:#E1693F;color:#fff}" +
    "#dqo .m.on{animation:dqp 1s infinite}@keyframes dqp{0%{box-shadow:0 0 0 0 rgba(225,105,63,.6)}100%{box-shadow:0 0 0 26px rgba(225,105,63,0)}}" +
    "#dqo .ok{color:#25D366}#dqo .or{color:#FFAA3C}";
  document.head.appendChild(st);

  function parler(t) { try { if (typeof speak === "function") return speak(t, "en-US", 0.9); } catch (e) {} }
  function ouvrir() {
    if (document.getElementById("dqo")) return;
    var e0 = etat(), facile = e0.tot < 5, i = idx(), qq = facile ? FACILE[e0.tot] : Q[i], trad = facile ? qq[2] : FR[i];
    var o = document.createElement("div"); o.id = "dqo";
    o.innerHTML =
      '<div class="k">Question du jour' + (facile ? ' · pour démarrer' : '') + '</div>' +
      '<div class="q">' + qq[0] + '</div>' +
      (facile ? '<div class="r" style="min-height:0;color:#C9BFA8">🇫🇷 ' + trad + '</div>' : '<button class="b3" id="dqo-tr" type="button">🇫🇷 Voir la traduction</button>') +
      '<button class="b2" id="dqo-ec" type="button">🔊 Écouter la question</button>' +
      '<button class="m" id="dqo-mic" type="button" aria-label="Parler">🎙️</button>' +
      '<div class="r" id="dqo-r">Touche le micro et réponds en anglais.</div>' +
      '<div id="dqo-fin" style="display:none;width:100%;flex-direction:column;gap:8px;align-items:center">' +
      '<button class="b2" id="dqo-mod" type="button">🔊 Écouter une réponse modèle</button>' +
      '<button class="b1" id="dqo-sh" type="button">Partager sur WhatsApp</button></div>' +
      '<button class="b3" id="dqo-x" type="button">Fermer</button>';
    document.body.appendChild(o);
    var r = document.getElementById("dqo-r"), mic = document.getElementById("dqo-mic"), fin = document.getElementById("dqo-fin");
    var btr = document.getElementById("dqo-tr");
    if (btr) btr.onclick = function () { noter("qj_traduction"); btr.outerHTML = '<div class="r" style="min-height:0;color:#C9BFA8">🇫🇷 ' + trad + '</div>'; };
    document.getElementById("dqo-ec").onclick = function () { parler(qq[0]); };
    document.getElementById("dqo-mod").onclick = function () { parler(qq[1]); };
    document.getElementById("dqo-x").onclick = function () { o.remove(); majCarte(); };
    document.getElementById("dqo-sh").onclick = function () {
      var txt = "Ma question d'entretien du jour sur Diisoo : « " + qq[0] + " ». Essaie, c'est gratuit : https://diisoo.sn/?source=whatsapp";
      noter("qj_partage");
      try { if (navigator.share) { navigator.share({ text: txt }); return; } } catch (e) {}
      window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank");
    };
    var enCours = false;
    mic.onclick = function () {
      if (enCours) return;
      if (typeof startListening !== "function") { r.textContent = "Ton micro n'est pas disponible ici."; return; }
      enCours = true; mic.classList.add("on"); r.textContent = "Je t'écoute...";
      var h = null; try { h = startListening("en-US", 7000, false); } catch (e) { h = null; }
      Promise.resolve(h && h.promise ? h.promise : h).then(function (res) {
        enCours = false; mic.classList.remove("on");
        var t = res && res.text ? String(res.text).trim() : "";
        if (res && (res.unsupported || (res.error && !t))) { r.textContent = "Micro bloqué. Autorise-le dans le navigateur, puis réessaie."; return; }
        if (!t) { r.innerHTML = '<span class="or">Je n\'ai rien entendu.</span> Rapproche le téléphone et réessaie.'; return; }
        var n = t.split(/\s+/).length;
        if (n < (facile ? 2 : 3)) { r.innerHTML = '<span class="or">Essaie une phrase plus longue.</span><br>« ' + t.replace(/</g, "&lt;") + ' »'; return; }
        var e = etat(), s = e.serie;
        if (e.last !== jour(0)) { s = (e.last === jour(-1)) ? e.serie + 1 : 1; ecrire("diisoo_qj", JSON.stringify({ last: jour(0), serie: s, tot: e.tot + 1 })); }
        r.innerHTML = '<span class="ok">Bravo ! Série : ' + s + ' jour' + (s > 1 ? 's' : '') + '</span><br>« ' + t.replace(/</g, "&lt;") + ' »';
        fin.style.display = "flex"; noter("qj_reponse", String(s)); majCarte();
      }).catch(function () { enCours = false; mic.classList.remove("on"); r.textContent = "Réessaie dans un instant."; });
    };
    noter("qj_vue");
    setTimeout(function () { parler(qq[0]); }, 700);
  }
  function majCarte() {
    var c = document.getElementById("dqj"); if (!c) return;
    var fait = faitAujourdhui(), s = serieActive();
    c.className = fait ? "ok" : "";
    c.innerHTML = '<span class="a">' + (fait ? "✅" : "🎯") + '</span><span class="t">Question du jour<small>' + (fait ? "Bravo, à demain !" : "Réponds à voix haute, 1 minute") + '</small></span><span class="s">' + (s ? "🔥 " + s : "") + '</span>';
  }
  function monter() {
    var d = document.getElementById("screen-dashboard"); if (!d) return;
    if (document.getElementById("dqj")) return;
    var rev = document.getElementById("revision-card");
    if (!rev || !rev.parentNode) return;
    var b = document.createElement("button"); b.type = "button"; b.id = "dqj";
    b.onclick = function () { if (window.DiisooMission && !coupe) ouvrirMission("carte"); else ouvrir(); };
    rev.parentNode.insertBefore(b, rev.nextSibling);
    majCarte();
  }
  var essais = 0;
  (function boucle() { try { monter(); } catch (e) {} if (++essais < 40) setTimeout(boucle, 750); })();
  try { new MutationObserver(function () { if (!document.getElementById("dqj")) { try { monter(); } catch (e) {} } }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  /* ---------- v2 : la mission du jour ---------- */
  /* Ordre des missions après les 5 faciles : index dans Q, thème, qui parle, ce que l'élève sait faire après. */
  var SUITE = [
    [27, "Au marché : donner un prix", "Ton client dit :", "donner un prix en anglais"],
    [26, "Présenter ton business", "Un client étranger te demande :", "présenter ton activité en anglais"],
    [29, "Indiquer le chemin", "Un touriste te demande :", "indiquer un lieu en anglais"],
    [2, "Ton métier", "On te demande :", "dire ce que tu fais comme travail"],
    [18, "Parler de ton travail", "On te demande :", "expliquer ton travail en deux phrases"],
    [23, "Ta ville", "Un visiteur te demande :", "présenter ta ville"],
    [21, "Ta famille", "Un ami te demande :", "décrire ta famille"],
    [24, "Ton plat préféré", "Un ami te demande :", "parler de ce que tu aimes manger"],
    [25, "Ta journée", "On te demande :", "dire à quelle heure tu te lèves"],
    [22, "Tes loisirs", "Un ami te demande :", "parler de ton temps libre"],
    [20, "Pourquoi l'anglais", "Ton professeur te demande :", "dire pourquoi tu apprends l'anglais"],
    [19, "Ton niveau d'anglais", "On te demande :", "parler de ton niveau d'anglais"],
    [17, "Tes voyages", "On te demande :", "parler d'un voyage"],
    [1, "Te présenter en entretien", "L'agent te demande :", "te présenter en entretien"],
    [7, "Visa : le but du voyage", "L'agent du consulat demande :", "donner le but de ton voyage"],
    [4, "Visa : la durée", "L'agent du consulat demande :", "dire combien de temps tu restes"],
    [8, "Visa : le logement", "L'agent du consulat demande :", "dire où tu vas loger"],
    [5, "Visa : qui paie", "L'agent du consulat demande :", "dire qui paie ton voyage"],
    [9, "Visa : le billet retour", "L'agent du consulat demande :", "parler de ton billet retour"],
    [10, "Visa : ton emploi", "L'agent du consulat demande :", "prouver que tu as un emploi"],
    [3, "Visa : pourquoi la France", "L'agent du consulat demande :", "expliquer pourquoi tu voyages"],
    [6, "Visa : ta famille là-bas", "L'agent du consulat demande :", "parler de ta famille à l'étranger"],
    [11, "Visa : ta situation", "L'agent du consulat demande :", "parler de ta situation familiale"],
    [0, "Études : pourquoi le Canada", "Le jury demande :", "expliquer ton projet d'études"],
    [13, "Études : ta filière", "Le jury demande :", "dire ce que tu vas étudier"],
    [14, "Études : l'université", "Le jury demande :", "expliquer ton choix d'université"],
    [15, "Études : le financement", "Le jury demande :", "dire comment tu paies tes études"],
    [16, "Études : tes projets", "Le jury demande :", "parler de tes projets"],
    [12, "Bourse : ta motivation", "Le jury demande :", "défendre ta candidature à une bourse"]
  ];
  var FACILE_META = [
    ["Ton prénom", "dire ton prénom"], ["D'où tu viens", "dire d'où tu viens"], ["Comment ça va", "répondre à « How are you? »"],
    ["Ce que tu aimes", "dire ce que tu aimes"], ["Ton petit-déjeuner", "dire ce que tu manges le matin"]
  ];
  function mission(n) {
    n = Math.max(0, n | 0);
    if (n < FACILE.length) return { n: n, theme: FACILE_META[n][0], qui: "Quelqu'un te demande :", q: FACILE[n][0], rep: FACILE[n][1], fr: FACILE[n][2], sait: FACILE_META[n][1], facile: true };
    var k = n - FACILE.length, m = SUITE[k % SUITE.length];
    return { n: n, theme: m[1], qui: m[2], q: Q[m[0]][0], rep: Q[m[0]][1], fr: FR[m[0]], sait: m[3], facile: false };
  }
  /* mission d'aujourd'hui : celle qu'on vient de faire si c'est fait, sinon la suivante */
  function missionAuj() { var e = etat(); return mission(e.last === jour(0) ? e.tot - 1 : e.tot); }
  function missionDemain() { return mission(etat().tot); } /* faite aujourd'hui : la suivante ; pas faite : elle attend encore demain */
  /* la série affichée est celle de l'appli (diisoo_streak), la même que sur l'accueil */
  function serieApp() { try { return ((JSON.parse(lire("diisoo_streak") || "null")) || {}).count || 0; } catch (e) { return 0; } }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var coupe = false; try { var qm = new URLSearchParams(location.search).get("mission"); if (qm === "0") sessionStorage.setItem("diisoo_mission", "0"); if (qm === "1") sessionStorage.removeItem("diisoo_mission"); coupe = sessionStorage.getItem("diisoo_mission") === "0"; } catch (e) {}

  /* Retour J1 / J3 / J7 mesuré sur l'appareil (une trace par palier) */
  (function retours() {
    try {
      var d0 = lire("diisoo_1re_visite"); if (!d0) { d0 = jour(0); ecrire("diisoo_1re_visite", d0); return; }
      var ecart = Math.round((Date.parse(jour(0)) - Date.parse(d0)) / 864e5), vus = lire("diisoo_retours") || "";
      [1, 3, 7].forEach(function (j) { if (ecart === j && vus.indexOf("j" + j) < 0) { vus += "j" + j; ecrire("diisoo_retours", vus); setTimeout(function () { noter("retour_j" + j); }, 4000); } });
    } catch (e) {}
  })();
  var depuisRappel = /[?&]source=rappel/.test(location.search), rappelType = (/[?&]rp=(j1|j3)/.exec(location.search) || [])[1] || "";
  if (depuisRappel) setTimeout(function () { noter("rappel_clique", rappelType); }, 3000);

  function ouvrirMission(source) {
    if (document.getElementById("dqo")) return;
    var m = missionAuj(), deja = faitAujourdhui(), d = missionDemain();
    if (deja) m = missionDemain(); /* déjà faite : on peut s'entraîner sur celle de demain sans compter deux fois */
    var o = document.createElement("div"); o.id = "dqo";
    o.innerHTML =
      '<div class="k">🎯 Mission du jour · ' + esc(m.theme) + '</div>' +
      '<div class="r" style="min-height:0;font-size:15px;color:#C9BFA8">' + esc(m.qui) + '</div>' +
      '<div class="q">' + esc(m.q) + '</div>' +
      '<div class="r" style="min-height:0;font-size:15px">Tu réponds quoi ?</div>' +
      (m.facile ? '<div class="r" style="min-height:0;color:#C9BFA8">🇫🇷 ' + esc(m.fr) + '</div>' : '<button class="b3" id="dqo-tr" type="button">🇫🇷 Voir la traduction</button>') +
      '<button class="b2" id="dqo-ec" type="button">🔊 Écouter</button>' +
      '<button class="m" id="dqo-mic" type="button" aria-label="Parler">🎙️</button>' +
      '<div class="r" id="dqo-r">Touche le micro et réponds à voix haute.</div>' +
      '<div id="dqo-fin" style="display:none;width:100%;flex-direction:column;gap:8px;align-items:center">' +
      '<button class="b2" id="dqo-mod" type="button">🔊 Écouter une bonne réponse</button>' +
      '<div id="dqo-dem" style="width:100%;max-width:320px;border:1px dashed #2A3454;border-radius:16px;padding:10px 14px;text-align:left;font-size:14.5px;color:#C9BFA8"></div>' +
      '<button class="b1" id="dqo-ok" type="button">Continuer</button></div>' +
      '<button class="b3" id="dqo-x" type="button">Fermer</button>';
    document.body.appendChild(o);
    var r = document.getElementById("dqo-r"), mic = document.getElementById("dqo-mic"), fin = document.getElementById("dqo-fin");
    var btr = document.getElementById("dqo-tr");
    if (btr) btr.onclick = function () { noter("qj_traduction"); btr.outerHTML = '<div class="r" style="min-height:0;color:#C9BFA8">🇫🇷 ' + esc(m.fr) + '</div>'; };
    document.getElementById("dqo-ec").onclick = function () { parler(m.q); };
    document.getElementById("dqo-mod").onclick = function () { parler(m.rep); };
    var fermer = function () { o.remove(); majCarte(); majMission(); };
    document.getElementById("dqo-x").onclick = fermer;
    document.getElementById("dqo-ok").onclick = fermer;
    var enCours = false;
    mic.onclick = function () {
      if (enCours) return;
      if (typeof startListening !== "function") { r.textContent = "Ton micro n'est pas disponible ici."; return; }
      enCours = true; mic.classList.add("on"); r.textContent = "Je t'écoute...";
      var h = null; try { h = startListening("en-US", 7000, false); } catch (e) { h = null; }
      Promise.resolve(h && h.promise ? h.promise : h).then(function (res) {
        enCours = false; mic.classList.remove("on");
        var t = res && res.text ? String(res.text).trim() : "";
        if (res && (res.unsupported || (res.error && !t))) { r.textContent = "Micro bloqué. Autorise-le dans le navigateur, puis réessaie."; return; }
        if (!t) { r.innerHTML = '<span class="or">Je n\'ai rien entendu.</span> Rapproche le téléphone et réessaie.'; return; }
        if (t.split(/\s+/).length < (m.facile ? 2 : 3)) { r.innerHTML = '<span class="or">Essaie une phrase plus longue.</span><br>« ' + esc(t) + ' »'; return; }
        var e = etat(), s = e.serie;
        if (e.last !== jour(0)) { s = (e.last === jour(-1)) ? e.serie + 1 : 1; ecrire("diisoo_qj", JSON.stringify({ last: jour(0), serie: s, tot: e.tot + 1 })); noter("mission_terminee", String(m.n) + "|" + (source || "accueil"));
          try { if (typeof addXP === "function") addXP(10); if (typeof bumpDailyGoal === "function") bumpDailyGoal(1); if (typeof updateStreak === "function") updateStreak(); } catch (x) {}
          try { if (window.DiisooRappel && DiisooRappel.sync) DiisooRappel.sync(); } catch (x) {} }
        s = serieApp() || s;
        var dem = missionDemain();
        r.innerHTML = '<span class="ok">Bravo ! Tu sais maintenant ' + esc(m.sait) + '.</span><br>🔥 Série : ' + s + ' jour' + (s > 1 ? 's' : '') + '<br><span style="color:#C9BFA8">« ' + esc(t) + ' »</span>';
        document.getElementById("dqo-dem").innerHTML = '🔒 <b style="color:#F6F1E7">Demain : ' + esc(dem.theme) + '</b><br>' + esc(dem.qui) + ' … (2 min)';
        mic.style.display = "none"; fin.style.display = "flex"; noter("qj_reponse", String(s)); majCarte(); majMission();
      }).catch(function () { enCours = false; mic.classList.remove("on"); r.textContent = "Réessaie dans un instant."; });
    };
    noter("mission_commencee", String(m.n) + "|" + (source || "accueil") + (deja ? "|bonus" : ""));
    setTimeout(function () { parler(m.q); }, 700);
  }

  /* Carte unique en haut de l'accueil, avant la leçon et les cours */
  var stM = document.createElement("style");
  stM.textContent =
    "#dmj{display:flex;flex-direction:column;gap:4px;width:100%;margin:0 0 10px;padding:12px 14px;border-radius:20px;border:1px solid #E1693F;background:linear-gradient(135deg,#2A1A14,#141A2B);color:#F6F1E7;text-align:left}" +
    "#dmj .l1{display:flex;justify-content:space-between;align-items:baseline;font-size:12.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#F3A94E}" +
    "#dmj .l1 small{letter-spacing:0;text-transform:none;font-size:13px;color:#FFAA3C}" +
    "#dmj .th{font-size:17px;font-weight:800;line-height:1.2}#dmj .qq{font-size:13.5px;color:#C9BFA8;font-weight:600}" +
    "#dmj .go{margin-top:4px;border:0;border-radius:14px;min-height:46px;font-size:16.5px;font-weight:800;background:linear-gradient(135deg,#F3A94E,#E1693F);color:#1A1208}" +
    "#dmj.ok{border-color:#25D366}#dmj.ok .go{background:#141A2B;color:#F6F1E7;border:1px solid #2A3454}" +
    /* 24 déc. : la leçon passe en carte sombre, l'orange est réservé à la mission */
    "#dmj+.ds-go{background:#141A2B;border:1px solid #2A3454;color:#F6F1E7}#dmj+.ds-go i{background:linear-gradient(135deg,#F3A94E,#E1693F);color:#1A1208}" +
    "#dmj+.ds-go small{color:#F3A94E;opacity:1}#dmj+.ds-go em{color:#A69C86}";
  document.head.appendChild(stM);
  var vueNotee = "";
  function majMission() {
    var c = document.getElementById("dmj"); if (!c) return;
    var fait = faitAujourdhui(), s = serieApp(), m = fait ? missionDemain() : missionAuj();
    c.className = fait ? "ok" : "";
    c.innerHTML = '<div class="l1"><span>' + (fait ? "✅ Mission faite" : "🎯 Ta mission du jour · 2 minutes") + '</span></div>' +
      '<div class="th">' + (fait ? "Demain : " : "") + esc(m.theme) + '</div>' +
      '<div class="qq">' + (fait ? "🔒 Reviens demain pour la débloquer." : esc(m.qui) + " « " + esc(m.q) + " »") + '</div>' +
      '<button type="button" class="go">' + (fait ? "🔁 S'entraîner encore" : "🎙️ Commencer à voix haute") + '</button>';
    c.querySelector(".go").onclick = function () { ouvrirMission("accueil"); };
    noterVue();
  }
  function noterVue() {
    var c = document.getElementById("dmj");
    if (!c || vueNotee === jour(0) || !c.offsetParent) return;
    vueNotee = jour(0); noter("mission_vue", faitAujourdhui() ? "faite" : String(missionAuj().n));
  }
  function monterMission() {
    if (coupe || document.documentElement.getAttribute("data-lang") === "en") { var v = document.getElementById("dmj"); if (v) v.remove(); return; }
    var p = document.getElementById("ds-panel"); if (!p) return;
    var go = p.querySelector(".ds-go"), ref = go || p.firstElementChild; if (!ref) return;
    var c = document.getElementById("dmj");
    if (c && c.parentNode === ref.parentNode && c.nextElementSibling === ref) { noterVue(); return; }
    if (!c) { c = document.createElement("div"); c.id = "dmj"; }
    ref.parentNode.insertBefore(c, ref); majMission();
  }
  /* 24 déc. (diagnostic général) : une mission facile déjà vue dans la leçon (ex. « Ton prénom » après « Se présenter »)
     est sautée, pour que « Demain » annonce un vrai sujet nouveau. Ne touche ni la série ni le jour de la dernière mission. */
  function sauterVues(mots) {
    try {
      var vus = (mots || []).map(function (w) { return String(w && w.en || "").toLowerCase().replace(/[^a-z ]/g, "").trim().split(" ").slice(0, 3).join(" "); });
      var e = etat(), t = e.tot, avant = t;
      if (e.last === jour(0)) return 0; /* mission déjà faite aujourd'hui : on ne change rien */
      while (t < FACILE.length) {
        var cle = String(FACILE[t][1]).toLowerCase().replace(/[^a-z ]/g, "").trim().split(" ").slice(0, 3).join(" ");
        if (vus.indexOf(cle) < 0) break;
        t++;
      }
      if (t !== avant) { var o = {}; try { o = JSON.parse(lire("diisoo_qj") || "{}") || {}; } catch (x) {} o.tot = t; ecrire("diisoo_qj", JSON.stringify(o)); noter("mission_sautee", avant + ">" + t); }
      return t - avant;
    } catch (x) { return 0; }
  }
  window.DiisooMission = { ouvrir: ouvrirMission, aujourdhui: missionAuj, demain: missionDemain, fait: faitAujourdhui, serie: serieApp, sauterVues: sauterVues };
  if (!coupe) {
    var essaisM = 0;
    (function boucleM() { try { monterMission(); } catch (e) {} if (++essaisM < 40) setTimeout(boucleM, 750); })();
    try { new MutationObserver(function () { try { monterMission(); } catch (e) {} }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    /* Lien des rappels : ?mission=1 ouvre directement la mission */
    if (/[?&]mission=1/.test(location.search)) {
      var essaiO = 0;
      (function ouvrirQuandPret() { if (document.getElementById("ds-panel") && typeof startListening === "function") { ouvrirMission(depuisRappel ? "rappel" : "lien"); return; } if (++essaiO < 30) setTimeout(ouvrirQuandPret, 500); })();
    }
  }

})();
