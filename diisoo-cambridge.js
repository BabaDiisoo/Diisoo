/* Diisoo · Cambridge A2 Key, B1 Preliminary et B2 First : Reading & Writing, Listening, examen blanc au format réduit.
   Contenu original. Résultats = estimation de niveau, pas une note Cambridge. */
(function () {
  "use strict";
  var DATA = null, ui = null, K = null;
  var NIV = {
    a2: { nom: "Cambridge A2 Key", tuile: /Cambridge A2/, cle: "cambridge_a2", rw: 30, li: 12, ls: "diisoo_camb_a2_blancs",
      rwDesc: "Reading & Writing · 1 h · 7 parties · 32 questions (30 de lecture + 2 d'écriture)", liDesc: "Listening · 30 min · 5 parties · 25 questions", spDesc: "Speaking · 8 à 10 min à deux · 2 parties",
      R: [["r1", "Part 1 · Panneaux et messages", "Choisis ce que dit le texte"], ["r2", "Part 2 · Association", "Relie des personnes à des textes"], ["r3", "Part 3 · Texte long", "Questions à choix multiple"], ["r4", "Part 4 · Texte à trous (choix)", "Choisis le bon mot"], ["r5", "Part 5 · Texte à trous (libre)", "Écris le mot qui manque"]],
      W: ["Part 6 et 7 · Écriture", "E-mail court (25 mots) et histoire en images (35 mots)"],
      L: [["l1", "Part 1 · Mini-dialogues", "Choix multiple"], ["l2", "Part 2 · Notes à compléter", "Écris les mots entendus"], ["l3", "Part 3 · Dialogue", "Choix multiple"], ["l4", "Part 5 · Association", "Qui a fait quoi"]] },
    b1: { nom: "Cambridge B1 Preliminary", tuile: /Cambridge B1/, cle: "cambridge_b1", rw: 45, li: 14, ls: "diisoo_camb_b1_blancs",
      rwDesc: "Reading 45 min (6 parties, 32 questions) + Writing 45 min (2 parties)", liDesc: "Listening · 30 min · 4 parties · 25 questions", spDesc: "Speaking · 10 à 12 min à deux · 4 parties",
      R: [["r1", "Part 1 · Messages courts", "Choisis le but du message"], ["r2", "Part 2 · Association", "Relie des personnes à des textes"], ["r3", "Part 3 · Article", "Questions à choix multiple"], ["r4", "Part 4 · Phrases manquantes", "Choisis la phrase qui convient"], ["r5", "Part 5 · Texte à trous (choix)", "Choisis le bon mot"], ["r6", "Part 6 · Texte à trous (libre)", "Écris le mot qui manque"]],
      W: ["Writing · 2 parties", "E-mail (100 mots) et article ou histoire (100 mots)"],
      L: [["l1", "Part 1 · Mini-dialogues", "Choix multiple"], ["l2", "Part 2 · Dialogue ou interview", "Idée générale"], ["l3", "Part 3 · Notes à compléter", "Écris les mots entendus"], ["l4", "Part 4 · Interview", "Détails et opinions"]] },
    b2: { nom: "Cambridge B2 First", tuile: /Cambridge B2/, cle: "cambridge_b2", rw: 75, li: 40, ls: "diisoo_camb_b2_blancs", plein: true,
      rwDesc: "Reading and Use of English · 1 h 15 · 7 parties · 52 questions",
      wDesc: "Writing · 1 h 20 · 2 parties · 140 à 190 mots chacune",
      liDesc: "Listening · environ 40 min · 4 parties · 30 questions · chaque enregistrement est joué 2 fois à l'examen",
      spDesc: "Speaking · environ 14 min à deux · 4 parties",
      R: [["r1", "Part 1 · Texte à trous (choix)", "8 questions · choisis le bon mot parmi quatre"], ["r2", "Part 2 · Texte à trous (libre)", "8 questions · écris le mot qui manque"], ["r3", "Part 3 · Formation de mots", "8 questions · transforme le mot donné"], ["r4", "Part 4 · Reformulation", "6 questions · réécris avec le mot imposé (2 à 5 mots)"], ["r5", "Part 5 · Texte long", "6 questions à choix multiple"], ["r6", "Part 6 · Phrases à replacer", "6 trous · choisis la phrase qui convient"], ["r7", "Part 7 · Association", "10 questions · retrouve le texte concerné"]],
      W: ["Writing · 2 parties", "Un essai, puis un article, un e-mail, une critique ou un rapport (140 à 190 mots)"],
      L: [["l1", "Part 1 · Extraits courts", "8 questions à choix multiple"], ["l2", "Part 2 · Monologue", "10 phrases à compléter"], ["l3", "Part 3 · Cinq locuteurs", "Associe chaque personne à une phrase"], ["l4", "Part 4 · Interview", "7 questions à choix multiple"]] }
  };
  NIV.a2.P = { rw: 60, li: 30, Wn: "Part 6 et 7 · Écriture",
    R: [["r1", "Part 1 · Messages courts"], ["r2", "Part 2 · Association"], ["r3", "Part 3 · Texte long"], ["r4", "Part 4 · Texte à trous (choix)"], ["r5", "Part 5 · Texte à trous (libre)"]],
    L: [["l1", "Part 1 · Mini-dialogues"], ["l2", "Part 2 · Notes à compléter"], ["l3", "Part 3 · Dialogue"], ["l4", "Part 4 · Idée générale"], ["l5", "Part 5 · Association"]] };
  NIV.b1.P = { rw: 90, li: 30, Wn: "Writing · 2 parties",
    R: [["r1", "Part 1 · Messages courts"], ["r2", "Part 2 · Association"], ["r3", "Part 3 · Article"], ["r4", "Part 4 · Phrases manquantes"], ["r5", "Part 5 · Texte à trous (choix)"], ["r6", "Part 6 · Texte à trous (libre)"]],
    L: [["l1", "Part 1 · Mini-dialogues"], ["l2", "Part 2 · Dialogue ou interview"], ["l3", "Part 3 · Notes à compléter"], ["l4", "Part 4 · Oui ou non"]] };
  NIV.b2.P = { rw: 75, wr: 80, li: 40, Wn: "Writing · 2 parties",
    R: [["r1", "Part 1 · Texte à trous (choix)"], ["r2", "Part 2 · Texte à trous (libre)"], ["r3", "Part 3 · Formation de mots"], ["r4", "Part 4 · Reformulation"], ["r5", "Part 5 · Texte long"], ["r6", "Part 6 · Phrases à replacer"], ["r7", "Part 7 · Association"]],
    L: [["l1", "Part 1 · Extraits courts"], ["l2", "Part 2 · Monologue"], ["l3", "Part 3 · Cinq locuteurs"], ["l4", "Part 4 · Interview"]] };
  var PLEIN = {};
  function chargerPlein(niv) {
    if (PLEIN[niv]) return Promise.resolve(PLEIN[niv]);
    return fetch("cambridge-" + niv + "-full-01.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { PLEIN[niv] = d; return d; });
  }
  function el(t, c, h) { return ui.el(t, c, h); }
  function charger() {
    if (DATA) return Promise.resolve(DATA);
    return fetch("cambridge-data.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { DATA = d; return d; });
  }
  function rx(s) { if (!s || typeof s !== "string") return s; var m = s.match(/^\/(.*)\/([a-z]*)$/); return m ? new RegExp(m[1], m[2]) : null; }
  function items(niv, k, d, tache) {
    var N = NIV[niv], arr = d[niv][k] || [];
    if (k === "w") return arr.map(function (x) { var y = JSON.parse(JSON.stringify(x.x)); y.kw = rx(y.kw); return { kind: "libre", tache: tache, x: y }; });
    var ctw = k === "r5" || k === "r6" || k === "l2" && niv === "a2" || k === "l3" && niv === "b1";
    return arr.map(function (x) {
      if (x.complet) return { kind: "ctw", complet: true, tache: tache, titre: x.titre, texte: x.texte, audio: x.t };
      return { kind: "mcq", tache: tache, titre: x.titre, texte: x.texte, audio: x.t, qs: x.q };
    });
  }
  function nomPart(N, k) { var r = N.R.concat(N.L).filter(function (p) { return p[0] === k; })[0]; return r ? r[1] : N.W[0]; }
  function hist(N) { try { return JSON.parse(localStorage.getItem(N.ls) || "[]") || []; } catch (e) { return []; } }
  function ouvrir(niv) {
    var I = window.DiisooIelts, T = window.DiisooToefl; if (!I || !T) return;
    I.ouvrir(); T.init(); ui = I.ui; K = T; accueil(niv);
  }
  function choix() {
    var I = window.DiisooIelts, T = window.DiisooToefl; if (!I || !T) return;
    I.ouvrir(); T.init(); ui = I.ui; K = T;
    ui.vider(); ui.entete("Cambridge English : ton niveau", function () { window.DiisooIelts.fermer(); });
    var w = ui.racine();
    w.appendChild(el("p", "", "Cambridge propose un examen par niveau. Choisis le tien : tu pourras changer à tout moment."));
    w.appendChild(el("div", "ie-ctx", "<b>L'échelle :</b> A2 Key → B1 Preliminary → B2 First → C1 Advanced. Chaque examen correspond à un niveau du cadre européen (A2, B1, B2, C1)."));
    var desc = { a2: "Niveau A2 · débutant, bon point de départ", b1: "Niveau B1 · intermédiaire, pour études et travail", b2: "Niveau B2 · avancé, pour études supérieures et emploi à l'international" };
    var ico = { a2: "📘 ", b1: "📗 ", b2: "📙 " };
    ["a2", "b1", "b2"].forEach(function (n) {
      var N = NIV[n], h = hist(N), d = h.length ? h[h.length - 1] : null;
      w.appendChild(ui.bouton("ie-p", '<span class="ie-n">' + ico[n] + N.nom + '</span><div class="ie-s">' + desc[n] + (d ? " · dernier examen blanc : " + d.p + " %" : "") + "</div>", function () { accueil(n); }));
    });
    w.appendChild(el("div", "ie-note", "Pas sûr de ton niveau ? Fais d'abord le test d'entrée de 12 questions (environ 5 minutes), puis choisis. Si les exercices sont trop faciles, passe au niveau suivant. Estimation Diisoo, pas une note Cambridge."));
    if (K.entree) w.appendChild(ui.bouton("", '<span class="ie-n">🧭 Test d\'entrée · 12 questions</span><div class="ie-s">' + (K.entreeNiv ? K.entreeNiv("cambridge") : "5 minutes pour estimer ton niveau") + "</div>", function () { K.entree("cambridge", choix); }));
    w.appendChild(ui.bouton("ie-x", "← Tous les examens", function () { window.DiisooIelts.ui.accueil(); }));
  }
  var METH = {
    b2: [
      ["📖 Part 1 · Texte à trous (choix)", "8 questions, 1 point chacune. Un mot à choisir parmi quatre.", "Lis tout le texte d'abord. Regarde les mots autour du blanc : un mot qui va avec le suivant, une préposition, un sens précis. Élimine les mots qui ne vont pas avant de choisir."],
      ["📖 Part 2 · Texte à trous (libre)", "8 questions, 1 point chacune. Un seul mot manque.", "Demande-toi d'abord quel type de mot manque : préposition, pronom, article, auxiliaire, mot de liaison. Relis la phrase avec ton mot. Ne laisse jamais un blanc."],
      ["📖 Part 3 · Formation de mots", "8 questions, 1 point chacune. Tu transformes le mot donné.", "Décide de la nature du mot attendu (nom, adjectif, verbe, adverbe). Puis cherche s'il faut un sens contraire (un-, im-, dis-) ou un pluriel."],
      ["📖 Part 4 · Reformulation", "6 questions, jusqu'à 2 points chacune. 2 à 5 mots avec le mot imposé.", "Garde le mot imposé tel quel, sans le changer. Écris des formes complètes, sans abréviation, pour éviter tout doute sur le nombre de mots. Vérifie que le sens reste le même."],
      ["📖 Part 5 · Texte long", "6 questions à choix multiple, 2 points chacune.", "Lis les questions avant le texte pour savoir quoi chercher. En général, elles suivent l'ordre du texte. Une mauvaise réponse reprend souvent des mots du texte : vérifie le sens, pas seulement les mots."],
      ["📖 Part 6 · Phrases à replacer", "6 questions, 2 points chacune. Sept phrases proposées, une est en trop.", "Cherche les liens : pronoms (he, this), mots de liaison (however, then), mots repris. Lis la phrase avant et après le trou. À la fin, vérifie que la phrase en trop ne va nulle part."],
      ["📖 Part 7 · Association", "10 questions, 1 point chacune. Tu retrouves le texte qui correspond.", "Souligne les mots importants de chaque question, puis cherche la même idée dans le texte, avec d'autres mots. Plusieurs réponses peuvent se trouver dans le même texte."],
      ["✍️ Writing · Part 1 (essai)", "Obligatoire, 140 à 190 mots. Tu donnes ton opinion.", "Utilise les idées données et ajoute une idée à toi. Plan simple : introduction, un paragraphe par idée, conclusion avec ton avis et des raisons."],
      ["✍️ Writing · Part 2", "Un sujet à choisir parmi quatre, 140 à 190 mots.", "Choisis le type de texte que tu maîtrises le mieux. Lis la consigne en entier : à qui écris-tu, pourquoi ? Réponds à tous les points. Garde 5 minutes pour relire (accords, temps, ponctuation)."],
      ["🎧 Listening · Part 1", "8 extraits courts, une question chacun.", "Lis la question et les trois options avant l'audio. Une idée entendue n'est pas toujours la bonne réponse : écoute jusqu'au bout avant de choisir."],
      ["🎧 Listening · Part 2", "10 phrases à compléter avec un mot ou un groupe de mots.", "Lis les phrases avant : devine le type de mot attendu (nom, nombre, adjectif). Écris ce que tu entends, avec la bonne orthographe."],
      ["🎧 Listening · Part 3", "Cinq locuteurs, huit phrases proposées.", "Lis les huit phrases avant l'audio. Un locuteur peut citer une idée qui appartient à un autre : choisis ce que la personne pense vraiment."],
      ["🎧 Listening · Part 4", "Une interview, 7 questions à choix multiple.", "Les questions suivent l'ordre de l'interview. Cherche l'opinion ou l'attitude de la personne, pas seulement les faits."],
      ["🎤 Speaking · 4 parties", "Entretien, long tour de parole (environ une minute), tâche à deux, discussion.", "Parle sans t'arrêter : une phrase corrigée vaut mieux qu'un silence. Donne toujours une raison et un exemple. Utilise des mots de liaison (because, however, for example)."]
    ],
    a2: [["📖 Reading", "Lis la consigne, puis le texte. Cherche les mots clés des questions dans le texte.", "Ne bloque pas sur un mot inconnu : essaie de deviner par le sens, puis continue."], ["✍️ Writing", "Réponds à tous les points de la consigne et respecte le nombre de mots.", "Phrases courtes et correctes. Relis la ponctuation et les temps à la fin."], ["🎧 Listening", "Lis les questions avant l'audio.", "Note les mots que tu entends, même si tu n'as pas tout compris."], ["🎤 Speaking", "Réponds avec une phrase complète puis une raison.", "Parle lentement et clairement. Un silence est pire qu'une petite erreur."]],
    b1: [["📖 Reading", "Lis les questions avant le texte et repère les mots clés.", "Vérifie toujours le sens du texte, pas seulement les mots identiques."], ["✍️ Writing", "Réponds à tous les points de la consigne, avec environ 100 mots.", "Utilise des mots de liaison (and, but, because, so) et relis à la fin."], ["🎧 Listening", "Lis les questions avant l'audio, puis écoute pour l'idée générale.", "Attention aux changements d'avis : la dernière information est souvent la bonne."], ["🎤 Speaking", "Donne ton avis avec une raison et un exemple.", "Si tu cherches un mot, explique l'idée avec d'autres mots."]]
  };
  function methode(niv) {
    var N = NIV[niv]; ui.vider(); ui.entete("Méthode " + N.nom, function () { accueil(niv); }); var w = ui.racine();
    w.appendChild(el("p", "", "Pour chaque partie : ce que tu dois faire, puis la méthode à appliquer. Lis-la avant de t'entraîner."));
    METH[niv].forEach(function (m) {
      var c = el("div", "ie-ctx"); c.innerHTML = "<b>" + ui.esc(m[0]) + "</b><br>" + ui.esc(m[1]) + "<br><span style=\"opacity:.9\">👉 " + ui.esc(m[2]) + "</span>"; c.style.marginBottom = "8px"; w.appendChild(c);
    });
    w.appendChild(el("div", "ie-note", "Pour garder confiance : tu n'as pas besoin de tout comprendre pour réussir une question. Chaque correction montre la phrase qui justifie la bonne réponse. Une erreur sert à progresser, ce n'est pas un échec. Les résultats sont des estimations Diisoo, pas des notes Cambridge."));
    w.appendChild(ui.bouton("ie-p", "Commencer l'entraînement", function () { accueil(niv); }));
  }
  function accueil(niv) {
    var N = NIV[niv]; ui.vider(); ui.entete(N.nom + " : ton parcours", function () { window.DiisooIelts.fermer(); });
    var w = ui.racine(), h = hist(N);
    function section(t, lab) { var p = el("p", "ie-n", t); p.setAttribute("data-xo-label", lab); w.appendChild(p); }
    w.appendChild(el("p", "", "Un examen officiel Cambridge English. Suis les 3 étapes dans l'ordre : comprendre, s'entraîner, te tester."));
    section("Étape 1 · Méthode : comprendre et préparer", "Méthode");
    w.appendChild(ui.bouton("ie-p", '<span class="ie-n">Voir le format officiel</span><div class="ie-s">Durée, parties et nombre de questions</div>', function () { format(niv); }));
    w.appendChild(ui.bouton("", '<span class="ie-n">🧭 Méthode partie par partie</span><div class="ie-s">Ce que tu fais dans chaque partie, et comment la réussir</div>', function () { methode(niv); }));
    if (K.entree) w.appendChild(ui.bouton("", '<span class="ie-n">Test d\'entrée · 12 questions</span><div class="ie-s">' + (K.entreeNiv ? K.entreeNiv("cambridge") : "5 minutes pour estimer ton niveau") + "</div>", function () { K.entree("cambridge", function () { accueil(niv); }); }));
    section("Étape 2 · Entraînement : partie par partie", "S'entraîner");
    N.R.forEach(function (p) { w.appendChild(ui.bouton("", '<span class="ie-n">Reading · ' + p[1] + '</span><div class="ie-s">' + p[2] + "</div>", function () { partie(niv, p[0], p[1]); })); });
    w.appendChild(ui.bouton("", '<span class="ie-n">✍️ ' + N.W[0] + '</span><div class="ie-s">' + N.W[1] + "</div>", function () { partie(niv, "w", N.W[0]); }));
    N.L.forEach(function (p) { w.appendChild(ui.bouton("", '<span class="ie-n">Listening · ' + p[1] + '</span><div class="ie-s">' + p[2] + "</div>", function () { partie(niv, p[0], p[1]); })); });
    w.appendChild(ui.bouton("", '<span class="ie-n">🎤 Speaking</span><div class="ie-s">' + N.spDesc + " · entraînement oral avec analyse de ta voix</div>", function () { window.DiisooIelts.fermer(); try { window.DiisooExams2.ouvrir(N.cle); } catch (e) {} }));
    section("Étape 3 · Test : au format de l'examen", "Te tester");
    if (N.P) w.appendChild(ui.bouton("", '<span class="ie-n">📋 Test complet modèle</span><div class="ie-s">Au nombre de questions officiel · ' + (niv === "b2" ? "Reading and Use of English " + N.P.rw + " min · Writing " + N.P.wr + " min · Listening " + N.P.li + " min" : "Reading & Writing " + N.P.rw + " min · Listening " + N.P.li + " min") + "</div>", function () { menuPlein(niv); }));
    if (niv !== "b2") w.appendChild(ui.bouton("", '<span class="ie-n">⏱ Examen blanc (format réduit)</span><div class="ie-s">Reading & Writing ' + N.rw + " min · Listening " + N.li + " min · une seule écoute</div>", function () { menuBlanc(niv); }));
    if (h.length) { var d = h[h.length - 1]; w.appendChild(el("div", "ie-note", "Dernier examen blanc : " + ui.esc(d.t) + " · " + d.p + " % · niveau estimé " + K.niveau(d.p))); }
    w.appendChild(ui.bouton("ie-x", "Changer de niveau Cambridge", function () { choix(); }));
    w.appendChild(ui.bouton("ie-x", "← Tous les examens", function () { window.DiisooIelts.ui.accueil(); }));
  }
  function format(niv) {
    var N = NIV[niv]; ui.vider(); ui.entete("Format " + N.nom, function () { accueil(niv); }); var w = ui.racine();
    [N.rwDesc, N.wDesc, N.liDesc, N.spDesc].forEach(function (t) { if (t) w.appendChild(el("div", "ie-ctx", ui.esc(t))); });
    w.appendChild(el("div", "ie-note", "Source : Cambridge English (cambridgeenglish.org). Résultat officiel : échelle Cambridge English, avec certificat. Vérifie le format avant de t'inscrire. Diisoo propose des questions originales et une estimation de niveau, pas une note Cambridge."));
    w.appendChild(ui.bouton("ie-p", "Voir la méthode partie par partie", function () { methode(niv); }));
    w.appendChild(ui.bouton("", "Commencer l'entraînement", function () { accueil(niv); }));
  }
  function partie(niv, k, titre) {
    (niv === "b2" ? chargerPlein(niv) : charger()).then(function (d) {
      K.lancer(titre, items(niv, k, d, titre), { retour: function () { accueil(niv); } }, function (R) {
        ui.vider(); ui.entete("Résultat", function () { accueil(niv); }); var w = ui.racine(), pc = R.tot ? Math.round(R.ok / R.tot * 100) : 0;
        if (R.tot) { w.appendChild(el("h2", "", R.ok + " / " + R.tot + " · " + pc + " %")); w.appendChild(el("p", "", pc >= 70 ? "Très bien. Passe à la partie suivante." : "Refais cette partie et relis les corrections.")); }
        else w.appendChild(el("p", "", "Terminé. Relis ton texte et compare avec la consigne."));
        w.appendChild(ui.bouton("ie-p", "Continuer", function () { accueil(niv); }));
      });
    }, function () { ui.racine().appendChild(el("div", "ie-warn", "Contenu indisponible. Vérifie ta connexion.")); });
  }
  function menuBlanc(niv) {
    var N = NIV[niv]; ui.vider(); ui.entete("Examen blanc " + N.nom, function () { accueil(niv); }); var w = ui.racine();
    w.appendChild(el("div", "ie-warn", "Format réduit (environ un tiers des questions) avec temps proportionnel. Chaque partie s'arrête toute seule. Un seul audio, pas de pause. Résultat = estimation."));
    [["Reading & Writing + Listening", ["RW", "L"]], ["Reading & Writing seul · " + N.rw + " min", ["RW"]], ["Listening seul · " + N.li + " min", ["L"]]].forEach(function (c) {
      w.appendChild(ui.bouton("", '<span class="ie-n">' + c[0] + "</span>", function () { blanc(niv, c[1], c[0]); }));
    });
  }
  function menuPlein(niv) {
    var N = NIV[niv]; ui.vider(); ui.entete("Test complet " + N.nom, function () { accueil(niv); }); var w = ui.racine(), ch;
    if (niv === "b2") {
      w.appendChild(el("div", "ie-warn", "Test complet au nombre de questions officiel : Reading and Use of English " + N.P.rw + " min (52 questions), Writing " + N.P.wr + " min (un essai et un second texte), Listening " + N.P.li + " min (30 questions). À l'examen officiel, chaque enregistrement est écouté deux fois ; ici, en mode examen, une seule fois. Estimation Diisoo, pas une note Cambridge."));
      ch = [["Test complet · Reading, Writing et Listening", ["R", "W", "L"]], ["Reading and Use of English seul · " + N.P.rw + " min", ["R"]], ["Writing seul · " + N.P.wr + " min", ["W"]], ["Listening seul · " + N.P.li + " min", ["L"]]];
    } else {
      w.appendChild(el("div", "ie-warn", "Test complet au nombre de questions officiel : Reading & Writing " + N.P.rw + " min (" + (niv === "a2" ? "30 questions de lecture et 2 d'écriture" : "32 questions de lecture et 2 tâches d'écriture") + "), Listening " + N.P.li + " min (25 questions). Ici, chaque partie s'arrête toute seule et l'écoute est jouée une seule fois. Estimation Diisoo, pas une note Cambridge."));
      ch = [["Reading & Writing + Listening", ["RW", "L"]], ["Reading & Writing seul · " + N.P.rw + " min", ["RW"]], ["Listening seul · " + N.P.li + " min", ["L"]]];
    }
    ch.forEach(function (c) {
      w.appendChild(ui.bouton("", '<span class="ie-n">' + c[0] + "</span>", function () { blanc(niv, c[1], "Test complet · " + c[0], true); }));
    });
  }
  var LIB = { RW: "Reading & Writing", R: "Reading and Use of English", W: "Writing", L: "Listening" };
  /* format reduit : 4 questions courtes par partie 1, meme quand la banque d'entrainement grandit */
  function reduit(its, k, plein) { return !plein && (k === "r1" || k === "l1") ? K.mel(its).slice(0, 4) : its; }
  function blanc(niv, secs, titre, plein) {
    var N = NIV[niv], P = plein ? N.P : N;
    (plein ? chargerPlein(niv) : charger()).then(function (d) {
      var res = {}, i = 0;
      function suite() {
        if (i >= secs.length) return bilan(niv, titre, res);
        var s = secs[i++], its = [];
        if (s === "RW") { P.R.forEach(function (p) { its = its.concat(reduit(items(niv, p[0], d, p[1]), p[0], plein)); }); its = its.concat(items(niv, "w", d, plein ? P.Wn : N.W[0]).slice(0, 2)); }
        else if (s === "R") P.R.forEach(function (p) { its = its.concat(reduit(items(niv, p[0], d, p[1]), p[0], plein)); });
        else if (s === "W") its = items(niv, "w", d, P.Wn).slice(0, 2);
        else P.L.forEach(function (p) { its = its.concat(reduit(items(niv, p[0], d, p[1]), p[0], plein)); });
        var mn = s === "L" ? P.li : s === "W" ? P.wr : P.rw;
        K.lancer(N.nom + " · " + LIB[s] + (plein ? " · complet" : ""), its, { examen: true, minutes: mn, retour: function () { (plein ? menuPlein : menuBlanc)(niv); } }, function (R, force) {
          res[s] = R;
          if (i < secs.length) { ui.vider(); ui.entete("Partie suivante", function () {}); ui.racine().appendChild(el("p", "", (force ? "Temps écoulé. " : "") + "Partie terminée. Respire, la suite arrive.")); ui.racine().appendChild(ui.bouton("ie-p", "Continuer", suite)); }
          else suite();
        });
      }
      suite();
    }, function () { ui.racine().appendChild(el("div", "ie-warn", "Contenu indisponible. Vérifie ta connexion.")); });
  }
  function bilan(niv, titre, res) {
    var N = NIV[niv]; ui.vider(); ui.entete("Bilan de l'examen blanc", function () { accueil(niv); }); var w = ui.racine(), ok = 0, tot = 0;
    [["RW", "Reading & Writing"], ["R", "Reading and Use of English"], ["W", "Writing"], ["L", "Listening"]].forEach(function (s) {
      var R = res[s[0]]; if (!R) return; var o = R.ok, t = R.tot;
      (R.ecr || []).forEach(function (e) { o += e.sc; t += e.tot; });
      ok += o; tot += t; var p = t ? Math.round(o / t * 100) : 0;
      w.appendChild(el("div", "ie-row", "<b>" + s[1] + "</b><span>" + o + " / " + t + " · " + p + " % · niveau estimé " + K.niveau(p) + "</span>"));
    });
    var g = tot ? Math.round(ok / tot * 100) : 0;
    w.appendChild(el("h2", "", "Estimation globale : niveau " + K.niveau(g)));
    w.appendChild(el("div", "ie-note", "Estimation Diisoo sur des questions d'entraînement. Ce n'est pas une note Cambridge. L'écriture est vérifiée automatiquement (longueur, structure), pas notée par un examinateur."));
    var h = hist(N); h.push({ t: titre, p: g, d: Date.now() }); try { localStorage.setItem(N.ls, JSON.stringify(h.slice(-20))); } catch (e) {}
    w.appendChild(ui.bouton("ie-p", "Retour au parcours", function () { accueil(niv); }));
  }
  window.DiisooCambridge = { ouvrir: ouvrir, choix: choix };
  function brancher() {
    var h = document.getElementById("xh-hub"); if (!h || h.getAttribute("data-cb")) return;
    var ta = null, tb = null;
    Array.prototype.forEach.call(h.querySelectorAll(".xh-g button"), function (t) {
      if (!ta && NIV.a2.tuile.test(t.textContent)) ta = t; else if (!tb && NIV.b1.tuile.test(t.textContent)) tb = t;
    });
    if (!ta) return;
    h.setAttribute("data-cb", "1");
    var nm = ta.querySelector(".xh-n"); if (nm) nm.innerHTML = "Cambridge<small>A2 · B1 · B2 First</small>";
    var ic = ta.querySelector(".xh-i"); if (ic) ic.textContent = "📘";
    ta.addEventListener("click", function (ev) { ev.stopImmediatePropagation(); ev.preventDefault(); choix(); }, true);
    if (tb && tb.parentNode) tb.parentNode.removeChild(tb);
  }
  try { new MutationObserver(brancher).observe(document.documentElement, { childList: true, subtree: true }); brancher(); } catch (e) {}
  try { var q = new URLSearchParams(location.search).get("cambridge"); if (q === "a2" || q === "b1" || q === "b2") setTimeout(function () { ouvrir(q); }, 1000); else if (q === "1") setTimeout(choix, 1000); } catch (e) {}
})();
