/* diisoo-correction.js v1 : correcteur commun, hors ligne, pour les 4 compétences.
   Reading / Listening : phrase à relire, type de question, méthode, piège probable, points faibles.
   Writing : 4 critères, fautes surlignées, répétitions, prochaine action. Aucune note ni band officiel.
   Speaking : ajoute les règles de grammaire à DiisooOral. Interrupteur : ?correction=0 */
(function (g) {
  "use strict";
  try { if (g.location && new URLSearchParams(g.location.search).get("correction") === "0") return; } catch (e) {}

  /* ---------- 1. Fautes fréquentes (francophones) ---------- */
  var S3 = { go: "goes", have: "has", do: "does", study: "studies", carry: "carries", try: "tries", watch: "watches", teach: "teaches" };
  function s3(v) { return S3[v.toLowerCase()] || v + "s"; }
  function fixe(x) { return function () { return x; }; }
  /* [motif global, remplacement, explication, type (g = grammaire, o = orthographe, p = présentation)] */
  var R = [
    [/\b(I|we) am agree\b/gi, function (m) { return m[1] + " agree"; }, "On dit « I agree », sans « am ».", "g"],
    [/\b(he|she|it) (go|do|have|like|live|work|come|want|need|eat|play|make|take|study|watch|speak|read|think|teach|try)\b(?!n't)/gi, function (m) { return m[1] + " " + s3(m[2]); }, "Avec he, she, it : le verbe prend « s ».", "g", /\b(does|did|will|would|can|could|should|may|might|must|let|make|makes|made|help|helps|see|if|with|about|\w+ing|use|used|give|gave)\s+$/i],
    [/\b(he|she|it) don't\b/gi, function (m) { return m[1] + " doesn't"; }, "Avec he, she, it : « doesn't ».", "g"],
    [/\b(people|children|they|we) (is|was|has)\b/gi, function (m) { return m[1] + " " + { is: "are", was: "were", has: "have" }[m[2].toLowerCase()]; }, "Sujet pluriel : verbe au pluriel.", "g", /\b(of|for|to|with|about|without)\s+(the\s+|these\s+|those\s+)?$/i],
    [/\b(informations|advices|equipments|furnitures|homeworks|luggages|knowledges|researches on)\b/gi, function (m) { return m[1].replace(/s on$/i, " on").replace(/s$/i, ""); }, "Nom indénombrable : pas de « s ».", "g"],
    [/\bpeoples\b/gi, fixe("people"), "« people » est déjà pluriel.", "g"],
    [/\b(can|could|must|should|will|would|may|might) to\b/gi, function (m) { return m[1]; }, "Après un modal, pas de « to ».", "g"],
    [/\b(didn't|did not) (went|saw|had|came|took|made|got|ate)\b/gi, function (m) { return m[1] + " " + { went: "go", saw: "see", had: "have", came: "come", took: "take", made: "make", got: "get", ate: "eat" }[m[2].toLowerCase()]; }, "Après « didn't », le verbe reste à la base.", "g"],
    [/\bmore (better|bigger|easier|faster|cheaper|worse|smaller)\b/gi, function (m) { return m[1]; }, "Ce comparatif se suffit.", "g"],
    [/\bdepends? of\b/gi, function (m) { return m[0].replace(/of$/i, "on"); }, "On dit « depend on ».", "g"],
    [/\bdiscuss about\b/gi, fixe("discuss"), "« discuss » s'emploie sans « about ».", "g"],
    [/\bexplain me\b/gi, fixe("explain to me"), "On dit « explain to me ».", "g"],
    [/\bsince (one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2}|several|many) (years|months|weeks|days|hours)\b/gi, function (m) { return "for " + m[1] + " " + m[2]; }, "Durée : « for ». Date de départ : « since ».", "g"],
    [/\bI have (\d{1,2}) years old\b/gi, function (m) { return "I am " + m[1] + " years old"; }, "L'âge se dit avec « to be ».", "g"],
    [/\ba ((?!uni|use|usu|eur|one)[aeio][a-z]+)\b/g, function (m) { return "an " + m[1]; }, "Devant une voyelle : « an ».", "g"],
    [/\ban ((?!hour|honest|honou?r)[bcdfghjklmnpqrstvwxz][a-z]+)\b/g, function (m) { return "a " + m[1]; }, "Devant une consonne : « a ».", "g"],
    [/\b(recieve|beleive|wich|becouse|becaus|goverment|enviroment|definitly|occured|untill|tommorow|adress|wether|alot|thier|seperate|writting|begining|confortable|advertissement|developement|responsability)\b/gi,
      function (m) { var t = { recieve: "receive", beleive: "believe", wich: "which", becouse: "because", becaus: "because", goverment: "government", enviroment: "environment", definitly: "definitely", occured: "occurred", untill: "until", tommorow: "tomorrow", adress: "address", wether: "whether", alot: "a lot", thier: "their", seperate: "separate", writting: "writing", begining: "beginning", confortable: "comfortable", advertissement: "advertisement", developement: "development", responsability: "responsibility" }; return t[m[1].toLowerCase()]; }, "Orthographe.", "o"],
    [/\b(\w{2,}) \1\b/gi, function (m) { return /^(had|that|zero|one|two|three|four|five|six|seven|eight|nine|oh)$|^\d+$/i.test(m[1]) ? m[0] : m[1]; }, "Mot répété.", "p"],
    [/(^|[\s(])i(?=$|[\s,.!?']) /g, function (m) { return m[1] + "I "; }, "« I » s'écrit toujours en majuscule.", "p"],
    [/([.!?]\s+)([a-z])/g, function (m) { return m[1] + m[2].toUpperCase(); }, "Majuscule en début de phrase.", "p", /(\b(e\.g|i\.e|etc|vs|a\.m|p\.m)|\b\d{1,2})$/i],
    [/[a-z] +([,.!?])(?=\s|$)/gi, function (m) { return m[0].replace(/ +/, ""); }, "Pas d'espace avant la ponctuation en anglais.", "p"]
  ];

  function relire(texte) {
    var t = String(texte || ""), out = [];
    R.forEach(function (r) {
      var re = new RegExp(r[0].source, r[0].flags), m;
      while ((m = re.exec(t))) {
        if (!m[0]) { re.lastIndex++; continue; }
        if (r[4] && r[4].test(t.slice(Math.max(0, m.index - 24), m.index))) continue;
        var apres = r[1](m);
        if (apres !== m[0]) out.push({ i: m.index, fin: m.index + m[0].length, avant: m[0], apres: apres, note: r[2], type: r[3] });
      }
    });
    /* en cas de chevauchement, la grammaire passe avant la présentation */
    var rang = { g: 0, o: 1, p: 2 }, gardes = [];
    out.sort(function (a, b) { return rang[a.type] - rang[b.type] || a.i - b.i; });
    out.forEach(function (x) { if (!gardes.some(function (y) { return x.i < y.fin && y.i < x.fin; })) gardes.push(x); });
    return gardes.sort(function (a, b) { return a.i - b.i; });
  }

  /* ---------- 2. Analyse d'un écrit ---------- */
  var VIDES = " the a an and or but to of in on at for with from is are was were be been it its this that these those you your i my me we our they their he she his her as by not do does did have has had will would can could should about what which who how when where why there here more most some any if then than so very also just only into out up down over one two ".split(" ");
  function vide(w) { return VIDES.indexOf(w) >= 0; }
  function mots(t) { return String(t || "").toLowerCase().replace(/’/g, "'").match(/[a-z0-9']+/g) || []; }
  function racine(w) { return w.length > 4 ? w.replace(/(ing|ies|ed|es|s)$/, "") : w; }
  function utiles(t) { return mots(t).filter(function (w) { return w.length > 2 && !vide(w); }).map(racine); }
  var LIENS = { ajout: /\b(also|moreover|in addition|furthermore|and)\b/i, contraste: /\b(however|but|although|whereas|on the other hand|while)\b/i, cause: /\b(because|since|so|therefore|as a result|consequently)\b/i, exemple: /\b(for example|for instance|such as)\b/i, ordre: /\b(first|firstly|second|then|finally|to conclude|in conclusion|overall)\b/i };
  var SYN = { good: "useful, positive, effective", bad: "harmful, negative, poor", important: "essential, key, significant", think: "believe, consider, argue", very: "extremely, highly (ou un mot plus fort)", big: "large, major, considerable", many: "numerous, a large number of", thing: "factor, issue, point", things: "factors, issues, points", get: "obtain, receive, become", people: "individuals, citizens, residents", nice: "pleasant, enjoyable", like: "enjoy, appreciate" };

  function analyser(texte, o) {
    o = o || {};
    var t = String(texte || "").trim(), L = mots(t), n = L.length, fautes = relire(t);
    var phrases = t.split(/[.!?]+(?:\s|$)/).filter(function (p) { return mots(p).length > 0; });
    var paras = t.split(/\n\s*\n|\n/).filter(function (p) { return mots(p).length > 0; }).length;
    var min = o.min || 0, C = [];
    /* consigne */
    var points = (o.points || []).map(function (p) {
      var cles = utiles(p), vus = utiles(t);
      return { point: p, ok: !cles.length || cles.some(function (c) { return vus.indexOf(c) >= 0; }) };
    });
    var oublis = points.filter(function (p) { return !p.ok; });
    var sujet = utiles(o.consigne || ""), repris = utiles(t).filter(function (w) { return sujet.indexOf(w) >= 0; });
    var consigne = [];
    if (min && n < min) consigne.push("Trop court : " + n + " mots sur " + min + " attendus.");
    if (oublis.length) consigne.push("Point peut-être oublié : " + oublis.map(function (p) { return p.point; }).join(" ; ") + ".");
    if (sujet.length >= 4 && repris.length < 2) consigne.push("Ton texte reprend peu le sujet : vérifie que tu réponds bien à la question.");
    if (o.type === "email" || o.type === "letter") {
      if (!/^\s*(dear|hello|hi)\b/i.test(t)) consigne.push("Commence par « Dear … » (ou « Hi … » pour un ami).");
      if (!/(sincerely|faithfully|regards|best wishes|see you|yours|thank you|thanks)[^.!?]{0,40}$/i.test(t.replace(/\n+[A-Z][a-zÀ-ÿ' ]{0,30}$/, ""))) consigne.push("Ajoute une formule de fin (Best regards, …).");
      if (o.formel && /\b(gonna|wanna|hi|hey|thanks a lot|asap|guys)\b|\w+(n't|'re|'ll|'ve)\b/i.test(t)) consigne.push("Registre formel : évite les contractions et les mots familiers.");
    }
    if (o.type === "essay" || o.type === "discussion") {
      if (!/\b(i think|i believe|in my (opinion|view)|i agree|i disagree|i would argue|from my point of view)\b/i.test(t)) consigne.push("Donne clairement ton avis (« In my opinion, … »).");
      if (!LIENS.exemple.test(t)) consigne.push("Ajoute un exemple concret (« For example, … »).");
    }
    C.push({ nom: "Réponse à la consigne", ok: !consigne.length, conseils: consigne });
    /* organisation */
    var org = [], familles = Object.keys(LIENS).filter(function (k) { return LIENS[k].test(t); });
    if (n >= 60 && familles.length < 3) org.push("Varie les liens : contraste (however), cause (therefore), exemple (for instance), ordre (first, finally).");
    if ((o.type === "essay" && paras < 4) || ((o.type === "email" || o.type === "letter") && paras < 3)) org.push("Découpe en paragraphes (" + (o.type === "essay" ? "introduction, 2 idées, conclusion" : "salutation, message, fin") + ").");
    var longues = phrases.filter(function (p) { return mots(p).length > 35; }).length;
    if (longues) org.push(longues + " phrase(s) de plus de 35 mots : coupe-les en deux.");
    C.push({ nom: "Organisation", ok: !org.length, conseils: org });
    /* vocabulaire */
    var f = {}, voc = [];
    L.forEach(function (w) { if (w.length > 2 && (!vide(w) || w === "very")) f[w] = (f[w] || 0) + 1; });
    var seuil = Math.max(4, Math.round(n / 40));
    var repetes = Object.keys(f).filter(function (w) { return f[w] >= (SYN[w] ? 3 : seuil); }).sort(function (a, b) { return f[b] - f[a]; }).slice(0, 4);
    repetes.forEach(function (w) { voc.push("« " + w + " » revient " + f[w] + " fois" + (SYN[w] ? ". Essaie : " + SYN[w] + "." : ".")); });
    var uniq = Object.keys(L.reduce(function (a, w) { a[w] = 1; return a; }, {})).length;
    if (n >= 80 && uniq / n < 0.45) voc.push("Vocabulaire peu varié : reformule avec des synonymes.");
    C.push({ nom: "Vocabulaire", ok: !voc.length, conseils: voc });
    /* grammaire */
    var gr = [], max = Math.max(1, Math.floor(n / 50));
    if (fautes.length > max) gr.push(fautes.length + " erreur(s) repérée(s) : corrige les passages surlignés.");
    var subord = phrases.filter(function (p) { return /\b(because|although|which|who|when|if|while|since|whereas|that)\b/i.test(p); }).length;
    if (phrases.length >= 4 && subord / phrases.length < 0.25) gr.push("Ajoute des phrases complexes (because, although, which, if).");
    C.push({ nom: "Grammaire et ponctuation", ok: !gr.length, conseils: gr });
    var premier = C.filter(function (c) { return !c.ok; })[0];
    return { mots: n, phrases: phrases.length, paragraphes: paras, fautes: fautes, criteres: C, points: points, priorite: premier ? premier.conseils[0] : (fautes[0] ? fautes[0].note : "Relis une fois à voix haute, puis essaie un sujet plus difficile.") };
  }

  /* ---------- 3. Lecture et écoute ---------- */
  var TYPES = [
    ["not", /\b(not|except)\b/i, "Question négative", "Élimine les trois réponses présentes dans le texte : il reste la bonne."],
    ["idee", /\b(main (idea|topic|point)|mostly|mainly|best title|primarily about)\b/i, "Idée principale", "Lis le début et la fin. La bonne réponse couvre tout le texte, pas un détail."],
    ["but", /\b(why|purpose|in order to)\b/i, "Raison ou but", "Cherche because, so that, in order to, to + verbe."],
    ["deduction", /\b(infer|imply|implies|suggest|probably|most likely|can be concluded)\b/i, "Déduction", "La réponse n'est pas écrite mot pour mot : pars d'un indice précis, n'invente rien."],
    ["vocab", /\b(closest in meaning|the word|the phrase|means)\b/i, "Vocabulaire en contexte", "Remplace le mot par chaque choix et garde celui qui conserve le sens."],
    ["chiffre", /\b(when|what time|how (much|many|long|often)|which day|price|cost|date)\b/i, "Heure, date ou nombre", "Plusieurs nombres sont cités : vérifie lequel répond exactement, et les changements (but, now, instead)."],
    ["reponse", /choose the best response/i, "Réponse adaptée", "Repère le type de phrase entendue (question, demande, offre) : la réponse doit la faire avancer."],
    ["detail", /./, "Détail", "Repère les mots de la question, puis cherche un synonyme dans le texte."]
  ];
  function typeDe(q) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i][1].test(q)) return TYPES[i]; }
  function decouper(t) { return String(t || "").replace(/\b([ap])\.m\./gi, "$1m").replace(/\b(Mr|Mrs|Ms|Dr)\./g, "$1").replace(/([.!?])\s+(?=[A-Z"'])/g, "$1\n").split(/\n+/).map(function (x) { return x.trim().replace(/[.!?]+$/, ""); }).filter(function (x) { return x.length > 8; }); }
  /* phrase la plus proche de la question et de la bonne réponse ; rien si l'indice est trop faible */
  function preuve(texte, question, bonne) {
    var q = utiles(question), r = utiles(bonne), meilleur = null, score = 0;
    decouper(texte).forEach(function (p) {
      var v = utiles(p), s = 0;
      r.forEach(function (w) { if (v.indexOf(w) >= 0) s += 2; });
      q.forEach(function (w) { if (v.indexOf(w) >= 0) s += 1; });
      if (s > score) { score = s; meilleur = p; }
    });
    return score >= 2 ? meilleur : "";
  }
  function piege(texte, choisi, bonne) {
    var v = utiles(texte), c = utiles(choisi), b = utiles(bonne);
    var communs = c.filter(function (w) { return v.indexOf(w) >= 0 && b.indexOf(w) < 0; });
    return communs.length ? "Piège probable : des mots de ta réponse sont dans le texte, mais cela ne répond pas à la question." : "";
  }
  function memoire(cle, juste) {
    try {
      var s = JSON.parse(g.localStorage.getItem("diisoo_corr_types") || "{}");
      var x = s[cle] || [0, 0]; x[0] += juste ? 1 : 0; x[1] += 1; s[cle] = x; g.localStorage.setItem("diisoo_corr_types", JSON.stringify(s));
    } catch (e) {}
  }
  function faibles() {
    try {
      var s = JSON.parse(g.localStorage.getItem("diisoo_corr_types") || "{}");
      return TYPES.filter(function (t) { var x = s[t[0]]; return x && x[1] >= 4 && x[0] / x[1] < 0.6; }).map(function (t) { return t[2]; });
    } catch (e) { return []; }
  }

  /* ---------- 4. Affichage ---------- */
  var BOITE = "background:#141A2B;border:1px solid #1E2740;border-radius:14px;padding:12px 14px;margin-top:10px;font-size:14px;line-height:1.5;color:#F6F1E7;text-align:left";
  function el(t, txt, css) { var e = g.document.createElement(t); if (txt) e.textContent = txt; if (css) e.style.cssText = css; return e; }
  function ligne(b, gras, txt, couleur) { var p = el("div", "", "margin-top:4px"); if (gras) p.appendChild(el("b", gras + " ", couleur ? "color:" + couleur : "")); p.appendChild(g.document.createTextNode(txt || "")); b.appendChild(p); }

  /* items : { texte, audio, qs:[{p,o,b}], rep:[indice choisi] } */
  /* Meme bouton « Maintiens pour parler » que dans les leçons, pour répéter la bonne réponse. */
  function parler(boite, phrase) {
    phrase = String(phrase || "").trim();
    if (phrase.split(/\s+/).length < 3 || /\d/.test(phrase) || typeof window.startListening !== "function") return;
    var rang = el("div"), ecouter = el("button", "🔊 Écouter"), dire = el("button", "🎤 Maintiens pour parler"), res = el("div");
    var style = "min-height:44px;padding:0 14px;border-radius:999px;border:0;font-size:12px;font-weight:700;margin:8px 8px 0 0;";
    ecouter.type = dire.type = "button";
    ecouter.style.cssText = style + "background:#1E2740;color:#E9EDEF";
    dire.style.cssText = style;
    ecouter.onclick = function () { try { window.speak(phrase, "en-US", 0.9); } catch (e) {} };
    dire.setAttribute("onclick", "practiceReponse(this)");
    dire.setAttribute("data-practice", "rep:" + phrase);
    dire.setAttribute("data-gate", "0");
    dire.dataset.phrase = phrase;
    res.style.cssText = "font-size:13px;margin-top:6px";
    rang.appendChild(ecouter); rang.appendChild(dire); boite.appendChild(rang); boite.appendChild(res);
    dire.resultat = res;
  }
  window.DiisooParler = parler;
  window.practiceReponse = async function (btn) {
    var res = btn.resultat, phrase = btn.dataset.phrase;
    function dit(texte, couleur) { res.textContent = texte; res.style.color = couleur || ""; }
    dit("🎤 Parle... relâche pour valider", "#F0906B");
    try { window.stopAllAudio(); } catch (e) {}
    var h = window.startListening("en-US", 15000, true);
    window.__micHandle = h; if (window.__micReleased) h.stop();
    var r = await h.promise;
    if (r.error === "not-allowed" || r.error === "service-not-allowed") return dit("Micro bloqué. Autorise le micro dans le navigateur.");
    if (r.unsupported) return dit("La reconnaissance vocale n'est pas disponible sur ce navigateur. Utilise Chrome.");
    if (!r.text) return dit("Rien entendu. Garde le bouton enfoncé pendant que tu parles.");
    var entendu = window.normalize(r.text), cible = window.normalize(phrase);
    if (window.voixJuste(entendu, cible)) dit("✅ Bien dit ! J'ai entendu : « " + entendu + " »", "#5FC98F");
    else dit("J'ai entendu : « " + entendu + " ». Réessaie.", "#F3A94E");
    try { res.insertAdjacentHTML("beforeend", window.voixHeatmap(entendu, cible)); } catch (e) {}
  };

  function qcm(w, it) {
    var source = it.texte || it.audio || "";
    it.qs.forEach(function (q, i) {
      var juste = it.rep[i] === q.b, t = typeDe(q.p), b = el("div", "", BOITE);
      b.className = "dc-bloc";
      memoire(t[0], juste);
      ligne(b, "Question " + (i + 1) + " · " + t[2], juste ? "Correct." : (it.rep[i] == null ? "Pas de réponse." : "À revoir."), juste ? "#5FC98F" : "#F0906B");
      if (!juste) {
        ligne(b, "Bonne réponse :", q.o[q.b]);
        var p = t[0] !== "reponse" && t[0] !== "not" && t[0] !== "idee" ? preuve(source, q.p, q.o[q.b]) : "";
        if (p) ligne(b, "Phrase à relire :", "« " + p + " »");
        var pg = it.rep[i] != null ? piege(source, q.o[it.rep[i]], q.o[q.b]) : "";
        if (pg && t[0] !== "reponse" && t[0] !== "not") ligne(b, "", pg);
      }
      if (q.e) ligne(b, "Explication :", q.e);
      if (!juste) ligne(b, "Méthode :", t[3]);
      parler(b, q.o[q.b]);
      w.appendChild(b);
    });
    var f = faibles();
    if (f.length) { var bf = el("div", "", BOITE); ligne(bf, "Tes points faibles :", f.join(", ") + ".", "#F3A94E"); w.appendChild(bf); }
  }

  function surligner(t, fautes) {
    var d = el("div", "", "white-space:pre-wrap;margin-top:6px"), pos = 0;
    fautes.forEach(function (x) {
      d.appendChild(g.document.createTextNode(t.slice(pos, x.i)));
      d.appendChild(el("mark", t.slice(x.i, x.fin), "background:#5A2A1A;color:#FFD9CB;border-radius:4px"));
      pos = x.fin;
    });
    d.appendChild(g.document.createTextNode(t.slice(pos)));
    return d;
  }

  function ecrit(w, texte, o) {
    var t = String(texte || "").trim(), a = analyser(t, o), bloc = el("div"); bloc.className = "dc-bloc";
    var tete = el("div", "", BOITE);
    ligne(tete, "Priorité :", a.priorite, "#F3A94E");
    ligne(tete, "", a.mots + " mots · " + a.phrases + " phrase(s) · " + a.paragraphes + " paragraphe(s)");
    bloc.appendChild(tete);
    if (!a.mots) { w.appendChild(bloc); return a; }
    a.criteres.forEach(function (c) {
      var b = el("div", "", BOITE);
      ligne(b, c.nom + " :", c.ok ? "rien à signaler" : "à renforcer", c.ok ? "#5FC98F" : "#F0906B");
      c.conseils.forEach(function (x) { ligne(b, "•", x); });
      bloc.appendChild(b);
    });
    if (a.fautes.length) {
      var f = el("div", "", BOITE);
      ligne(f, "Ton texte corrigé pas à pas", "");
      f.appendChild(surligner(t, a.fautes));
      a.fautes.slice(0, 12).forEach(function (x) { ligne(f, x.avant.trim() + " → " + x.apres.trim(), x.note); });
      bloc.appendChild(f);
    }
    var n = el("div", "", "font-size:12px;color:#A69C86;margin-top:8px");
    n.textContent = "Correction automatique d'entraînement : elle ne juge pas le fond de tes idées et ne donne aucune note officielle.";
    bloc.appendChild(n);
    w.appendChild(bloc);
    return a;
  }

  /* ---------- 5. Oral : complète DiisooOral (la ponctuation et l'orthographe ne comptent pas à l'oral) ---------- */
  function completerOral() {
    var O = g.DiisooOral;
    if (!O || O.__corr) return !!O;
    var base = O.analyser;
    O.analyser = function (texte, question, opts) {
      var r = base.apply(this, arguments);
      try {
        var t = String(texte || "");
        relire(t).forEach(function (x) {
          if (x.type !== "g" || r.corrections.length >= 4) return;
          var deja = r.corrections.some(function (c) { var a = c.avant.toLowerCase(), b = x.avant.toLowerCase(); return a.indexOf(b) >= 0 || b.indexOf(a) >= 0; });
          if (!deja) r.corrections.push({ avant: x.avant, apres: x.apres, note: x.note });
        });
        var euh = (t.match(/\b(um+|uh+|euh+|you know)\b/gi) || []).length;
        if (euh >= 3) r.conseils.push("Beaucoup d'hésitations (" + euh + ") : fais une courte pause silencieuse à la place.");
      } catch (e) {}
      return r;
    };
    O.__corr = 1;
    return true;
  }

  var api = { version: 1, relire: relire, analyser: analyser, preuve: preuve, typeDe: function (q) { return typeDe(q)[0]; }, qcm: qcm, ecrit: ecrit, completerOral: completerOral, faibles: faibles };
  g.DiisooCorrection = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (g.document && !completerOral()) { var essais = 0, tm = setInterval(function () { if (completerOral() || ++essais > 80) clearInterval(tm); }, 250); }
})(typeof window !== "undefined" ? window : globalThis);
