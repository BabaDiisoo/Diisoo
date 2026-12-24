/* diisoo-wo-complement.js v1 (24 déc. 2026) : wolof manquant, ajouté par lots RELUS par Babacar.
   Ne remplace jamais un wolof existant : il remplit seulement les cases vides
   (mots des thèmes d'anglais, mots et dialogues du business). Clé = la phrase anglaise. */
(function () {
  "use strict";
  var WO = {
    /* lots validés : "phrase anglaise": "wolof" */
    /* lot 1 (24 déc., relu et corrigé par Babacar) : demander son chemin, accueillir un touriste */
    "Turn left at the corner": "Jàddal ci càmmooñ ci koñ bi",
    "Go past the bank": "Weesal bànk bi",
    "It is next to the pharmacy": "Mu ngi ci wetu farmasi bi",
    "It is opposite the school": "Mu ngi janoo ak ekool bi",
    "Is it far from here?": "Ndax sori na fii ?",
    "It is a five minute walk": "Juróomi minit la ci tànk",
    "Can you show me on the map?": "Ndax mën nga ma ko won ci kart bi ?",
    "I am lost": "Réer naa",
    "Did you have a good flight?": "Ndax tukki bi baax na ?",
    "Let me help you with your bags": "Bàyyil ma dimbali la ci say bagaas",
    "Please follow me": "Toppal ma, su la neexee",
    "How long are you staying?": "Ñaata fan ngay toog ?",
    "Would you like something to drink?": "Ndax bëgg nga naan dara ?",
    "Senegal is known for its hospitality": "Senegaal siiw na ci teraanga",
    "Do not hesitate to ask me": "Bul ragal di ma laaj",
    "Have a nice day": "Yàlla na sa bés bi baax",
    /* lot 2 (24 déc., relu et corrigé par Babacar) : restaurant, taxi */
    "A table for two, please": "Taabal ngir ñaari nit, su la neexee",
    "What do you recommend?": "Lan nga ma digal ?",
    "Is it very spicy?": "Ndax dafa saf kaani lool ?",
    "I do not eat meat": "Duma lekk yàpp",
    "Could we have the bill?": "Ndax mën nañu am faktir bi ?",
    "Do you accept mobile money?": "Ndax dangay nangu fey ak telefon ?",
    "The food was delicious": "Ñam wi neexoon na lool",
    "Bottled water, please": "Ndox mu ñu tëj ci butéel, su la neexee",
    "Turn right here": "Jàddal ci ndijoor fii",
    "Can you open the window?": "Ndax mën nga ubbi palanteer bi ?",
    "How long will it take?": "Ñaata waxtu lay jël ?",
    "There is a lot of traffic": "Yoon wi dafa fees ak oto",
    "Can you wait for me?": "Ndax mën nga ma xaar ?",
    "I am in a hurry": "Dama yàkkamti",
    "Can you pick me up tomorrow?": "Ndax mën nga ma ñëw jël suba ?",
    "Drive slowly, please": "Doxal ndànk, su la neexee",
    /* lot 3 (24 déc., relu et corrigé par Babacar) : hôtel, Gorée, monuments, excursion */
    "Do you have any rooms available?": "Ndax am ngeen néeg yu des ?",
    "A single room for two nights": "Néeg ngir benn nit, ñaari guddi",
    "What time is check-out?": "Ban waxtu lañu wara génn ci néeg bi ?",
    "The air conditioning does not work": "Klimatisër bi doxul",
    "Could I have another towel?": "Ndax mën naa am beneen serwiet ?",
    "What is the Wi-Fi password?": "Lan mooy kaadu Wi-Fi bi ?",
    "The boat leaves from Dakar": "Gaal gi ci Dakar lay jóge",
    "The crossing takes twenty minutes": "Jàll gi ñaar fukki minit la",
    "This island is a World Heritage Site": "Dun bii dañu ko bind ci ndonol àddina",
    "There are no cars on the island": "Amul oto ci dun bi",
    "Please show your respect here": "Su la neexee, nanga yaru fii",
    "What time is the last boat?": "Ban waxtu la gaal gu mujj gi di dem ?",
    "The colourful houses are beautiful": "Kër yu am kulëer yi rafet nañu lool",
    "When was it built?": "Kañ lañu ko tabax ?",
    "Can we go to the top?": "Ndax mën nañu yéeg ba ci kaw ?",
    "The view is amazing": "Gis-gis bi dafa rafet lool",
    "How much is the entrance ticket?": "Ñaata la tiketu dugg bi ?",
    "Is photography allowed?": "Ndax sañ nañu def ay foto ?",
    "This mosque is very famous": "Jumaa jii dafa siiw lool",
    "The museum is closed on Mondays": "Muse bi dañu koy tëj altine",
    "The excursion lasts one day": "Tukki bi benn bés la",
    "Bring a hat and sunscreen": "Indil ab mbaxana ak kerem bu aar jant bi",
    "We will see many birds": "Dinañu gis ay picc yu bari",
    "Stay close to the group": "Nekkal ci wetu kurél gi",
    "Lunch is included in the price": "Añ bi bokk na ci njëg gi",
    "The Pink Lake is near Dakar": "Lac Rose (Retba) jege na Dakar",
    "We leave at eight o'clock": "Ci juróom ñetti waxtu lanuy dem",
    "Do not feed the animals": "Buleen jox mala yi lekk",
    /* lot 4 (24 déc., relu et corrigé par Babacar) : plage, artisanat, entretien, présenter son activité */
    "The waves are strong today": "Dus yi dañoo bari doole tey",
    "I would like to rent a chair": "Dama bëggoon a luwe benn siis",
    "Where can I change?": "Fan laa mën a soppi sama yére ?",
    "Can we take a canoe ride?": "Ndax mën nañu wër ci gaal ?",
    "Keep an eye on your things": "Wattul sa yëf yi",
    "The sunset is beautiful": "Sowu jant bi dafa rafet lool",
    "Children must be supervised": "Xale yi, fàww ñu leen di wattu",
    "It is made by hand": "Ci loxo lañu ko defar",
    "What is it made of?": "Lan lañu ko defare ?",
    "Can you give me a discount?": "Ndax mën nga ma wàññil ?",
    "That is my last price": "Lii mooy sama njëg gu mujj",
    "I will take two": "Dinaa jël ñaar",
    "Can you wrap it for me?": "Ndax mën nga ma ko pakke ?",
    "I am just looking": "Damay xool rekk",
    "This fabric is very nice": "Ndàmpay bii dafa rafet lool",
    "I have three years of experience": "Am naa ñetti at ci liggéey bi",
    "What are your strengths?": "Lan mooy say jikko yu baax ?",
    "I work well in a team": "Dama mën a liggéey ak ñeneen",
    "I learn quickly": "Dama gaaw a jàng",
    "When can you start?": "Kañ nga mën a tàmbali ?",
    "Thank you for your time": "Jërëjëf ci jamono ji nga ma jox",
    "We solve a real problem": "Danuy saafara jafe-jafe bu wóor",
    "Our customers are local farmers": "Sunuy kiliyaan ay beykat yu fii lañu",
    "We have grown every year": "Yokku nañu at mu nekk",
    "Let me show you an example": "Bàyyil ma won la misaal",
    "We are looking for a partner": "Danuy wut benn àndandoo",
    "Our prices are competitive": "Sunuy njëg dañoo yomb bu ñu ko mengale ak yeneen yi",
    "Can we arrange a meeting?": "Ndax mën nañu def ndaje ?",
    "Here is my business card": "Sama kartu wisit a ngi nii",
    /* lot 5 (24 déc., relu et corrigé par Babacar) : commande, circuit, agence de voyage, culture, urgences */
    "I would like to place an order": "Dama bëggoon a komande",
    "What is the minimum quantity?": "Lan mooy lim bu gën a tuuti bi ?",
    "When will it be delivered?": "Kañ lañu koy indi ?",
    "The delivery is late": "Yóbbu gi dafa yeex",
    "One item is missing": "Benn yëf dafa des",
    "The package is damaged": "Pakke bi dafa yàqu",
    "Can I track my order?": "Ndax mën naa topp sama komand ?",
    "Please send me the invoice": "Yónneel ma faktir bi, su la neexee",
    "We offer a three day tour": "Danuy joxe ab tukki bu ñetti fan",
    "The price includes transport": "Njëg gi boole na ci transpoor bi",
    "A guide will travel with you": "Ab gid dina tukki ak yéen",
    "You can pay a deposit": "Mën ngeen a jëkk a fey lenn ci njëg gi",
    "Free cancellation until Friday": "Su ngeen ko neenalee balaa àjjuma, dungeen fey dara",
    "How many people are you?": "Ñaata nit ngeen di ?",
    "We can change the programme": "Mën nañu soppi porogaraam bi",
    "Shall I book it for you?": "Ndax bëgg nga ma reserwe ko ngir yow ?",
    "I would like to book a flight": "Dama bëggoon a reserwe ab roppalaan",
    "One way or return?": "Dem rekk walla dem ak délsi ?",
    "How much luggage is included?": "Ñaata bagaas la boole ?",
    "Is there a direct flight?": "Ndax am na roppalaan buy dem jàll rekk ?",
    "Your passport must be valid": "Fàww sa paaspoor bañ a jeex",
    "Do I need a visa?": "Ndax soxla naa wiisa ?",
    "The flight has been delayed": "Roppalaan bi dafa yeex",
    "Here is your booking reference": "Sa limu reserwaasiyoŋ a ngi nii",
    "People share meals from one bowl": "Ci benn bol lañuy bokk lekk",
    "Greetings are very important": "Nuyoo am na solo lool",
    "Senegalese wrestling is popular": "Làmb ji siiw na lool ci Senegaal",
    "The drum is called a sabar": "Ndënd bii, sabar lañu koy wax",
    "Please take off your shoes": "Summil say dàll, su la neexee",
    "Tea is served three times": "Àttaaya dañu koy tàbbal ñetti yoon",
    "We are proud of our culture": "Danoo bég ci sunu aada",
    "Someone stole my phone": "Dañu sàcc sama telefon",
    "Please call the police": "Wooyal polis bi, su la neexee",
    "I have a fever": "Sama yaram dafa tàng",
    "Drink only bottled water": "Naanal ndox mu ñu tëj ci butéel rekk"
  };
  var cle = function (t) { return String(t || "").replace(/\s+/g, " ").trim().toLowerCase(); };
  var M = {}; Object.keys(WO).forEach(function (k) { M[cle(k)] = WO[k]; });
  function remplir(liste) { var n = 0; (liste || []).forEach(function (w) { if (w && !w.wo && w.en && M[cle(w.en)]) { w.wo = M[cle(w.en)]; n++; } }); return n; }
  function appliquer() {
    var n = 0;
    /* thèmes d'anglais : seulement le vocabulaire (les dialogues Mobilité restent sans wolof, choix validé) */
    try { GENERAL_THEMES.forEach(function (t) { n += remplir(t.vocab); }); } catch (e) {}
    try { Object.keys(CHINA_TRADE_WOLOF).forEach(function (k) { n += remplir((CHINA_TRADE_WOLOF[k] || {}).vocab); }); } catch (e) {}
    try { Object.keys(BUSINESS_DIALOGUES).forEach(function (k) { n += remplir(BUSINESS_DIALOGUES[k]); }); } catch (e) {}
    return n;
  }
  window.DiisooWoComplement = { appliquer: appliquer, taille: function () { return Object.keys(M).length; } };
  if (!Object.keys(M).length) return;
  appliquer();
  [1500, 5000, 12000].forEach(function (t) { setTimeout(appliquer, t); });
})();
