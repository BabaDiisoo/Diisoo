/* Ecrit audio-wo/sans-voix.json : les phrases wolof entieres dont une voix manque encore.
   L'application cache le bouton « Ecouter » de ces phrases (elle ne tente pas une voix qui n'existe pas).
   A relancer apres chaque ajout de voix : node scripts/liste-sans-voix.js (ou node scripts/controle-voix.js --reinitialiser). */
const fs = require("fs"), path = require("path");
const { phrasesSansVoix } = require("./inventaire-wolof.js");
const liste = phrasesSansVoix();
fs.writeFileSync(path.join(__dirname, "..", "audio-wo", "sans-voix.json"), JSON.stringify(liste));
console.log("audio-wo/sans-voix.json : " + liste.length + " phrases");
