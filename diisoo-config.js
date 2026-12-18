/* diisoo-config.js : reglages simples de Diisoo, a modifier ICI seulement.
 * whatsapp     : numero WhatsApp d'ABC-GLOBAL, au format international sans « + » ni espaces (ex. 221768426961).
 * msgPaiement  : message pre-rempli quand l'eleve a un probleme de paiement.
 * msgServices  : message pre-rempli quand l'eleve est interesse par nos services.
 *                WhatsApp ne sert qu'a ces deux cas (bouton flottant, lien de Premium, menu, pages d'accueil).
 * email        : adresse de contact affichee.
 * eur / usd    : equivalents affiches dans la version anglaise (le client paie toujours en FCFA).
 *                eur = 655.957 F pour 1 euro (taux fixe, ne change jamais).
 *                usd = dollars pour 1 euro. 1.07 = taux BCE du 16/12/2026 (1,0704). A revoir a la main de temps en temps.
 * Apres un changement : augmenter la version du cache dans sw.js, puis publier. */
window.DIISOO_CONFIG = {
  whatsapp: "221768426961",
  msgPaiement: "Bonjour Diisoo, j'ai un problème de paiement.",
  msgServices: "Bonjour Diisoo, je suis intéressé par vos services.",
  email: "abcglobal33@gmail.com",
  eur: 655.957,
  usd: 1.07
};
