/* diisoo-lang.js v1 : selecteur FR | EN (accueil et tableau de bord) et parcours Wolof / English sans francais.
 * Choix garde dans localStorage "diisoo_lang" (ou lien ?lang=en). En anglais, les textes d'interface sont traduits a l'affichage
 * et la ligne francaise des mots wolof est masquee. Anglais et Business restent des cours en francais.
 * Les alertes techniques (bandeau hors ligne) sont silencieuses : le mode hors ligne reste actif. */
(function () {
  "use strict";
  if (window.DiisooLang) return;
  var CLE = "diisoo_lang", lang = "fr";
  try { lang = localStorage.getItem(CLE) === "en" ? "en" : "fr"; } catch (e) {}
  try { var q = new URLSearchParams(location.search).get("lang"); if (q === "en" || q === "fr") { lang = q; localStorage.setItem(CLE, q); } } catch (e) {}
  var EN = lang === "en";
  document.documentElement.setAttribute("data-lang", lang);
  document.documentElement.lang = lang;

  function choisir(l) {
    if (l === lang) return;
    try { localStorage.setItem(CLE, l); } catch (e) {}
    var u = new URL(location.href); u.searchParams.delete("lang"); location.replace(u.toString());
  }
  window.DiisooLang = { actuelle: lang, choisir: choisir };

  var st = document.createElement("style");
  st.textContent =
    "#offline-banner,#diisoo-reseau{display:none!important}" +
    ".dii-lang{display:inline-flex;border:1px solid #2A3454;border-radius:99px;overflow:hidden;flex:none}" +
    ".dii-lang button{min-width:38px;min-height:32px;padding:4px 9px;font-size:12px;font-weight:800;color:#A69C86;background:#141A2B;border:0}" +
    ".dii-lang button[aria-pressed=true]{background:#E1693F;color:#fff}" +
    "#dii-lang-onb{display:flex;justify-content:flex-end;padding:4px 0}" +
    "html[data-lang=en] #lexicon-container>div>div:first-of-type>div:first-child>p:nth-child(2){display:none!important}" +
    "html[data-lang=en] .dii-fr-cache{display:none!important}" +
    "#screen-dashboard #welcome-tag{display:none!important}" +
    "html body #screen-dashboard .grid.grid-cols-2>button[onclick='startTestSimulation()'] h3{font-size:13px!important;line-height:1.15!important}" +
    "html body #screen-dashboard .grid.grid-cols-2>button[onclick='startTestSimulation()'] p{font-size:10px!important;line-height:1.15!important;margin-top:1px!important}" +
    "html body #screen-dashboard .grid.grid-cols-2>button[onclick='startTestSimulation()']>span{font-size:20px!important;margin:0!important;line-height:1.2!important}" +
    "html[data-lang=en] body.rp-off #streak-counter::after{content:' 🔔 Reminder'!important}" +
    "html[data-lang=en] #dii-ligue-c::after{content:' League'!important}";
  (document.head || document.documentElement).appendChild(st);

  function selecteur() {
    var d = document.createElement("div"); d.className = "dii-lang"; d.setAttribute("role", "group"); d.setAttribute("aria-label", "Langue / Language");
    ["fr", "en"].forEach(function (l) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = l.toUpperCase(); b.setAttribute("aria-pressed", String(l === lang));
      b.onclick = function (e) { e.stopPropagation(); choisir(l); };
      d.appendChild(b);
    });
    return d;
  }
  function poser() {
    var o = document.getElementById("screen-onboarding");
    if (o && !document.getElementById("dii-lang-onb")) { var w = document.createElement("div"); w.id = "dii-lang-onb"; w.appendChild(selecteur()); o.insertBefore(w, o.firstChild); }
    var m = document.getElementById("burger-wrap");
    if (m && !document.getElementById("dii-lang-dash")) { var s = selecteur(); s.id = "dii-lang-dash"; s.style.marginLeft = "auto"; s.style.marginRight = "4px"; m.parentNode.insertBefore(s, m); }
  }
  poser();

  if (!EN) return;

  /* ---------- traductions (texte exact, sans les emojis de debut) ---------- */
  var T = {
    /* accueil */
    "Bienvenue 👋": "Welcome 👋",
    "Apprends l'anglais et le wolof. Commence tout de suite.": "Learn Wolof and English. Start right away.",
    "Ton prénom (facultatif)": "Your first name (optional)",
    "Commencer": "Start",
    "J'ai déjà un compte (Google)": "I already have an account (Google)",
    "Continuer avec Google": "Continue with Google",
    "ou": "or",
    "Sénégal 🇸🇳 · Souveraineté & Inclusion par la voix": "Senegal 🇸🇳 · Inclusion through voice",
    /* tableau de bord */
    "Commencer ma première leçon": "Start my first lesson",
    "Se présenter en anglais, 1 minute": "Introduce yourself in English, 1 minute",
    "Continuer": "Continue",
    "Dis-moi ce que tu veux étudier": "Tell me what you want to study",
    "Touche, parle, et j'ouvre la leçon": "Tap, speak, and I open the lesson",
    "Aujourd'hui": "Today", "3 petites tâches": "3 small tasks",
    "Révision": "Review", "Question": "Question", "1 minute": "1 minute", "Quête": "Quest",
    "Ma révision du jour": "My daily review",
    "Examens & Mobilité académique": "Exams & Academic Mobility",
    "IELTS, TOEFL, entretiens": "IELTS, TOEFL, interviews", "IELTS, TOEFL, TOEIC...": "IELTS, TOEFL, TOEIC...",
    "Business": "Business", "Négociation et métiers": "Trade and jobs (in French)",
    "Anglais": "English", "Tous les jours, en français": "Daily English (in French)",
    "Wolof ↔ Anglais": "Wolof ↔ English", "100% à l'oral": "100% spoken",
    "🏢 Un produit ABC-GLOBAL": "🏢 An ABC-GLOBAL product", "Un produit ABC-GLOBAL": "An ABC-GLOBAL product",
    "Préparation indépendante, au format du test. Diisoo n'est pas affilié aux organismes d'examen.": "Independent preparation. Diisoo is not affiliated with any exam organisation.",
    "Enregistrer": "Save", "Plus tard": "Later",
    "📲 Ajoute ton WhatsApp pour recevoir tes rappels de révision": "📲 Add your WhatsApp to get review reminders",
    "Ton numéro sert à te contacter pour tes rappels et ton suivi sur Diisoo (ABC-GLOBAL).": "Your number is used for reminders and follow-up on Diisoo (ABC-GLOBAL).",
    "Confidentialité": "Privacy",
    "Ligue": "League", "Rappel": "Reminder",
    /* menu */
    "Invité": "Guest", "🟢 Connecté · progression sauvegardée": "🟢 Signed in · progress saved",
    "Mon espace": "My space", "Ma progression": "My progress", "Premium & packs": "Premium & packs",
    "Tout Diisoo, sans limite.": "All of Diisoo, no limits.", "Les leçons de base restent gratuites.": "Basic lessons stay free.",
    "Faire connaître": "Spread the word", "Partager Diisoo": "Share Diisoo", "Aide": "Help",
    "Comment ça marche": "How it works", "Donner mon avis": "Give feedback", "Connexion": "Sign in", "Déconnexion": "Sign out",
    /* examens */
    "Format réel, avec ta voix. Choisis ton examen.": "Real format, with your voice. Choose your exam.",
    "Préparation aux entretiens": "Interview preparation",
    "Entretien en anglais, à l'oral": "Spoken interview in English",
    "Le jury t'accueille. Présente-toi simplement.": "The panel welcomes you. Introduce yourself simply.",
    "Donne un fait précis et un exemple.": "Give one precise fact and an example.",
    "Explique ce que tu veux étudier et pourquoi.": "Explain what you want to study and why.",
    "Montre que tu connais le programme choisi.": "Show that you know the program you chose.",
    "Montre ta motivation et ton budget.": "Show your motivation and your budget.",
    "Dis comment tu vas t'adapter.": "Say how you will adapt.",
    "Explique ce que tu apporteras à ton pays.": "Explain what you will bring to your country.",
    "Une question inattendue. Reste calme.": "An unexpected question. Stay calm.",
    "Mobilité académique : études et bourse": "Academic mobility: studies and scholarship",
    "Entretien consulaire": "Consular interview",
    "Simulation réservée aux clients de l'agence": "Simulation for agency clients",
    "Entretien de mobilité académique": "Academic mobility interview",
    "🏅 Bourse d'études": "🏅 Scholarship",
    "Bourse d'études": "Scholarship",
    "🌍 Programme d'échange": "🌍 Exchange program",
    "Programme d'échange": "Exchange program",
    "🛠️ Formation courte": "🛠️ Short training",
    "Formation courte": "Short training",
    "🎲 Entretien surprise": "🎲 Surprise interview",
    "🎓 Licence": "🎓 Bachelor",
    "📘 Master": "📘 Master",
    "Accueil et présentation": "Welcome and introduction",
    "Parcours et expérience": "Background and experience",
    "Projet d'études": "Study project",
    "Université et programme": "University and program",
    "Bourse et financement": "Scholarship and funding",
    "Vie sur le campus": "Campus life",
    "Retour au pays et impact": "Return home and impact",
    "Question surprise": "Surprise question",
    "Écoute + micro": "Listening + mic", "Life Skills A1": "Life Skills A1", "Simulation pro": "Business simulation",
    "S'entraîner avant": "Warm up first", "Parle": "Speak", "Seul, avec correction": "Solo, with feedback",
    "Examens officiels": "Official exams", "Entraînements": "Practice", "Entretiens": "Interviews", "Études, bourse, visa": "Studies, scholarship, visa",
    "Écoute": "Listen", "Comprendre": "Understanding", "Retour à l'accueil": "Back to home",
    "Préparation indépendante. Diisoo n'est affilié ni aux organismes d'examen ni aux ambassades. Aucune promesse de visa.": "Independent preparation. Diisoo is not affiliated with any exam organisation or embassy. No visa is promised.",
    /* wolof */
    "Souveraineté Économique": "Wolof, spoken in Senegal", "Anglais Wolof": "Wolof ↔ English", "Wolof ↔ Anglais": "Wolof ↔ English", "En cours": "In progress", "Prochain": "Next", "À reprendre": "Resume", "À venir": "Coming up",
    "Écoute le wolof, répète en anglais.": "Listen to the Wolof, then practise aloud.",
    "Étape 1 : choisis ton niveau": "Step 1: choose your level",
    "Étape 2 : choisis ton thème": "Step 2: choose your topic",
    "Débutant": "Beginner", "Intermédiaire": "Intermediate", "Avancé": "Advanced", "Intermédiaire 🔒": "Intermediate 🔒", "Avancé 🔒": "Advanced 🔒",
    "Accueil": "Home", "Revenir": "Back", "Retour": "Back", "Fermer": "Close", "Terminer": "Finish", "Passer": "Skip", "Arrêter": "Stop",
    "Salutations": "Greetings", "Famille": "Family", "Temps & nombres": "Time & numbers", "Marché & argent": "Market & money",
    "Nourriture": "Food", "Déplacements": "Getting around", "Maison & vie quotidienne": "Home & daily life", "Corps & santé": "Body & health",
    "Logement": "Housing", "Nature & animaux": "Nature & animals", "Sentiments": "Feelings", "École & études": "School & studies",
    "Téléphone & internet": "Phone & internet", "Métiers courants": "Common jobs", "Fêtes & traditions": "Holidays & traditions",
    "Administration": "Administration", "Banque & argent": "Banking & money",
    "Séance guidée": "Guided session", "Converse avec l'IA": "Talk with the AI", "Auto : oui": "Auto: on", "Auto : non": "Auto: off",
    "Pause": "Pause", "Reprendre": "Resume", "Micro : oui": "Mic: on", "Micro : non": "Mic: off", "Réglages": "Settings", "Thème": "Topic",
    "Changer de thème": "Change topic", "Maintiens": "Hold", "Maintiens pour parler": "Hold to speak", "pour parler": "to speak", "Parler": "Speak",
    "Écoute l'anglais d'abord, puis parle.": "Listen to the English first, then speak.",
    "Parle... relâche pour valider": "Speak... release to check",
    "Parle... relâche pour envoyer": "Speak... release to send",
    "Micro bloqué. Autorise le micro dans le navigateur.": "Microphone blocked. Allow it in your browser.",
    "La reconnaissance vocale n'est pas disponible sur ce navigateur. Utilise Chrome.": "Speech recognition is not available in this browser. Use Chrome.",
    "Rien entendu. Garde le bouton enfoncé pendant que tu parles.": "Nothing heard. Keep the button pressed while you speak.",
    "À revoir": "Review", "Glisse pour annuler": "Slide to cancel", "‹ Glisse pour annuler": "‹ Slide to cancel", "Annulé": "Cancelled",
    /* aide wolof : sous-titres */
    "Choisis ton niveau.": "Choose your level.", "Choisis un thème.": "Choose a topic.", "Choisis ce que tu veux.": "Choose what you want.",
    "Choisis ton examen.": "Choose your exam.", "Choisis un test.": "Choose a test.", "Maintiens, parle, relâche.": "Hold, speak, release.",
    "Facile (Débutant).": "Easy (Beginner).", "Moyen (Intermédiaire).": "Medium (Intermediate).", "Difficile (Avancé).": "Hard (Advanced).",
    "Réponds aux questions pour passer.": "Answer the questions to move up.", "Étudie d'abord, puis avance.": "Study first, then move on.",
    "Bravo !": "Well done!", "Réessaie.": "Try again.", "Glisse pour annuler.": "Slide to cancel.",
    /* seance guidee */
    "Écoute, répète à voix haute, je corrige. Je passe seul au mot suivant.": "Listen, repeat aloud, I check. I move to the next word myself.",
    "Écoute...": "Listen...", "À toi : répète en anglais": "Your turn: repeat in English", "Réécouter": "Listen again",
    "Micro indisponible : on écoute seulement": "Mic unavailable: listening only", "Je n'ai rien entendu. On réessaie.": "I heard nothing. Let's try again.",
    "Exact !": "Correct!", "Excellent ! Tu maîtrises ce thème.": "Excellent! You master this topic.",
    "Très bien ! Encore un peu et c'est parfait.": "Very good! Almost perfect.", "Bon début ! Refais la séance pour progresser.": "Good start! Repeat the session to improve.",
    "Thème suivant": "Next topic", "Refaire la séance": "Repeat session", "Ouvre d'abord un thème": "Open a topic first",
    /* test de passage */
    "Test de passage": "Placement test", "Écoute le mot": "Listen to the word", "Touche la bonne réponse": "Tap the right answer",
    "6 bonnes réponses sur 8": "6 correct answers out of 8", "Ouvert": "Open", "Pas encore": "Not yet", "Pas tout de suite": "Not right now",
    "Rester Débutant": "Stay Beginner", "Commencer Débutant": "Start as Beginner", "Test Débutant": "Beginner test",
    "Tu commences Débutant": "You start as Beginner", "Tu pourras refaire le test demain.": "You can retake the test tomorrow.",
    /* conversation IA */
    "Je joue le rôle. Tu réponds en anglais, à voix haute. Je corrige gentiment.": "I play the role. You answer in English, aloud. I correct you gently.",
    "À toi : réponds en anglais": "Your turn: answer in English", "L'IA réfléchit...": "The AI is thinking...",
    "Je n'ai pas bien entendu. On réessaie.": "I didn't catch that. Let's try again.", "Maintiens le bouton pendant que tu parles.": "Keep the button pressed while you speak.",
    "Micro indisponible. Autorise le micro et réessaie.": "Mic unavailable. Allow it and try again.", "Mieux :": "Better:", "Très bien !": "Very good!"
  };
  var R = [
    [/^test (Débutant|Intermédiaire|Avancé) : (\d+) \/ (\d+)$/i, function (m, n, a, b) { var k = n.charAt(0).toUpperCase() + n.slice(1).toLowerCase(); return (T[k] || n) + " test: " + a + " / " + b; }],
    [/^Bonjour\b(.*)$/, "Hello$1"],
    [/^(\d+) à revoir$/, "$1 to review"],
    [/^(\d+) jours?\b(.*)$/, function (m, n, r) { return n + (n === "1" ? " day" : " days") + r; }],
    [/^Niv\. (\d+)$/, "Lvl $1"],
    [/^Gratuit jusqu'au 1er janvier 2027.*$/, "Free until January 1, 2027"],
    [/^Ton accès : (.+) actif\.$/, function (m, a) { return "Your access: " + a.replace("Business à vie", "lifetime Business").replace(" et ", " and ") + " active."; }],
    [/^Leçons de base gratuites pour toujours.*$/, "Basic lessons are free forever"],
    [/^(.+) · Leçon\s(\d+)\s\/\s(\d+) · environ (\d+) min$/, function (m, t, a, b, c) { return (T[t] || t) + " · Lesson " + a + " / " + b + " · about " + c + " min"; }],
    [/^Invite tes amis.*$/, "Invite your friends"],
    [/^(\d+) (?:jours?|day\(s\)) · ✅ (\d+) mots? réussis? aujourd'hui$/, function (m, n, k) { return n + (n === "1" ? " day" : " days") + " · ✅ " + k + " word(s) correct today"; }],
    [/^(\d+) thèmes$/, "$1 topics"],
    [/^Ouvert · (\d+) thèmes$/, "Open · $1 topics"],
    [/^Test de passage · (\d+) thèmes$/, "Placement test · $1 topics"],
    [/^(Débutant|Intermédiaire|Avancé) : changer de niveau$/, function (m, n) { return T[n] + ": change level"; }],
    [/^(.+) : changer de thème$/, function (m, n) { return (T[n] || n) + ": change topic"; }],
    [/^Pour ouvrir (?:\S+ )?(Intermédiaire|Avancé)$/, function (m, n) { return "To open " + T[n]; }],
    [/^Mot (\d+) sur (\d+)$/, "Word $1 of $2"],
    [/^Mini-quiz (\d+) sur (\d+)$/, "Mini-quiz $1 of $2"],
    [/^(\d+) mots · (\d+) questions · environ (\d+) min$/, "$1 words · $2 questions · about $3 min"],
    [/^Comment dit-on « (.+) » en anglais \?$/, "How do you say “$1” in English?"],
    [/^J'ai entendu « (.+) »\. Écoute encore et réessaie\.$/, "I heard “$1”. Listen again and retry."],
    [/^J'ai entendu : « (.+) »\. Objectif : « (.+) »\. Réessaie\.$/, "I heard “$1”. Target: “$2”. Try again."],
    [/^(.*)J'ai entendu : « (.+) »$/, "Well done! I heard “$2”"],
    [/^Pas grave, on le reverra\. Réponse : (.+)$/, "No problem, we'll review it. Answer: $1"],
    [/^Pas tout à fait\. C'était : (.+)$/, "Not quite. It was: $1"],
    [/^(\d+) mots répétés sur (\d+) · (\d+) bonnes réponses au quiz$/, "$1 of $2 words repeated · $3 correct quiz answers"],
    [/^À revoir : (.+)$/, "To review: $1"],
    [/^Prononciation : (\d+) %$/, "Pronunciation: $1%"],
    [/^Il faut (\d+).*$/, "You need $1 correct answers"]
  ];
  /* Premiere lecon et rappel, en anglais */
  R.push(
    [/^(\d+) mots découverts\. Ta série commence : 🔥 (\d+) jours?\.$/, "$1 words discovered. Your streak starts: 🔥 $2 day."],
    [/^(\d+) mots appris\. Ta série commence : 🔥 (\d+) jours?\.$/, "$1 words learned. Your streak starts: 🔥 $2 day."],
    [/^Reviens demain pour (\d+) nouveaux mots\.$/, "Come back tomorrow for $1 new words."],
    [/^environ (\d+) min$/, "about $1 min"],
    [/^✅ C'est noté : rappel à (.+)$/, "✅ Noted: reminder at $1"]
  );
  Object.assign(T, {
    "Ton téléphone va demander le micro : touche « Autoriser ».": "Your phone will ask for the microphone: tap “Allow”.",
    "Ici, pas besoin de micro : tu écoutes et tu choisis.": "No microphone needed here: you listen and you choose.",
    "C'est parti": "Let's go", "Je ne peux pas parler maintenant": "I can't speak right now",
    "Écoute, puis répète dans ta tête": "Listen, then repeat in your head",
    "Je te rappelle demain à quelle heure ?": "What time should I remind you tomorrow?",
    "Sans rappel, continuer": "No reminder, continue",
    "Pour retrouver Diisoo demain": "To find Diisoo again tomorrow",
    "Installer Diisoo": "Install Diisoo", "Installer": "Install",
    "⏳ Un instant…": "⏳ One moment…", "Un instant…": "One moment…",
    "Autorise les notifications pour recevoir le rappel.": "Allow notifications to receive the reminder.",
    "Intermédiaire": "Intermediate", "Avancé": "Advanced", "Débutant": "Beginner",
    "Touche un niveau fermé pour passer le test et le débloquer.": "Tap a locked level to take the test and unlock it.",
    "Commencer ma leçon": "Start my lesson", "Continuer ma leçon": "Continue my lesson",
    "Les premiers échanges": "First exchanges", "La vie de tous les jours": "Everyday life", "Travail et démarches": "Work and errands",
    "✓ Terminé": "✓ Done"
  });
  R.push([/^(.+) · environ (\d+) min$/, "$1 · about $2 min"]);
  Object.assign(T, {
    "Taille du texte": "Text size", "Grand": "Large", "Très grand": "Very large", "Contacter ABC-GLOBAL": "Contact ABC-GLOBAL",
    "à faire": "to do", "faite": "done", "coffre ouvert": "chest open", "ouvre le coffre": "open the chest",
    "Réglages": "Settings", "RÉGLAGES": "SETTINGS", "THÈME": "TOPIC", "Hold to speak": "Hold to speak"
  });
  /* titres des themes wolof traduits dans les donnees : les menus et la seance guidee restent coherents */
  try { WOLOF_THEMES.forEach(function (t) { if (T[t.title]) t.title = T[t.title]; }); renderWolofTabs(); } catch (e) {}
  var DEBUT = /^((?:[^A-Za-zÀ-ÿ0-9‹]+\s+)?)([\s\S]*)$/;

  function traduire(s) {
    var brut = s.replace(/\s+/g, " ").trim();
    if (!brut) return null;
    if (T.hasOwnProperty(brut)) return T[brut];
    var m = DEBUT.exec(brut), pre = m[1], c = m[2];
    if (T.hasOwnProperty(c)) return pre + T[c];
    if (T.hasOwnProperty(c.toLowerCase())) return pre + T[c.toLowerCase()];
    var maj = c.charAt(0) + c.slice(1).toLowerCase();
    if (c === c.toUpperCase() && T.hasOwnProperty(maj)) return pre + T[maj];
    for (var i = 0; i < R.length; i++) { if (R[i][0].test(c)) return pre + c.replace(R[i][0], R[i][1]); }
    return null;
  }

  /* mots francais des cartes wolof : masques dans la seance guidee */
  var francais = null;
  function motsFr() {
    if (francais) return francais;
    var o = {};
    try { LEXICON.forEach(function (w) { if (w.fr && w.fr !== w.en) o[w.fr] = 1; }); } catch (e) { return o; }
    if (document.readyState === "complete") francais = o;
    return o;
  }

  var HORS = "#screen-general,#screen-business,#screen-revision,#ie-ov,#ob-plus";
  function noeud(n) {
    var p = n.parentNode;
    if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) || (p.closest && p.closest(HORS))) return;
    if (p.classList && p.classList.contains("dsn-fr") && motsFr()[n.nodeValue.trim()]) { p.classList.add("dii-fr-cache"); return; }
    var t = traduire(n.nodeValue);
    if (t !== null && t !== n.nodeValue.trim()) n.nodeValue = (/^\s/.test(n.nodeValue) ? " " : "") + t + (/\s$/.test(n.nodeValue) ? " " : "");
  }
  function parcourir(r) {
    if (r.nodeType === 3) return noeud(r);
    if (r.nodeType !== 1) return;
    var w = document.createTreeWalker(r, 4), n, l = [];
    while ((n = w.nextNode())) l.push(n);
    l.forEach(noeud);
    var champs = r.querySelectorAll ? r.querySelectorAll("input[placeholder]") : [];
    Array.prototype.forEach.call(champs, function (i) { var t = traduire(i.placeholder); if (t) i.placeholder = t; });
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      /* traduit tout de suite (avant l'affichage) */
      if (m.type !== "childList") { if (m.target.isConnected) parcourir(m.target); }
      else Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.isConnected) parcourir(n); });
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder"] });
  parcourir(document.body);
  Array.prototype.forEach.call(document.querySelectorAll('a[href="/confidentialite"]'), function (a) { a.href = "/privacy"; });
})();
