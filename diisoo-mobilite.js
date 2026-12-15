/* diisoo-mobilite.js v3 : themes « Mobilité : dossier et rendez-vous », « Mobilité : entretien consulaire » et « Mobilité : études à l'étranger » (Anglais, niveau 3), a la suite du theme « Mobilite & Entretiens ».
 * Wolof des 12 expressions de chaque theme : corrige et valide par Babacar (15 dec 2026). Dialogue et quiz : sans wolof (rien n'est ecrit sans validation).
 * Ne modifie aucune phrase existante : ajoute un theme, une seule fois. Interrupteur : ?mobilite=0 */
(function () {
  "use strict";
  if (window.__diisooMobilite || /[?&]mobilite=0(&|$)/.test(location.search)) return;
  var T1 = {
    id: "visa-dossier", title: "Mobilité : dossier et rendez-vous",
    vocab: [
        { en: "Here is my appointment letter", fr: "Voici ma convocation", wo: "Sama bataaxalu rendez-vous bi mo ngi nii" },
        { en: "Here are all my documents", fr: "Voici tous mes documents", wo: "Sama dokimaa yépp ñoo ngi nii" },
        { en: "I have two passport photos", fr: "J'ai deux photos d'identité", wo: "Am naa ñaari foto paspoor" },
        { en: "This is my application form", fr: "Voici mon formulaire de demande", wo: "Sama formileer bi mo ngi nii" },
        { en: "My passport is still valid", fr: "Mon passeport est toujours valide", wo: "Sama paspoor baax na ba léegi" },
        { en: "Do you have a copy?", fr: "Avez-vous une copie ?", wo: "Ndax am nga benn kopi ?" },
        { en: "I have the original and a copy", fr: "J'ai l'original et une copie", wo: "Am naa bu njëkk bi ak benn kopi" },
        { en: "I paid the fee yesterday", fr: "J'ai payé les frais hier", wo: "Fey naa frais yi démb" },
        { en: "Here is the receipt", fr: "Voici le reçu", wo: "Resi bi mo ngi nii" },
        { en: "When will I get my passport back?", fr: "Quand récupérerai-je mon passeport ?", wo: "Kañ laay jotaat sama paspoor ?" },
        { en: "Please wait here", fr: "Attendez ici, s'il vous plaît", wo: "Xaaral fii, su la neexee" },
        { en: "Your number is called", fr: "On appelle votre numéro", wo: "Sa nimero lañuy woo" }
    ],
    dialogue: [
        { who: "A", en: "Good morning. Do you have an appointment?", fr: "Bonjour. Avez-vous un rendez-vous ?" },
        { who: "B", en: "Yes, I have an appointment at ten o'clock. Here is my letter.", fr: "Oui, j'ai rendez-vous à dix heures. Voici ma convocation." },
        { who: "A", en: "Thank you. Do you have all your documents?", fr: "Merci. Avez-vous tous vos documents ?" },
        { who: "B", en: "Yes, here is my passport, my application form and two photos.", fr: "Oui, voici mon passeport, mon formulaire de demande et deux photos." },
        { who: "A", en: "Do you have the receipt for the fee?", fr: "Avez-vous le reçu des frais ?" },
        { who: "B", en: "Yes, I paid the fee yesterday. Here is the receipt.", fr: "Oui, j'ai payé les frais hier. Voici le reçu." },
        { who: "A", en: "Please wait here. Your number will be called.", fr: "Attendez ici, s'il vous plaît. On appellera votre numéro." },
        { who: "B", en: "Thank you. When will I get my passport back?", fr: "Merci. Quand récupérerai-je mon passeport ?" }
    ],
    quiz: [
        { q: "I ___ an appointment at ten.", o: ["am", "have", "do"], a: 1, why: "« Avoir rendez-vous » = have an appointment." },
        { q: "Here ___ my documents.", o: ["is", "am", "are"], a: 2, why: "« documents » est pluriel : here are." },
        { q: "« Reçu » se dit :", o: ["receipt", "receive", "recipe"], a: 0, why: "« Receipt » = reçu." },
        { q: "Do you have a ___ of your passport?", o: ["cup", "copy", "coop"], a: 1, why: "« Copy » = copie." },
        { q: "I ___ the fee yesterday.", o: ["pay", "paying", "paid"], a: 2, why: "Passé de pay : paid." }
    ]
  };
  var T2 = {
    id: "visa-entretien", title: "Mobilité : entretien consulaire",
    vocab: [
      { en: "May I explain?", fr: "Puis-je m'expliquer ?", wo: "Ndax mën naa ko leeral ?" },
      { en: "Let me think for a moment", fr: "Laissez-moi réfléchir un instant", wo: "Bàyyil ma xalaat tuuti" },
      { en: "I did not understand the question", fr: "Je n'ai pas compris la question", wo: "Dégguma laaj bi" },
      { en: "Could you rephrase the question?", fr: "Pouvez-vous reformuler la question ?", wo: "Mën nga waxaat laaj bi ci beneen anam ?" },
      { en: "That is correct", fr: "C'est exact", wo: "Loolu dëgg la" },
      { en: "I have all the documents with me", fr: "J'ai tous mes documents avec moi", wo: "Ànd naa ak sama dokimaa yépp" },
      { en: "I can show you the proof", fr: "Je peux vous montrer la preuve", wo: "Mën naa la won firnde bi" },
      { en: "May I give you another document?", fr: "Puis-je vous donner un autre document ?", wo: "Ndax mën naa la jox beneen dokimaa ?" },
      { en: "My employer knows about my trip", fr: "Mon employeur est au courant de mon voyage", wo: "Sama patroŋ xam na sama tukki" },
      { en: "I run a small shop", fr: "Je tiens une petite boutique", wo: "Dama yor benn butik bu ndaw" },
      { en: "I understand", fr: "Je comprends", wo: "Dégg naa" },
      { en: "Thank you for your answers", fr: "Merci pour vos réponses", wo: "Jërëjëf ci sa tontu yi" }
    ],
    dialogue: [
      { who: "A", en: "What do you do for a living?", fr: "Que faites-vous dans la vie ?" },
      { who: "B", en: "I run a small shop in Thiès.", fr: "Je tiens une petite boutique à Thiès." },
      { who: "A", en: "Why is this trip important for your business?", fr: "Pourquoi ce voyage est-il important pour votre commerce ?" },
      { who: "B", en: "May I explain? I want to meet a supplier.", fr: "Puis-je m'expliquer ? Je veux rencontrer un fournisseur." },
      { who: "A", en: "Do you have any proof of that?", fr: "Avez-vous une preuve de cela ?" },
      { who: "B", en: "Yes, I can show you the proof. I have all the documents with me.", fr: "Oui, je peux vous montrer la preuve. J'ai tous mes documents avec moi." },
      { who: "A", en: "Thank you for your answers.", fr: "Merci pour vos réponses." },
      { who: "B", en: "Thank you. Have a good day.", fr: "Merci. Bonne journée." }
    ],
    quiz: [
      { q: "May I ___?", o: ["explaining", "explain", "explained"], a: 1, why: "« May » + verbe de base : may I explain." },
      { q: "I did not ___ the question.", o: ["understood", "understanding", "understand"], a: 2, why: "« Did not » + verbe de base : did not understand." },
      { q: "I have all the documents ___ me.", o: ["with", "in", "at"], a: 0, why: "« With me » = avec moi." },
      { q: "Could you ___ the question?", o: ["rephrased", "rephrase", "rephrasing"], a: 1, why: "« Could you » + verbe de base : could you rephrase." },
      { q: "That is ___.", o: ["correctly", "corrects", "correct"], a: 2, why: "Après « is », un adjectif : correct." }
    ]
  };
  var T3 = {
    id: "visa-etudes", title: "Mobilité : études à l'étranger",
    vocab: [
      { en: "I would like to apply to this university", fr: "Je voudrais postuler à cette université", wo: "Bëgg naa bindu ci iniwersite bii" },
      { en: "Here is my admission letter", fr: "Voici ma lettre d'admission", wo: "Sama bataaxalu nangu bi mo ngi nii" },
      { en: "My course lasts two years", fr: "Ma formation dure deux ans", wo: "Sama njàng bi dina jël ñaari at" },
      { en: "What are the tuition fees?", fr: "Quels sont les frais de scolarité ?", wo: "Ñaata la frais njàng yi ?" },
      { en: "I have a scholarship", fr: "J'ai une bourse", wo: "Am naa burs" },
      { en: "My family will help me pay", fr: "Ma famille m'aidera à payer", wo: "Sama njaboot dina ma dimbali ci fey gi" },
      { en: "I would like to live on campus", fr: "Je voudrais habiter sur le campus", wo: "Bëgg naa dëkk ci campus bi" },
      { en: "Where is the student residence?", fr: "Où est la résidence étudiante ?", wo: "Fan la residansu ndongo yi nekk ?" },
      { en: "I have my school certificates", fr: "J'ai mes diplômes et mes relevés de notes", wo: "Am naa sama diplom yi ak sama kayitu not yi" },
      { en: "My English level is B1", fr: "Mon niveau d'anglais est B1", wo: "Sama niwo ci àngale mooy B1" },
      { en: "I want to come back and work in Senegal", fr: "Je veux revenir travailler au Sénégal", wo: "Bëgg naa dellusi liggéey ci Senegaal" },
      { en: "When does the semester start?", fr: "Quand commence le semestre ?", wo: "Kañ la semestar bi di tàmbali ?" }
    ],
    dialogue: [
      { who: "A", en: "Which course would you like to follow?", fr: "Quelle formation voudriez-vous suivre ?" },
      { who: "B", en: "I would like to follow a course in management.", fr: "Je voudrais suivre une formation en gestion." },
      { who: "A", en: "How will you pay the tuition fees?", fr: "Comment paierez-vous les frais de scolarité ?" },
      { who: "B", en: "I have a scholarship, and my family will help me.", fr: "J'ai une bourse, et ma famille m'aidera." },
      { who: "A", en: "Where will you live?", fr: "Où habiterez-vous ?" },
      { who: "B", en: "I would like to live on campus. Where is the student residence?", fr: "Je voudrais habiter sur le campus. Où est la résidence étudiante ?" },
      { who: "A", en: "It is near the library. Do you have your admission letter?", fr: "Elle est près de la bibliothèque. Avez-vous votre lettre d'admission ?" },
      { who: "B", en: "Yes, here is my admission letter.", fr: "Oui, voici ma lettre d'admission." }
    ],
    quiz: [
      { q: "I would like to ___ to this university.", o: ["applying", "apply", "applied"], a: 1, why: "« Would like to » + verbe de base : would like to apply." },
      { q: "What are the tuition ___?", o: ["fee", "feet", "fees"], a: 2, why: "Les frais de scolarité sont au pluriel : tuition fees." },
      { q: "I have a ___.", o: ["scholarship", "scholar", "scholarly"], a: 0, why: "« Scholarship » = bourse." },
      { q: "I would like to live ___ campus.", o: ["in", "at", "on"], a: 2, why: "On dit « on campus »." },
      { q: "When does the semester ___?", o: ["start", "starts", "starting"], a: 0, why: "Après « does », verbe de base : does the semester start." }
    ]
  };
  var T4 = {
    id: "visa-affaires", title: "Mobilité : voyage d'affaires",
    vocab: [
      { en: "I am attending a trade fair", fr: "Je participe à un salon professionnel", wo: "Damay teewe ab salonu liggéey" },
      { en: "My partner invited me to visit his factory", fr: "Mon partenaire m'a invité à visiter son usine", wo: "Sama pàrtaneer woo na ma ngir ma seetsi isin bi" },
      { en: "I have an appointment with the manager", fr: "J'ai rendez-vous avec le directeur", wo: "Am naa rendez-vous ak njiit li" },
      { en: "Here is the price list", fr: "Voici la liste de prix", wo: "Listu njeeg yi mo ngi nii" },
      { en: "I would like to place an order", fr: "Je voudrais passer une commande", wo: "Bëgg naa def ab komànd" },
      { en: "What is the minimum quantity?", fr: "Quelle est la quantité minimale ?", wo: "Ban kantite moo gën a tuuti ?" },
      { en: "Can we sign the order today?", fr: "Peut-on signer la commande aujourd'hui ?", wo: "Ndax mën nanu siñe komànd bi tey ?" },
      { en: "I will pay by bank transfer", fr: "Je paierai par virement bancaire", wo: "Dinaa fey jaarale ko ci wirmã bankeer" },
      { en: "I will stay for five days", fr: "Je resterai cinq jours", wo: "Dinaa toog juróomi fan" },
      { en: "My return flight is on Friday", fr: "Mon vol retour est vendredi", wo: "Sama awiyoŋ bu dellu bi Àjjuma lay dem" },
      { en: "The company pays for my hotel", fr: "L'entreprise paie mon hôtel", wo: "Kompañi bi mooy fey sama otel" },
      { en: "Let me introduce my colleague", fr: "Permettez-moi de vous présenter mon collègue", wo: "Bàyyil ma won la sama nawle ci liggéey bi" }
    ],
    dialogue: [
      { who: "A", en: "Welcome to our stand. How can I help you?", fr: "Bienvenue à notre stand. Comment puis-je vous aider ?" },
      { who: "B", en: "Good morning. I am attending the trade fair.", fr: "Bonjour. Je participe au salon." },
      { who: "A", en: "Are you here for your company?", fr: "Êtes-vous ici pour votre entreprise ?" },
      { who: "B", en: "Yes, I run a small business in Dakar.", fr: "Oui, je dirige une petite entreprise à Dakar." },
      { who: "A", en: "Here is our price list.", fr: "Voici notre liste de prix." },
      { who: "B", en: "What is the minimum quantity?", fr: "Quelle est la quantité minimale ?" },
      { who: "A", en: "Fifty pieces. Would you like to place an order?", fr: "Cinquante pièces. Voulez-vous passer une commande ?" },
      { who: "B", en: "Yes, and I will pay by bank transfer.", fr: "Oui, et je paierai par virement bancaire." }
    ],
    quiz: [
      { q: "I would like to ___ an order.", o: ["placing", "place", "placed"], a: 1, why: "« Would like to » + verbe de base : would like to place." },
      { q: "I am attending a trade ___.", o: ["fair", "fairly", "fare"], a: 0, why: "« Trade fair » = salon professionnel." },
      { q: "I will pay ___ bank transfer.", o: ["on", "in", "by"], a: 2, why: "On dit « by bank transfer »." },
      { q: "I will stay ___ five days.", o: ["since", "for", "ago"], a: 1, why: "« For » + durée : for five days." },
      { q: "Let me ___ my colleague.", o: ["introducing", "introduced", "introduce"], a: 2, why: "Après « let me », verbe de base : introduce." }
    ]
  };
  var T5 = {
    id: "visa-aeroport", title: "Mobilité : arrivée à l'aéroport",
    vocab: [
      { en: "Where is the immigration desk?", fr: "Où est le contrôle d'immigration ?", wo: "Fan la birowu imigrasiyoŋ bi nekk ?" },
      { en: "I have just landed", fr: "Je viens d'atterrir", wo: "Léegi laa wàcc ci awiyoŋ" },
      { en: "Where can I collect my luggage?", fr: "Où puis-je récupérer mes bagages ?", wo: "Fan laa mëna jëlaat sama bagaas yi ?" },
      { en: "My suitcase has not arrived", fr: "Ma valise n'est pas arrivée", wo: "Sama waliis bi àggagul" },
      { en: "Here is the address where I will stay", fr: "Voici l'adresse où je vais loger", wo: "Adres bi ma wara dal mo ngi nii" },
      { en: "I have nothing to declare", fr: "Je n'ai rien à déclarer", wo: "Amuma dara lu ma wara deklare" },
      { en: "Please open your bag", fr: "Ouvrez votre sac, s'il vous plaît", wo: "Ubbil sa saak bi, su la neexee" },
      { en: "Where is the exit?", fr: "Où est la sortie ?", wo: "Fan la buntu génn bi nekk ?" },
      { en: "Where can I get a taxi?", fr: "Où puis-je prendre un taxi ?", wo: "Fan laa mëna jële taksi ?" },
      { en: "Someone is waiting for me outside", fr: "Quelqu'un m'attend dehors", wo: "Am na ku may xaar ci biti" },
      { en: "Where can I buy a SIM card?", fr: "Où puis-je acheter une carte SIM ?", wo: "Fan laa mëna jënde kaartu SIM ?" },
      { en: "I missed my connecting flight", fr: "J'ai raté mon vol de correspondance", wo: "Ràtte naa sama awiyoŋ bu ñaareel bi" }
    ],
    dialogue: [
      { who: "A", en: "Good evening. Where are you coming from?", fr: "Bonsoir. D'où venez-vous ?" },
      { who: "B", en: "I am coming from Dakar.", fr: "Je viens de Dakar." },
      { who: "A", en: "Do you have anything to declare?", fr: "Avez-vous quelque chose à déclarer ?" },
      { who: "B", en: "No, I have nothing to declare.", fr: "Non, je n'ai rien à déclarer." },
      { who: "A", en: "Please open your bag.", fr: "Ouvrez votre sac, s'il vous plaît." },
      { who: "B", en: "Of course.", fr: "Bien sûr." },
      { who: "A", en: "Thank you. Welcome.", fr: "Merci. Bienvenue." },
      { who: "B", en: "Thank you. Where is the exit?", fr: "Merci. Où est la sortie ?" }
    ],
    quiz: [
      { q: "I have just ___.", o: ["land", "landed", "landing"], a: 1, why: "« Have just » + participe passé : have just landed." },
      { q: "I have nothing to ___.", o: ["declare", "declaring", "declared"], a: 0, why: "Après « to », verbe de base : to declare." },
      { q: "Where can I ___ my luggage?", o: ["collecting", "collected", "collect"], a: 2, why: "Après « can », verbe de base : can I collect." },
      { q: "My suitcase has not ___.", o: ["arrive", "arrived", "arriving"], a: 1, why: "« Has not » + participe passé : has not arrived." },
      { q: "Someone is waiting ___ me outside.", o: ["to", "at", "for"], a: 2, why: "On dit « wait for » : waiting for me." }
    ]
  };
  var T6 = {
    id: "visa-difficile", title: "Mobilité : répondre quand c'est difficile",
    vocab: [
      { en: "Sorry, I did not hear you", fr: "Pardon, je ne vous ai pas entendu", wo: "Baal ma, dégguma la" },
      { en: "Could you speak a little louder?", fr: "Pouvez-vous parler un peu plus fort ?", wo: "Ndax mën nga wax ak baat bu gën a kawe tuuti ?" },
      { en: "What does that word mean?", fr: "Que veut dire ce mot ?", wo: "Lan la baat boobu di tekki ?" },
      { en: "I am a little nervous", fr: "Je suis un peu nerveux", wo: "Dama tiit tuuti" },
      { en: "Let me correct my answer", fr: "Permettez-moi de corriger ma réponse", wo: "Bàyyil ma jubanti sama tontu" },
      { en: "I meant to say two years", fr: "Je voulais dire deux ans", wo: "Dama bëggoon a wax ñaari at" },
      { en: "Let me give you an example", fr: "Laissez-moi vous donner un exemple", wo: "Bàyyil ma jox la ab misaal" },
      { en: "I did not catch the last word", fr: "Je n'ai pas saisi le dernier mot", wo: "Dégguma baat bu mujj bi" },
      { en: "I need a few seconds", fr: "Il me faut quelques secondes", wo: "May ma ay saa tuuti" },
      { en: "Please let me finish", fr: "Laissez-moi terminer, s'il vous plaît", wo: "Bàyyil ma jeexal, su la neexee" },
      { en: "I am still learning English", fr: "J'apprends encore l'anglais", wo: "Maa ngi jàng àngale ba léegi" },
      { en: "Thank you for your patience", fr: "Merci de votre patience", wo: "Jërëjëf ci sa muñ" }
    ],
    dialogue: [
      { who: "A", en: "Where did you study English?", fr: "Où avez-vous étudié l'anglais ?" },
      { who: "B", en: "Sorry, I did not hear you. Could you speak a little louder?", fr: "Pardon, je ne vous ai pas entendu. Pouvez-vous parler un peu plus fort ?" },
      { who: "A", en: "Where did you study English?", fr: "Où avez-vous étudié l'anglais ?" },
      { who: "B", en: "In Thiès. I am a little nervous.", fr: "À Thiès. Je suis un peu nerveux." },
      { who: "A", en: "Do not worry. How long did you study?", fr: "Ne vous inquiétez pas. Combien de temps avez-vous étudié ?" },
      { who: "B", en: "Two years. No, I meant to say three years.", fr: "Deux ans. Non, je voulais dire trois ans." },
      { who: "A", en: "That is fine. Take your time.", fr: "C'est bien. Prenez votre temps." },
      { who: "B", en: "Thank you for your patience.", fr: "Merci de votre patience." }
    ],
    quiz: [
      { q: "I am still ___ English.", o: ["learn", "learning", "learned"], a: 1, why: "« Still » + forme en -ing : I am still learning." },
      { q: "Sorry, I did not ___ you.", o: ["hear", "heard", "hearing"], a: 0, why: "Après « did not », verbe de base : did not hear." },
      { q: "I meant to ___ three years.", o: ["saying", "said", "say"], a: 2, why: "Après « to », verbe de base : meant to say." },
      { q: "Let me ___ my answer.", o: ["correcting", "correct", "corrected"], a: 1, why: "Après « let me », verbe de base : let me correct." },
      { q: "Thank you for your ___.", o: ["patient", "patiently", "patience"], a: 2, why: "Après « your », un nom : your patience." }
    ]
  };
  var THEMES = [T1, T2, T3, T4, T5, T6];
  var essais = 0;
  function poser() {
    var G; try { G = typeof GENERAL_THEMES !== "undefined" ? GENERAL_THEMES : null; } catch (e) { G = null; }
    if (!G || !G.push || !window.__diisooThemesExtra) { if (++essais < 60) setTimeout(poser, 250); return; }
    if (window.__diisooMobilite) return;
    window.__diisooMobilite = true;
    THEMES.forEach(function (T) {
      for (var i = 0; i < G.length; i++) if (G[i].id === T.id) return;
      T.niveau = 3; T.title = "N3 · " + T.title; G.push(T);
    });
    /* D'autres fichiers ajoutent des themes apres ceux-ci : on les remet juste apres « Mobilite & Entretiens », dans l'ordre (sans effet si c'est deja fait). */
    var ranger = function () {
      THEMES.forEach(function (T, k) {
        var m = -1, v = -1; for (var j = 0; j < G.length; j++) { if (G[j].id === T.id) m = j; if (G[j].id === "visa") v = j; }
        if (m < 0 || v < 0 || m === v + 1 + k) return;
        G.splice(m, 1); v = -1; for (var q = 0; q < G.length; q++) if (G[q].id === "visa") v = q;
        G.splice(v + 1 + k, 0, T);
      });
    };
    [0, 1500, 4000, 8000].forEach(function (ms) { setTimeout(ranger, ms); });
  }
  poser();
})();
