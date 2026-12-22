/* diisoo-ielts-speaking.js v1 : IELTS Speaking au format officiel (3 parties, environ 11 a 14 minutes)
 * Partie 1 : questions sur toi (3 themes, 4 questions chacun) . Partie 2 : carte sujet, 1 minute de preparation, 1 a 2 minutes de parole,
 * question de cloture . Partie 3 : discussion (questions plus abstraites liees a la carte).
 * Deux modes : Entrainement (retour apres chaque reponse) et Examen blanc (retour a la fin, comme le vrai test).
 * Mesure locale (sans IA payante) selon les 4 criteres officiels : fluidite et coherence, vocabulaire, grammaire, prononciation (estimee).
 * Aucun band IELTS n'est donne : estimation d'entrainement (R1). Contenus Diisoo, pas des sujets officiels (R7).
 * Interrupteur : ?speaking=0. Prerequis : diisoo-ielts-p1.js. Sans effet sinon.
 */
(function () {
  "use strict";

  /* ---------- paroles de l'examinateur (voix preenregistree si disponible) ---------- */
  var EXA = {
    accueil: "Good afternoon. This is the speaking test. In this test, I am going to ask you some questions. Please answer in English.",
    nom: "Can you tell me your full name, please?",
    d1: "Thank you. Now, in this first part, I would like to ask you some questions about yourself.",
    t2: "Thank you. Now we are going to move on to the second part.",
    d2: "I am going to give you a topic, and I would like you to talk about it for one to two minutes. Before you talk, you will have one minute to think about what you are going to say. You can make some notes if you wish. Here is your topic.",
    go2: "All right? Remember, you have one to two minutes for this, so do not worry if I stop you. I will tell you when the time is up. Can you start speaking now, please?",
    stop2: "Thank you. That is the end of your talk.",
    d3: "Thank you. We have been talking about this topic, and now I would like to discuss with you one or two more general questions related to it.",
    fin: "Thank you. That is the end of the speaking test."
  };

  var EXA_CLOTURE = "Thank you. Did you enjoy talking about this topic?";

  /* ---------- Partie 1 : 6 themes, 4 questions, 2 modeles de reponse par question ---------- */
  var P1 = [
    { t: "Your hometown", k: "town city village live place area people quiet busy market near", q: [
      { q: "Where is your hometown?", a: ["My hometown is Thiès, a city about seventy kilometres from Dakar. It is a busy place because it is an important railway town.", "I come from a town in the west of Senegal. It is not far from the capital, so I often travel there for work or to see friends."] },
      { q: "What do you like most about your hometown?", a: ["What I like most is the friendly atmosphere. People greet each other in the street, and neighbours always help each other.", "I really enjoy the local market. It is full of colour, and you can find fresh fruit and fabrics at very good prices."] },
      { q: "Has your hometown changed much in recent years?", a: ["Yes, it has changed a lot. There are more cars and new buildings now, so it is noisier than when I was a child.", "Not really. The centre looks the same, but the roads are better, and there are more shops and restaurants than before."] },
      { q: "Would you like to live there in the future?", a: ["Yes, I would, because my family lives there. I would like to open a small business and give young people jobs.", "I am not sure. I would like to see other countries first, but I think I will come back one day because it is home."] } ] },
    { t: "Work or studies", k: "work job study student university school teacher company colleague class learn career", q: [
      { q: "Do you work or are you a student?", a: ["I work in a small company, and I also study English in the evening. My days are busy, but I enjoy learning.", "I am a student at university. I study business, and I hope to find a job in an international company."] },
      { q: "Why did you choose that job or that subject?", a: ["I chose it because I like working with people. Also, it offers good opportunities in my country.", "Honestly, a teacher inspired me when I was younger. He made the subject interesting, so I decided to follow the same path."] },
      { q: "What do you find most difficult about your work or studies?", a: ["The hardest part is managing my time. I have many tasks, so I make a list every morning to stay organised.", "For me it is speaking in public. I get nervous, but I practise with friends, and it is getting easier."] },
      { q: "Would you like to change your job or subject in the future?", a: ["Maybe. I would like to work abroad one day, so I might need a different qualification.", "No, I am happy with it. I would just like to get a better position in the same field."] } ] },
    { t: "Free time", k: "free time hobby weekend friends football music read watch sport relax enjoy play", q: [
      { q: "What do you like to do in your free time?", a: ["I like playing football with my friends and listening to music. It helps me relax after a long day.", "In my free time I usually read or watch films in English. It is a pleasant way to improve my language."] },
      { q: "Do you prefer to spend your free time alone or with other people?", a: ["I prefer being with other people because it is more fun. For example, we often cook together on Sunday.", "It depends. After a hard week I enjoy being alone to rest, but at the weekend I like meeting friends."] },
      { q: "What did you do last weekend?", a: ["Last weekend I visited my grandparents. We had lunch together, and then I helped my grandfather in the garden.", "I stayed at home on Saturday and studied. On Sunday I went to the beach with friends, and we played football."] },
      { q: "Is there a hobby you would like to try in the future?", a: ["Yes, I would like to learn photography. I think it is a good way to look at the world differently.", "I would love to learn to swim properly, because I live near the sea, and it is a useful skill."] } ] },
    { t: "Food", k: "food eat cook meal rice fish fruit restaurant dish delicious traditional family lunch dinner", q: [
      { q: "What is your favourite food?", a: ["My favourite dish is thieboudienne, which is rice with fish and vegetables. It is delicious, and it reminds me of family lunches.", "I love grilled chicken with rice. It is simple, tasty and quick to prepare."] },
      { q: "Do you like cooking?", a: ["Yes, quite a lot. I learned from my mother, and now I cook for my friends at the weekend.", "Not really. I do not have much time, so I usually eat simple meals, but I would like to learn more recipes."] },
      { q: "Do you usually eat at home or in restaurants?", a: ["Mostly at home, because it is cheaper and healthier. However, I sometimes go to a restaurant for a special occasion.", "It depends on my day. During the week I eat at home, but on Saturdays I often eat out with friends."] },
      { q: "Has the food in your country changed in recent years?", a: ["Yes, it has. There are more fast-food restaurants now, so young people eat differently from their parents.", "A little. Traditional dishes are still popular, but people also like pizza and burgers these days."] } ] },
    { t: "Mobile phones", k: "phone mobile smartphone call message internet app WhatsApp social media use daily battery", q: [
      { q: "How often do you use your mobile phone?", a: ["I use it all day. I check messages, make calls, and use it for work, so I would feel lost without it.", "Quite often, mainly for messages and learning apps. I try not to use it during meals."] },
      { q: "What do you mainly use your phone for?", a: ["Mostly for WhatsApp, because I talk to my family and clients every day. I also listen to music and study English.", "I use it for communication and for the internet. For example, I look for information and watch short videos."] },
      { q: "Do you think people use their phones too much?", a: ["Yes, I think so. For example, some people look at their screen during a conversation, which is rude.", "In some cases, yes, but phones are also very useful. The problem is when people forget to talk face to face."] },
      { q: "How was life before mobile phones, do you think?", a: ["I think it was slower and quieter. People wrote letters or visited each other, so relationships were maybe more personal.", "It was more difficult to stay in touch, especially with family abroad. Today a video call takes a few seconds."] } ] },
    { t: "Daily routine", k: "morning day routine wake up breakfast evening busy early late time schedule usually", q: [
      { q: "What is your daily routine like?", a: ["I wake up at six, have breakfast, and go to work at eight. In the evening I study or spend time with my family.", "My days are very similar. I get up early, work until the afternoon, and then I usually go for a walk."] },
      { q: "What part of the day do you like most?", a: ["I like the early morning best, because it is calm, and I can think clearly before the day starts.", "The evening, definitely. I finish my tasks, so I can relax and chat with my friends."] },
      { q: "Are you a morning person or an evening person?", a: ["I am a morning person. I have more energy before noon, so I do the difficult tasks first.", "I am more of an evening person. I concentrate better at night, although it is hard to wake up early."] },
      { q: "Would you like to change anything in your routine?", a: ["Yes, I would like to do some exercise every morning. At the moment I do not have enough time for sport.", "I would like to sleep a little more. I often go to bed late, so I am tired the next day."] } ] }
  ];

  /* ---------- Partie 2 : cartes sujet, modele de reponse, Partie 3 ---------- */
  var P2 = [
    { t: "A person who helped you", sujet: "Describe a person who has helped you.", pts: ["who this person is", "how you know this person", "how this person helped you", "and explain how you felt about this help."], k: "help person friend teacher family support advice grateful kind",
      a: "I would like to talk about my aunt, who helped me a lot when I was a student. She is a nurse, and she lives in Dakar. I know her because she is my mother's younger sister. When I started university, I did not have enough money for my rent, so she let me stay at her house for two years. She also gave me good advice about my studies. For example, she told me to study a little every day instead of waiting for the exams. I felt very grateful, and a bit emotional, because she never asked for anything in return. Today I try to help other young people in the same way.",
      q3: [
        { q: "Why do some people help others without expecting anything in return?", a: ["I think some people feel happy when they help. Also, they remember a time when somebody helped them, so they want to do the same.", "It depends on their values. In my culture, helping the community is normal, so people do it naturally."] },
        { q: "Do you think it is the government's job or individuals' job to help people in need?", a: ["Both, in my opinion. The government should provide basic services, but individuals can offer support that official programmes cannot.", "Mainly the government, because it has more resources. However, volunteers are also important, especially in small communities."] },
        { q: "How has the way people help each other changed over time?", a: ["Nowadays people can help online, for example by sending money with a phone. In the past, help was mostly face to face.", "I think it has become more organised. There are associations and apps, whereas before it was mainly family and neighbours."] },
        { q: "What qualities make a person a good teacher or mentor?", a: ["A good mentor is patient and listens carefully. Also, they should be honest, even when the truth is difficult.", "I believe the most important quality is motivation. A great teacher makes students want to learn, not just to pass exams."] } ] },
    { t: "A place you like to visit", sujet: "Describe a place in your country that you like to visit.", pts: ["where this place is", "how often you go there", "what you do there", "and explain why you like this place."], k: "place visit beach city park village travel relax beautiful nature",
      a: "I would like to describe the Saly beach, which is on the Atlantic coast, about eighty kilometres from Dakar. I go there two or three times a year, usually with my friends during the holidays. When we arrive, we first walk along the sand, and then we swim and play football. In the evening we eat fresh grilled fish in a small restaurant near the sea. I like this place because it is relaxing, and it is completely different from the noise of the city. Also, the sunset there is amazing. I always come back home feeling calm and full of energy.",
      q3: [
        { q: "Why do people like to travel to different places?", a: ["People want to discover new cultures and escape their routine. Besides, travelling teaches us a lot about ourselves.", "I think curiosity is the main reason. Also, social media makes people want to see beautiful places in real life."] },
        { q: "What are the advantages and disadvantages of tourism for a country?", a: ["The main advantage is jobs and income. On the other hand, too many tourists can damage nature and make prices higher for locals.", "Tourism helps the economy and promotes the culture. However, it can create pollution if it is not managed well."] },
        { q: "Do you think people prefer holidays in their own country or abroad?", a: ["It depends on their budget. Holidays abroad are exciting, but they are expensive, so many people choose to stay in their country.", "Young people often prefer going abroad, whereas older people like familiar places. Personally, I enjoy both."] },
        { q: "How will travel change in the future?", a: ["I think it will be more digital. For example, we will book everything with an app, and maybe use cleaner transport.", "Travel may become more expensive because of the environment, but also easier thanks to technology."] } ] },
    { t: "A useful object", sujet: "Describe a useful object that you own.", pts: ["what this object is", "how long you have had it", "how you use it", "and explain why it is useful to you."], k: "object phone laptop use useful daily buy keep work technology",
      a: "I would like to talk about my smartphone, which is probably the most useful object I own. I bought it about two years ago, after saving money for several months. I use it every day for different things. For example, I answer messages, I take notes for my work, and I listen to English lessons while I travel. It is useful because I can do many tasks without a computer, and it saves me a lot of time. If I lost it, I would be in trouble, because all my contacts and photos are in it. So I take good care of it.",
      q3: [
        { q: "Do you think people depend too much on technology?", a: ["Yes, to some extent. When the internet stops, many people cannot work, which shows how dependent we are.", "I think technology is a tool. The problem appears only when people stop making an effort to remember or to think."] },
        { q: "Why do people like to buy new gadgets so often?", a: ["Companies create new models every year, so people feel their old phone is out of date. Also, there is social pressure to have the latest one.", "Some people really need better performance, but most buy because they want to show that they are modern."] },
        { q: "What objects will become less common in the future?", a: ["I believe paper books and cash will become rarer, because everything is moving to screens and mobile payment.", "Maybe landline phones and cameras, because a smartphone already does everything."] },
        { q: "Is it better to repair old things or to buy new ones?", a: ["Repairing is better for the environment and for your wallet. However, sometimes it costs almost the same as a new one.", "It depends on the object. A simple item is easy to repair, but with electronics it is often cheaper to replace it."] } ] },
    { t: "A celebration", sujet: "Describe a celebration or festival that you remember well.", pts: ["what the celebration was", "who you were with", "what you did", "and explain why you remember it well."], k: "celebration festival family wedding Tabaski party remember food traditional together",
      a: "I would like to talk about Tabaski, which we celebrated last year with my whole family. In the morning we put on new traditional clothes and went to the mosque. After that, my father prepared the sheep with my uncles, while the women cooked a big lunch. In the afternoon, we visited our neighbours and shared the meal with them. I remember this day well because all my cousins were together, and we had not seen each other for a long time. We laughed a lot, and we took many photos. It was a simple day, but it made me feel part of a strong family.",
      q3: [
        { q: "Why are festivals important in a society?", a: ["They keep traditions alive and bring people together. In addition, they give everybody a break from daily worries.", "Festivals pass values from one generation to the next. For example, children learn to share and to respect elders."] },
        { q: "Do you think traditional celebrations are changing?", a: ["Yes, they are. Many people now post photos online or buy ready-made food, whereas before everything was done at home.", "Slightly. The meaning stays the same, but the way we celebrate is more modern, for example with online greetings."] },
        { q: "Why do some people prefer to celebrate in a quiet way?", a: ["Big parties can be tiring and expensive. Some people simply enjoy a calm moment with a few close friends.", "It depends on personality. Introverted people feel more comfortable in small groups."] },
        { q: "Should governments spend money on public celebrations?", a: ["I think a reasonable amount is fine, because it supports culture and tourism. However, basic needs like health should come first.", "Yes, if the events are free and open to everyone. They create unity, which is hard to measure in money."] } ] },
    { t: "A skill to learn", sujet: "Describe a skill that you would like to learn.", pts: ["what the skill is", "why you want to learn it", "how you would learn it", "and explain how it would help you in the future."], k: "skill learn course practice teacher future career language computer improve",
      a: "I would like to describe a skill that I want to learn, which is computer programming. I am interested in it because technology is changing every sector, and I would like to create my own app one day. I would start with free online courses, and then practise with small projects, for example a simple website for a local business. If possible, I would also join a group of learners, because it is easier to stay motivated. In the future, this skill could help me find a better job, or even start my own company. It would also help me understand the digital world better.",
      q3: [
        { q: "What is the best way to learn a new skill?", a: ["Regular practice is the key. Also, it helps to have a teacher or a friend who gives you feedback.", "I think learning by doing is best. You make mistakes, but you remember the lesson much better."] },
        { q: "Do you think schools should teach practical skills as well as academic subjects?", a: ["Definitely. Subjects like cooking or basic finance prepare students for real life, which exams alone do not.", "Yes, a balance is needed. Academic knowledge matters, but practical skills help young people find work."] },
        { q: "Are older people able to learn new skills as quickly as young people?", a: ["They may be slower at first, but they have more patience and experience. So the result can be just as good.", "I think motivation matters more than age. A motivated adult can learn very fast."] },
        { q: "How is technology changing the way people learn?", a: ["It makes learning accessible everywhere. For example, you can follow a course from your phone at any time.", "There are more videos and apps now, so learners can choose their own speed. However, they need discipline."] } ] }
  ];

  /* ---------- donnees exposees pour la generation des voix ---------- */
  /* 22 déc. 2026 (Babacar : « on améliore ce qui a besoin d'être amélioré ») : 8 thèmes de partie 1 et 7 sujets de partie 2 en plus,
     pour qu'un élève qui s'entraîne souvent ne retombe pas toujours sur les mêmes questions. Contenus écrits par Diisoo. */
  P1.push(
    { t: "Your work or studies", k: "work job study student university office company course subject colleague", q: [
      { q: "Do you work or are you a student?", a: ["I am a student. I am in my second year of economics at the university in Thiès.", "I work. I am an accountant in a small transport company, and I have been there for three years."] },
      { q: "Why did you choose this job or subject?", a: ["I chose it because I like numbers, and I think economics helps you understand how a country develops.", "I chose this job because it is stable, and I can use what I learned at school every day."] },
      { q: "What is the most difficult part of it?", a: ["The most difficult part is the reading. We have many long texts, and some of them are in English.", "The hardest part is the end of the month, because everything must be ready at the same time."] },
      { q: "What would you like to do in the future?", a: ["I would like to work for an international organisation, maybe in agriculture or trade.", "In the future, I hope to open my own office and help small businesses with their accounts."] }] },
    { t: "Food and cooking", k: "food eat meal cook rice fish dish restaurant kitchen favourite", q: [
      { q: "What kind of food do you like?", a: ["I really like Senegalese food, especially thieboudienne, rice with fish and vegetables.", "I enjoy simple food, like grilled fish with salad. I also like trying dishes from other countries."] },
      { q: "Do you often cook at home?", a: ["Yes, I cook at weekends. During the week I am too busy, so my mother usually cooks.", "Not very often. I can cook a few simple meals, but I am not an expert."] },
      { q: "Do you prefer eating at home or in restaurants?", a: ["I prefer eating at home, because it is cheaper and healthier, and the whole family eats together.", "I like restaurants for special occasions, but most of the time I eat at home."] },
      { q: "Has the food people eat in your country changed?", a: ["Yes, young people eat more fast food now, like burgers and pizza, especially in big cities.", "A little. People still eat traditional dishes, but supermarkets now sell more imported products."] }] },
    { t: "Transport", k: "bus car taxi train walk travel road traffic transport journey", q: [
      { q: "How do you usually travel to work or school?", a: ["I usually take a bus. It takes about thirty minutes, and it is not expensive.", "I walk, because I live quite close. It is good exercise, and I don't waste time in traffic."] },
      { q: "Is public transport good in your city?", a: ["It is getting better. There are new buses now, but they are often full at peak times.", "Not really. There are not enough buses, so many people use shared taxis."] },
      { q: "Would you like to have a car?", a: ["Yes, I would, because it would save time. But petrol is expensive, so I am not sure.", "Not at the moment. A car is useful, but I think a motorbike is more practical in my town."] },
      { q: "How will transport change in the future?", a: ["I think there will be more electric vehicles and maybe more trains between cities.", "I hope there will be fewer traffic jams, because more people will work from home."] }] },
    { t: "Weather and seasons", k: "weather hot cold rain season sun dry wind summer climate", q: [
      { q: "What is the weather like in your country?", a: ["It is usually hot and sunny. We have a long dry season and a shorter rainy season in summer.", "It depends on the region. Near the coast it is cooler, but inland it can be very hot."] },
      { q: "What is your favourite season?", a: ["I prefer the dry season, especially December and January, because the mornings are cool.", "I like the rainy season, because everything becomes green, and farmers are happy."] },
      { q: "Does the weather change your mood?", a: ["Yes, a little. When it is very hot, I feel tired and I find it hard to concentrate.", "Not really. I think I am the same person in any weather."] },
      { q: "Have you noticed any changes in the weather over the years?", a: ["Yes, the rain seems less regular now. Some years it starts very late, which is difficult for farmers.", "I think the hot season is longer than when I was a child."] }] },
    { t: "Music", k: "music song singer listen radio dance concert instrument mbalax favourite", q: [
      { q: "What kind of music do you like?", a: ["I like mbalax and also some international pop music. It depends on my mood.", "I mostly listen to rap, because I like the words and the messages."] },
      { q: "When do you usually listen to music?", a: ["I listen to music on the bus and when I study. It helps me relax.", "Usually in the evening, when I finish work and want to rest."] },
      { q: "Can you play a musical instrument?", a: ["No, I can't, but I would love to learn the guitar one day.", "Yes, I can play the djembe a little. My uncle taught me when I was young."] },
      { q: "Is music important in your culture?", a: ["Yes, very. There is music at every wedding, baptism and family celebration.", "Absolutely. Griots have kept our history alive through songs for centuries."] }] },
    { t: "Friends", k: "friend friendship meet together time trust talk weekend people", q: [
      { q: "Do you have many friends?", a: ["Not many, but I have three or four very close friends I can trust.", "Yes, quite a lot, because I play football and I meet many people."] },
      { q: "How often do you see your friends?", a: ["I see them almost every weekend. We usually meet at someone's house and drink tea.", "Less than before, because we all work now. We talk on WhatsApp every day, though."] },
      { q: "What do you usually do together?", a: ["We talk, watch football matches and sometimes go to the beach.", "We often study together before exams, and we also cook together on Sundays."] },
      { q: "Is it easy to make new friends as an adult?", a: ["It is harder, because people are busy. But work and sport help you meet new people.", "I think it is easy if you are open and friendly."] }] },
    { t: "Shopping", k: "shop shopping market buy price money online clothes supermarket", q: [
      { q: "Do you enjoy shopping?", a: ["Yes, I enjoy going to the market, especially when I have time to compare prices.", "Not really. I only go shopping when I need something."] },
      { q: "Where do you usually buy your clothes?", a: ["Usually at the market, because there is a big choice and you can discuss the price.", "I often order clothes from a tailor, because I like traditional outfits."] },
      { q: "Do you ever shop online?", a: ["Sometimes, for electronics, but I prefer to see things before I buy them.", "Yes, more and more. It is convenient, and I can pay with my phone."] },
      { q: "Do you think people buy too many things nowadays?", a: ["Yes, I think so. Advertising makes people want new things all the time.", "Some people do, but most families in my country are careful with money."] }] },
    { t: "Technology and phones", k: "phone mobile internet app computer technology social media online screen", q: [
      { q: "How often do you use your mobile phone?", a: ["All the time, to be honest. I use it for messages, news, music and to pay for things.", "Quite often, but I try not to use it during meals with my family."] },
      { q: "What apps do you use the most?", a: ["I mostly use WhatsApp and a mobile money app.", "I use YouTube a lot, especially to learn new things."] },
      { q: "Could you live without the internet?", a: ["It would be very difficult, because I use it for my studies and to talk to my family abroad.", "For a few days, yes, but not for a long time."] },
      { q: "Do you think children use technology too much?", a: ["Yes, many children spend too long on screens and don't play outside enough.", "It depends on the parents. Technology can be useful if it is used for learning."] }] }
  );
  P2.push(
    { t: "A place you like to visit", sujet: "Describe a place you like to visit.", pts: ["where it is", "how often you go there", "what you do there", "and explain why you like it."], k: "place visit beach park city village relax quiet beautiful favourite",
      a: "I would like to talk about the beach at Popenguine, a small town on the coast, about an hour from Dakar. I go there two or three times a year, usually with friends or my cousins. When we arrive, we walk along the beach, swim when the sea is calm, and then eat grilled fish in a small restaurant. In the afternoon, we sometimes climb the hill to see the view. I like this place because it is much quieter than the city. There is less traffic and less noise, so I can really relax and forget my problems for a day.",
      q3: [
        { q: "Why do people like to visit natural places?", a: ["Because they need a break from the noise and stress of the city.", "Many people feel healthier and calmer in nature."] },
        { q: "Does tourism always help local communities?", a: ["Not always. It creates jobs, but sometimes the money goes to big companies instead of local people.", "It helps when local people own the hotels and restaurants."] },
        { q: "How can we protect beautiful places from too many visitors?", a: ["We could limit the number of visitors or ask them to pay a small fee for maintenance.", "Education is important, so that visitors don't leave rubbish."] },
        { q: "Will people travel more or less in the future?", a: ["Probably more, because transport is getting cheaper, but the environment may become a problem.", "Maybe less, if virtual visits become popular."] }] },
    { t: "A skill you learned", sujet: "Describe a useful skill you learned.", pts: ["what the skill is", "when and how you learned it", "who helped you", "and explain why it is useful."], k: "skill learn practise practice teach useful improve lesson",
      a: "A useful skill I learned is using a computer for office work. I learned it three years ago, when I finished secondary school. My cousin, who works in a bank, showed me how to use a word processor and spreadsheets. At first it was difficult, especially the formulas, but I practised every evening for two months. Now I can make tables, write letters and prepare simple budgets. This skill is very useful because almost every job needs it, and it helped me find a part-time job in a small company.",
      q3: [
        { q: "Is it better to learn skills at school or at work?", a: ["Both are important. School gives the basics, but you really improve when you use a skill at work.", "At work, because you learn by doing real tasks."] },
        { q: "Which skills will be most important in the future?", a: ["Digital skills, and also the ability to communicate in English.", "I think creativity and problem solving, because machines will do simple tasks."] },
        { q: "Why do some people give up when they learn something new?", a: ["Because they expect fast results and feel discouraged.", "Sometimes they don't have time or someone to support them."] },
        { q: "Should older people learn new technology?", a: ["Yes, it helps them stay in contact with their families and access services.", "Of course, but young people should be patient when they teach them."] }] },
    { t: "A celebration", sujet: "Describe a celebration you enjoyed.", pts: ["what the celebration was", "when and where it took place", "who was there", "and explain why you enjoyed it."], k: "celebration party wedding festival family music food dance enjoy",
      a: "I want to describe my cousin's wedding, which took place last April in Saint-Louis. Almost all our family was there, including relatives who live in France and Italy. The celebration lasted two days. On the first day there was a religious ceremony, and on the second day there was a big party with music, dancing and a lot of food. Women wore beautiful colourful dresses. I enjoyed it because I saw family members I had not seen for years, and the atmosphere was very joyful.",
      q3: [
        { q: "Why are celebrations important in society?", a: ["They bring people together and make relationships stronger.", "They help people keep their traditions alive."] },
        { q: "Do people spend too much money on weddings?", a: ["Yes, sometimes families go into debt for one day, which is not wise.", "It depends. For many people, it is a once-in-a-lifetime event."] },
        { q: "How are celebrations different today compared with the past?", a: ["Today people take many photos and share them online.", "They are bigger now, and people often hire professional organisers."] },
        { q: "Should national holidays be kept even if they cost the economy money?", a: ["Yes, because people need time to rest and to remember their history.", "Maybe fewer days, but the most important ones should stay."] }] },
    { t: "A difficult decision", sujet: "Describe a difficult decision you made.", pts: ["what the decision was", "when you made it", "what you had to consider", "and explain how you feel about it now."], k: "decision choose choice difficult option consider future result feel",
      a: "One difficult decision I made was to leave my job in a shop to go back to studying. It happened two years ago. I had to think carefully, because the job gave me a regular salary and my family needed money. On the other hand, I knew that without a diploma I could not get a better position. I discussed it with my parents and my older brother, and finally I decided to study again while working part-time. Now I feel it was the right choice, because I am almost finished, and I already have a job offer.",
      q3: [
        { q: "Should young people make important decisions alone?", a: ["They should listen to advice, but the final decision should be theirs.", "In my culture, families are usually involved, and I think that is helpful."] },
        { q: "Why do some people find it hard to make decisions?", a: ["They are afraid of making mistakes.", "Sometimes they have too many options and too much information."] },
        { q: "Is it better to decide quickly or take a long time?", a: ["It depends on the situation. Small decisions can be quick, but big ones need time.", "Taking too long can also be a problem, because opportunities disappear."] },
        { q: "Who should decide what children study: parents or children?", a: ["Children should choose, but parents can guide them.", "Parents often know more about the job market, so their opinion matters."] }] },
    { t: "A book or film", sujet: "Describe a book or film that you enjoyed.", pts: ["what it was", "what it was about", "when you read or watched it", "and explain why you enjoyed it."], k: "book film story character read watch enjoy interesting message",
      a: "I would like to talk about a film called Atlantics, which I watched last year with my sister. It is a Senegalese film set in Dakar. It tells the story of young workers who are not paid, so they decide to leave the country by sea, and of a young woman who loves one of them. The film mixes a love story with a ghost story. I enjoyed it because it shows real problems that young people face in my country, and the images of the ocean are very beautiful.",
      q3: [
        { q: "Do people read less than in the past?", a: ["Maybe they read fewer books, but they read a lot on their phones.", "Yes, I think videos have replaced reading for many young people."] },
        { q: "Can films teach us something important?", a: ["Yes, films can show us other cultures and make us think about social problems.", "Some films can, but most are just entertainment."] },
        { q: "Should schools teach children to love reading?", a: ["Definitely. Reading improves vocabulary and imagination.", "Yes, but they should let children choose books they enjoy."] },
        { q: "Why are local films important for a country?", a: ["They tell our own stories in our own languages.", "They create jobs and show the country to the world."] }] },
    { t: "Someone you admire", sujet: "Describe someone you admire.", pts: ["who this person is", "how you know about them", "what they have done", "and explain why you admire them."], k: "admire person respect hard work example inspire achieve success",
      a: "Someone I admire is my grandmother. She lives in a village near Kaolack. She never went to school, but she raised seven children and made sure all of them finished their studies. She sold vegetables at the market every day for more than thirty years. Today, even though she is old, she still gives advice to everyone in the village. I admire her because she is strong, generous and very patient. She taught me that hard work and honesty are more important than money.",
      q3: [
        { q: "Why do young people often admire famous people?", a: ["Because they see them on social media and think their life is perfect.", "Famous people seem successful, so young people want to be like them."] },
        { q: "Are celebrities good role models?", a: ["Some are, especially those who help their community.", "Not always, because their lifestyle is far from normal life."] },
        { q: "What qualities make a good leader?", a: ["Honesty, the ability to listen, and courage to make difficult decisions.", "A good leader thinks about others before himself."] },
        { q: "Should ordinary people who help others receive more recognition?", a: ["Yes, teachers and nurses deserve much more recognition.", "Yes, it would encourage others to help too."] }] },
    { t: "A time you helped someone", sujet: "Describe a time when you helped someone.", pts: ["who you helped", "what the situation was", "what you did", "and explain how you felt."], k: "help helped someone situation problem support kind grateful",
      a: "I want to describe a time when I helped an old man in the street. It was during the rainy season, last August. He was trying to cross a big road full of water, carrying heavy bags from the market. I saw that he was tired, so I offered to carry his bags and walked with him to his house, which was about ten minutes away. On the way, he told me about his life and his grandchildren. When we arrived, he thanked me many times and gave me his blessing. I felt really happy, because a small action made a big difference for him.",
      q3: [
        { q: "Are people less helpful than they used to be?", a: ["In big cities, maybe, because people are always in a hurry.", "I don't think so. People still help, but in different ways, for example online."] },
        { q: "Should children be taught to help others at school?", a: ["Yes, schools could organise community projects.", "Yes, because good habits start when you are young."] },
        { q: "Why do some people volunteer their time?", a: ["They want to give something back to their community.", "Volunteering also helps them learn skills and meet people."] },
        { q: "Can helping others make us happier?", a: ["Yes, studies show that helping others improves our mood.", "Definitely. You feel useful and connected to other people."] }] }
  );
  var VOIX = [];
  for (var kx in EXA) if (Object.prototype.hasOwnProperty.call(EXA, kx)) VOIX.push(EXA[kx]);
  P1.forEach(function (t) { t.q.forEach(function (x) { VOIX.push(x.q); }); });
  VOIX.push(EXA_CLOTURE);
  P2.forEach(function (c) { c.q3.forEach(function (x) { VOIX.push(x.q); }); });
  try { window.__ieSpeakData = { voix: VOIX, nbP1: P1.length, nbP2: P2.length }; } catch (e) {}
  if (typeof document === "undefined") return;
  if (/[?&]speaking=0/.test(location.search)) return;

  /* ---------- utilitaires ---------- */
  function melange(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function motsDe(s) { return String(s || "").toLowerCase().match(/[a-z']+/g) || []; }
  function SRctor() { return window.SpeechRecognition || window.webkitSpeechRecognition; }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }

  var CIBLE = { 1: 25, 2: 110, 3: 45 };
  var FILLERS = /\b(um+|uh+|er+|erm|hmm+|euh+)\b/gi;
  var LIENS = /\b(because|and|but|so|then|also|however|although|while|whereas|for example|for instance|besides|in addition|on the other hand|first|after that|actually|honestly|especially|that is why)\b/gi;
  var COMPLEXE = /\b(which|who|where|although|if|when|while|whereas|would|could|might|used to|have been|has been|had been|going to|as well as|not only|even though|since)\b/gi;

  /* ---------- analyse d'une reponse ---------- */
  function analyser(texte, st) {
    var t = String(texte || "").trim(), m = motsDe(t), n = m.length, part = st.part;
    var r = { n: n, wpm: null, crit: [], pert: null, corr: [], conseils: [], court: n < Math.round(CIBLE[part] * 0.5) };
    var cible = CIBLE[part];
    if (st.duree && st.duree >= 4 && n >= 5) r.wpm = Math.round(n / (st.duree / 60));
    var fill = (t.match(FILLERS) || []).length, liens = (t.match(LIENS) || []).length;
    var distinct = {}; m.forEach(function (w) { distinct[w] = 1; });
    var ttr = n ? Object.keys(distinct).length / n : 0;
    var longs = m.filter(function (w) { return w.length >= 7; }).length / (n || 1);
    var cx = (t.match(COMPLEXE) || []).length;
    var passe = /\b(was|were|did|went|had|visited|helped|started|bought|learned|learnt|played|lived|worked|studied|asked|told|gave)\b/i.test(t);
    var futur = /\b(will|going to|would like|would)\b/i.test(t);
    var parfait = /\b(have|has) (been|had|done|made|lived|worked|visited|seen|learned)\b/i.test(t);
    var temps = (passe ? 1 : 0) + (futur ? 1 : 0) + (parfait ? 1 : 0);
    var a = {}; try { if (window.DiisooOral) a = window.DiisooOral.analyser(t, st.q, { libre: true, duree: st.duree || 0 }) || {}; } catch (e) {}
    r.corr = a.corrections || [];

    /* 1. Fluidite et coherence */
    var f = 2, fm = [];
    if (n < cible * 0.5) { f = 0; fm.push("Réponse trop courte : vise environ " + cible + " mots (" + (part === 2 ? "1 à 2 minutes" : part === 1 ? "2 à 3 phrases" : "4 à 5 phrases") + ").") ; }
    else if (n < cible * 0.8) { f = 1; fm.push("Développe un peu plus (raison, exemple) : " + n + " mots, vise " + cible + ".") ; }
    if (fill >= 3 && n > 0 && fill / n > 0.04) { f = Math.min(f, 1); fm.push("Beaucoup d'hésitations (« um, uh ») : fais une courte pause en silence à la place."); }
    if (n >= 30 && liens < 2) { f = Math.min(f, 1); fm.push("Relie tes idées avec because, but, for example, however."); }
    if (r.wpm !== null) { if (r.wpm < 70) { f = Math.min(f, 1); fm.push("Débit lent (" + r.wpm + " mots/min) : un bon rythme est de 100 à 150."); } else if (r.wpm > 190) { f = Math.min(f, 1); fm.push("Débit très rapide (" + r.wpm + " mots/min) : ralentis pour rester clair."); } }
    if (!fm.length) fm.push("Bon rythme et idées bien reliées.");
    r.crit.push({ n: "Fluidité et cohérence", v: f, m: fm.join(" ") });

    /* 2. Vocabulaire */
    var v = 2, vm = [];
    if (n < 15) { v = 0; vm.push("Trop court pour juger ton vocabulaire."); }
    else {
      if (n >= 30 && ttr < 0.5) { v = 1; vm.push("Tu répètes souvent les mêmes mots : cherche des synonymes (good → excellent, useful, helpful)."); }
      if (n >= 30 && longs < 0.12) { v = Math.min(v, 1); vm.push("Ajoute quelques mots plus précis (for example : comfortable, important, opportunity)."); }
      if (!vm.length) vm.push("Vocabulaire varié pour ce niveau.");
    }
    r.crit.push({ n: "Vocabulaire", v: v, m: vm.join(" ") });

    /* 3. Grammaire */
    var g = 2, gm = [];
    if (n < 15) { g = 0; gm.push("Trop court pour juger ta grammaire."); }
    else {
      if (r.corr.length) { g = r.corr.length >= 2 ? 0 : 1; gm.push("Erreur fréquente repérée (voir corrections)."); }
      if (n >= 40 && temps < 2) { g = Math.min(g, 1); gm.push("Utilise plusieurs temps (passé, futur, would) pour montrer ta maîtrise."); }
      if (n >= 40 && cx < 2) { g = Math.min(g, 1); gm.push("Essaie des phrases plus longues avec which, when, although, if."); }
      if (!gm.length) gm.push("Structures correctes et variées.");
    }
    r.crit.push({ n: "Grammaire", v: g, m: gm.join(" ") });

    /* 4. Prononciation (estimee par la reconnaissance vocale) */
    var p = null, pm;
    if (st.conf && st.conf.length) {
      var c = st.conf.reduce(function (x, y) { return x + y; }, 0) / st.conf.length;
      if (c >= 0.85) { p = 2; pm = "Tu es bien compris(e) par la reconnaissance vocale (" + Math.round(c * 100) + " %)."; }
      else if (c >= 0.7) { p = 1; pm = "Compréhension moyenne (" + Math.round(c * 100) + " %) : articule les fins de mots et ralentis un peu."; }
      else { p = 0; pm = "Plusieurs mots n'ont pas été compris (" + Math.round(c * 100) + " %) : écoute le modèle, puis répète lentement."; }
    } else pm = "Non mesurable ici : parle avec le micro pour obtenir cette estimation.";
    r.crit.push({ n: "Prononciation (estimée)", v: p, m: pm });

    /* Pertinence */
    var kw = motsDe(st.k + " " + st.q).filter(function (w) { return w.length > 3; });
    var ok = 0, vus = {}; m.forEach(function (w) { if (kw.indexOf(w) >= 0 && !vus[w]) { vus[w] = 1; ok++; } });
    var directe = !/^(do|does|did|are|is|can|have|has|would|will|could)\b/i.test(st.q) || /\b(yes|no|sometimes|usually|never|always|depends|not really|of course|probably|definitely)\b/i.test(t);
    var pert = n >= 8 && (ok >= 2 || (ok >= 1 && n < 30));
    r.pert = { ok: pert && directe, m: !pert ? "Ta réponse ne reprend pas assez les mots du sujet : réponds précisément à la question posée." : !directe ? "Commence par une réponse directe (Yes, I do. / No, not really. / It depends.), puis explique." : "Ta réponse répond bien à la question." };
    return r;
  }

  function niv(v) { return v === null ? ["–", "#A69C86"] : v === 2 ? ["✔ solide", "#5FC98F"] : v === 1 ? ["◐ à renforcer", "#E8B33F"] : ["✖ à travailler", "#E66B5B"]; }

  /* ---------- module ---------- */
  function demarrer() {
    var I = window.DiisooIelts;
    if (!I || !I.ui || !I.entrainement) return false;
    if (I.speaking) return true;
    var U = I.ui, el = U.el, esc = U.esc, bouton = U.bouton;
    var S = null, rec = null, tmr = null;

    function arreter() {
      if (tmr) { clearInterval(tmr); tmr = null; }
      if (rec) { try { rec.actif = false; rec.r.stop(); } catch (e) {} rec = null; }
      try { window.Diisoo.voix.arreter(); } catch (e) {}
    }
    function dire(txt) { try { window.Diisoo.voix.debloquer(); return Promise.resolve(window.Diisoo.voix.jouer(txt, "en", {})).catch(function () {}); } catch (e) { return Promise.resolve(); } }

    function menu() {
      arreter(); U.vider(); U.entete("Speaking officiel", function () { if (I.__oralOrig) hub(I.__oralOrig); else U.accueil(); });
      var w = U.racine();
      w.appendChild(el("p", "", "Bienvenue ! Le vrai test oral dure 11 à 14 minutes avec un examinateur. Il a 3 parties :"));
      w.appendChild(el("div", "ie-ctx", "<b>1️⃣ Parle de toi</b> : des questions simples sur ta vie<br><b>2️⃣ Un sujet à développer</b> : 1 minute pour préparer, puis 1 à 2 minutes pour parler<br><b>3️⃣ Discussion</b> : on échange sur des idées plus générales"));
      w.appendChild(bouton("ie-p", '<div class="ie-n">🌱 Entraînement</div><div class="ie-s" style="color:#fff;opacity:.92">Retour et réponses types après chaque réponse</div>', function () { lancer("entrainement", [1, 2, 3]); }));
      w.appendChild(bouton("ie-p", '<div class="ie-n">🏁 Examen blanc complet</div><div class="ie-s" style="color:#fff;opacity:.92">Les 3 parties à la suite, retour à la fin comme au vrai test</div>', function () { lancer("examen", [1, 2, 3]); }));
      w.appendChild(bouton("", '<div class="ie-n">1️⃣ Partie 1 seulement</div><div class="ie-s">3 thèmes, 12 questions</div>', function () { lancer("entrainement", [1]); }));
      w.appendChild(bouton("", '<div class="ie-n">2️⃣3️⃣ Parties 2 et 3 seulement</div><div class="ie-s">Sujet, préparation, parole, discussion</div>', function () { lancer("entrainement", [2, 3]); }));
      w.appendChild(el("div", "ie-warn", "Diisoo estime ton niveau sur les 4 critères officiels (fluidité, vocabulaire, grammaire, prononciation). Ce n'est pas une note IELTS."));
      w.appendChild(el("div", "ie-note", "Utilise Chrome avec le micro pour la prononciation. Sans micro, tu peux écrire tes réponses. Contenus créés par Diisoo : ce ne sont pas des sujets officiels."));
    }

    function lancer(mode, parts) {
      var etapes = [];
      var th = melange(P1).slice(0, 3), carte = melange(P2)[0];
      if (parts.indexOf(1) >= 0) {
        etapes.push({ type: "dire", txt: EXA.accueil });
        etapes.push({ type: "q", part: 1, q: EXA.nom, libre: true, k: "name", modeles: ["My full name is Amadou Ndiaye. You can call me Amadou."] });
        etapes.push({ type: "dire", txt: EXA.d1 });
        th.forEach(function (t) { t.q.forEach(function (x, i) { etapes.push({ type: "q", part: 1, q: x.q, k: t.k, theme: t.t, modeles: x.a, intro: i === 0 ? t.t : null }); }); });
      }
      if (parts.indexOf(2) >= 0) {
        if (parts.indexOf(1) >= 0) etapes.push({ type: "dire", txt: EXA.t2 });
        etapes.push({ type: "dire", txt: EXA.d2 });
        etapes.push({ type: "carte", c: carte });
        etapes.push({ type: "q", part: 2, q: EXA_CLOTURE, k: carte.k, theme: carte.t, court: true, modeles: ["Yes, I did, because it reminded me of good memories. It was not easy to find the right words, but I enjoyed it."] });
      }
      if (parts.indexOf(3) >= 0) {
        var c3 = parts.indexOf(2) >= 0 ? carte : melange(P2)[0];
        etapes.push({ type: "dire", txt: EXA.d3 });
        c3.q3.forEach(function (x) { etapes.push({ type: "q", part: 3, q: x.q, k: c3.k, theme: c3.t, modeles: x.a }); });
      }
      etapes.push({ type: "dire", txt: EXA.fin, fin: true });
      S = { mode: mode, e: etapes, i: 0, rep: [] };
      etape();
    }

    function entetePart(titre, sous) {
      var tete = el("div", "ie-top", ""); tete.appendChild(el("h2", "", titre));
      var x = el("button", "ie-x", "← Retour"); x.onclick = function () { if (confirm("Revenir au menu ? Ton test en cours sera perdu.")) menu(); }; tete.appendChild(x);
      var w = U.racine(); w.appendChild(tete);
      w.appendChild(el("div", "ie-bar", "<i style='width:" + Math.round(S.i / S.e.length * 100) + "%'></i>"));
      if (sous) w.appendChild(el("div", "ie-note", sous));
      return w;
    }

    function etape() {
      arreter(); U.vider();
      var e = S.e[S.i];
      if (!e) return bilan();
      if (e.type === "dire") return ecranDire(e);
      if (e.type === "carte") return ecranCarte(e);
      return ecranQuestion(e);
    }
    function suite() { S.i++; etape(); }

    function ecranDire(e) {
      var w = entetePart("Examinateur", null);
      w.appendChild(el("div", "ie-ctx", "<b>🎙️ Examiner</b><br>" + esc(e.txt)));
      var b = bouton("", "🔊 Réécouter", function () { dire(e.txt); }); w.appendChild(b);
      w.appendChild(bouton("ie-p", e.fin ? "Voir mon bilan" : "Continuer", suite));
      dire(e.txt);
    }

    function ecranCarte(e) {
      var c = e.c, w = entetePart("Partie 2 · Sujet", "Tu as 1 minute pour préparer. Tu peux écrire des notes.");
      var carte = el("div", "", "<b style='font-size:17px'>" + esc(c.sujet) + "</b><br><span class='ie-s'>You should say:</span><ul style='margin:6px 0 0 20px;padding:0;list-style:disc'>" + c.pts.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>");
      carte.style.cssText = "border:2px solid #3FAE74;background:#10251A;border-radius:16px;padding:14px"; w.appendChild(carte);
      var cd = el("div", "", "1:00"); cd.style.cssText = "font-size:40px;font-weight:900;text-align:center;color:#E8B33F"; w.appendChild(cd);
      var notes = el("textarea", "", ""); notes.rows = 4; notes.placeholder = "Tes notes (mots-clés seulement)";
      notes.style.cssText = "width:100%;box-sizing:border-box;border-radius:14px;border:1px solid #1E2740;background:#141A2B;color:#F6F1E7;padding:12px;font:inherit;font-size:16px"; w.appendChild(notes);
      var restant = 60;
      function parler() { arreter(); S.notes = notes.value; ecranParole(e); }
      w.appendChild(bouton("ie-p", "Je suis prêt(e), commencer à parler", parler));
      tmr = setInterval(function () { restant--; cd.textContent = mmss(restant); if (restant <= 0) { clearInterval(tmr); tmr = null; parler(); } }, 1000);
    }

    function ecranParole(e) {
      U.vider(); var c = e.c, w = entetePart("Partie 2 · À toi de parler", "Parle 1 à 2 minutes. Ne t'arrête pas : si tu manques d'idées, reprends les 4 points de la carte.");
      w.appendChild(el("div", "ie-ctx", "<b>" + esc(c.sujet) + "</b>"));
      var cd = el("div", "", "0:00"); cd.style.cssText = "font-size:40px;font-weight:900;text-align:center;color:#5FC98F"; w.appendChild(cd);
      var ta = zoneReponse(w, true);
      var t0 = Date.now(), fini = false;
      function terminer() { if (fini) return; fini = true; var d = (Date.now() - t0) / 1000, conf = recConf(); arreter(); valider({ q: c.sujet, part: 2, k: c.k, theme: c.t, modeles: [c.a], carte: true }, ta.value, d, conf); }
      tmr = setInterval(function () { var s = (Date.now() - t0) / 1000; cd.textContent = mmss(s); if (s >= 120) terminer(); }, 500);
      w.appendChild(bouton("ie-p", "J'ai terminé", terminer));
      dire(EXA.go2).then(function () { if (!fini) demarrerMic(ta, true); });
    }

    function recConf() { return rec && rec.conf ? rec.conf.slice() : []; }

    /* micro : reconnaissance vocale, continue pour les longues reponses */
    function demarrerMic(ta, continu, btn) {
      var SR = SRctor(); if (!SR) return false;
      var o = { actif: true, conf: [], base: ta.value ? ta.value + " " : "", r: null };
      function lancerR() {
        var r = new SR(); r.lang = "en-US"; r.interimResults = true; r.continuous = !!continu; o.r = r;
        r.onresult = function (ev) {
          var t = "";
          for (var i = 0; i < ev.results.length; i++) { t += ev.results[i][0].transcript; if (ev.results[i].isFinal && ev.results[i][0].confidence > 0) o.conf.push(ev.results[i][0].confidence); }
          ta.value = (o.base + t).trim(); ta.dispatchEvent(new Event("input"));
        };
        r.onend = function () { if (o.actif && continu) { o.base = ta.value ? ta.value + " " : ""; try { lancerR(); } catch (e) {} } else { o.actif = false; if (btn) btn.innerHTML = "🎤 Parler"; } };
        r.onerror = function (ev) { if (ev && (ev.error === "not-allowed" || ev.error === "service-not-allowed")) { o.actif = false; } };
        r.start();
      }
      try { lancerR(); rec = o; if (btn) btn.innerHTML = "⏹ Arrêter"; return true; } catch (e) { return false; }
    }

    function zoneReponse(w, continu, onInput) {
      var SOC = /musical_ly|TikTok|Bytedance|Instagram|FBAN|FBAV|Snapchat/i.test(navigator.userAgent || "");
      if (SOC) { var hint = document.createElement("div"); hint.textContent = "🎤 Pour parler avec le micro, ouvre Diisoo dans Chrome. Ici, réponds en écrivant."; hint.style.cssText = "font-size:13px;line-height:1.35;color:#F5B942;margin:0 0 8px"; w.appendChild(hint); }
      var ta = el("textarea", "", ""); ta.rows = continu ? 6 : 4; ta.placeholder = (SRctor() && !SOC) ? "Parle avec le micro : ton texte s'affiche ici (tu peux le corriger)." : "Réponds en anglais (le micro n'est pas disponible sur cet appareil).";
      ta.style.cssText = "width:100%;box-sizing:border-box;border-radius:14px;border:1px solid #1E2740;background:#141A2B;color:#F6F1E7;padding:12px;font:inherit;font-size:16px";
      if (onInput) ta.addEventListener("input", onInput);
      w.appendChild(ta); return ta;
    }

    function ecranQuestion(e) {
      var titres = { 1: "Partie 1 · Questions sur toi", 2: "Partie 2 · Question de clôture", 3: "Partie 3 · Discussion" };
      var w = entetePart(titres[e.part], e.intro ? "Thème : " + e.intro : null);
      w.appendChild(el("div", "ie-ctx", "<b>🎙️ Examiner</b><br>" + esc(e.q)));
      w.appendChild(bouton("", "🔊 Réécouter la question", function () { dire(e.q); }));
      var go = bouton("ie-p", "Valider ma réponse", function () { valider(e, ta.value, (Date.now() - t0) / 1000, recConf()); });
      go.disabled = true;
      var ta = zoneReponse(w, e.part === 3, function () { go.disabled = !ta.value.trim(); });
      var t0 = Date.now();
      var SR = SRctor();
      if (SR) {
        var mic = bouton("", "🎤 Parler", function () {
          if (rec) { try { rec.actif = false; rec.r.stop(); } catch (er) {} mic.innerHTML = "🎤 Parler"; return; }
          t0 = Date.now(); demarrerMic(ta, e.part !== 1, mic);
        });
        w.insertBefore(mic, ta);
      }
      w.appendChild(go);
      if (S.mode === "examen") w.appendChild(el("div", "ie-note", "Examen blanc : tu verras le détail à la fin."));
      dire(e.q).then(function () { t0 = Date.now(); });
    }

    function valider(e, texte, duree, conf) {
      arreter();
      texte = String(texte || "").trim();
      var a = analyser(texte, { q: e.q, part: e.libre ? 1 : e.part, k: e.k, duree: duree, conf: conf });
      if (e.libre || e.court) a.crit = a.crit.map(function (x) { return x; });
      var r = { e: e, texte: texte, a: a, duree: duree };
      if (!e.libre && !e.court) S.rep.push(r);
      if (S.mode === "examen") { suite(); return; }
      retour(r);
    }

    function retour(r) {
      U.vider(); var e = r.e, a = r.a;
      var w = entetePart("Ton retour", null);
      if (!(e.libre || e.court)) w.appendChild(el("div", "ie-ctx", a.pert.ok && a.n >= 15 ? "<b>👏 Bien joué !</b> Voici comment l'améliorer encore." : "<b>💪 Bon début !</b> Voici comment aller plus loin."));
      w.appendChild(el("div", "ie-ctx", esc(r.texte || "(aucune réponse)")));
      if (e.libre || e.court) { w.appendChild(el("div", "ie-note", "Cette question sert d'introduction, elle n'est pas notée.")); }
      else {
        var cadre = el("div", "", ""); cadre.style.cssText = "border:1px solid #1E2740;background:#141A2B;border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:8px";
        cadre.appendChild(el("div", "ie-row", "<span>Réponse à la question</span><span class='" + (a.pert.ok ? "ie-ok" : "ie-ko") + "'>" + (a.pert.ok ? "✔ pertinente" : "à préciser") + "</span>"));
        cadre.appendChild(el("div", "ie-s", esc(a.pert.m)));
        a.crit.forEach(function (c) { var l = niv(c.v); cadre.appendChild(el("div", "ie-row", "<span>" + esc(c.n) + "</span><span style='color:" + l[1] + ";font-weight:700'>" + l[0] + "</span>")); cadre.appendChild(el("div", "ie-s", esc(c.m))); });
        w.appendChild(cadre);
        a.corr.forEach(function (c) { w.appendChild(el("div", "ie-ctx", "<b>" + esc(c.avant) + "</b> → <b>" + esc(c.apres) + "</b><br>" + esc(c.note || ""))); });
      }
      var struct = e.part === 1 ? "Réponse directe, puis une raison, puis un court exemple (2 à 3 phrases)." : e.part === 2 ? "Présente le sujet, développe les 4 points de la carte, termine par ton ressenti." : "Donne ton opinion, justifie-la, ajoute un exemple, puis nuance (« on the other hand »).";
      w.appendChild(el("div", "ie-note", "<b>Structure conseillée</b> : " + esc(struct)));
      (e.modeles || []).forEach(function (m, i) {
        var d = el("div", "ie-ctx", "<b>Façon " + (i + 1) + " de répondre</b><br>" + esc(m)); w.appendChild(d);
        w.appendChild(bouton("", "🔊 Écouter la façon " + (i + 1), function () { dire(m); }));
      });
      w.appendChild(bouton("ie-p", "Continuer", suite));
    }

    function bilan() {
      arreter(); U.vider(); U.entete("Bilan Speaking", menu);
      var w = U.racine();
      var rep = S.rep;
      if (!rep.length) { w.appendChild(el("p", "", "Aucune réponse enregistrée.")); w.appendChild(bouton("ie-p", "Recommencer", menu)); return; }
      var noms = ["Fluidité et cohérence", "Vocabulaire", "Grammaire", "Prononciation (estimée)"], moy = [];
      noms.forEach(function (nm, i) {
        var vals = rep.map(function (r) { return r.a.crit[i].v; }).filter(function (v) { return v !== null; });
        moy.push(vals.length ? vals.reduce(function (x, y) { return x + y; }, 0) / vals.length : null);
      });
      var pert = rep.filter(function (r) { return r.a.pert.ok; }).length;
      var tot = rep.reduce(function (x, r) { return x + r.a.n; }, 0);
      var c = el("div", "", '<div class="ie-s">Réponses pertinentes</div><div style="font-size:34px;font-weight:900;color:#5FC98F">' + pert + " / " + rep.length + '</div><div class="ie-s">' + tot + " mots prononcés au total</div>");
      c.style.cssText = "border:1px solid #3FAE74;background:#10251A;border-radius:16px;padding:12px 14px;text-align:center"; w.appendChild(c);
      w.appendChild(el("h2", "", "Les 4 critères officiels"));
      var astuces = [
        "Allonge tes réponses avec « because » et « for example », et fais des pauses silencieuses plutôt que « um ».",
        "Apprends 5 mots précis par thème et évite de répéter « good », « nice », « very ».",
        "Mélange passé, présent et futur, et ajoute une phrase avec « which », « although » ou « if ».",
        "Écoute les réponses types, répète-les lentement et articule la fin des mots."
      ];
      noms.forEach(function (nm, i) {
        var m = moy[i], l = m === null ? niv(null) : niv(m >= 1.5 ? 2 : m >= 0.7 ? 1 : 0);
        var b = el("div", "", ""); b.style.cssText = "border:1px solid #1E2740;background:#141A2B;border-radius:14px;padding:10px 12px";
        b.appendChild(el("div", "ie-row", "<span><b>" + esc(nm) + "</b></span><span style='color:" + l[1] + ";font-weight:700'>" + l[0] + "</span>"));
        if (m === null || m < 1.5) b.appendChild(el("div", "ie-s", esc(m === null ? "Utilise le micro pour mesurer ce critère." : astuces[i])));
        w.appendChild(b);
      });
      w.appendChild(el("h2", "", "Tes réponses"));
      rep.forEach(function (r, i) {
        var d = el("div", "ie-ctx", "<b>P" + r.e.part + " · " + esc(r.e.q) + "</b><br>" + r.a.n + " mots" + (r.a.wpm ? ", " + r.a.wpm + " mots/min" : "") + " · " + (r.a.pert.ok ? "✔ pertinente" : "à préciser") + (r.a.corr.length ? "<br>" + r.a.corr.map(function (x) { return esc(x.avant) + " → <b>" + esc(x.apres) + "</b>"; }).join(" · ") : ""));
        w.appendChild(d);
        if ((r.e.modeles || []).length && S.mode === "examen") w.appendChild(bouton("", "🔊 Réponse type", function () { dire(r.e.modeles[0]); }));
      });
      w.appendChild(el("div", "ie-warn", "Estimation d'entraînement sur les 4 critères officiels. Diisoo ne donne pas de note IELTS (band)."));
      w.appendChild(bouton("ie-p", "Refaire un test", menu));
    }

    I.speaking = menu;
    ajouterCarte();
    return true;
  }

  /* Regroupement : la carte "Oral (Speaking)" ouvre un petit menu avec 2 choix. L'ancien oral reste intact (1er choix). */
  function hub(orig) {
    var I = window.DiisooIelts, U = I.ui, el = U.el, bouton = U.bouton;
    I.__oralOrig = orig; U.vider(); U.entete("Oral (Speaking)", U.accueil);
    var w = U.racine();
    w.appendChild(el("p", "", "Choisis comment tu veux t'entraîner à parler. Tu peux changer quand tu veux 😊"));
    w.appendChild(bouton("ie-p", '<div class="ie-n">🎓 Speaking officiel · 3 parties</div><div class="ie-s" style="color:#fff;opacity:.92">Comme au vrai test : questions sur toi, un sujet à développer, une discussion. Avec retour sur tes réponses.</div>', function () { I.speaking(); }));
    w.appendChild(bouton("", '<div class="ie-n">🎤 Entraînement oral</div><div class="ie-s">Le format habituel de Diisoo, simple et rapide</div>', function () { orig.__bypass = true; orig.click(); orig.__bypass = false; }));
    w.appendChild(el("div", "ie-note", "Diisoo estime ton niveau, il ne donne pas de note IELTS officielle."));
  }
  function ajouterCarte() {
    try {
      new MutationObserver(function () {
        var I = window.DiisooIelts; if (!I || !I.speaking) return;
        var btns = document.querySelectorAll("button");
        for (var i = 0; i < btns.length; i++) {
          var b = btns[i];
          if (b.__spk || !/Oral \(Speaking\)/.test(b.textContent)) continue;
          b.__spk = true;
          (function (orig) {
            orig.addEventListener("click", function (ev) { if (orig.__bypass) return; ev.stopImmediatePropagation(); ev.preventDefault(); hub(orig); }, true);
          })(b);
        }
      }).observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
  }

  if (!demarrer()) { var n = 0, t = setInterval(function () { if (demarrer() || ++n > 60) clearInterval(t); }, 250); }
})();
