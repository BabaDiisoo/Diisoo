/* diisoo-examens-senegal.js v1 : « Examens au Sénégal » (anglais du BFEM et du Bac).
 * Écran en 4 blocs comme les autres examens : 1 Comprendre, 2 Mon niveau, 3 S'entraîner (Écoute, Lecture, Langue, Écriture, Oral), 4 Me tester.
 * Formats : Bac d'après les sujets officiels de l'Office du Bac (LV1 2026, LV2 2025) ; BFEM d'après d'anciens sujets (2003, 2004), à confirmer.
 * Textes et exercices écrits par Diisoo (aucun sujet officiel recopié).
 * Ouvert à tous depuis le 19 déc. 2026 (décision de Babacar) : bouton toujours visible dans le hub Examens. ?examsn=0 le retire pour la session. Ouverture directe : window.DiisooExamensSenegal.ouvrir().
 * « Mes fautes » : les réponses fausses sont gardées sur le téléphone (localStorage diisoo_sn_fautes). Aucune IA ici.
 * GRATUIT / DIISOO PRO (plan validé par Babacar le 19 déc. 2026 au soir, remplace la gratuité totale du matin) :
 *   gratuit = 1 examen blanc par examen (Bac blanc et BFEM blanc) et 20 questions d'entraînement par jour ;
 *   Diisoo Pro = tous les examens blancs, questions sans limite, « Mes fautes ».
 *   Décidé par aAcces("premium") : tout reste ouvert pendant la période gratuite du site (jusqu'au 1er janvier 2027).
 *   Aperçu de la version gratuite : ?gratuit=1 (voir aAcces dans index.html), ?gratuit=0 pour revenir. */
