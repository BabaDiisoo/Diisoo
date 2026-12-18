/* diisoo-config.js : reglages simples de Diisoo, a modifier ICI seulement.
 * whatsapp     : numero WhatsApp d'ABC-GLOBAL, au format international sans « + » ni espaces (ex. 221768426961).
 * msgPaiement  : message pre-rempli quand l'eleve a un probleme de paiement.
 * msgServices  : message pre-rempli quand l'eleve est interesse par nos services.
 *                WhatsApp ne sert qu'a ces deux cas (bouton flottant, lien de Premium, menu, pages d'accueil).
 * email        : adresse de contact affichee.
 * Apres un changement : augmenter la version du cache dans sw.js, puis publier. */
window.DIISOO_CONFIG = {
  whatsapp: "221768426961",
  msgPaiement: "Bonjour Diisoo, j'ai un problème de paiement.",
  msgServices: "Bonjour Diisoo, je suis intéressé par vos services.",
  email: "abcglobal33@gmail.com"
};
