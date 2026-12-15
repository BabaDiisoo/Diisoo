/* diisoo-mobilite.js v1 : theme « Mobilité : dossier et rendez-vous » (Anglais, niveau 3), a la suite du theme « Mobilite & Entretiens ».
 * Wolof des 12 expressions : corrige et valide par Babacar (15 dec 2026). Dialogue et quiz : sans wolof (rien n'est ecrit sans validation).
 * Ne modifie aucune phrase existante : ajoute un theme, une seule fois. Interrupteur : ?mobilite=0 */
(function () {
  "use strict";
  if (window.__diisooMobilite || /[?&]mobilite=0(&|$)/.test(location.search)) return;
  var THEME = {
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
        { q: "I ___ an appointment at ten.", o: ["have", "am", "do"], a: 0, why: "« Avoir rendez-vous » = have an appointment." },
        { q: "Here ___ my documents.", o: ["is", "are", "am"], a: 0, why: "« documents » est pluriel : here are." },
        { q: "« Reçu » se dit :", o: ["receipt", "receive", "recipe"], a: 0, why: "« Receipt » = reçu." },
        { q: "Do you have a ___ of your passport?", o: ["copy", "cup", "coop"], a: 0, why: "« Copy » = copie." },
        { q: "I ___ the fee yesterday.", o: ["paid", "pay", "paying"], a: 0, why: "Passé de pay : paid." }
    ]
  };
  var essais = 0;
  function poser() {
    var G; try { G = typeof GENERAL_THEMES !== "undefined" ? GENERAL_THEMES : null; } catch (e) { G = null; }
    if (!G || !G.push || !window.__diisooThemesExtra) { if (++essais < 60) setTimeout(poser, 250); return; }
    if (window.__diisooMobilite) return;
    window.__diisooMobilite = true;
    for (var i = 0; i < G.length; i++) if (G[i].id === THEME.id) return;
    THEME.niveau = 3; THEME.title = "N3 · " + THEME.title;
    G.push(THEME);
    /* D'autres fichiers ajoutent des themes apres celui-ci : on le remet juste apres « Mobilite & Entretiens » (sans effet si c'est deja fait). */
    var ranger = function () {
      var m = -1, v = -1; for (var j = 0; j < G.length; j++) { if (G[j].id === THEME.id) m = j; if (G[j].id === "visa") v = j; }
      if (m < 0 || v < 0 || m === v + 1) return;
      G.splice(m, 1); v = -1; for (var q = 0; q < G.length; q++) if (G[q].id === "visa") v = q;
      G.splice(v + 1, 0, THEME);
    };
    [0, 1500, 4000, 8000].forEach(function (ms) { setTimeout(ranger, ms); });
  }
  poser();
})();