(function () {
  "use strict";
  if (window.DiisooExamensSenegal) return;

  /* ---------------- Contenu ---------------- */
  var FORMATS = {
    bac: {
      titre: "Bac : épreuve d'anglais",
      source: "D'après les sujets officiels de l'Office du Bac (LV1 2026 et LV2 2025).",
      lignes: [
        ["Durée", "3 heures"],
        ["Note", "sur 20 : Lecture 8, Langue 6, Écriture 6"],
        ["Écriture", "environ 200 mots en LV1, 150 mots en LV2"]
      ],
      parties: [
        { nom: "I. Reading comprehension (8 points)", ex: [
          "A. Trouver dans le texte les synonymes ou équivalents de mots donnés.",
          "B. Compléter un tableau avec des informations du texte.",
          "C. Justifier des phrases (toutes vraies ou toutes fausses) avec un passage du texte.",
          "D. Compléter une phrase, ou donner l'équivalent anglais d'une expression.",
          "E. Dire à qui ou à quoi renvoient des mots du texte (it, they, she...)."] },
        { nom: "II. Linguistic and communicative competence (6 points)", ex: [
          "F. Prépositions à choisir dans une boîte (une ne sert pas).",
          "G. Former le bon mot à partir du mot entre parenthèses (use → useful).",
          "H. Compléter un dialogue, ou reconnaître la notion d'une phrase (conseil, mise en garde, suggestion, regret...)."] },
        { nom: "III. Writing (6 points)", ex: [
          "Un sujet au choix parmi deux : e-mail, lettre, dialogue, discours...",
          "Notation : présentation, compréhension du sujet, cohérence, pertinence des idées, correction de la langue, originalité."] }
      ]
    },
    bfem: {
      titre: "BFEM : épreuve d'anglais",
      source: "Format vu sur les sujets du BFEM depuis 2009 (avant, en 2003 et 2004 : 8, 7 et 5 points). Le texte officiel de 2016 sur le format n'a pas pu être lu.",
      lignes: [
        ["Durée", "2 heures (écrit, coefficient 2)"],
        ["Note", "sur 20 : Compréhension 8, Langue 6, Écriture 6"],
        ["Écriture", "80 à 120 mots, un sujet au choix"],
        ["Oral", "il existe aussi un oral d'anglais (coefficient 1)"]
      ],
      parties: [
        { nom: "I. Reading comprehension (8 points)", ex: [
          "Vrai ou faux avec justification tirée du texte.",
          "Questions sur le texte, choix d'un titre, sens des mots."] },
        { nom: "II. Linguistic competence (6 points)", ex: [
          "Bonne forme du verbe, pronoms relatifs (who, which, where...), prépositions.",
          "Transformer ou corriger une phrase."] },
        { nom: "III. Writing (6 points)", ex: [
          "Un sujet au choix : décrire, raconter, écrire une lettre ou un dialogue."] }
      ]
    }
  };

  var METHODE = [
    ["Lis les questions avant le texte", "Tu sais ce que tu cherches et tu gagnes du temps."],
    ["Respecte les paragraphes indiqués", "La réponse est presque toujours dans le paragraphe cité par la consigne."],
    ["Justifier = recopier", "Pour C, recopie le passage exact entre guillemets, sans le changer."],
    ["Reference : remplace et relis", "Remplace le mot (it, they) par ta réponse et relis la phrase : elle doit garder son sens."],
    ["Écriture : un plan simple", "Introduction, deux ou trois idées avec un exemple, conclusion. Compte tes mots."],
    ["Garde 10 minutes", "Relis tes verbes (s à la 3e personne, temps du passé) et ton orthographe."]
  ];

  /* Types d'items : c = choix (o = options, a = index juste), t = texte libre (ok = réponses acceptées), s = auto-évaluation (m = modèle). */
  var NIVEAU = [
    { k: "Fatou ___ fish at the market every morning.", o: ["sell", "sells", "selling"], a: 1, why: "3e personne au présent : sells." },
    { k: "Last year, we ___ a garden behind our school.", o: ["create", "created", "creating"], a: 1, why: "Last year : passé simple, created." },
    { k: "Mr Diouf is the teacher ___ had the idea.", o: ["which", "who", "where"], a: 1, why: "Pour une personne : who." },
    { k: "She pays her supplier ___ phone.", o: ["by", "in", "at"], a: 0, why: "Payer par téléphone : by phone." },
    { k: "Mobile money is very ___ (use) for traders.", o: ["useless", "useful", "usage"], a: 1, why: "Adjectif positif : useful." },
    { k: "« Crooks » means :", o: ["dishonest people", "farmers", "customers"], a: 0, why: "Crooks = des escrocs." },
    { k: "« You'd better call the customer service. » expresses :", o: ["advice", "regret", "warning"], a: 0, why: "You'd better = conseil (advice)." },
    { k: "« I wish I hadn't given my code. » expresses :", o: ["suggestion", "regret", "obligation"], a: 1, why: "I wish + had + participe = regret." },
    { k: "If I ___ rich, I would build a library.", o: ["am", "were", "will be"], a: 1, why: "Condition imaginaire : If I were..." },
    { k: "We have lived in Thiès ___ 2020.", o: ["for", "since", "during"], a: 1, why: "Point de départ précis : since." }
  ];

  var ECOUTE = [
    { en: "You'd better save some money for the rainy season.", k: "Que fait la personne ?", o: ["Elle donne un conseil", "Elle exprime un regret", "Elle refuse"], a: 0 },
    { en: "Don't give your secret code to anybody, or you will lose your money.", k: "Quelle notion ?", o: ["Une mise en garde", "Une suggestion", "Un remerciement"], a: 0 },
    { en: "Why don't we study together after school?", k: "Quelle notion ?", o: ["Une suggestion", "Une obligation", "Un reproche"], a: 0 },
    { en: "I wish I had revised my English lessons.", k: "Quelle notion ?", o: ["Un regret", "Un conseil", "Une promesse"], a: 0 },
    { en: "The bus to Kaolack leaves at seven in the morning.", k: "À quelle heure part le bus ?", o: ["7 h", "11 h", "17 h"], a: 0 },
    { en: "My sister is a nurse at the hospital of Ziguinchor.", k: "Que fait la sœur ?", o: ["Infirmière", "Enseignante", "Commerçante"], a: 0 },
    { en: "You must wear your school uniform every day.", k: "Quelle notion ?", o: ["Une obligation", "Une possibilité", "Un regret"], a: 0 },
    { en: "I will call you as soon as I get the results.", k: "Quand appellera-t-il ?", o: ["Dès qu'il aura les résultats", "Demain matin", "Avant l'examen"], a: 0 }
  ];

  var TEXTE_PRATIQUE = {
    titre: "Ousmane's app",
    niveau: "Bac",
    p: [
      "Ousmane Faye grew up in a village near Thiès, where his parents grow onions and cassava. Every year, he saw the same problem: after the harvest, traders came from the city and paid very low prices. The farmers had no choice, because they did not know the prices in other markets.",
      "After his degree in computer science, Ousmane decided to solve this problem. With two friends, he created a simple phone application. Farmers can see the prices of vegetables in different markets every morning, and they can contact buyers directly.",
      "The beginning was difficult. Many farmers could not read well, so the team added voice messages in Wolof and Pulaar. They also visited villages to train young people, who then helped the older farmers.",
      "Today, more than two thousand farmers use the app. “My parents now sell their onions at a fair price,” Ousmane says proudly. His next dream is to help farmers in other West African countries."
    ],
    items: [
      { part: "A", k: "Paragraph 1 : the time when crops are collected", t: 1, ok: ["harvest", "the harvest"] },
      { part: "A", k: "Paragraph 2 : to find an answer to a problem", t: 1, ok: ["solve", "to solve"] },
      { part: "A", k: "Paragraph 4 : honest, correct", t: 1, ok: ["fair"] },
      { part: "B", k: "Ousmane's parents grow onions and ___.", t: 1, ok: ["cassava"] },
      { part: "B", k: "Ousmane studied ___ (paragraph 2).", t: 1, ok: ["computer science"] },
      { part: "C", k: "FALSE : « The farmers knew the prices in other markets. » Justify.", s: 1, m: "“they did not know the prices in other markets”" },
      { part: "C", k: "FALSE : « The app was easy to use for everybody from the start. » Justify.", s: 1, m: "“The beginning was difficult. Many farmers could not read well”" },
      { part: "E", k: "« they » (paragraph 1, last sentence) refers to :", o: ["the traders", "the farmers", "the markets"], a: 1 },
      { part: "E", k: "« who » (paragraph 3) refers to :", o: ["young people", "the team", "older farmers"], a: 0 },
      { part: "E", k: "« His » (paragraph 4) refers to :", o: ["Ousmane's father", "Ousmane", "a farmer"], a: 1 }
    ]
  };

  var LANGUE = [
    { cat: "Prépositions", k: "She arrives ___ the market at six.", o: ["at", "on", "for"], a: 0, why: "Arriver à un lieu précis : arrive at." },
    { cat: "Prépositions", k: "My brother lives ___ Saint-Louis.", o: ["at", "in", "on"], a: 1, why: "Ville : in." },
    { cat: "Prépositions", k: "We have English classes ___ Monday.", o: ["in", "on", "at"], a: 1, why: "Jour : on Monday." },
    { cat: "Prépositions", k: "This book belongs ___ my sister.", o: ["to", "of", "for"], a: 0, why: "Belong to." },
    { cat: "Prépositions", k: "He is interested ___ computers.", o: ["on", "in", "by"], a: 1, why: "Interested in." },
    { cat: "Formation des mots", k: "The ___ (secure) of your account depends on you.", o: ["secure", "security", "securely"], a: 1, why: "Après « The », un nom : security." },
    { cat: "Formation des mots", k: "Never share your code with a ___ (strange).", o: ["stranger", "strangely", "strangeness"], a: 0, why: "Une personne : stranger." },
    { cat: "Formation des mots", k: "Users need more ___ (inform) about fraud.", o: ["informed", "information", "informative"], a: 1, why: "Nom : information." },
    { cat: "Formation des mots", k: "Smoking is ___ (danger) for your health.", o: ["dangerous", "danger", "dangerously"], a: 0, why: "Adjectif après is : dangerous." },
    { cat: "Formation des mots", k: "Our team won thanks to its ___ (strong).", o: ["strongly", "strength", "stronger"], a: 1, why: "Nom : strength." },
    { cat: "Notions", k: "« You should drink more water. »", o: ["advice", "regret", "deduction"], a: 0, why: "Should = conseil." },
    { cat: "Notions", k: "« She must be tired : she worked all night. »", o: ["obligation", "deduction", "warning"], a: 1, why: "Must be + adjectif après un indice = déduction." },
    { cat: "Notions", k: "« You shouldn't have shouted at your brother. »", o: ["reproach", "suggestion", "promise"], a: 0, why: "Shouldn't have + participe = reproche." },
    { cat: "Notions", k: "« I'm determined to pass my exam this year. »", o: ["determination", "regret", "advice"], a: 0, why: "Determined = détermination." },
    { cat: "Notions", k: "« Let's go to the library. »", o: ["suggestion", "obligation", "warning"], a: 0, why: "Let's = suggestion." },
    { cat: "Temps des verbes", k: "Every day, Khady ___ (water) the plants.", o: ["water", "waters", "watered"], a: 1, why: "Habitude, 3e personne : waters." },
    { cat: "Temps des verbes", k: "Tomorrow, we ___ (sell) our vegetables.", o: ["sold", "will sell", "sells"], a: 1, why: "Futur : will sell." },
    { cat: "Temps des verbes", k: "We ___ in the garden since October.", o: ["work", "have worked", "worked"], a: 1, why: "Since : present perfect." },
    { cat: "Temps des verbes", k: "When I arrived, my mother ___ dinner.", o: ["was cooking", "cooks", "has cooked"], a: 0, why: "Action en cours dans le passé : was cooking." },
    { cat: "Pronoms relatifs", k: "This is the school ___ I studied.", o: ["who", "where", "which"], a: 1, why: "Un lieu : where." },
    { cat: "Pronoms relatifs", k: "The books ___ we bought are new.", o: ["who", "which", "where"], a: 1, why: "Une chose : which (ou that)." },
    { cat: "Dialogue", k: "Awa : « You look worried. ___ » Modou : « I lost my phone. »", o: ["What's the matter?", "How old are you?", "Where do you live?"], a: 0, why: "On demande ce qui ne va pas." },
    { cat: "Dialogue", k: "Modou : « Should I buy a new one? » Awa : « ___ »", o: ["No, I'm not.", "First, go to the police station.", "Yes, it is."], a: 1, why: "Réponse qui donne un conseil logique." }
  ];

  var ECRITURE = {
    plans: [
      ["E-mail ou lettre", "Salutation (Dear Fatou,) / raison du message / 2 ou 3 idées / conclusion / formule (Best wishes, + prénom)."],
      ["Dialogue", "Noms des personnes devant chaque réplique, 8 à 12 répliques, une idée par réplique, une fin claire."],
      ["Discours", "Salutation du public (Ladies and gentlemen,) / sujet / arguments avec exemples / appel final / remerciements."],
      ["Rédaction (essay)", "Introduction qui reprend le sujet / pour / contre ou exemples / ton avis en conclusion."]
    ],
    sujets: [
      { niv: "Bac", x: "Your little brother has just got his first phone. Write him an e-mail (about 200 words) to explain how to use mobile money safely." },
      { niv: "Bac", x: "Write a conversation (about 200 words) between a shopkeeper who only accepts cash and a customer who wants to pay by phone." },
      { niv: "Bac", x: "You are the head of your school's environment club. Write the speech you will give to convince students to keep the school clean." },
      { niv: "BFEM", x: "Describe a project you would like to start in your school (80 to 120 words)." },
      { niv: "BFEM", x: "Write a letter to a pen friend in Ghana to present your town (80 to 120 words)." }
    ],
    criteres: ["Présentation (salutation, paragraphes, formule finale)", "J'ai bien répondu au sujet demandé", "Mes idées s'enchaînent (first, then, however, finally)", "Mes idées sont utiles et précises", "Mes verbes et mon orthographe sont relus", "J'ai au moins une idée personnelle"],
    modele: {
      titre: "Exemple court (e-mail, niveau BFEM)",
      x: "Dear Kofi,\nI hope you are fine. I want to tell you about my town, Thiès. It is about seventy kilometres from Dakar. People call it the city of the railway. There is a big market where you can buy fruit, fabrics and shoes. On Sundays, I play football with my friends near the stadium. The food is delicious : you must taste our thiéboudienne! I hope you will visit me one day.\nBest wishes,\nAmy"
    }
  };

  var ORAL = [
    { en: "Can you introduce yourself, please?", modele: "My name is Awa Fall. I am fifteen years old and I live in Thiès." },
    { en: "Where do you study?", modele: "I study at a middle school in Thiès. I am in the third form." },
    { en: "Tell me about your family.", modele: "There are six people in my family. My father is a driver and my mother sells clothes." },
    { en: "What do you do in your free time?", modele: "In my free time, I play football and I help my mother at home." },
    { en: "What is your favourite subject and why?", modele: "My favourite subject is English because I want to travel and meet people." },
    { en: "What job would you like to do in the future?", modele: "I would like to be a doctor because I want to help sick people." },
    { en: "Describe your town.", modele: "My town is big and busy. There is a market, a stadium and many schools." },
    { en: "What did you do last weekend?", modele: "Last weekend, I visited my grandmother and I revised my lessons." }
  ];

  var BLANCS = {
    bac: {
      titre: "Bac blanc : Mobile money",
      duree: "3 heures conseillées",
      texte: [
        "Fatou Ndiaye sells fish at the market of Joal. Five years ago, she kept all her money in a small box under her bed. When her son, a student in Saint-Louis, needed money for his rent, she had to travel to a transfer agency in Mbour and pay high fees. Today, everything has changed. With a few taps on her phone, she sends money to her son in seconds, and the fees are low.",
        "Fatou is not an exception. All over the country, mobile money has become part of daily life. Taxi drivers, shopkeepers and street vendors accept payments by phone. Families in the diaspora use it to support their relatives at home. For many people who have never opened a bank account, the phone has become their first wallet.",
        "However, this revolution also has its dangers. Every week, people lose money because of fraud. Some crooks call their victims and pretend to work for a mobile money company. They ask for a secret code, and a few minutes later, the account is empty. Others send false messages saying that money was sent by mistake and must be returned.",
        "Experts give simple advice to stay safe : never share your secret code, read every message carefully, and call the official customer service if you have a doubt. “Mobile money is a great tool,” says a young engineer from Dakar, “but users must be careful and well informed.”"
      ],
      items: [
        { part: "A", pts: 0.5, k: "Paragraph 1 : money paid for a service", t: 1, ok: ["fees", "high fees"] },
        { part: "A", pts: 0.5, k: "Paragraph 2 : members of the family", t: 1, ok: ["relatives", "their relatives"] },
        { part: "A", pts: 0.5, k: "Paragraph 3 : dishonest people", t: 1, ok: ["crooks", "some crooks"] },
        { part: "A", pts: 0.5, k: "Paragraph 3 : to act as if", t: 1, ok: ["pretend", "to pretend"] },
        { part: "B", pts: 0.5, k: "Fatou's job (paragraph 1)", t: 1, ok: ["she sells fish", "sells fish", "fish seller", "she is a fish seller", "a fish seller"] },
        { part: "B", pts: 0.5, k: "Town where Fatou works", t: 1, ok: ["joal"] },
        { part: "B", pts: 0.5, k: "Town where her son studies", t: 1, ok: ["saint-louis", "saint louis"] },
        { part: "B", pts: 0.5, k: "Town of the transfer agency", t: 1, ok: ["mbour"] },
        { part: "C", pts: 1, k: "FALSE : « Sending money to her son was cheap five years ago. » Justify.", s: 1, m: "“she had to travel to a transfer agency in Mbour and pay high fees”" },
        { part: "C", pts: 1, k: "FALSE : « Only people with a bank account use mobile money. » Justify.", s: 1, m: "“For many people who have never opened a bank account, the phone has become their first wallet.”" },
        { part: "D", pts: 1, k: "Paragraph 3 : complete. « A few minutes after crooks get the secret code, ... »", s: 1, m: "the account is empty." },
        { part: "E", pts: 0.5, k: "« it » (paragraph 2, « use it to support ») refers to :", o: ["the phone", "mobile money", "the diaspora"], a: 1 },
        { part: "E", pts: 0.5, k: "« They » (paragraph 3, « They ask for a secret code ») refers to :", o: ["the victims", "some crooks", "the experts"], a: 1 },
        { part: "F", pts: 0.5, k: "Fatou arrives ___ the market at six. (to, by, at, in, for)", o: ["to", "by", "at", "in", "for"], a: 2 },
        { part: "F", pts: 0.5, k: "She pays her supplier ___ phone.", o: ["to", "by", "at", "in", "for"], a: 1 },
        { part: "F", pts: 0.5, k: "Then she sends money ___ her son.", o: ["to", "by", "at", "in", "for"], a: 0 },
        { part: "F", pts: 0.5, k: "He lives ___ Saint-Louis.", o: ["to", "by", "at", "in", "for"], a: 3 },
        { part: "G", pts: 0.5, k: "Mobile money is very ___ (use) for traders.", t: 1, ok: ["useful"] },
        { part: "G", pts: 0.5, k: "The ___ (secure) of your account depends on you.", t: 1, ok: ["security"] },
        { part: "G", pts: 0.5, k: "Never share your code with a ___ (strange).", t: 1, ok: ["stranger"] },
        { part: "G", pts: 0.5, k: "Users need more ___ (inform) about fraud.", t: 1, ok: ["information"] },
        { part: "H", pts: 0.5, k: "« You'd better call the customer service. »", o: ["advice", "warning", "suggestion", "regret", "obligation"], a: 0 },
        { part: "H", pts: 0.5, k: "« Don't share your code, or you will lose your money! »", o: ["advice", "warning", "suggestion", "regret", "obligation"], a: 1 },
        { part: "H", pts: 0.5, k: "« Why don't we open an account together? »", o: ["advice", "warning", "suggestion", "regret", "obligation"], a: 2 },
        { part: "H", pts: 0.5, k: "« I wish I hadn't given my code to that man. »", o: ["advice", "warning", "suggestion", "regret", "obligation"], a: 3 }
      ],
      ecriture: 6,
      sujets: [0, 1]
    },
    bfem: {
      titre: "BFEM blanc : The school garden",
      duree: "2 heures conseillées",
      texte: [
        "My name is Khady Sarr. I am fifteen and I am in the third form at a middle school in Thiès. Last year, our English teacher, Mr Diouf, had an idea : to create a garden behind our classroom. At first, many students laughed. “We are pupils, not farmers!” they said.",
        "But Mr Diouf did not give up. Every Wednesday afternoon, a group of twelve students came to work in the garden. We dug the soil, planted onions, tomatoes and mint, and watered them before going home.",
        "After three months, the results were amazing. We sold our vegetables to the teachers and to people in the neighbourhood. With the money, we bought books for the school library.",
        "Today, the garden is the pride of our school. Students who laughed now want to join the group. I have learnt that hard work and team spirit can change things."
      ],
      items: [
        { part: "Vrai/Faux", pts: 1, k: "« Khady goes to school in Dakar. » Vrai ou faux ? Justifie.", s: 1, m: "FALSE : “I am in the third form at a middle school in Thiès.”" },
        { part: "Vrai/Faux", pts: 1, k: "« All the students liked the idea at first. » Vrai ou faux ? Justifie.", s: 1, m: "FALSE : “At first, many students laughed.”" },
        { part: "Vrai/Faux", pts: 1, k: "« The money was used to buy books. » Vrai ou faux ? Justifie.", s: 1, m: "TRUE : “With the money, we bought books for the school library.”" },
        { part: "Questions", pts: 1, k: "Who had the idea of the garden?", o: ["Khady", "Mr Diouf", "the head teacher"], a: 1 },
        { part: "Questions", pts: 1, k: "When did the students work in the garden?", o: ["every Wednesday afternoon", "every morning", "on Sundays"], a: 0 },
        { part: "Vocabulaire", pts: 1, k: "« give up » (paragraph 2) means :", o: ["stop trying", "start again", "go home"], a: 0 },
        { part: "Vocabulaire", pts: 1, k: "« amazing » (paragraph 3) means :", o: ["very surprising and good", "very bad", "very small"], a: 0 },
        { part: "Vocabulaire", pts: 1, k: "« neighbourhood » (paragraph 3) means :", o: ["the area around a place", "a school subject", "a market day"], a: 0 },
        { part: "Verbes", pts: 1, k: "Last year, our teacher ___ (have) an idea.", o: ["has", "had", "will have"], a: 1 },
        { part: "Verbes", pts: 1, k: "Every day, Khady ___ (water) the plants.", o: ["water", "waters", "watering"], a: 1 },
        { part: "Verbes", pts: 1, k: "Next year, we ___ (sell) more vegetables.", o: ["sold", "will sell", "sells"], a: 1 },
        { part: "Relatifs", pts: 1, k: "Mr Diouf is the teacher ___ created the garden.", o: ["who", "which", "where"], a: 0 },
        { part: "Relatifs", pts: 1, k: "This is the garden ___ we planted mint.", o: ["who", "which", "where"], a: 2 },
        { part: "Prépositions", pts: 1, k: "The garden is ___ our classroom.", o: ["behind", "on", "at"], a: 0 }
      ],
      ecriture: 6,
      sujets: [3, 4]
    }
  };

  /* Bac blancs sur le modèle des sujets officiels LV1 1er groupe 2024, 2025, 2026 (Office du Bac) :
     mêmes thèmes, mêmes types d'exercices et même barème, textes et questions écrits par Diisoo.
     Le sujet et le corrigé officiels sont donnés en lien. */
  var BAC_MODELES = {
    bac2026: {
      titre: "Bac blanc 2026 : New Deal Technologique",
      duree: "3 heures conseillées",
      modele: "Sur le modèle du sujet officiel Bac 2026, LV1, 1er groupe : même thème, mêmes exercices, même barème. Texte et questions écrits par Diisoo.",
      officiel: { sujet: "https://officedubac.sn/wp-content/uploads/2026/06/ANGLAIS-LV-1-1ER-GR-2026.pdf", corrige: "https://officedubac.sn/wp-content/uploads/2026/06/CORRIGE-ANG-LV1-1ER-GR-26.pdf" },
      texte: [
        "In 2025, Senegal launched an ambitious digital strategy called the “New Deal Technologique”. Its aim is simple to state but hard to achieve : to turn the country into a regional and international technology hub by 2034. The plan is expected to cost about 1.7 billion US dollars.",
        "The strategy rests on four priorities. The first is digital sovereignty, which means that Senegal wants to control its own data and infrastructure. The second is the digitisation of public services, so that citizens can get their documents without queuing for hours. The third is the growth of the digital economy, and the fourth is to make Senegal a leader of Africa's tech industry.",
        "To reach these goals, the authorities have drawn up a Digital Master Plan made up of twelve major programmes and fifty key projects. Some of them concern internet coverage in rural areas, others the training of young people in digital skills and the support of start-ups.",
        "Many young Senegalese welcome the plan. “If it works, I won't need to go abroad to build my career,” says Aïssatou, a computer science student in Thiès. Others remain cautious. They remind the government that the success of such a programme will depend on electricity, on affordable internet and on the honesty of those who manage the money."
      ],
      items: [
        { part: "A", pts: 0.5, k: "Paragraph 1 : a centre of activity", t: 1, ok: ["hub", "a hub", "technology hub"] },
        { part: "A", pts: 0.5, k: "Paragraph 1 : to reach, to accomplish", t: 1, ok: ["achieve", "to achieve"] },
        { part: "A", pts: 0.5, k: "Paragraph 2 : waiting in a line", t: 1, ok: ["queuing", "queueing"] },
        { part: "A", pts: 0.5, k: "Paragraph 4 : careful, not fully convinced", t: 1, ok: ["cautious"] },
        { part: "B", pts: 0.5, k: "Name of the strategy (paragraph 1)", t: 1, ok: ["new deal technologique", "the new deal technologique"] },
        { part: "B", pts: 0.5, k: "Target year (paragraph 1)", t: 1, ok: ["2034", "by 2034"] },
        { part: "B", pts: 0.5, k: "Expected cost (paragraph 1)", o: ["about 1.7 billion US dollars", "about 17 billion US dollars", "about 1.7 million US dollars"], a: 0 },
        { part: "B", pts: 0.5, k: "Second priority (paragraph 2)", o: ["digital sovereignty", "the digitisation of public services", "the growth of the digital economy"], a: 1 },
        { part: "C", pts: 1, k: "TRUE : « The government wants to make administrative procedures easier for citizens. » Justify.", s: 1, m: "“so that citizens can get their documents without queuing for hours”" },
        { part: "C", pts: 1, k: "TRUE : « Not everybody is sure that the plan will succeed. » Justify.", s: 1, m: "“Others remain cautious.”" },
        { part: "D", pts: 1, k: "Paragraph 3 : complete. « The Digital Master Plan is made up of ... »", s: 1, m: "twelve major programmes and fifty key projects." },
        { part: "E", pts: 0.5, k: "« Its » (paragraph 1, « Its aim ») refers to :", o: ["the country", "the New Deal Technologique", "the year 2034"], a: 1 },
        { part: "E", pts: 0.5, k: "« them » (paragraph 3, « Some of them ») refers to :", o: ["the programmes and projects", "the authorities", "the rural areas"], a: 0 },
        { part: "F", pts: 0.5, k: "Young people are trained ___ digital skills. (to, in, on, for, by)", o: ["to", "in", "on", "for", "by"], a: 1 },
        { part: "F", pts: 0.5, k: "The success of the plan depends ___ electricity.", o: ["to", "in", "on", "for", "by"], a: 2 },
        { part: "F", pts: 0.5, k: "Senegal wants to become a tech hub ___ 2034.", o: ["to", "in", "on", "for", "by"], a: 4 },
        { part: "F", pts: 0.5, k: "Fibre will bring the internet ___ rural villages.", o: ["to", "in", "on", "for", "by"], a: 0 },
        { part: "G", pts: 0.5, k: "Senegal wants to reduce its ___ (rely) on foreign companies.", t: 1, ok: ["reliance"] },
        { part: "G", pts: 0.5, k: "Many public services will soon be available ___ (digital).", t: 1, ok: ["digitally"] },
        { part: "G", pts: 0.5, k: "The plan aims to ___ (strong) the national economy.", t: 1, ok: ["strengthen"] },
        { part: "G", pts: 0.5, k: "Senegal hopes to become a ___ (technology) leader in Africa.", t: 1, ok: ["technological"] },
        { part: "H", pts: 0.5, k: "Ngagne : « Have you heard about the New Deal Technologique? » Mbène : « ___ »", o: ["Yes, it's the government's new digital plan.", "No, I'm fine, thank you.", "Yes, I'm a student."], a: 0 },
        { part: "H", pts: 0.5, k: "Ngagne : « What will it change for us? » Mbène : « ___ »", o: ["It changed yesterday.", "It should improve public services and create jobs.", "I don't like tea."], a: 1 },
        { part: "H", pts: 0.5, k: "Ngagne : « ___ » Mbène : « By 2034. »", o: ["How much does it cost?", "Who are you?", "When should the goals be reached?"], a: 2 },
        { part: "H", pts: 0.5, k: "Ngagne : « Do you think it will succeed? » Mbène : « ___ »", o: ["Maybe, if the money is well managed.", "Yes, I do it every day.", "No, it's raining."], a: 0 }
      ],
      ecriture: 6,
      sujetsX: [
        "The Minister of Education has banned mobile phones in schools. Write him an e-mail (about 200 words) to explain how phones can help students learn.",
        "Two students disagree about the use of artificial intelligence at school. Write their conversation (about 200 words)."
      ]
    },
    bac2025: {
      titre: "Bac blanc 2025 : les marchands ambulants",
      duree: "3 heures conseillées",
      modele: "Sur le modèle du sujet officiel Bac 2025, LV1, 1er groupe : même thème, mêmes types d'exercices, même barème. Texte et questions écrits par Diisoo.",
      officiel: { sujet: "https://officedubac.sn/wp-content/uploads/2025/07/anglais-lv1.pdf", corrige: "" },
      texte: [
        "Early in the morning, bulldozers arrived in a busy market street of Dakar. Within hours, dozens of wooden stalls were destroyed. The authorities explained that the pavements had to be freed for pedestrians and that the city needed to be cleaner, as part of the national “Zero Waste” programme.",
        "For the vendors, the shock was terrible. Most of them sell clothes, phones, fruit or food, and the street is their only source of income. “I have three children to feed. Where am I supposed to go now?” asked Fatou, who had sold vegetables at the same spot for twelve years.",
        "The government says that new places have been prepared for the traders in modern markets. But many vendors complain that these places are too far from their customers and that the rent is too expensive. Others say that they were never informed before the operation.",
        "The question of compensation divides the two sides. The authorities claim that the vendors occupied the public space illegally and therefore have no right to be paid. Associations of traders reply that they paid daily taxes to the municipality for years.",
        "Many observers agree that a clean city and decent jobs can go together. They call for dialogue between the state, the city councils and the vendors, so that solutions are negotiated rather than imposed."
      ],
      items: [
        { part: "A", pts: 0.5, k: "Machines used by the authorities (paragraph 1)", t: 1, ok: ["bulldozers", "the bulldozers"] },
        { part: "A", pts: 0.5, k: "Name of the national programme (paragraph 1)", t: 1, ok: ["zero waste", "the zero waste programme", "zero waste programme"] },
        { part: "A", pts: 0.5, k: "What Fatou sold (paragraph 2)", t: 1, ok: ["vegetables"] },
        { part: "A", pts: 0.5, k: "Number of years Fatou spent at the same spot", o: ["two", "twelve", "twenty"], a: 1 },
        { part: "B", pts: 0.5, k: "Paragraph 1 : sidewalks", t: 1, ok: ["pavements", "the pavements"] },
        { part: "B", pts: 0.5, k: "Paragraph 2 : money that you earn", t: 1, ok: ["income"] },
        { part: "B", pts: 0.5, k: "Paragraph 4 : money paid to make up for a loss", t: 1, ok: ["compensation"] },
        { part: "B", pts: 0.5, k: "Paragraph 5 : decided through discussion", t: 1, ok: ["negotiated"] },
        { part: "C", pts: 1, k: "Paragraph 4 : English equivalent of « Les commerçants disent qu'ils ont payé des taxes journalières à la mairie pendant des années. »", s: 1, m: "“they paid daily taxes to the municipality for years”" },
        { part: "D", pts: 1, k: "FALSE : « The vendors were happy with the operation. » Justify.", s: 1, m: "“For the vendors, the shock was terrible.”" },
        { part: "D", pts: 1, k: "FALSE : « All the vendors were warned before the operation. » Justify.", s: 1, m: "“Others say that they were never informed before the operation.”" },
        { part: "E", pts: 0.5, k: "« Most of them » (paragraph 2) refers to :", o: ["the vendors", "the authorities", "the pedestrians"], a: 0 },
        { part: "E", pts: 0.5, k: "« They » (paragraph 5, « They call for dialogue ») refers to :", o: ["the city councils", "many observers", "the traders"], a: 1 },
        { part: "F", pts: 0.5, k: "The ___ (destroy) of the stalls shocked the vendors.", t: 1, ok: ["destruction"] },
        { part: "F", pts: 0.5, k: "The vendors felt ___ (help) in front of the bulldozers.", t: 1, ok: ["helpless"] },
        { part: "F", pts: 0.5, k: "Street trading is an important ___ (economy) activity.", t: 1, ok: ["economic"] },
        { part: "F", pts: 0.5, k: "The traders asked for a ___ (peace) solution.", t: 1, ok: ["peaceful"] },
        { part: "G", pts: 0.5, k: "Journalist : « Good morning, madam. Can I ask you a few questions? » Vendor : « ___ »", o: ["I'm sixty years old.", "Yes, of course, go ahead.", "It's very cheap."], a: 1 },
        { part: "G", pts: 0.5, k: "Journalist : « ___ » Vendor : « I have been selling here for twelve years. »", o: ["How long have you been selling here?", "Where do you live?", "Do you like rice?"], a: 0 },
        { part: "G", pts: 0.5, k: "Journalist : « What will you do now? » Vendor : « ___ »", o: ["I did it yesterday.", "Yes, I can.", "I don't know. I have nowhere else to go."], a: 2 },
        { part: "G", pts: 0.5, k: "Journalist : « What do you expect from the authorities? » Vendor : « ___ »", o: ["I expect them to talk with us and find a fair solution.", "I expect it will be sunny.", "Nothing, I'm hungry."], a: 0 },
        { part: "H", pts: 0.5, k: "The stalls were set up ___ the pavement. (on, from, to, for, in)", o: ["on", "from", "to", "for", "in"], a: 0 },
        { part: "H", pts: 0.5, k: "Vendors want to stay close ___ their customers.", o: ["on", "from", "to", "for", "in"], a: 2 },
        { part: "H", pts: 0.5, k: "Fatou has sold vegetables here ___ twelve years.", o: ["on", "from", "to", "for", "in"], a: 3 },
        { part: "H", pts: 0.5, k: "The new market is far ___ the city centre.", o: ["on", "from", "to", "for", "in"], a: 1 }
      ],
      ecriture: 6,
      sujetsX: [
        "Write a conversation (about 200 words) between a taxi driver who supports the eviction of street vendors and a vendor who is against it.",
        "Are you for or against the eviction of street vendors from city streets? Give your arguments (about 200 words)."
      ]
    },
    bac2024: {
      titre: "Bac blanc 2024 : la route du Nicaragua",
      duree: "3 heures conseillées",
      modele: "Sur le modèle du sujet officiel Bac 2024, LV1, 1er groupe : même thème, mêmes types d'exercices, même barème. Texte et questions écrits par Diisoo.",
      officiel: { sujet: "https://officedubac.sn/wp-content/uploads/2024/07/anglais-lv1-1er-gr-.pdf", corrige: "https://officedubac.sn/wp-content/uploads/2024/07/corrige-ang-lv1-1er-gr.pdf" },
      texte: [
        "In recent years, a new migration route has attracted thousands of young Senegalese. Instead of risking their lives in canoes to reach Spain, they fly to Nicaragua, a Central American country that does not ask Senegalese travellers for a visa. From there, they travel north by bus and on foot to the border between Mexico and the United States.",
        "The journey costs a lot of money, often several million CFA francs. Families sell land, cattle or jewellery to pay for the trip. Some travel agents openly advertise the route on social media, especially TikTok and WhatsApp, and promise an easy passage.",
        "But the road is far from easy. Migrants cross several countries, pay smugglers at every step and are sometimes robbed or arrested. Many arrive in the United States exhausted and in debt.",
        "Even after crossing the border, their future is uncertain. They must ask for asylum, and many are sent back home. “I lost everything,” says Modou, a 27-year-old man from Kaolack who was deported after eight months in a detention centre.",
        "For the authorities, the solution lies at home. They encourage young people to train for jobs in agriculture, fishing and digital services, and they warn families against the promises they see on social media."
      ],
      items: [
        { part: "A", pts: 0.5, k: "Country reached by plane (paragraph 1)", t: 1, ok: ["nicaragua"] },
        { part: "A", pts: 0.5, k: "Travel document not required there (paragraph 1)", t: 1, ok: ["visa", "a visa"] },
        { part: "A", pts: 0.5, k: "Social networks used by travel agents (paragraph 2)", o: ["Facebook and Instagram", "TikTok and WhatsApp", "X and YouTube"], a: 1 },
        { part: "A", pts: 0.5, k: "Final destination of the migrants (paragraph 1)", o: ["Spain", "Mexico", "the United States"], a: 2 },
        { part: "B", pts: 0.5, k: "Paragraph 1 : long narrow boats", t: 1, ok: ["canoes"] },
        { part: "B", pts: 0.5, k: "Paragraph 3 : people paid to take migrants across borders illegally", t: 1, ok: ["smugglers"] },
        { part: "B", pts: 0.5, k: "Paragraph 3 : extremely tired", t: 1, ok: ["exhausted"] },
        { part: "B", pts: 0.5, k: "Paragraph 4 : sent back to his country by force", t: 1, ok: ["deported"] },
        { part: "C", pts: 1, k: "Paragraph 2 : English equivalent of « Certaines agences de voyage font ouvertement la publicité de cette route sur les réseaux sociaux. »", s: 1, m: "“Some travel agents openly advertise the route on social media”" },
        { part: "D", pts: 1, k: "FALSE : « The trip to the United States is cheap. » Justify.", s: 1, m: "“The journey costs a lot of money, often several million CFA francs.”" },
        { part: "D", pts: 1, k: "FALSE : « Migrants can always stay once they have crossed the border. » Justify.", s: 1, m: "“many are sent back home”" },
        { part: "E", pts: 0.5, k: "« they » (paragraph 1, « they fly to Nicaragua ») refers to :", o: ["the travel agents", "young Senegalese", "the Spanish"], a: 1 },
        { part: "E", pts: 0.5, k: "« who » (paragraph 4) refers to :", o: ["Modou", "the authorities", "the smugglers"], a: 0 },
        { part: "F", pts: 1, k: "Your friend wants to sell his father's land to pay for the trip. Advise him with « should not ».", s: 1, m: "You should not sell your father's land." },
        { part: "F", pts: 1, k: "Modou regrets leaving Senegal. Express his regret with « wish ».", s: 1, m: "I wish I hadn't left Senegal." },
        { part: "G", pts: 0.5, k: "Crossing a border without papers is ___ (legal).", t: 1, ok: ["illegal"] },
        { part: "G", pts: 0.5, k: "A visa is not ___ (require) for Senegalese travellers in Nicaragua.", t: 1, ok: ["required"] },
        { part: "G", pts: 0.5, k: "The families expressed their ___ (angry) against the travel agents.", t: 1, ok: ["anger"] },
        { part: "G", pts: 0.5, k: "The flight is ___ (relative) cheap compared with the whole journey.", t: 1, ok: ["relatively"] },
        { part: "H", pts: 0.5, k: "Son : « Mum, I want to go to America through Nicaragua. » Mother : « ___ »", o: ["Are you serious? It's very dangerous.", "Yes, I'm fifty years old.", "Good morning, my son."], a: 0 },
        { part: "H", pts: 0.5, k: "Son : « But my friend made it. » Mother : « ___ »", o: ["Your friend is very tall.", "Many others lost everything on the road.", "Let's eat now."], a: 1 },
        { part: "H", pts: 0.5, k: "Son : « ___ » Mother : « You could train in solar energy here in Thiès. »", o: ["Where is my phone?", "How old are you?", "So what can I do here?"], a: 2 },
        { part: "H", pts: 0.5, k: "Son : « Thank you, Mum. I'll think about it. » Mother : « ___ »", o: ["That's all I ask, my son.", "It's eight o'clock.", "No, I don't."], a: 0 }
      ],
      ecriture: 6,
      sujetsX: [
        "Your cousin plans to travel illegally to the United States. Write the conversation in which you persuade him not to go (about 200 words).",
        "Why do so many young Senegalese want to emigrate at any cost? Give the causes, the consequences and some solutions (about 200 words)."
      ]
    }
  };
  for (var _k in BAC_MODELES) BLANCS[_k] = BAC_MODELES[_k];
  /* 21 déc. 2026 : premier lot de nouveaux Bac blancs (Diisoo Pro). Textes et questions écrits par Diisoo,
     même structure et même barème que le Bac LV1 (questions 14 points + rédaction 6 points), jamais recopiés. */
  var BAC_PLUS = {
 "bacPlastique": {
  "titre": "Bac blanc : le plastique sur nos plages",
  "duree": "3 heures conseillées",
  "texte": [
   "Every Sunday morning, a group of young volunteers meets on the beach of Yoff, in Dakar. Armed with gloves and bags, they collect bottles, sachets and old fishing nets left on the sand. In two hours, they often fill more than fifty bags. “People think the sea will swallow everything,” says Mamadou, their leader, “but the sea always brings it back.”",
   "Plastic waste has become one of the biggest threats to the Senegalese coast. Every year, thousands of tonnes of plastic end up in the ocean. Fish swallow small pieces of plastic, and these pieces then reach our plates. Turtles die after mistaking plastic bags for jellyfish.",
   "In 2020, Senegal passed a law to ban single-use plastic items such as cups, straws and water sachets. However, the law is not always respected. Many shopkeepers still give plastic bags to their customers because they are cheap and convenient.",
   "Some young entrepreneurs have found a solution : they turn waste into money. In Thiès, a small company collects plastic bottles and transforms them into paving stones. “Waste is not rubbish, it is raw material,” explains its founder, a 29-year-old engineer."
  ],
  "items": [
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 1 : people who work for free",
    "t": 1,
    "ok": [
     "volunteers",
     "young volunteers"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 2 : dangers",
    "t": 1,
    "ok": [
     "threats"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 3 : to forbid",
    "t": 1,
    "ok": [
     "ban",
     "to ban"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 3 : practical, easy to use",
    "t": 1,
    "ok": [
     "convenient"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Beach where the volunteers meet (paragraph 1)",
    "t": 1,
    "ok": [
     "yoff",
     "the beach of yoff"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Number of bags they often fill (paragraph 1)",
    "o": [
     "about ten",
     "five hundred",
     "more than fifty"
    ],
    "a": 2
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Year of the law against plastic (paragraph 3)",
    "t": 1,
    "ok": [
     "2020",
     "in 2020"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "What the company in Thiès makes (paragraph 4)",
    "o": [
     "paving stones",
     "plastic bags",
     "fishing nets"
    ],
    "a": 0
   },
   {
    "part": "C",
    "pts": 1,
    "k": "FALSE : « The law against plastic is always respected. » Justify.",
    "s": 1,
    "m": "“However, the law is not always respected.”"
   },
   {
    "part": "C",
    "pts": 1,
    "k": "TRUE : « Plastic in the sea can end up in our food. » Justify.",
    "s": 1,
    "m": "“these pieces then reach our plates”"
   },
   {
    "part": "D",
    "pts": 1,
    "k": "Paragraph 2 : complete. « Turtles die after ... »",
    "s": 1,
    "m": "mistaking plastic bags for jellyfish."
   },
   {
    "part": "E",
    "pts": 0.5,
    "k": "« they » (paragraph 1, « they collect bottles ») refers to :",
    "o": [
     "the bags",
     "the volunteers",
     "the bottles"
    ],
    "a": 1
   },
   {
    "part": "E",
    "pts": 0.5,
    "k": "« them » (paragraph 4, « transforms them ») refers to :",
    "o": [
     "the young entrepreneurs",
     "the paving stones",
     "the plastic bottles"
    ],
    "a": 2
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "They turn waste ___ money. (on, into, of, for, to)",
    "o": [
     "on",
     "into",
     "of",
     "for",
     "to"
    ],
    "a": 1
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "The volunteers meet ___ the beach.",
    "o": [
     "on",
     "into",
     "of",
     "for",
     "to"
    ],
    "a": 0
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "The bags are full ___ bottles.",
    "o": [
     "on",
     "into",
     "of",
     "for",
     "to"
    ],
    "a": 2
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "Shopkeepers give bags ___ their customers.",
    "o": [
     "on",
     "into",
     "of",
     "for",
     "to"
    ],
    "a": 4
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Plastic is ___ (danger) for turtles.",
    "t": 1,
    "ok": [
     "dangerous"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Our beaches need more ___ (protect).",
    "t": 1,
    "ok": [
     "protection"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "The ___ (found) of the company is an engineer.",
    "t": 1,
    "ok": [
     "founder"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "The beach looked ___ (beauty) after the clean-up.",
    "t": 1,
    "ok": [
     "beautiful"
    ]
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "« You should use a cloth bag instead. »",
    "o": [
     "advice",
     "warning",
     "suggestion",
     "regret",
     "obligation"
    ],
    "a": 0
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "« Let's clean the beach together on Sunday. »",
    "o": [
     "advice",
     "warning",
     "suggestion",
     "regret",
     "obligation"
    ],
    "a": 2
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "« Be careful, there is broken glass in the sand! »",
    "o": [
     "advice",
     "warning",
     "suggestion",
     "regret",
     "obligation"
    ],
    "a": 1
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "« Everyone has to respect the law. »",
    "o": [
     "advice",
     "warning",
     "suggestion",
     "regret",
     "obligation"
    ],
    "a": 4
   }
  ],
  "ecriture": 6,
  "sujetsX": [
   "Your town is full of plastic waste. Write a letter (about 200 words) to the mayor to suggest solutions.",
   "Some people say that keeping the environment clean is the government's job. Do you agree? Give your arguments (about 200 words)."
  ]
 },
 "bacFilles": {
  "titre": "Bac blanc : l'école des filles",
  "duree": "3 heures conseillées",
  "texte": [
   "When Awa was twelve, her father decided that she would stop school. “A girl's place is at home,” he said. Awa cried for days. Her teacher, Mrs Sow, went to see the family three times to change his mind. Finally, he agreed to let her continue.",
   "Today, Awa is twenty-four and works as a midwife in the health post of her village near Kolda. She helps women give birth safely and teaches young mothers how to take care of their babies. “Without Mrs Sow, I would be married with four children and no job,” she says.",
   "Awa's story is not rare. In many rural areas, girls leave school early because of poverty, household chores or early marriage. Long distances between home and school also discourage parents, who fear for their daughters' safety.",
   "Yet experts agree that educating girls benefits the whole society. Educated women have fewer and healthier children, earn more money and send their own children to school. That is why the government and several NGOs offer scholarships, bicycles and school kits to keep girls in class."
  ],
  "items": [
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 2 : a woman who helps mothers give birth",
    "t": 1,
    "ok": [
     "midwife",
     "a midwife"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 3 : work done in the house",
    "t": 1,
    "ok": [
     "household chores",
     "chores"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 3 : to make someone less willing to do something",
    "t": 1,
    "ok": [
     "discourage"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 4 : money given to pay for studies",
    "t": 1,
    "ok": [
     "scholarships",
     "scholarship"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Awa's age when her father wanted her to stop school",
    "t": 1,
    "ok": [
     "twelve",
     "12"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Awa's job today",
    "t": 1,
    "ok": [
     "midwife",
     "a midwife",
     "she is a midwife",
     "she works as a midwife"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Region where her village is",
    "t": 1,
    "ok": [
     "kolda",
     "near kolda"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "How many times Mrs Sow visited the family",
    "o": [
     "once",
     "three times",
     "twice"
    ],
    "a": 1
   },
   {
    "part": "C",
    "pts": 1,
    "k": "FALSE : « Awa's father wanted her to stay at school. » Justify.",
    "s": 1,
    "m": "“her father decided that she would stop school”"
   },
   {
    "part": "C",
    "pts": 1,
    "k": "TRUE : « Distance can keep girls away from school. » Justify.",
    "s": 1,
    "m": "“Long distances between home and school also discourage parents”"
   },
   {
    "part": "D",
    "pts": 1,
    "k": "Paragraph 4 : complete. « Educated women have fewer and healthier children, ... »",
    "s": 1,
    "m": "earn more money and send their own children to school."
   },
   {
    "part": "E",
    "pts": 0.5,
    "k": "« he » (paragraph 1, « he agreed ») refers to :",
    "o": [
     "Awa's father",
     "Awa's brother",
     "the head teacher"
    ],
    "a": 0
   },
   {
    "part": "E",
    "pts": 0.5,
    "k": "« who » (paragraph 3) refers to :",
    "o": [
     "the girls",
     "the experts",
     "the parents"
    ],
    "a": 2
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "Awa works ___ a village near Kolda. (at, of, for, to, in)",
    "o": [
     "at",
     "of",
     "for",
     "to",
     "in"
    ],
    "a": 4
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "She takes care ___ babies.",
    "o": [
     "at",
     "of",
     "for",
     "to",
     "in"
    ],
    "a": 1
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "Mrs Sow fought ___ Awa's education.",
    "o": [
     "at",
     "of",
     "for",
     "to",
     "in"
    ],
    "a": 2
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "Every girl should go ___ school.",
    "o": [
     "at",
     "of",
     "for",
     "to",
     "in"
    ],
    "a": 3
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Girls' ___ (educate) is a priority.",
    "t": 1,
    "ok": [
     "education"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Early marriage is ___ (harm) to girls.",
    "t": 1,
    "ok": [
     "harmful"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Mrs Sow was very ___ (courage).",
    "t": 1,
    "ok": [
     "courageous"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "___ (poor) keeps many girls at home.",
    "t": 1,
    "ok": [
     "poverty"
    ]
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "Father : « A girl's place is at home. » Mrs Sow : « ___ »",
    "o": [
     "Yes, it's ten o'clock.",
     "I disagree. School will give her a better future.",
     "I like rice."
    ],
    "a": 1
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "Mrs Sow : « ___ » Father : « Because I can't pay for her books. »",
    "o": [
     "Where is your house?",
     "How old are you?",
     "Why do you want her to stop school?"
    ],
    "a": 2
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "Father : « What will she become? » Mrs Sow : « ___ »",
    "o": [
     "Maybe a teacher, a doctor or a midwife.",
     "She became tall.",
     "She is at home."
    ],
    "a": 0
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "Father : « All right, she can continue. » Mrs Sow : « ___ »",
    "o": [
     "No, she can't.",
     "Thank you, you won't regret it.",
     "It's raining."
    ],
    "a": 1
   }
  ],
  "ecriture": 6,
  "sujetsX": [
   "Your little sister has to leave school to get married. Write the conversation in which you convince your parents to let her study (about 200 words).",
   "Why is girls' education important for a country like Senegal? Give your arguments (about 200 words)."
  ]
 },
 "bacEmploi": {
  "titre": "Bac blanc : les jeunes et l'emploi",
  "duree": "3 heures conseillées",
  "texte": [
   "Every year, thousands of young Senegalese leave university with a degree but without a job. Ibrahima is one of them. After his master's degree in economics, he sent more than a hundred applications. He received only five answers, and all of them were negative.",
   "Tired of waiting, Ibrahima decided to create his own job. With a loan of 500,000 CFA francs from a youth employment fund, he opened a small shop that repairs mobile phones in Pikine. Two years later, he employs three young people and plans to open a second shop.",
   "Unemployment is one of the greatest challenges facing the country. More than half of the population is under twenty-five, and the labour market cannot absorb all the newcomers. As a result, many young people work in the informal sector, without a contract or social protection.",
   "Experts believe that the solution lies in vocational training and entrepreneurship. They also ask schools to teach the skills that companies really need, such as digital skills, mechanics or solar energy. “A degree is good, but a skill is better,” says Ibrahima with a smile."
  ],
  "items": [
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 1 : letters asking for a job",
    "t": 1,
    "ok": [
     "applications"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 2 : money that you borrow",
    "t": 1,
    "ok": [
     "loan",
     "a loan"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 3 : the situation of having no job",
    "t": 1,
    "ok": [
     "unemployment"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 4 : training for a particular job",
    "t": 1,
    "ok": [
     "vocational training"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Ibrahima's degree (paragraph 1)",
    "o": [
     "a degree in law",
     "a degree in mechanics",
     "a master's degree in economics"
    ],
    "a": 2
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Number of applications he sent",
    "t": 1,
    "ok": [
     "more than a hundred",
     "more than 100",
     "a hundred",
     "100"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Amount of the loan (paragraph 2)",
    "t": 1,
    "ok": [
     "500 000 cfa francs",
     "500 000 cfa",
     "500 000",
     "500000"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Where his shop is",
    "t": 1,
    "ok": [
     "pikine",
     "in pikine"
    ]
   },
   {
    "part": "C",
    "pts": 1,
    "k": "FALSE : « Ibrahima received many positive answers. » Justify.",
    "s": 1,
    "m": "“He received only five answers, and all of them were negative.”"
   },
   {
    "part": "C",
    "pts": 1,
    "k": "TRUE : « Many young people work without a contract. » Justify.",
    "s": 1,
    "m": "“many young people work in the informal sector, without a contract or social protection”"
   },
   {
    "part": "D",
    "pts": 1,
    "k": "Paragraph 2 : complete. « Two years later, he employs three young people and ... »",
    "s": 1,
    "m": "plans to open a second shop."
   },
   {
    "part": "E",
    "pts": 0.5,
    "k": "« them » (paragraph 1, « Ibrahima is one of them ») refers to :",
    "o": [
     "the universities",
     "the young graduates without a job",
     "the answers"
    ],
    "a": 1
   },
   {
    "part": "E",
    "pts": 0.5,
    "k": "« They » (paragraph 4, « They also ask schools ») refers to :",
    "o": [
     "the experts",
     "the companies",
     "the young people"
    ],
    "a": 0
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "He got a loan ___ a youth fund. (for, in, of, from, with)",
    "o": [
     "for",
     "in",
     "of",
     "from",
     "with"
    ],
    "a": 3
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "He waited ___ a job for a long time.",
    "o": [
     "for",
     "in",
     "of",
     "from",
     "with"
    ],
    "a": 0
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "He is proud ___ his shop.",
    "o": [
     "for",
     "in",
     "of",
     "from",
     "with"
    ],
    "a": 2
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "He opened his shop ___ Pikine.",
    "o": [
     "for",
     "in",
     "of",
     "from",
     "with"
    ],
    "a": 1
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Ibrahima is now an ___ (employ) : three people work for him.",
    "t": 1,
    "ok": [
     "employer"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Our ___ (young) needs jobs.",
    "t": 1,
    "ok": [
     "youth"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Repairing phones is a ___ (profit) activity.",
    "t": 1,
    "ok": [
     "profitable"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "He takes his work very ___ (serious).",
    "t": 1,
    "ok": [
     "seriously"
    ]
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "« You should learn a skill. »",
    "o": [
     "advice",
     "warning",
     "suggestion",
     "regret",
     "obligation"
    ],
    "a": 0
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "« I wish I had started earlier. »",
    "o": [
     "advice",
     "warning",
     "suggestion",
     "regret",
     "obligation"
    ],
    "a": 3
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "« Why don't we open a shop together? »",
    "o": [
     "advice",
     "warning",
     "suggestion",
     "regret",
     "obligation"
    ],
    "a": 2
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "« You have to pay back the loan in two years. »",
    "o": [
     "advice",
     "warning",
     "suggestion",
     "regret",
     "obligation"
    ],
    "a": 4
   }
  ],
  "ecriture": 6,
  "sujetsX": [
   "You want to create your own business after the Bac. Write a letter (about 200 words) to a youth employment fund to ask for a loan.",
   "Is entrepreneurship the best solution to youth unemployment in Senegal? Give your opinion (about 200 words)."
  ]
 },
 "bacMer": {
  "titre": "Bac blanc : la mer qui avance",
  "duree": "3 heures conseillées",
  "texte": [
   "In Guet Ndar, the fishermen's district of Saint-Louis, the sea is slowly eating the land. In the last ten years, waves have destroyed hundreds of houses, a school and a mosque. Families who had lived by the sea for generations have had to move to camps further inland.",
   "Scientists explain that the problem is linked to climate change. As the planet gets warmer, the level of the oceans rises and storms become more violent. The coast of Saint-Louis is low and sandy, which makes it very vulnerable.",
   "For the fishermen, leaving the seaside is a tragedy. “The sea is our life. How can a fisherman live far from the water?” asks Moussa Guèye, who now lives in a relocation site twelve kilometres from the beach. He spends a lot of money on transport to reach his canoe every morning.",
   "The authorities have built a sea wall to protect the remaining houses, but many people think it is not enough. They call on rich countries, which produce most of the gases that warm the planet, to help poor countries adapt to climate change."
  ],
  "items": [
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 1 : a part of a town",
    "t": 1,
    "ok": [
     "district"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 2 : goes up",
    "t": 1,
    "ok": [
     "rises"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 2 : easily hurt or damaged",
    "t": 1,
    "ok": [
     "vulnerable"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 3 : a very sad event",
    "t": 1,
    "ok": [
     "tragedy",
     "a tragedy"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Name of the district (paragraph 1)",
    "t": 1,
    "ok": [
     "guet ndar"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Buildings destroyed besides houses (paragraph 1)",
    "o": [
     "a hospital and a market",
     "a school and a mosque",
     "a bridge and a stadium"
    ],
    "a": 1
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Distance between Moussa's new home and the beach",
    "t": 1,
    "ok": [
     "twelve kilometres",
     "12 kilometres",
     "twelve kilometers",
     "12 kilometers",
     "12 km",
     "twelve km"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "What the authorities built (paragraph 4)",
    "t": 1,
    "ok": [
     "a sea wall",
     "sea wall",
     "the sea wall"
    ]
   },
   {
    "part": "C",
    "pts": 1,
    "k": "TRUE : « Climate change makes storms stronger. » Justify.",
    "s": 1,
    "m": "“storms become more violent”"
   },
   {
    "part": "C",
    "pts": 1,
    "k": "FALSE : « The fishermen are happy to leave the seaside. » Justify.",
    "s": 1,
    "m": "“For the fishermen, leaving the seaside is a tragedy.”"
   },
   {
    "part": "D",
    "pts": 1,
    "k": "Paragraph 3 : complete. « He spends a lot of money on transport ... »",
    "s": 1,
    "m": "to reach his canoe every morning."
   },
   {
    "part": "E",
    "pts": 0.5,
    "k": "« who » (paragraph 1) refers to :",
    "o": [
     "the waves",
     "the families",
     "the scientists"
    ],
    "a": 1
   },
   {
    "part": "E",
    "pts": 0.5,
    "k": "« They » (paragraph 4, « They call on rich countries ») refers to :",
    "o": [
     "the authorities",
     "rich countries",
     "many people"
    ],
    "a": 2
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "Moussa lives far ___ the beach. (by, from, to, in, on)",
    "o": [
     "by",
     "from",
     "to",
     "in",
     "on"
    ],
    "a": 1
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "The houses were destroyed ___ the waves.",
    "o": [
     "by",
     "from",
     "to",
     "in",
     "on"
    ],
    "a": 0
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "Fishermen depend ___ the sea.",
    "o": [
     "by",
     "from",
     "to",
     "in",
     "on"
    ],
    "a": 4
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "Every morning, Moussa goes ___ sea.",
    "o": [
     "by",
     "from",
     "to",
     "in",
     "on"
    ],
    "a": 2
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "The rising sea is a serious ___ (threaten).",
    "t": 1,
    "ok": [
     "threat"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Many families became ___ (home).",
    "t": 1,
    "ok": [
     "homeless"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Fishing is a ___ (tradition) activity in Guet Ndar.",
    "t": 1,
    "ok": [
     "traditional"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Rich countries are ___ (responsibility) for most of the gases.",
    "t": 1,
    "ok": [
     "responsible"
    ]
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "Journalist : « ___ » Moussa : « I was born in Guet Ndar fifty years ago. »",
    "o": [
     "What's your job?",
     "Where were you born?",
     "Do you like fish?"
    ],
    "a": 1
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "Journalist : « How is life in the relocation site? » Moussa : « ___ »",
    "o": [
     "I'm fifty.",
     "Yes, I am.",
     "It's hard : we are far from the sea."
    ],
    "a": 2
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "Journalist : « What do you ask the authorities? » Moussa : « ___ »",
    "o": [
     "Give us land close to the sea, please.",
     "I asked yesterday.",
     "I don't know him."
    ],
    "a": 0
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "Journalist : « Thank you for your time. » Moussa : « ___ »",
    "o": [
     "Yes, please.",
     "You're welcome.",
     "Yes, it is."
    ],
    "a": 1
   }
  ],
  "ecriture": 6,
  "sujetsX": [
   "Write a conversation (about 200 words) between a fisherman from Guet Ndar and a journalist about the effects of the rising sea.",
   "What can young people do to fight climate change in Senegal? Give your ideas (about 200 words)."
  ]
 },
 "bacInfox": {
  "titre": "Bac blanc : les fausses nouvelles",
  "duree": "3 heures conseillées",
  "texte": [
   "Last month, a message spread on WhatsApp in a few hours : a famous brand of rice sold in Senegal was supposed to contain plastic. Panicked families threw away their bags of rice, and some shopkeepers lost a lot of money. A week later, the authorities announced that the information was false.",
   "This kind of story is called fake news. It is false information presented as true, often to frighten people, to attack someone or to make money. With smartphones and social networks, fake news travels faster than ever, because people share messages without checking them.",
   "Young people are not protected from this danger, even if they are comfortable with technology. A recent survey shows that many students cannot tell the difference between a reliable website and a false one. They often believe a message simply because a friend sent it.",
   "To fight fake news, some journalists in Dakar have created fact-checking websites. Teachers also organise media education workshops in schools. Their advice is simple : before you share, ask yourself who wrote the message, check other sources and think twice."
  ],
  "items": [
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 1 : went quickly from person to person",
    "t": 1,
    "ok": [
     "spread"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 1 : very frightened",
    "t": 1,
    "ok": [
     "panicked"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 3 : a study based on questions",
    "t": 1,
    "ok": [
     "survey",
     "a survey"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 3 : that you can trust",
    "t": 1,
    "ok": [
     "reliable"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Product concerned by the fake news (paragraph 1)",
    "t": 1,
    "ok": [
     "rice",
     "a brand of rice"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Network where the message spread",
    "t": 1,
    "ok": [
     "whatsapp"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "When the authorities announced the truth",
    "o": [
     "the next day",
     "a month later",
     "a week later"
    ],
    "a": 2
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "City of the fact-checking journalists",
    "t": 1,
    "ok": [
     "dakar",
     "in dakar"
    ]
   },
   {
    "part": "C",
    "pts": 1,
    "k": "FALSE : « The rice really contained plastic. » Justify.",
    "s": 1,
    "m": "“the authorities announced that the information was false”"
   },
   {
    "part": "C",
    "pts": 1,
    "k": "TRUE : « Young people can also be fooled by fake news. » Justify.",
    "s": 1,
    "m": "“Young people are not protected from this danger”"
   },
   {
    "part": "D",
    "pts": 1,
    "k": "Paragraph 2 : complete. « Fake news travels faster than ever, because ... »",
    "s": 1,
    "m": "people share messages without checking them."
   },
   {
    "part": "E",
    "pts": 0.5,
    "k": "« them » (paragraph 2, « without checking them ») refers to :",
    "o": [
     "the messages",
     "the people",
     "the smartphones"
    ],
    "a": 0
   },
   {
    "part": "E",
    "pts": 0.5,
    "k": "« They » (paragraph 3, « They often believe ») refers to :",
    "o": [
     "the websites",
     "the friends",
     "many students"
    ],
    "a": 2
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "The message spread ___ WhatsApp. (on, about, between, without, from)",
    "o": [
     "on",
     "about",
     "between",
     "without",
     "from"
    ],
    "a": 0
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "We talked ___ fake news in class.",
    "o": [
     "on",
     "about",
     "between",
     "without",
     "from"
    ],
    "a": 1
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "Can you tell the difference ___ true and false news?",
    "o": [
     "on",
     "about",
     "between",
     "without",
     "from"
    ],
    "a": 2
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "Never share a message ___ checking it.",
    "o": [
     "on",
     "about",
     "between",
     "without",
     "from"
    ],
    "a": 3
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Always check the ___ (true) of a message.",
    "t": 1,
    "ok": [
     "truth"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Be ___ (care) before you share.",
    "t": 1,
    "ok": [
     "careful"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "A ___ (journal) checked the story.",
    "t": 1,
    "ok": [
     "journalist"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Sharing fake news is ___ (responsible) behaviour.",
    "t": 1,
    "ok": [
     "irresponsible"
    ]
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "« Check other sources before you share. »",
    "o": [
     "advice",
     "warning",
     "suggestion",
     "regret",
     "obligation"
    ],
    "a": 0
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "« Don't believe everything you read, or you'll be fooled! »",
    "o": [
     "advice",
     "warning",
     "suggestion",
     "regret",
     "obligation"
    ],
    "a": 1
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "« Shall we create a fact-checking club at school? »",
    "o": [
     "advice",
     "warning",
     "suggestion",
     "regret",
     "obligation"
    ],
    "a": 2
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "« If only I hadn't shared that message! »",
    "o": [
     "advice",
     "warning",
     "suggestion",
     "regret",
     "obligation"
    ],
    "a": 3
   }
  ],
  "ecriture": 6,
  "sujetsX": [
   "A friend has shared a piece of fake news on your class WhatsApp group. Write him a message (about 200 words) to explain why it is dangerous.",
   "Social networks : a blessing or a danger for young people? Give your opinion (about 200 words)."
  ]
 },
 "bacSolaire": {
  "titre": "Bac blanc : l'énergie solaire",
  "duree": "3 heures conseillées",
  "texte": [
   "In the village of Ndiaganiao, children used to do their homework by the light of oil lamps. The smoke hurt their eyes, and the lamps sometimes caused fires. Since last year, everything has changed : small solar panels now give light to more than two hundred houses.",
   "Senegal receives a lot of sunshine all year round, which makes solar energy a natural choice. Large solar plants have been built in several regions, and thousands of families in rural areas now use solar kits to charge their phones, power a radio or keep a small fridge running.",
   "Solar energy has many advantages. It is clean, it does not pollute the air, and once the panels are installed, the sun is free. It also creates jobs : young technicians are trained to install and repair the equipment.",
   "However, the equipment remains expensive for poor families, and batteries must be replaced every few years. Some experts are also worried about what will happen to old panels and batteries if nobody recycles them. Despite these problems, most villagers in Ndiaganiao agree : “The sun has brought light into our lives.”"
  ],
  "items": [
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 1 : were in the habit of",
    "t": 1,
    "ok": [
     "used to"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 2 : large factories that produce electricity",
    "t": 1,
    "ok": [
     "solar plants",
     "plants"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 3 : good points",
    "t": 1,
    "ok": [
     "advantages"
    ]
   },
   {
    "part": "A",
    "pts": 0.5,
    "k": "Paragraph 4 : costly",
    "t": 1,
    "ok": [
     "expensive"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "What gave light before the solar panels (paragraph 1)",
    "t": 1,
    "ok": [
     "oil lamps",
     "oil lamp"
    ]
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Number of houses with solar light today",
    "o": [
     "about twenty",
     "more than two hundred",
     "two thousand"
    ],
    "a": 1
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Families use solar kits to :",
    "o": [
     "drive cars",
     "cook rice",
     "charge their phones"
    ],
    "a": 2
   },
   {
    "part": "B",
    "pts": 0.5,
    "k": "Who installs and repairs the equipment (paragraph 3)",
    "t": 1,
    "ok": [
     "young technicians",
     "technicians"
    ]
   },
   {
    "part": "C",
    "pts": 1,
    "k": "FALSE : « Solar energy pollutes the air. » Justify.",
    "s": 1,
    "m": "“it does not pollute the air”"
   },
   {
    "part": "C",
    "pts": 1,
    "k": "TRUE : « Oil lamps could be dangerous. » Justify.",
    "s": 1,
    "m": "“the lamps sometimes caused fires”"
   },
   {
    "part": "D",
    "pts": 1,
    "k": "Paragraph 4 : complete. « Some experts are worried about what will happen to old panels and batteries ... »",
    "s": 1,
    "m": "if nobody recycles them."
   },
   {
    "part": "E",
    "pts": 0.5,
    "k": "« It » (paragraph 3, « It is clean ») refers to :",
    "o": [
     "the sun",
     "solar energy",
     "the air"
    ],
    "a": 1
   },
   {
    "part": "E",
    "pts": 0.5,
    "k": "« them » (paragraph 4, « recycles them ») refers to :",
    "o": [
     "the experts",
     "the villagers",
     "old panels and batteries"
    ],
    "a": 2
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "Children studied ___ the light of oil lamps. (by, of, in, for, with)",
    "o": [
     "by",
     "of",
     "in",
     "for",
     "with"
    ],
    "a": 0
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "Senegal is rich ___ sunshine.",
    "o": [
     "by",
     "of",
     "in",
     "for",
     "with"
    ],
    "a": 2
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "Solar kits are good ___ rural families.",
    "o": [
     "by",
     "of",
     "in",
     "for",
     "with"
    ],
    "a": 3
   },
   {
    "part": "F",
    "pts": 0.5,
    "k": "The village is full ___ light now.",
    "o": [
     "by",
     "of",
     "in",
     "for",
     "with"
    ],
    "a": 1
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Solar energy is a ___ (renew) energy.",
    "t": 1,
    "ok": [
     "renewable"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "The ___ (install) of the panels took a week.",
    "t": 1,
    "ok": [
     "installation"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "Solar energy is ___ (economy) in the long term.",
    "t": 1,
    "ok": [
     "economical"
    ]
   },
   {
    "part": "G",
    "pts": 0.5,
    "k": "The villagers are very ___ (thank) for the light.",
    "t": 1,
    "ok": [
     "thankful",
     "grateful"
    ]
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "Grandmother : « What is this panel on the roof? » Ami : « ___ »",
    "o": [
     "It's my phone.",
     "It's a solar panel. It turns sunlight into electricity.",
     "I'm fine, Grandma."
    ],
    "a": 1
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "Grandmother : « ___ » Ami : « No, Grandma, the sun is free! »",
    "o": [
     "Where is the market?",
     "Are you hungry?",
     "Do we have to pay for the sun?"
    ],
    "a": 2
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "Grandmother : « Will it work at night? » Ami : « ___ »",
    "o": [
     "Yes, the battery keeps energy for the night.",
     "No, I didn't sleep.",
     "It's twelve o'clock."
    ],
    "a": 0
   },
   {
    "part": "H",
    "pts": 0.5,
    "k": "Grandmother : « That's wonderful! » Ami : « ___ »",
    "o": [
     "I'm sorry.",
     "Yes, now I can study in the evening.",
     "No, it's broken."
    ],
    "a": 1
   }
  ],
  "ecriture": 6,
  "sujetsX": [
   "Write a letter (about 200 words) to the mayor of your town to ask for solar street lights in your neighbourhood.",
   "What are the advantages and the problems of solar energy in Senegal? Give your opinion (about 200 words)."
  ]
 }
};
  for (var _p in BAC_PLUS) BLANCS[_p] = BAC_PLUS[_p];

  /* ---------------- Fautes (sur le téléphone) ---------------- */
  var LSF = "diisoo_sn_fautes";
  function fautes() { try { return JSON.parse(localStorage.getItem(LSF) || "[]"); } catch (e) { return []; } }
  function noterFaute(enonce, donne, juste) {
    try {
      var f = fautes().filter(function (x) { return x.k !== enonce; });
      f.unshift({ k: enonce, d: donne, j: juste, t: Date.now() });
      localStorage.setItem(LSF, JSON.stringify(f.slice(0, 60)));
    } catch (e) {}
  }
  function oublierFaute(enonce) { try { localStorage.setItem(LSF, JSON.stringify(fautes().filter(function (x) { return x.k !== enonce; }))); } catch (e) {} }

  /* ---------------- Gratuit / Diisoo Pro ---------------- */
  var MAX_JOUR = 20, LSQ = "diisoo_sn_jour";
  function pro() { try { return typeof aAcces !== "function" || aAcces("premium"); } catch (e) { return true; } }
  function aujourdhui() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function faitsJour() { try { var q = JSON.parse(localStorage.getItem(LSQ) || "{}"); return q.d === aujourdhui() ? q.n || 0 : 0; } catch (e) { return 0; } }
  function compterJour() { try { localStorage.setItem(LSQ, JSON.stringify({ d: aujourdhui(), n: faitsJour() + 1 })); } catch (e) {} }
  function offre() { try { fermer(); if (typeof openPremium === "function") openPremium(); } catch (e) {} }
  /* Bloc « Réservé à Diisoo Pro » ; texte : pourquoi c'est fermé. */
  function boitePro(parent, texte) {
    var b = el("button", "sn-box sn-pro"); b.type = "button";
    b.innerHTML = "<b>⭐ Réservé à Diisoo Pro</b><p>" + esc(texte) + "</p><p class='sn-note'>Dès 2 500 F. Appuie pour voir les offres.</p>";
    b.onclick = offre; parent.appendChild(b); return b;
  }
  /* Une question d'entraînement de plus ? Le jour où les 20 sont faites, le bloc Pro remplace la question. */
  function peutRepondre(box, libre) {
    if (libre || pro() || faitsJour() < MAX_JOUR) return true;
    if (!box.querySelector(".sn-pro")) boitePro(box, "Tu as fait tes " + MAX_JOUR + " questions gratuites d'aujourd'hui. Reviens demain, ou passe à Diisoo Pro pour t'entraîner sans limite.");
    return false;
  }

  /* ---------------- Interface ---------------- */
  var CSS =
    "#sn-ov{position:fixed;inset:0;z-index:99999;background:#0B0F1C;color:#F6F1E7;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:max(14px,env(safe-area-inset-top)) 14px max(24px,env(safe-area-inset-bottom));font-family:inherit}" +
    "#sn-ov .sn-pro{display:block;width:100%;text-align:left;border-color:#C99CEA;color:#F6F1E7}#sn-ov .sn-pro p{margin:4px 0 0}" +
    "#sn-ov .sn-w{max-width:560px;margin:0 auto;display:flex;flex-direction:column;gap:10px}" +
    "#sn-ov h2{font-size:20px;font-weight:800;margin:0}#sn-ov h3{font-size:15px;font-weight:800;margin:6px 0 0;color:#F0906B}" +
    "#sn-ov p{margin:0;font-size:14px;line-height:1.45;color:#C9BFA8}" +
    "#sn-ov .sn-top{position:sticky;top:0;z-index:3;background:#0B0F1C;padding:4px 0 8px;margin-top:-4px;display:flex;align-items:center;justify-content:space-between;gap:8px}" +
    "#sn-ov button{font:inherit;color:inherit;text-align:left;border-radius:16px;border:1px solid #1E2740;background:#141A2B;padding:12px 14px;min-height:48px}" +
    "#sn-ov button:active{border-color:#E1693F}" +
    "#sn-ov .sn-x{min-height:44px;padding:8px 14px;text-align:center;white-space:nowrap;flex-shrink:0}" +
    "#sn-ov .sn-p{background:linear-gradient(135deg,#C2542D,#E1693F);border:0;font-weight:800;text-align:center}" +
    "#sn-ov .sn-n{font-weight:800;font-size:15px}#sn-ov .sn-s{font-size:12.5px;color:#A69C86;font-weight:500;margin-top:2px}" +
    "#sn-ov .sn-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    "#sn-ov .sn-box{background:#141A2B;border:1px solid #1E2740;border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:8px}" +
    "#sn-ov .sn-txt{background:#10251A;border-radius:12px;padding:10px 12px;font-size:14.5px;line-height:1.55;color:#E4DCC9}" +
    "#sn-ov .sn-txt p{color:#E4DCC9;margin:0 0 8px}#sn-ov .sn-txt p:last-child{margin:0}" +
    "#sn-ov .sn-o{display:flex;flex-wrap:wrap;gap:6px}#sn-ov .sn-o button{min-height:42px;padding:8px 12px;border-radius:12px}" +
    "#sn-ov .sn-ok{border-color:#3FAE74!important;background:rgba(63,174,116,.15)!important}" +
    "#sn-ov .sn-ko{border-color:#E1693F!important;background:rgba(225,105,63,.15)!important}" +
    "#sn-ov input,#sn-ov textarea{font:inherit;color:#F6F1E7;background:#0E1424;border:1px solid #2A3454;border-radius:12px;padding:10px 12px;width:100%;box-sizing:border-box}" +
    "#sn-ov .sn-note{font-size:12px;color:#8C8064;line-height:1.4}" +
    "#sn-ov .sn-why{font-size:13px;color:#A69C86}" +
    "#sn-ov .sn-tag{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;padding:2px 8px;border-radius:99px;background:#2A3454;color:#F0906B}" +
    "#sn-ov .sn-row{display:flex;justify-content:space-between;gap:8px;font-size:14px;border-bottom:1px solid #1E2740;padding:6px 0}" +
    "#sn-ov .sn-big{font-size:28px;font-weight:800;text-align:center}" +
    ".xh-sn{border-color:#3FAE74!important;width:100%}";

  var ov = null, w = null, pile = [];
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function norm(s) { return String(s || "").toLowerCase().replace(/[’']/g, "'").replace(/[.,!?;:“”"«»]/g, " ").replace(/\s+/g, " ").trim(); }
  function lire(t) { try { if (typeof speak === "function") return speak(t, "en-GB", 0.85); } catch (e) {} try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = "en-GB"; u.rate = 0.85; speechSynthesis.speak(u); } catch (e) {} }

  function ouvrirEcran() {
    if (!document.getElementById("sn-css")) { var st = el("style"); st.id = "sn-css"; st.textContent = CSS; document.head.appendChild(st); }
    if (!ov) { ov = el("div"); ov.id = "sn-ov"; w = el("div", "sn-w"); ov.appendChild(w); document.body.appendChild(ov); }
    ov.style.display = "block"; document.documentElement.style.overflow = "hidden";
  }
  function fermer() { if (ov) ov.style.display = "none"; document.documentElement.style.overflow = ""; pile = []; try { speechSynthesis.cancel(); } catch (e) {} }
  function ecran(titre, sous, fn) {
    pile.push(fn); w.innerHTML = ""; ov.scrollTop = 0;
    var top = el("div", "sn-top"), h = el("h2", null, esc(titre));
    var r = el("button", "sn-x", "← Retour"); r.type = "button";
    r.onclick = function () { pile.pop(); var prec = pile.pop(); if (prec) prec(); else fermer(); };
    top.appendChild(h); top.appendChild(r); w.appendChild(top);
    if (sous) w.appendChild(el("p", null, esc(sous)));
  }
  function bouton(parent, nom, sous, fn, cls) {
    var b = el("button", cls || "", '<div class="sn-n">' + nom + "</div>" + (sous ? '<div class="sn-s">' + esc(sous) + "</div>" : "")); b.type = "button"; b.onclick = fn; parent.appendChild(b); return b;
  }

  function accueil() {
    ecran("Examens au Sénégal", "Anglais du BFEM et du Bac : comprendre, se tester, s'entraîner.", accueil);
    var n = fautes().length;
    bouton(w, "1. Comprendre", "Format des épreuves et méthode", comprendre);
    bouton(w, "2. Mon niveau", "Test de 10 questions", function () { quiz("Mon niveau", NIVEAU, true); });
    bouton(w, "3. S'entraîner", "Écoute, lecture, langue, écriture, oral", entrainer);
    bouton(w, "4. Me tester", "Examens blancs BFEM et Bac (2024 à 2026)" + (n ? " · " + n + " faute(s) à revoir" : ""), tester, "sn-p");
    w.appendChild(el("p", "sn-note", "Textes et exercices écrits par Diisoo pour s'entraîner. Ce ne sont pas des sujets officiels."));
  }

  function comprendre() {
    ecran("Comprendre", null, comprendre);
    bouton(w, "🎓 Le Bac", "3 h · Lecture 8 · Langue 6 · Écriture 6", function () { format("bac"); });
    bouton(w, "📘 Le BFEM", "2 h · Compréhension 8 · Langue 6 · Écriture 6", function () { format("bfem"); });
    bouton(w, "🧭 La méthode", "6 conseils pour gagner des points", methode);
  }
  function format(cle) {
    var F = FORMATS[cle];
    ecran(F.titre, null, function () { format(cle); });
    var b = el("div", "sn-box");
    F.lignes.forEach(function (l) { b.appendChild(el("div", "sn-row", "<span>" + esc(l[0]) + "</span><b>" + esc(l[1]) + "</b>")); });
    w.appendChild(b);
    F.parties.forEach(function (p) {
      w.appendChild(el("h3", null, esc(p.nom)));
      p.ex.forEach(function (x) { w.appendChild(el("p", null, "• " + esc(x))); });
    });
    w.appendChild(el("p", "sn-note", esc(F.source)));
  }
  function methode() {
    ecran("La méthode", null, methode);
    METHODE.forEach(function (m) { var b = el("div", "sn-box"); b.appendChild(el("div", "sn-n", esc(m[0]))); b.appendChild(el("p", null, esc(m[1]))); w.appendChild(b); });
  }

  function entrainer() {
    ecran("S'entraîner", null, entrainer);
    var g = el("div", "sn-g"); w.appendChild(g);
    bouton(g, "🎧 Écoute", "Notions et détails", ecoute);
    bouton(g, "📖 Lecture", "Texte et exercices A à E", function () { exercice(TEXTE_PRATIQUE.titre, TEXTE_PRATIQUE.p, TEXTE_PRATIQUE.items, null); });
    bouton(g, "🧩 Langue", "Prépositions, mots, notions", langue);
    bouton(g, "✍️ Écriture", "Plans, sujets, grille", ecriture);
    bouton(w, "🗣️ Oral du BFEM", "Questions fréquentes, écoute et réponds", oral);
  }

  /* Un item à choix, texte libre ou auto-évaluation. rapport(score sur 1) appelé une seule fois. */
  function item(parent, it, num, rapport, libre) {
    var b = el("div", "sn-box"), fini = false;
    function fin(v, donne, juste) { if (fini) return; fini = true; if (!libre && !pro()) compterJour(); var lib = it.lib || it.k; if (v < 1 && lib) noterFaute(lib, donne, juste); else if (lib) oublierFaute(lib); if (rapport) rapport(v); }
    b.appendChild(el("div", null, (it.part ? '<span class="sn-tag">' + esc(it.part) + "</span> " : "") + "<b>" + (num ? num + ". " : "") + esc(it.k) + "</b>"));
    var why = el("div", "sn-why");
    if (it.o) {
      var o = el("div", "sn-o");
      it.o.forEach(function (txt, i) {
        var x = el("button", null, esc(txt)); x.type = "button";
        x.onclick = function () {
          if (fini || !peutRepondre(b, libre)) return;
          o.querySelectorAll("button")[it.a].classList.add("sn-ok");
          if (i !== it.a) x.classList.add("sn-ko");
          if (it.why) why.textContent = it.why;
          fin(i === it.a ? 1 : 0, txt, it.o[it.a]);
        };
        o.appendChild(x);
      });
      b.appendChild(o);
    } else if (it.t) {
      var inp = el("input"); inp.type = "text"; inp.autocomplete = "off"; inp.setAttribute("autocapitalize", "off"); b.appendChild(inp);
      var v = el("button", null, "Vérifier"); v.type = "button";
      v.onclick = function () {
        if (fini || !peutRepondre(b, libre)) return;
        var r = norm(inp.value), ok = it.ok.some(function (a) { return norm(a) === r; });
        inp.classList.add(ok ? "sn-ok" : "sn-ko"); why.textContent = ok ? "Juste." : "Réponse attendue : " + it.ok[0];
        fin(ok ? 1 : 0, inp.value, it.ok[0]);
      };
      b.appendChild(v);
    } else if (it.s) {
      var ta = el("textarea"); ta.rows = 2; b.appendChild(ta);
      var voir = el("button", null, "Voir la réponse"); voir.type = "button";
      voir.onclick = function () {
        if (!peutRepondre(b, libre)) return;
        voir.remove(); why.innerHTML = "Réponse modèle : <b>" + esc(it.m) + "</b><br>Ta réponse est-elle juste ?";
        var o2 = el("div", "sn-o"), oui = el("button", null, "Oui"), non = el("button", null, "Non");
        oui.type = non.type = "button";
        oui.onclick = function () { oui.classList.add("sn-ok"); fin(1, ta.value, it.m); };
        non.onclick = function () { non.classList.add("sn-ko"); fin(0, ta.value, it.m); };
        o2.appendChild(oui); o2.appendChild(non); b.appendChild(o2);
      };
      b.appendChild(voir);
    }
    b.appendChild(why); parent.appendChild(b); return b;
  }

  function quiz(titre, items, niveau) {
    ecran(titre, niveau ? "Réponds sans aide. Le résultat te dit par où commencer." : null, function () { quiz(titre, items, niveau); });
    var score = 0, faits = 0, res = el("div", "sn-box");
    items.forEach(function (it, i) {
      item(w, it, i + 1, function (v) {
        score += v; faits++;
        if (faits === items.length) {
          var msg = !niveau ? "" : score >= 8 ? "Très bon niveau : passe aux examens blancs." : score >= 5 ? "Niveau moyen : travaille la Langue puis fais un examen blanc." : "Commence par la Méthode et la Langue.";
          res.innerHTML = '<div class="sn-big">' + score + " / " + items.length + "</div><p>" + esc(msg) + "</p>";
          w.appendChild(res); res.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });
  }

  function ecoute() {
    ecran("Écoute", "Appuie sur Écouter, puis réponds. Le texte apparaît après ta réponse.", ecoute);
    ECOUTE.forEach(function (it, i) {
      var b = el("div", "sn-box");
      var l = el("button", "sn-p", "🔊 Écouter " + (i + 1)); l.type = "button"; l.onclick = function () { lire(it.en); };
      b.appendChild(l);
      var sous = { k: it.k, o: it.o, a: it.a, lib: "Écoute : « " + it.en + " » " + it.k };
      var box = item(b, sous, null, function () { box.appendChild(el("div", "sn-why", "« " + esc(it.en) + " »")); });
      w.appendChild(b);
    });
  }

  function langue() {
    ecran("Langue", "Choisis un thème.", langue);
    var cats = [];
    LANGUE.forEach(function (x) { if (cats.indexOf(x.cat) < 0) cats.push(x.cat); });
    cats.forEach(function (c) {
      var lot = LANGUE.filter(function (x) { return x.cat === c; });
      bouton(w, esc(c), lot.length + " questions", function () { quiz(c, lot, false); });
    });
  }

  function ecriture() {
    ecran("Écriture", null, ecriture);
    w.appendChild(el("h3", null, "Les plans"));
    ECRITURE.plans.forEach(function (p) { var b = el("div", "sn-box"); b.appendChild(el("div", "sn-n", esc(p[0]))); b.appendChild(el("p", null, esc(p[1]))); w.appendChild(b); });
    w.appendChild(el("h3", null, "Sujets pour t'entraîner"));
    ECRITURE.sujets.forEach(function (s) { w.appendChild(el("div", "sn-box", '<span class="sn-tag">' + esc(s.niv) + "</span><p>" + esc(s.x) + "</p>")); });
    w.appendChild(el("h3", null, esc(ECRITURE.modele.titre)));
    w.appendChild(el("div", "sn-txt", esc(ECRITURE.modele.x).replace(/\n/g, "<br>")));
    w.appendChild(el("h3", null, "Ma grille de relecture"));
    grille(w, null);
  }
  function grille(parent, sur) {
    var b = el("div", "sn-box"), n = 0, out = el("div", "sn-n");
    ECRITURE.criteres.forEach(function (c) {
      var x = el("button", null, "☐ " + esc(c)); x.type = "button"; var on = false;
      x.onclick = function () { on = !on; n += on ? 1 : -1; x.innerHTML = (on ? "☑ " : "☐ ") + esc(c); x.classList.toggle("sn-ok", on); maj(); };
      b.appendChild(x);
    });
    function maj() { out.textContent = sur ? "Estimation : " + Math.round(n / ECRITURE.criteres.length * sur * 2) / 2 + " / " + sur : n + " / " + ECRITURE.criteres.length + " points vérifiés"; }
    maj(); b.appendChild(out); parent.appendChild(b);
    return function () { return sur ? Math.round(n / ECRITURE.criteres.length * sur * 2) / 2 : n; };
  }

  function oral() {
    ecran("Oral du BFEM", "Écoute la question, réponds à voix haute, puis compare avec l'exemple.", oral);
    ORAL.forEach(function (q, i) {
      var b = el("div", "sn-box");
      b.appendChild(el("div", "sn-n", (i + 1) + ". " + esc(q.en)));
      var o = el("div", "sn-o"), l = el("button", null, "🔊 Question"), m = el("button", null, "Voir l'exemple");
      l.type = m.type = "button";
      l.onclick = function () { lire(q.en); };
      m.onclick = function () { m.remove(); var r = el("p", null, "« " + esc(q.modele) + " »"); b.appendChild(r); var e2 = el("button", null, "🔊 Exemple"); e2.type = "button"; e2.onclick = function () { lire(q.modele); }; o.appendChild(e2); };
      o.appendChild(l); o.appendChild(m); b.appendChild(o); w.appendChild(b);
    });
  }

  function tester() {
    ecran("Me tester", null, tester);
    bouton(w, "🎓 Bac blanc", BLANCS.bac.titre.replace("Bac blanc : ", "") + " · " + BLANCS.bac.duree, function () { blanc("bac"); }, "sn-p");
    bouton(w, "📘 BFEM blanc", BLANCS.bfem.titre.replace("BFEM blanc : ", "") + " · " + BLANCS.bfem.duree, function () { blanc("bfem"); }, "sn-p");
    w.appendChild(el("h3", null, "Sur le modèle des sujets officiels"));
    var p = pro();
    ["bac2026", "bac2025", "bac2024"].forEach(function (c) {
      var B = BLANCS[c];
      bouton(w, (p ? "🎓 " : "⭐ ") + esc(B.titre.split(" : ")[0]), B.titre.split(" : ")[1] + " · " + (p ? "même format que le sujet officiel" : "réservé à Diisoo Pro"), p ? function () { blanc(c); } : offre);
    });
    w.appendChild(el("h3", null, "Nouveaux Bac blancs"));
    Object.keys(BAC_PLUS).forEach(function (c) {
      var B = BLANCS[c];
      bouton(w, (p ? "🎓 " : "⭐ ") + esc(B.titre.split(" : ")[1]), p ? "Texte, 25 questions et rédaction · noté sur 20" : "réservé à Diisoo Pro", p ? function () { blanc(c); } : offre);
    });
    w.appendChild(el("p", "sn-note", "Tes réponses fausses vont dans « Mes fautes », sur l'accueil."));
    if (!p) w.appendChild(el("p", "sn-note", "Gratuit : 1 Bac blanc, 1 BFEM blanc et " + MAX_JOUR + " questions d'entraînement par jour. Diisoo Pro débloque tout le reste."));
  }

  function exercice(titre, paras, items, fini, libre) {
    ecran(titre, null, function () { exercice(titre, paras, items, fini, libre); });
    var t = el("div", "sn-txt");
    paras.forEach(function (p, i) { t.appendChild(el("p", null, "<b>" + (i + 1) + ".</b> " + esc(p))); });
    w.appendChild(t);
    var total = 0, score = 0, faits = 0;
    items.forEach(function (it) { total += it.pts || 1; });
    items.forEach(function (it, i) {
      item(w, it, i + 1, function (v) { score += v * (it.pts || 1); faits++; if (faits === items.length && fini) fini(score, total); }, libre);
    });
    if (!fini) w.appendChild(el("p", "sn-note", "Tes réponses fausses vont dans « Mes fautes » (sur l'accueil)."));
    return function () { return { score: score, total: total, faits: faits }; };
  }

  function blanc(cle) {
    var B = BLANCS[cle];
    var etat = exercice(B.titre, B.texte, B.items, null, true);
    if (B.modele) {
      var info = el("div", "sn-box");
      info.appendChild(el("p", "sn-note", esc(B.modele)));
      var liens = '<a href="' + esc(B.officiel.sujet) + '" target="_blank" rel="noopener" style="color:#F0906B">Sujet officiel (PDF)</a>';
      if (B.officiel.corrige) liens += ' · <a href="' + esc(B.officiel.corrige) + '" target="_blank" rel="noopener" style="color:#F0906B">Corrigé officiel</a>';
      info.appendChild(el("p", null, liens));
      w.insertBefore(info, w.children[1] || null);
    }
    w.appendChild(el("h3", null, "Writing (" + B.ecriture + " points) : choisis un sujet"));
    (B.sujetsX || B.sujets.map(function (i) { return ECRITURE.sujets[i].x; })).forEach(function (x) { w.appendChild(el("div", "sn-box", "<p>" + esc(x) + "</p>")); });
    var ta = el("textarea"); ta.rows = 8; ta.placeholder = "Écris ton texte ici (il reste sur ton téléphone)."; w.appendChild(ta);
    var cpt = el("div", "sn-note", "0 mot"); w.appendChild(cpt);
    ta.addEventListener("input", function () { var n = (ta.value.match(/\S+/g) || []).length; cpt.textContent = n + " mot" + (n > 1 ? "s" : ""); });
    w.appendChild(el("p", null, "Relis ton texte avec la grille :"));
    var noteEcrit = grille(w, B.ecriture);
    var fin = el("button", "sn-p", "Voir ma note"); fin.type = "button";
    var res = el("div", "sn-box");
    fin.onclick = function () {
      var e = etat(), ecrit = noteEcrit(), total = e.total + B.ecriture, note = Math.round((e.score + ecrit) / total * 20 * 2) / 2;
      res.innerHTML = '<div class="sn-big">' + note + " / 20</div>" +
        "<p>Questions : " + e.score + " / " + e.total + (e.faits < B.items.length ? " (" + (B.items.length - e.faits) + " sans réponse)" : "") + " · Écriture (estimée) : " + ecrit + " / " + B.ecriture + "</p>" +
        '<p class="sn-note">Note indicative. Ton professeur reste le meilleur juge de ton écriture.</p>';
      if (!res.parentNode) w.appendChild(res);
      res.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    w.appendChild(fin);
  }

  function mesFautes() {
    ecran("Mes fautes", "Les questions ratées dans les exercices et les examens blancs.", mesFautes);
    if (!pro()) { boitePro(w, "« Mes fautes » garde tes questions ratées pour que tu les revoies."); return; }
    var f = fautes();
    if (!f.length) { w.appendChild(el("p", null, "Aucune faute gardée. Fais un exercice ou un examen blanc.")); return; }
    f.forEach(function (x) {
      var b = el("div", "sn-box");
      b.appendChild(el("div", "sn-n", esc(x.k)));
      if (x.d) b.appendChild(el("p", null, "Ta réponse : " + esc(x.d)));
      b.appendChild(el("p", null, "Réponse attendue : <b>" + esc(x.j) + "</b>"));
      var ok = el("button", null, "C'est compris, retirer"); ok.type = "button";
      ok.onclick = function () { oublierFaute(x.k); b.remove(); };
      b.appendChild(ok); w.appendChild(b);
    });
  }

  /* ---------------- Bouton dans le hub Examens (ouvert à tous, ?examsn=0 pour le retirer) ---------------- */
  var visible = true;
  try {
    var qs = new URLSearchParams(location.search).get("examsn");
    if (qs === "1") sessionStorage.setItem("diisoo_examsn", "1");
    if (qs === "0") sessionStorage.setItem("diisoo_examsn", "0");
    visible = sessionStorage.getItem("diisoo_examsn") !== "0";
  } catch (e) {}
  function ajouterBouton() {
    if (!visible) return;
    var h = document.getElementById("xh-hub");
    if (!h || h.querySelector(".xh-sn")) return;
    var b = el("button", "xh-sn", '<span class="xh-i">🇸🇳</span><span class="xh-n">Examens au Sénégal<small>BFEM · Bac</small></span>');
    b.type = "button";
    b.addEventListener("click", function (ev) { ev.preventDefault(); window.DiisooExamensSenegal.ouvrir(); });
    var grille_ = h.querySelector(".xh-g");
    if (grille_ && grille_.nextSibling) h.insertBefore(b, grille_.nextSibling); else h.appendChild(b);
  }
  try { new MutationObserver(ajouterBouton).observe(document.documentElement, { childList: true, subtree: true }); ajouterBouton(); } catch (e) {}

  /* ouvrirFautes : seule entrée « Mes fautes », sur l'accueil (rangement du 19 déc. 2026). */
  window.DiisooExamensSenegal = { ouvrir: function () { ouvrirEcran(); pile = []; accueil(); }, ouvrirFautes: function () { ouvrirEcran(); pile = []; mesFautes(); }, fermer: fermer, fautes: fautes };
  try { if (new URLSearchParams(location.search).get("examsn") === "1" && location.hash === "#senegal") setTimeout(function () { window.DiisooExamensSenegal.ouvrir(); }, 800); } catch (e) {}
})();
