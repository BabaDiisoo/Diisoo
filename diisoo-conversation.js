/* diisoo-conversation.js v1 : conversation avec l'IA
   Un bouton « Converse avec l'IA » dans chaque secteur Business et chaque thème d'Anglais.
   L'IA joue le client (ou un ami), parle anglais, écoute la réponse de l'apprenant, la corrige gentiment
   et pose la question suivante. 6 échanges, puis un bilan avec les phrases à retenir.
   La clé OpenAI reste côté Supabase (fonction dynamic-processor) : rien de secret dans ce fichier. */
(function () {
  "use strict";
  if (window.DiisooConversation) return;
  var FONCTION = "dynamic-processor";
  var TOURS = 6, LIMITE_JOUR = 40;
  var $ = function (id) { return document.getElementById(id); };
  function pause(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  var SCENES = {
    colobane: "You are a customer in a car spare parts shop in Colobane market, Dakar. The learner is the seller. You want brake pads for a Toyota Corolla and you try to get a good price.",
    sandaga: "You are a customer in a clothes and fabric shop at Sandaga market, Dakar. The learner is the seller. You want to buy shirts and ask about sizes, colours and price.",
    electronique: "You are a customer in an electronics shop in Dakar. The learner is the seller. You want to buy a phone and ask about memory, battery, warranty and price.",
    bazar: "You are a customer in a furniture shop in Dakar. The learner is the seller. You want a sofa and a table and ask about price, delivery and payment.",
    agriculture: "You are a buyer at a fresh vegetable market in Senegal. The learner is the farmer or seller. You want to buy tomatoes and onions and ask about price and quality.",
    chine: "You are a Chinese supplier in Guangzhou. The learner is a Senegalese importer. Talk about price, minimum order, shipping time and payment.",
    tour_hotel: "You are a tourist arriving at a hotel in Dakar. The learner is the hotel receptionist. You have a reservation and ask about the room, breakfast and Wi-Fi.",
    tour_resto: "You are a tourist in a restaurant in Dakar. The learner is the waiter. You want to order Senegalese food and ask what is typical and if it is spicy.",
    tour_guide: "You are a tourist who wants to visit Gorée Island. The learner is the tour guide. Ask about the time, the price, what to see and if you can take photos.",
    tour_transport: "You are a tourist who needs a taxi from Dakar to Saly. The learner is the taxi driver. Ask about the price and the time, and try to negotiate.",
    tour_artisanat: "You are a tourist in a craft market in Senegal. The learner is the craftsman. You like a wooden mask and you want to negotiate the price.",
    tour_agence: "You are a customer in a travel agency in Thiès. The learner is the travel agent. You want a return flight to Paris next month and ask about price, luggage and visa.",
    tour_plage: "You are a tourist on a beach near Saly. The learner works for a boat tour company. You want a boat trip and ask about the price, the duration and safety."
  };

  var S = null, ov = null;

  function jourCle() { return "diisoo_conv_" + new Date().toISOString().slice(0, 10); }
  function utilises() { try { return +localStorage.getItem(jourCle()) || 0; } catch (e) { return 0; } }
  function compter() { try { localStorage.setItem(jourCle(), String(utilises() + 1)); } catch (e) {} }

  function appeler(corps) {
    if (window.__convStub) return Promise.resolve(window.__convStub(corps));
    try { return db.functions.invoke(FONCTION, { body: corps }); } catch (e) { return Promise.reject(e); }
  }
  function demander(texte, audio) {
    compter();
    var corps = { scene: S.scene, niveau: S.niveau, hist: S.hist, texte: audio ? "" : (texte || "") };
    if (audio) corps.audio = audio;
    return appeler(corps).then(function (r) {
      var d = r && r.data;
      if (typeof d === "string") { try { d = JSON.parse(d); } catch (e) { d = null; } }
      if (!d || d.erreur || !d.reply) return { erreur: (d && d.erreur) || (r && r.error && "ia") || "ia" };
      return d;
    }).catch(function () { return { erreur: "ia" }; });
  }

  function css() {
    if ($("dcv-css")) return;
    var s = document.createElement("style"); s.id = "dcv-css";
    s.textContent =
      ".dcv-go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;margin:6px 0;border-radius:16px;border:1px solid #3FAE74;background:#10261A;color:#F6F1E7;font-weight:800;font-size:15px}" +
      "#dcv{position:fixed;inset:0;z-index:96;background:#0B0F1C;color:#F6F1E7;display:flex;flex-direction:column;padding:68px 18px 18px;overflow-y:auto}#dcv.hidden{display:none}" +
      "#dcv .top{display:flex;align-items:center;gap:10px}#dcv .x{min-height:44px;min-width:44px;border-radius:14px;background:#141A2B;border:1px solid #1E2740;color:#C9BFA8;font-size:13px;padding:0 14px}" +
      "#dcv .bar{flex:1;height:8px;border-radius:99px;background:#1E2740;overflow:hidden}#dcv .bar i{display:block;height:100%;background:linear-gradient(90deg,#3FAE74,#5FC98F);width:0;transition:width .4s}" +
      "#dcv .zone{flex:1;display:flex;flex-direction:column;gap:12px;justify-content:center;padding:10px 0}" +
      "#dcv .ia{background:#141A2B;border:1px solid #1E2740;border-radius:18px;padding:14px;font-size:20px;font-weight:800;line-height:1.3}" +
      "#dcv .moi{align-self:flex-end;background:#2a1a12;border:1px solid #E1693F;border-radius:18px;padding:10px 14px;font-size:16px;max-width:90%}" +
      "#dcv .fix{background:#12301f;border:1px solid #3FAE74;border-radius:14px;padding:10px 12px;font-size:14px;line-height:1.35}" +
      "#dcv .fix b{color:#5FC98F}#dcv .tip{color:#C9BFA8;font-size:13px;margin-top:4px}" +
      "#dcv .orb{align-self:center;width:96px;height:96px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:40px;background:#141A2B;border:2px solid #1E2740}" +
      "#dcv .orb.on{background:linear-gradient(135deg,#F3A94E,#E1693F);border-color:transparent;animation:dcvp 1s infinite}@keyframes dcvp{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}" +
      "#dcv .hold{width:100%;min-height:64px;border-radius:999px;border:0;background:#25D366;color:#fff;font-weight:800;font-size:16px;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 2px 10px rgba(37,211,102,.35);transition:transform .15s,box-shadow .15s}" +
      "#dcv .hold.on{background:#00A884;transform:scale(1.04);box-shadow:0 0 0 10px rgba(37,211,102,.2),0 0 0 22px rgba(37,211,102,.08)}" +
      "#dcv .moi .rd{display:inline-block;width:10px;height:10px;border-radius:50%;background:#F15C6D;margin-right:8px;animation:dcvb 1s infinite}#dcv .moi #dcv-t{font-weight:700;margin-right:10px}" +
      "#dcv .wv{display:inline-flex;align-items:center;gap:3px;height:20px;margin-right:10px;vertical-align:middle}#dcv .wv i{display:block;width:3px;border-radius:2px;background:#25D366;height:5px;animation:dcvw .9s ease-in-out infinite}#dcv .wv i:nth-child(2){animation-delay:.15s}#dcv .wv i:nth-child(3){animation-delay:.3s}#dcv .wv i:nth-child(4){animation-delay:.45s}#dcv .wv i:nth-child(5){animation-delay:.6s}" +
      "@keyframes dcvb{0%,100%{opacity:1}50%{opacity:.25}}@keyframes dcvw{0%,100%{height:5px}50%{height:18px}}" +
      "#dcv .msg{text-align:center;font-size:14px;color:#C9BFA8;min-height:20px}" +
      "#dcv .row{display:flex;gap:10px}#dcv .b{flex:1;min-height:56px;border-radius:16px;font-weight:800;font-size:15px;background:#141A2B;border:1px solid #1E2740;color:#F6F1E7}#dcv .b.p{background:linear-gradient(135deg,#F3A94E,#E1693F);color:#241505;border:0}";
    document.head.appendChild(s);
  }

  function fin() {
    if (!S) return;
    S.jeton++;
    try { S.h && S.h.stop(); } catch (e) {}
    try { stopAllAudio(); } catch (e) {}
    if (ov) ov.classList.add("hidden");
    S = null;
  }
  function dire(t) { try { return Promise.resolve(speak(t, "en-US", 0.9)).catch(function () {}); } catch (e) { return Promise.resolve(); } }
  function entete(pct) {
    return '<div class="top"><button class="x" type="button" id="dcv-q">✕ Arrêter</button><div class="bar"><i style="width:' + pct + '%"></i></div></div>';
  }
  function liens() { var q = $("dcv-q"); if (q) q.onclick = fin; }

  function ecouter(mon) {
    return new Promise(function (res) {
      var h, dernier = Date.now(), vu = "", debut = false;
      try {
        h = startListening("en-US", 12000, false, function (t) { if (t !== vu) { vu = t; dernier = Date.now(); debut = true; var e = $("dcv-heard"); if (e) e.textContent = "« " + t + " »"; } });
      } catch (e) { res({ texte: "", indispo: true }); return; }
      S.h = h;
      var iv = setInterval(function () {
        if (!S || mon !== S.jeton) { clearInterval(iv); return; }
        if (debut && Date.now() - dernier > 1700) { clearInterval(iv); try { h.stop(); } catch (e) {} }
      }, 250);
      h.promise.then(function (r) { clearInterval(iv); r = r || {}; res({ texte: (r.text || "").trim(), indispo: !!(r.unsupported || r.error === "not-allowed" || r.error === "service-not-allowed") }); });
    });
  }


  /* ---------- v2 : enregistrement vocal envoye a Gemini (comprend les accents, marche partout) ---------- */
  var MAXREC = 15000;
  /* retire le silence avant et après la parole (marge de 0,25 s) ; garde tout si la voix est très faible */
  function rogner(b, sr) {
    var max = 0, i, d = 0, f = b.length - 1;
    for (i = 0; i < b.length; i++) if (Math.abs(b[i]) > max) max = Math.abs(b[i]);
    var seuil = max * 0.04; if (max < 0.02) return b;
    while (d < f && Math.abs(b[d]) < seuil) d++;
    while (f > d && Math.abs(b[f]) < seuil) f--;
    var m = Math.round(sr * 0.25);
    return b.subarray(Math.max(0, d - m), Math.min(b.length, f + m + 1));
  }
  function aWav(buf, sr) {
    var n = buf.length, v = new DataView(new ArrayBuffer(44 + n * 2));
    function ec(o, t) { for (var i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); }
    ec(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); ec(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); ec(36, "data"); v.setUint32(40, n * 2, true);
    for (var i = 0; i < n; i++) { var x = Math.max(-1, Math.min(1, buf[i])); v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7FFF, true); }
    var u = new Uint8Array(v.buffer), bin = "", k = 0;
    for (; k < u.length; k += 8192) bin += String.fromCharCode.apply(null, u.subarray(k, k + 8192));
    return btoa(bin);
  }
  function convertir(blob) {
    return blob.arrayBuffer().then(function (ab) {
      var AC = window.AudioContext || window.webkitAudioContext, c = new AC();
      return new Promise(function (ok, ko) { c.decodeAudioData(ab, ok, function (e) { try { c.close(); } catch (x) {} ko(e); }); }).then(function (au) {
        try { c.close(); } catch (e) {}
        var len = Math.max(1, Math.ceil(au.duration * 12000)), oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, len, 12000);
        var src = oc.createBufferSource(); src.buffer = au; src.connect(oc.destination); src.start(0);
        return new Promise(function (ok2, ko2) { var r = oc.startRendering(); if (r && r.then) r.then(ok2, ko2); else oc.oncomplete = function (e) { ok2(e.renderedBuffer); }; });
      }).then(function (rb) { return { wav: aWav(rogner(rb.getChannelData(0), 12000), 12000), duree: rb.duration }; });
    });
  }
  function vocalDispo() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && (window.AudioContext || window.webkitAudioContext) && !window.__convSansVocal); }

  function enregistrer(mon) {
    return new Promise(function (res) {
      var zone = $("dcv-rec"); if (!zone) { res({ texte: "", indispo: true }); return; }
      zone.innerHTML = '<button class="hold" type="button" id="dcv-hold">🎤 Maintiens pour parler</button>';
      var bt = $("dcv-hold"), tenu = false, rec = null, flux = null, morceaux = [], t0 = 0, iv = null, annule = false, fini = false, debut = 0;
      function sortir(r) { if (fini) return; fini = true; clearInterval(iv); try { flux && flux.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} zone.innerHTML = ""; res(r); }
      function arreter(an) { annule = !!an; try { if (rec && rec.state !== "inactive") rec.stop(); else sortir({ texte: "" }); } catch (e) { sortir({ texte: "" }); } }
      S.h = { stop: function () { arreter(true); } };
      function pill() { var h = $("dcv-heard"); if (h) { h.style.visibility = "visible"; h.innerHTML = '<span class="rd"></span><span id="dcv-t">0:00</span><span class="wv"><i></i><i></i><i></i><i></i><i></i></span><span style="color:#8C8064;font-size:13px">‹ Glisse pour annuler</span>'; } }
      function demarrerRec(ev) {
        if (rec || fini) return;
        debut = ev.clientX;
        navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (f) {
          if (fini || !S || mon !== S.jeton) { f.getTracks().forEach(function (t) { t.stop(); }); return; }
          /* iPhone : la 1re fois, la demande d'autorisation annule le geste. Si le doigt n'est plus la, on n'enregistre pas dans le vide. */
          if (!tenu) { f.getTracks().forEach(function (t) { t.stop(); }); bt.textContent = "🎤 Micro autorisé : maintiens et parle"; return; }
          flux = f; var mt = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"].filter(function (t) { try { return MediaRecorder.isTypeSupported(t); } catch (e) { return false; } })[0];
          rec = mt ? new MediaRecorder(f, { mimeType: mt }) : new MediaRecorder(f);
          rec.ondataavailable = function (e) { if (e.data && e.data.size) morceaux.push(e.data); };
          rec.onstop = function () {
            if (annule || !morceaux.length || Date.now() - t0 < 500) { sortir({ texte: "", court: !annule }); return; }
            convertir(new Blob(morceaux, { type: rec.mimeType || "audio/webm" })).then(function (a) { sortir({ audio: a.wav, texte: "(voix)", duree: a.duree }); }, function () { sortir({ texte: "", indispo: false, erreurAudio: true }); });
          };
          t0 = Date.now(); rec.start(); bt.classList.add("on"); bt.textContent = "🎤 Parle... relâche pour envoyer"; pill(); try { navigator.vibrate && navigator.vibrate(15); } catch (e) {}
          iv = setInterval(function () { var s = Math.floor((Date.now() - t0) / 1000), e = $("dcv-t"); if (e) e.textContent = Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); if (Date.now() - t0 > MAXREC) arreter(false); }, 250);
        }).catch(function () { sortir({ texte: "", indispo: true }); });
      }
      bt.addEventListener("pointerdown", function (ev) { ev.preventDefault(); tenu = true; try { stopAllAudio(); } catch (e) {} /* la personne prend la parole : la voix se tait */ try { bt.setPointerCapture(ev.pointerId); } catch (e) {} demarrerRec(ev); });
      bt.addEventListener("pointermove", function (ev) { if (rec && ev.clientX - debut < -90) { var h = $("dcv-heard"); if (h) h.textContent = "🗑️ Annulé"; arreter(true); } });
      bt.addEventListener("pointerup", function () { tenu = false; if (rec) arreter(false); });
      bt.addEventListener("pointercancel", function () { tenu = false; if (rec) arreter(true); });
      bt.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    });
  }

  function erreurEcran(code) {
    var m = code === "limite" ? "Tu as beaucoup parlé aujourd'hui ! Reviens demain pour continuer." :
      code === "insufficient_quota" ? "L'IA n'est pas encore activée. Essaie le jeu de rôle en attendant." :
      "L'IA est indisponible pour le moment. Essaie le jeu de rôle en attendant.";
    ov.innerHTML = entete(0) + '<div class="zone"><div class="ia" style="font-size:17px">' + esc(m) + '</div></div><div class="row"><button class="b p" type="button" id="dcv-ok">Fermer</button></div>';
    liens(); $("dcv-ok").onclick = fin;
  }

  function jouer(i, mon) {
    if (!S || mon !== S.jeton) return Promise.resolve();
    var dernierIA = S.hist.length ? S.hist[S.hist.length - 1].content : "";
    var pct = Math.round(i / TOURS * 100);
    ov.innerHTML = entete(pct) + '<div class="zone"><div class="ia">' + esc(dernierIA) + '</div><div id="dcv-fix">' + (S.retour || "") + '</div><div class="moi" id="dcv-heard" style="visibility:hidden"></div></div>' +
      '<div class="orb" id="dcv-orb">🔊</div><div class="msg" id="dcv-msg">Écoute...</div><div id="dcv-rec"></div>' +
      '<div class="row" style="margin-top:10px"><button class="b" type="button" id="dcv-skip">Passer</button></div>';
    liens();
    var passer = false;
    $("dcv-skip").onclick = function () { passer = true; try { S.h && S.h.stop(); } catch (e) {} };
    var vocal = vocalDispo(), voix = dire(dernierIA); S.vocal = vocal;
    return (vocal ? Promise.resolve() : voix).then(function () {
      if (!S || mon !== S.jeton) return null;
      var o = $("dcv-orb"), m = $("dcv-msg"), hh = $("dcv-heard");
      if (o) { o.textContent = "🎙️"; o.className = "orb on"; }
      if (m) m.textContent = "À toi : réponds en anglais";
      if (hh) hh.style.visibility = "visible";
      return vocal ? enregistrer(mon) : ecouter(mon);
    }).then(function (r) {
      if (!S || mon !== S.jeton || !r) return null;
      if (r.indispo) { var m = $("dcv-msg"); if (m) m.textContent = "Micro indisponible. Autorise le micro et réessaie."; return null; }
      if (r.court) { var mc = $("dcv-msg"); if (mc) mc.textContent = "Maintiens le bouton pendant que tu parles."; return pause(1200).then(function () { return jouer(i, mon); }); }
      if (r.erreurAudio) { window.__convSansVocal = true; return jouer(i, mon); }
      if (passer || (!r.texte && !r.audio)) { var mm = $("dcv-msg"); if (mm) mm.textContent = "Je n'ai rien entendu. On réessaie."; return pause(1000).then(function () { return jouer(i, mon); }); }
      var o2 = $("dcv-orb"); if (o2) { o2.textContent = "💭"; o2.className = "orb"; }
      var m2 = $("dcv-msg"); if (m2) m2.textContent = "L'IA réfléchit...";
      return demander(r.texte, r.audio).then(function (d) {
        if (!S || mon !== S.jeton) return null;
        if (d.erreur) { erreurEcran(d.erreur); return null; }
        if (r.audio) {
          if (!d.heard || !String(d.heard).trim()) { var mn = $("dcv-msg"); if (mn) mn.textContent = "Je n'ai pas bien entendu. On réessaie."; return pause(1200).then(function () { return jouer(i, mon); }); }
          r = { texte: String(d.heard).trim() }; var hh2 = $("dcv-heard"); if (hh2) { hh2.style.visibility = "visible"; hh2.textContent = "« " + r.texte + " »"; }
        }
        S.hist.push({ role: "user", content: r.texte });
        S.hist.push({ role: "assistant", content: d.reply });
        if (d.fix && d.fix.trim().toLowerCase() !== r.texte.trim().toLowerCase()) S.fixes.push({ avant: r.texte, apres: d.fix, tip: d.tip || "" });
        S.retour = d.fix && d.fix.trim().toLowerCase() !== r.texte.trim().toLowerCase()
          ? '<div class="fix">Tu as dit : « ' + esc(r.texte) + ' »<br><b>Mieux :</b> ' + esc(d.fix) + (d.tip ? '<div class="tip">💡 ' + esc(d.tip) + '</div>' : '') + '</div>'
          : '<div class="fix"><b>✅ Très bien !</b></div>';
        if (i + 1 >= TOURS) return bilan();
        return jouer(i + 1, mon);
      });
    });
  }

  function bilan() {
    var f = S.fixes.slice(0, 4);
    ov.innerHTML = entete(100) + '<div class="zone"><div style="font-size:44px;text-align:center">🎉</div><div class="ia" style="text-align:center">Bravo ! Tu as tenu une vraie conversation en anglais.</div>' +
      (f.length ? '<div style="font-size:13px;color:#8C8064;font-weight:800;text-transform:uppercase">À retenir</div>' + f.map(function (x) {
        return '<div class="fix"><span style="color:#C9BFA8">' + esc(x.avant) + '</span><br><b>→ ' + esc(x.apres) + '</b>' + (x.tip ? '<div class="tip">💡 ' + esc(x.tip) + '</div>' : '') + '</div>';
      }).join("") : '<div class="fix"><b>Aucune erreur à corriger. Excellent !</b></div>') + '</div>' +
      '<div class="row"><button class="b" type="button" id="dcv-redo">🔁 Recommencer</button><button class="b p" type="button" id="dcv-end">Terminer</button></div>';
    liens(); $("dcv-end").onclick = fin;
    var sc = S.scene, nv = S.niveau, ti = S.titre;
    $("dcv-redo").onclick = function () { fin(); demarrer(sc, nv, ti); };
    try { addXP(10); bumpDailyGoal(1); } catch (e) {}
    return null;
  }

  function demarrer(scene, niveau, titre) {
    css();
    if (!ov) { ov = document.createElement("div"); ov.id = "dcv"; ov.className = "hidden"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Conversation avec l'IA"); document.body.appendChild(ov); }
    if (S) fin();
    S = { scene: scene, niveau: niveau, titre: titre, hist: [], fixes: [], jeton: 1 };
    var mon = S.jeton;
    ov.classList.remove("hidden");
    if (utilises() >= LIMITE_JOUR) { erreurEcran("limite"); return; }
    ov.innerHTML = entete(0) + '<div class="zone"><div class="ia" style="text-align:center">💬 ' + esc(titre) + '</div><div class="msg">Je joue le rôle. Tu réponds en anglais, à voix haute. Je corrige gentiment.</div></div>' +
      '<div class="row"><button class="b p" type="button" id="dcv-go">▶️ Commencer</button></div>';
    liens();
    $("dcv-go").onclick = function () {
      ov.innerHTML = entete(0) + '<div class="zone"><div class="ia" style="text-align:center">...</div></div>';
      liens();
      demander("").then(function (d) {
        if (!S || mon !== S.jeton) return;
        if (d.erreur) { erreurEcran(d.erreur); return; }
        S.hist.push({ role: "assistant", content: d.reply });
        jouer(0, mon);
      });
    };
  }

  /* ---------- boutons ---------- */
  function niveauBiz() { try { return ["A1", "A2", "B1"][DiisooBiz.niveau() - 1] || "A2"; } catch (e) { return "A2"; } }
  function niveauGen() { try { return ["A1", "A2", "B1"][DiisooOrga.niveau("general") - 1] || "A2"; } catch (e) { return "A2"; } }
  function titreBiz() { try { return BUSINESS_SECTORS[DiisooBiz.secteur()].titre; } catch (e) { return "Conversation"; } }
  function titreGen() { try { return GENERAL_THEMES.filter(function (t) { return t.id === generalThemeId; })[0].title.replace(/🏝️?\s*/g, ""); } catch (e) { return "Conversation"; } }

  function poser() {
    var cfg = [
      ["business", "dsn-btn-business", "screen-business", function () { var k = DiisooBiz.secteur(); return SCENES[k] ? [SCENES[k], niveauBiz(), titreBiz()] : null; }],
      ["general", "dsn-btn-general", "screen-general", function () { var t = titreGen(); return ["You are a friendly person chatting with the learner about this topic: " + t + ". Ask simple questions about it.", niveauGen(), t]; }]
    ];
    cfg.forEach(function (c) {
      var ancre = $(c[1]), id = "dcv-btn-" + c[0], b = $(id);
      var ecran = $(c[2]), visible = ecran && !ecran.classList.contains("hidden");
      if (!ancre || !visible) { if (b) b.remove(); return; }
      if (b) return;
      b = document.createElement("button"); b.type = "button"; b.id = id; b.className = "dcv-go";
      b.innerHTML = "💬 Converse avec l'IA : joue la scène";
      b.onclick = function () { var p = c[3](); if (p) demarrer(p[0], p[1], p[2]); };
      ancre.parentNode.insertBefore(b, ancre.nextSibling);
    });
  }
  css();
  setInterval(function () { try { poser(); } catch (e) {} }, 700);

  window.DiisooConversation = { version: 1, demarrer: demarrer };
})();
