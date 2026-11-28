/* diisoo-wolof-electro.js v1 : wolof relu par Babacar (28 nov.) pour les 12 phrases Électronique qui n'en avaient pas. Fichier autonome. */
(function () {
  "use strict";
  if (window.__diisooWoElectro) return; window.__diisooWoElectro = true;
  var WO = {
    "Does it work with a Senegalese plug?": "Ndax dina mën a dox ak priis bu Senegaal ?",
    "Is it new or second-hand?": "Bu bees la, walla jëfandikoo nañu ko ?",
    "How much is the screen protector?": "Ñaata la glace bi ?",
    "Can I test it before I pay?": "Mën naa ko jéem balaa may fey ?",
    "How much memory does this phone have?": "Ñaata memwaar la telefon bii am ?",
    "Is it unlocked for all networks?": "Ndax débloke na ngir bépp réseau ?",
    "Does it come with a one-year warranty?": "Ndax am na garanti bu benn at ?",
    "The battery drains very fast. Can you check it?": "Batri bi dafay gaaw a jeex. Mën nga ma ko seetal ?",
    "I am a reseller. What is your wholesale price for twenty phones?": "Revendeur laa. Ñaata la sa prix de gros ngir ñaar-fukki telefon ?",
    "Can you show me the original box and the IMEI number?": "Mën nga ma won bwatam bu njëkk bi ak nimero IMEI bi ?",
    "Which after-sales service do you offer?": "Ban service après-vente ngay joxe ?",
    "I want a refund because the device is defective.": "Dama bëgg ñu delloo ma sama xaalis ndax jumtukaay bi dafa yàqu."
  };
  var essais = 0, t = setInterval(function () {
    essais++;
    try {
      var C = CHINA_TRADE_WOLOF, v = C && C.electronique && C.electronique.vocab;
      if (v && v.some(function (x) { return WO[x.en]; })) {
        v.forEach(function (x) { if (WO[x.en]) x.wo = WO[x.en]; });
        if (essais > 8) clearInterval(t);
      }
    } catch (e) {}
    if (essais > 60) clearInterval(t);
  }, 500);
})();
