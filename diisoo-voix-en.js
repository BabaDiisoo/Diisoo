/* diisoo-voix-en.js : voix anglaise pré-enregistrée (gratuite), lue avant OpenAI et avant la voix du téléphone.
 * Les phrases sont rangées dans audio-en/ (index.json + 2 gros paquets pNNN.mp3, lus par tranches). Une phrase absente repasse par l'ancien chemin
 * et est signalée (événement « [diisoo-voix-en] absente ») pour être ajoutée au lot suivant. Interrupteur : ?voixen=0
 * v6 : phrases ajoutées dans un paquet audio-en/m001.mp3 (lu par tranches Range) (index-m.json : {"texte": [début, longueur]}). */
(function () {
  "use strict";
  if (window.__voixEnOK) return; window.__voixEnOK = true;
  try { if (new URLSearchParams(location.search).get("voixen") === "0") return; } catch (e) {}
  /* v7 iPhone : le moteur Web Audio est coupe par l'interrupteur de sonnerie et reste souvent « suspendu » hors d'un geste.
   * Sur iOS on lit donc la phrase avec un element <audio> unique, debloque au premier toucher (il ignore l'interrupteur). */
  var UA = navigator.userAgent || "";
  var IOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var AEL = null, AOK = false, AURL = null;
  var SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=";
  function elementAudio() {
    if (AEL) return AEL;
    try { AEL = new Audio(); AEL.preload = "auto"; AEL.setAttribute("playsinline", ""); } catch (e) { AEL = null; }
    return AEL;
  }
  function debloquerAudio() {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== "playback") navigator.audioSession.type = "playback";
      var a = elementAudio(); if (!a || AOK) return;
      a.src = SILENCE; var p = a.play(); if (p && p.then) p.then(function () { AOK = true; }, function () {}); else AOK = true;
    } catch (e) {}
  }
  if (IOS) ["touchstart", "touchend", "pointerdown", "click"].forEach(function (ev) { document.addEventListener(ev, debloquerAudio, { capture: true, passive: true }); });
  function lireHtml(seg, mon) {
    return new Promise(function (fin) {
      var a = elementAudio(); if (!a) return fin(null);
      var fait = false, garde = null;
      function clore(v) { if (fait) return; fait = true; clearTimeout(garde); a.onended = a.onerror = null; try { if (AURL) URL.revokeObjectURL(AURL); } catch (x) {} AURL = null; fin(v); }
      try {
        try { a.pause(); } catch (x) {}
        if (AURL) { try { URL.revokeObjectURL(AURL); } catch (x) {} }
        AURL = URL.createObjectURL(new Blob([seg], { type: "audio/mpeg" })); a.src = AURL;
        a.onended = function () { clore(mon === JETON); };
        a.onerror = function () { clore(null); };
        garde = setTimeout(function () { clore(mon === JETON); }, 120000);
        var p = a.play(); if (p && p.catch) p.catch(function () { clore(null); });
      } catch (x) { clore(null); }
    });
  }
  var CACHE = "diisoo-audio-en", IDX = null, IDXP = null, FEM = null, FEMP = null, MAN = null, MANP = null, CTX = null, SRC = null, JETON = 0, tentes = 0;

  function norm(t) { return String(t).replace(/\s+/g, " ").trim().toLowerCase(); }
  function cle(t) {  /* cyrb53, identique à make_audio_en.py */
    t = norm(t); var h1 = 0xdeadbeef, h2 = 0x41c6ce57, i, c;
    for (i = 0; i < t.length; i++) { c = t.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
  }
  function contexte() {
    if (CTX) return CTX;
    try { var AC = window.AudioContext || window.webkitAudioContext; CTX = new AC(); } catch (e) { CTX = null; }
    return CTX;
  }
  function index() {
    if (IDX) return Promise.resolve(IDX);
    if (!IDXP) IDXP = fetch("audio-en/index.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { IDX = j; return j; }).catch(function () { IDXP = null; return null; });
    return IDXP;
  }
  /* v3 : voix feminines (repliques « B » des dialogues, questions des missions metiers) dans audio-en/f001.mp3 + index-f.json */
  function indexF() {
    if (FEM) return Promise.resolve(FEM);
    if (!FEMP) FEMP = fetch("audio-en/index-f.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { FEM = j; return j; }).catch(function () { FEM = { i: {} }; return FEM; });
    return FEMP;
  }
  /* v5 : phrases ajoutees (audio-en/index-m.json : {"texte": [debut, longueur]}) dans un seul paquet audio-en/m001.mp3. Cle = texte normalise. Fichiers absents : aucun effet. */
  function indexM() {
    if (MAN) return Promise.resolve(MAN);
    if (!MANP) MANP = fetch("audio-en/index-m.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { var m = {}; for (var k in j) { if (Object.prototype.hasOwnProperty.call(j, k)) m[norm(k)] = j[k]; } MAN = m; return m; }).catch(function () { MAN = {}; return MAN; });
    return MANP;
  }
  var GM = null;
  /* v6 : tranche de m001.mp3 par requete Range (mise en cache par tranche), repli sur le fichier entier si le serveur ne gere pas Range. */
  /* decalage : le depot peut ajouter une etiquette (ID3/C2PA) en tete de m001.mp3 ; l'index suppose une etiquette de 35 octets (donnees des l'octet 45) */
  var DEC = null;
  async function decalage() {
    if (DEC !== null) return DEC;
    try {
      var r = await fetch("audio-en/m001.mp3", { headers: { Range: "bytes=0-9" } });
      var b = new Uint8Array(await r.arrayBuffer());
      if (b.length >= 10 && b[0] === 73 && b[1] === 68 && b[2] === 51) DEC = 10 + ((b[6] & 127) << 21 | (b[7] & 127) << 14 | (b[8] & 127) << 7 | (b[9] & 127)) - 45;
      else DEC = 0;
    } catch (x) { return 0; }
    return DEC;
  }
  async function entier(man) {
    var dc = await decalage();
    var deb = man[0] + dc, fin = deb + man[1] - 1, cl = "audio-en/m001.mp3?r=" + deb + "-" + fin;
    try {
      var c = window.caches ? await caches.open(CACHE) : null, r = c ? await c.match(cl) : null;
      if (r) return await r.arrayBuffer();
      var ab = null;
      if (GM) ab = GM.slice(deb, fin + 1);
      else {
        var rep = await fetch("audio-en/m001.mp3", { headers: { Range: "bytes=" + deb + "-" + fin } });
        if (rep.status === 206) ab = await rep.arrayBuffer();
        else if (rep.ok) { GM = await rep.arrayBuffer(); ab = GM.slice(deb, fin + 1); }
        else throw 0;
      }
      if (c && ab && ab.byteLength === man[1]) { try { await c.put(cl, new Response(ab.slice(0))); } catch (x) {} }
      return ab;
    } catch (x) { return null; }
  }
  var TR = {}, GROS = {};
  function nomPaquet(n, f) { return "audio-en/" + (f ? "f" : "p") + ("00" + n).slice(-3) + ".mp3"; }
  /* v2 : les paquets sont de gros fichiers (moins de 25 Mo chacun, pour le depot GitHub) : on ne telecharge que la tranche de la phrase (requete Range). */
  function tranche(e, f) {
    var nom = nomPaquet(e[0], f), deb = e[1], fin = e[1] + e[2] - 1, cl = nom + "?r=" + deb + "-" + fin;
    if (TR[cl]) return TR[cl];
    TR[cl] = (async function () {
      try {
        var c = window.caches ? await caches.open(CACHE) : null, r = c ? await c.match(cl) : null;
        if (r) return await r.arrayBuffer();
        var ab = null;
        if (GROS[nom]) ab = GROS[nom].slice(deb, fin + 1);
        else {
          var rep = await fetch(nom, { headers: { Range: "bytes=" + deb + "-" + fin } });
          if (rep.status === 206) ab = await rep.arrayBuffer();
          else if (rep.ok) { var tout = await rep.arrayBuffer(); GROS[nom] = tout; ab = tout.slice(deb, fin + 1); }
          else throw 0;
        }
        if (c && ab && ab.byteLength === e[2]) { try { await c.put(cl, new Response(ab.slice(0))); } catch (x) {} }
        return ab;
      } catch (x) { delete TR[cl]; return null; }
    })();
    return TR[cl];
  }
  function arreterNotre() { JETON++; try { if (IOS && AEL) AEL.pause(); } catch (e) {} try { if (SRC) { SRC.onended = null; SRC.stop(); } } catch (e) {} SRC = null; }
  function installer(V) {
    var jouerOrig = V.jouer, arreterOrig = V.arreter;
    V.arreter = function () { arreterNotre(); return arreterOrig.apply(this, arguments); };
    /* Filet anti-blocage : la voix du telephone (repli) ne se termine parfois jamais (iPhone, ordinateur). On rend la main apres une duree proportionnelle a la phrase. */
    function repli(self, args, texte) {
      var mots = String(texte || "").split(/\s+/).length, dur = Math.min(300000, 8000 + mots * 900), fin = false;
      var rep = Promise.resolve(jouerOrig.apply(self, args));
      return Promise.race([rep, new Promise(function (r) { setTimeout(function () { if (!fin) { try { arreterOrig.call(self); } catch (x) {} r(false); } }, dur); })]).then(function (v) { fin = true; return v; }, function (e) { fin = true; throw e; });
    }
    V.jouer = async function (texte, langue, options) {
      var o = options || {};
      if (langue !== "en" || !texte) return jouerOrig.apply(this, arguments);
      var ctx = contexte(); try { if (ctx && ctx.state === "suspended") ctx.resume(); } catch (e) {}  /* dans le geste de l'utilisateur (iPhone) */
      var args = arguments, self = this;
      try {
        var idx = await index(); if (!idx) return repli(self, args, texte);
        var ck = cle(texte), fm = await indexF(), ef = fm && fm.i ? fm.i[ck] : null, e = ef || idx.i[ck], man = null;
        if (!e) { var mm = await indexM(); man = mm[norm(texte)] || null; }
        if (!e && !man) { console.error("[diisoo-voix-en] absente", String(texte).slice(0, 160)); return repli(self, args, texte); }
        if (!ctx && !IOS) return repli(self, args, texte);
        V.arreter(); var mon = JETON;
        if (o.onAttente && e && !TR[nomPaquet(e[0], !!ef) + "?r=" + e[1] + "-" + (e[1] + e[2] - 1)]) o.onAttente();
        var seg = e ? await tranche(e, !!ef) : await entier(man); if (!seg) return repli(self, args, texte);
        if (mon !== JETON) return false;
        if (IOS) { if (o.onDebut) { try { o.onDebut(); } catch (x) {} } var rh = await lireHtml(seg, mon); if (rh !== null) return rh; if (!ctx) return repli(self, args, texte); }
        /* on decode une copie : decodeAudioData vide le tampon d'origine, ce qui empechait de rejouer la meme phrase */
        var copie = seg.slice(0);
        var dec = await new Promise(function (ok, ko) { try { var p = ctx.decodeAudioData(copie, ok, ko); if (p && p.then) p.then(ok, ko); } catch (x) { ko(x); } });
        if (mon !== JETON) return false;
        /* iPhone : un moteur audio suspendu ne joue rien et ne se termine jamais. On le reveille (1 s max), sinon repli sur l'ancien chemin. */
        if (ctx.state !== "running") { try { await Promise.race([ctx.resume(), new Promise(function (r) { setTimeout(r, 1000); })]); } catch (x) {} }
        if (ctx.state !== "running") { tentes++; if (tentes < 50) console.error("[diisoo-voix-en] moteur suspendu"); return repli(self, args, texte); }
        if (mon !== JETON) return false;
        if (o.onDebut) { try { o.onDebut(); } catch (x) {} }
        return await new Promise(function (fin) {
          var s = ctx.createBufferSource(), fini = false; s.buffer = dec; s.connect(ctx.destination); SRC = s;
          function clore() { if (fini) return; fini = true; if (SRC === s) SRC = null; fin(mon === JETON); }
          s.onended = clore;
          setTimeout(clore, Math.round((dec.duration || 3) * 1000) + 2500);  /* garde-fou : ne jamais bloquer la suite */
          s.start(0);
        });
      } catch (err) {
        tentes++; if (tentes < 50) console.error("[diisoo-voix-en] erreur", String((err && err.message) || err).slice(0, 80));
        return repli(self, args, texte);
      }
    };
    window.__voixEn = { cle: cle, index: index, indexF: indexF, indexM: indexM };
  }
  var essais = 0, t = setInterval(function () {
    essais++;
    if (window.Diisoo && window.Diisoo.voix && typeof window.Diisoo.voix.jouer === "function") { clearInterval(t); installer(window.Diisoo.voix); }
    else if (essais > 80) clearInterval(t);
  }, 250);
})();
