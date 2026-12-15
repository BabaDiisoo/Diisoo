/* diisoo-mobilite.js v2 : themes « Mobilité : dossier et rendez-vous » et « Mobilité : entretien consulaire » (Anglais, niveau 3), a la suite du theme « Mobilite & Entretiens ».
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
  var THEMES = [T1, T2];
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
