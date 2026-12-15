/* diisoo-mission-visa.js v1 : Mission « Entretien visa »
   L'app joue le jury (ou l'officier avec ?tous=1) (voix), la personne repond a voix haute (micro). 5 questions, 4 bonnes reponses sur 5 = badge « Entretien reussi ».
   Bouton place en haut du theme « Visa & Entretien consulaire » (Anglais). Essai : https://diisoo.sn/?mission=visa */
(function () {
  "use strict";
  if (window.DiisooMissionVisa) return;
  var Q = [
    { q: "What would you like to study?", kw: /study|management|science|engineering|health|business|english|computer|agriculture/i, m: "I would like to study business management." },
    { q: "Why did you choose this university?", kw: /because|program|course|quality|professor|good|strong/i, m: "I chose it because it has a strong program." },
    { q: "How will you pay for your studies?", kw: /scholarship|savings|family|myself|my |parents|work/i, m: "A scholarship and my family will pay." },
    { q: "Where will you live during your studies?", kw: /campus|residence|room|family|apartment|house|friend/i, m: "I will live in a student residence." },
    { q: "What will you do after your studies?", kw: /return|come back|senegal|work|business|help|start|teach/i, m: "I will return to Senegal and start my project." }
  ];
  var Q_CONSULAIRE = [
    { q: "What is the purpose of your trip?", kw: /business|visit|family|study|tourism|holiday|travel|buy|work/i, m: "I am travelling for business." },
    { q: "How long will you stay?", kw: /day|week|month/i, m: "I will stay for ten days." },
    { q: "Where will you stay?", kw: /hotel|friend|family|brother|sister|house|apartment/i, m: "I will stay at a hotel." },
    { q: "Who is paying for your trip?", kw: /myself|my |family|company|brother|sister|father|mother|employer/i, m: "I am paying for myself." },
    { q: "How can I be sure that you will come back?", kw: /family|business|shop|job|work|ticket|return|home|children|wife|husband/i, m: "My family and my business are in Senegal." }
  ];  if (/[?&]tous=1(&|$)/.test(location.search)) Q = Q_CONSULAIRE;

  function noter(n, d) { try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", n, d || ""); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; }); }
  function parler(t) { try { if (typeof speak === "function") return speak(t, "en-US", 0.9); } catch (e) {} }

  var st = document.createElement("style");
  st.textContent =
    "#mvo{position:fixed;inset:0;z-index:99991;background:linear-gradient(180deg,#0B0F1C,#1B1426);color:#F6F1E7;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:20px;text-align:center}" +
    "#mvo .k{font-size:12.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#F0906B}" +
    "#mvo .q{background:#F6F1E7;color:#141828;border-radius:20px;padding:14px 18px;font-size:20px;font-weight:800;line-height:1.25;max-width:320px}" +
    "#mvo .r{min-height:70px;font-size:16px;font-weight:700;line-height:1.3;max-width:320px}" +
    "#mvo button{border:0;border-radius:18px;font-weight:800;min-height:50px;padding:10px 18px;font-size:16px;width:100%;max-width:320px}" +
    "#mvo .b1{background:linear-gradient(135deg,#C2542D,#E1693F);color:#fff}#mvo .b2{background:#141A2B;color:#F6F1E7;border:1px solid #2A3454}#mvo .b3{background:transparent;color:#A69C86;min-height:40px;font-size:14px}" +
    "#mvo .m{width:88px;height:88px;border-radius:50%;max-width:88px;padding:0;font-size:34px;background:#E1693F;color:#fff}" +
    "#mvo .m.on{animation:mvp 1s infinite}@keyframes mvp{0%{box-shadow:0 0 0 0 rgba(225,105,63,.6)}100%{box-shadow:0 0 0 26px rgba(225,105,63,0)}}" +
    "#mvo .ok{color:#25D366}#mvo .or{color:#FFAA3C}" +
    "#mv-btn{width:100%;min-height:52px;border-radius:16px;border:1px solid #2A3454;background:#141A2B;color:#F6F1E7;font-weight:800;font-size:14.5px;text-align:left;padding:8px 14px;display:flex;align-items:center;gap:10px}" +
    "#mv-btn small{display:block;font-size:12px;font-weight:600;color:#A69C86}";
  document.head.appendChild(st);

  function ouvrir() {
    if (document.getElementById("mvo")) return;
    var i = 0, score = 0, tentative = false, enCours = false;
    var o = document.createElement("div"); o.id = "mvo";
    document.body.appendChild(o);

    function ecran() {
      var cur = Q[i];
      tentative = false;
      o.innerHTML = '<div class="k">🎙️ Entretien · question ' + (i + 1) + '/' + Q.length + '</div>' +
        '<div class="q">' + esc(cur.q) + '</div>' +
        '<div class="r" id="mv-r">Touche le micro et réponds en anglais.</div>' +
        '<div style="font-size:11.5px;line-height:1.3;color:#A69C86;max-width:320px">Entraînement à l\'anglais, sans lien avec une ambassade ni promesse de visa.</div>' +
        '<button class="m" id="mv-mic" type="button" aria-label="Répondre au micro">🎤</button>' +
        '<button class="b2" id="mv-ec" type="button">🔊 Réécouter la question</button>' +
        '<button class="b1" id="mv-next" type="button" style="display:none">Suivant</button>' +
        '<button class="b3" id="mv-skip" type="button">Passer</button>' +
        '<button class="b3" id="mv-x" type="button">Quitter la mission</button>';
      var r = document.getElementById("mv-r"), mic = document.getElementById("mv-mic"), nx = document.getElementById("mv-next");
      document.getElementById("mv-ec").onclick = function () { parler(cur.q); };
      document.getElementById("mv-x").onclick = function () { o.remove(); };
      document.getElementById("mv-skip").onclick = function () { r.innerHTML = 'Réponse possible : <b>' + esc(cur.m) + '</b>'; nx.style.display = "block"; };
      nx.onclick = function () { i++; if (i >= Q.length) fin(); else { ecran(); setTimeout(function () { parler(Q[i].q); }, 500); } };
      mic.onclick = function () {
        if (enCours) return;
        if (typeof startListening !== "function") { r.textContent = "Ton micro n'est pas disponible ici."; return; }
        enCours = true; mic.classList.add("on"); r.textContent = "Je t'écoute...";
        var h = null; try { h = startListening("en-US", 8000, false); } catch (e) { h = null; }
        Promise.resolve(h && h.promise ? h.promise : h).then(function (res) {
          enCours = false; mic.classList.remove("on");
          var t = res && res.text ? String(res.text).trim() : "";
          if (res && (res.unsupported || (res.error && !t))) { r.textContent = "Micro bloqué. Autorise-le dans le navigateur, puis réessaie."; return; }
          if (!t) { r.innerHTML = '<span class="or">Je n\'ai rien entendu.</span> Rapproche le téléphone et réessaie.'; return; }
          var bon = t.split(/\s+/).length >= 3 && cur.kw.test(t);
          if (bon) { if (!tentative) score++; tentative = true; r.innerHTML = '<span class="ok">✅ Très bien !</span><br>« ' + esc(t) + ' »'; nx.style.display = "block"; }
          else { tentative = true; r.innerHTML = '<span class="or">Pas tout à fait.</span> « ' + esc(t) + ' »<br>Exemple : <b>' + esc(cur.m) + '</b><br>Réessaie, ou touche Suivant.'; nx.style.display = "block"; }
        }).catch(function () { enCours = false; mic.classList.remove("on"); r.textContent = "Réessaie dans un instant."; });
      };
    }

    function fin() {
      var ok = score >= 4;
      if (ok) {
        try { if (typeof BADGES !== "undefined" && !BADGES["entretien-visa"]) BADGES["entretien-visa"] = { icon: "🛂", label: "Entraînement réussi", desc: "Mission d'entraînement à l'entretien réussie à l'oral" }; } catch (e) {}
        try { if (typeof awardBadge === "function") awardBadge("entretien-visa"); } catch (e) {}
      }
      noter("mission_visa", score + "/" + Q.length);
      o.innerHTML = '<div class="k">🎙️ Mission entretien</div><div class="q">' + (ok ? "Entraînement réussi ! 🎉" : "Pas encore…") + '</div>' +
        '<div class="r">' + (ok ? 'Score : <b class="ok">' + score + '/' + Q.length + '</b><br>Badge « Entraînement réussi » débloqué.' : 'Score : <b class="or">' + score + '/' + Q.length + '</b><br>Il faut 4 sur 5. Révise les phrases du thème Mobilité et réessaie.') + '</div>' +
        (ok ? '<button class="b1" id="mv-sh" type="button">Partager sur WhatsApp</button>' : '<button class="b1" id="mv-re" type="button">Réessayer</button>') +
        '<button class="b3" id="mv-x2" type="button">Fermer</button>';
      document.getElementById("mv-x2").onclick = function () { o.remove(); };
      var re = document.getElementById("mv-re"); if (re) re.onclick = function () { o.remove(); ouvrir(); };
      var sh = document.getElementById("mv-sh");
      if (sh) sh.onclick = function () {
        var t = "J'ai réussi mon entraînement à l'entretien en anglais sur Diisoo 🎙️ (" + score + "/" + Q.length + "). Teste-toi, c'est gratuit : https://diisoo.sn/?source=mission";
        noter("mission_partage");
        try { if (navigator.share) { navigator.share({ text: t }); return; } } catch (e) {}
        window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank");
      };
    }
    noter("mission_vue");
    ecran();
    setTimeout(function () { parler(Q[0].q); }, 600);
  }

  function monter() {
    var box = document.getElementById("general-content");
    if (!box || document.getElementById("mv-btn")) return;
    var id = ""; try { id = generalThemeId; } catch (e) {}
    if (id !== "visa") return;
    var b = document.createElement("button"); b.type = "button"; b.id = "mv-btn";
    b.innerHTML = '<span style="font-size:22px">🛂</span><span>Mission : t\'entraîner à l\'entretien<small>5 questions à voix haute, badge à la clé</small></span>';
    b.onclick = ouvrir;
    box.insertBefore(b, box.firstChild);
  }
  try {
    var box0 = document.getElementById("general-content");
    if (box0) new MutationObserver(function () { try { monter(); } catch (e) {} }).observe(box0, { childList: true });
  } catch (e) {}
  setInterval(function () { try { monter(); } catch (e) {} }, 1500);
  window.DiisooMissionVisa = { ouvrir: ouvrir };
  if (/[?&]mission=visa/.test(location.search)) setTimeout(ouvrir, 3000);
})();
