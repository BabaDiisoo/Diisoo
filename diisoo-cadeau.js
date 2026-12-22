/* diisoo-cadeau.js : « Offrir Diisoo Pro a un proche au Senegal » (ecran Premium, sous les packs).
 * L'acheteur choisit la duree, entre le numero WhatsApp du proche, puis paie sur la page securisee PayTech
 * (carte Visa / Mastercard ; Wave et Orange Money y sont aussi proposes).
 * Aucun nouveau circuit de paiement : la fonction serveur existante « bright-action » recoit le numero du PROCHE,
 * le montant est fixe cote serveur selon le pack, et la confirmation PayTech active Diisoo Pro sur ce numero.
 * Le proche se connecte a Diisoo avec ce numero WhatsApp. Au retour, l'acheteur peut le prevenir sur WhatsApp.
 * Fichier autonome. Interrupteur : ?cadeau=0 */
(function () {
  "use strict";
  if (window.__diisooCadeau) return; window.__diisooCadeau = true;
  try { if (new URLSearchParams(location.search).get("cadeau") === "0") return; } catch (e) {}

  var CLE = "diisoo_cadeau";
  function $(id) { return document.getElementById(id); }
  function prix() { try { return (window.DiisooPremium && DiisooPremium.prix) || {}; } catch (e) { return {}; } }
  function packs() {
    var p = prix();
    return [
      { id: "plus30", nom: "30 jours", prix: p.plus30 || "2 500 FCFA" },
      { id: "plus90", nom: "90 jours", prix: p.plus90 || "6 000 FCFA" },
      { id: "plus365", nom: "1 an", prix: p.plus365 || "20 000 FCFA" }
    ];
  }
  function numeroSN(saisie) {
    try { if (typeof normaliserTelephone === "function") return normaliserTelephone("SN", saisie); } catch (e) {}
    var n = String(saisie || "").replace(/\D/g, "").replace(/^00/, "").replace(/^221(?=\d{9}$)/, "");
    return /^7[05-8]\d{7}$/.test(n) ? { ok: true, e164: "+221" + n } : { ok: false, erreur: "Numéro invalide. Exemple : 77 123 45 67 (9 chiffres)." };
  }
  function joli(e164) { var n = String(e164).replace(/^\+221/, ""); return "+221 " + n.replace(/^(\d{2})(\d{3})(\d{2})(\d{2})$/, "$1 $2 $3 $4"); }
  function dire(t) { try { if (typeof toast === "function") return toast(t); } catch (e) {} }

  var st = document.createElement("style");
  st.textContent =
    "#dii-cadeau-b{display:block;width:100%;min-height:46px;margin-top:10px;border:1.5px dashed #F3A94E;border-radius:12px;background:#1B1509;color:#F3C77A;font-size:14px;font-weight:800;font-family:inherit}" +
    "#dii-cad{position:fixed;inset:0;z-index:9500;background:rgba(5,8,16,.88);display:flex;align-items:flex-end;justify-content:center}" +
    "#dii-cad .cb{width:100%;max-width:520px;max-height:92dvh;overflow:auto;background:#141A2B;border:1px solid #F3A94E;border-radius:20px 20px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom));color:#F6F1E7;font-family:inherit}" +
    "#dii-cad h3{margin:0;font-size:18px;font-weight:800}#dii-cad p{margin:6px 0 0;font-size:12.5px;color:#C9BFA8;line-height:1.45}" +
    "#dii-cad .cl{margin:14px 0 6px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#F3A94E}" +
    "#dii-cad .cs{display:flex;gap:6px}#dii-cad .cs button{flex:1;min-height:56px;border:1.5px solid #1E2740;border-radius:12px;background:#0B0F1C;color:#F6F1E7;font-size:12px;line-height:1.3;font-family:inherit}" +
    "#dii-cad .cs button.on{border-color:#F3A94E;background:#2A2113}#dii-cad .cs span{font-size:11px;color:#F0906B}" +
    "#dii-cad .ct{display:flex;align-items:center;gap:6px}#dii-cad .ct b{padding:12px 10px;border-radius:12px;background:#0B0F1C;border:1px solid #1E2740;font-size:15px}" +
    "#dii-cad input{flex:1;min-width:0;padding:12px;border-radius:12px;background:#0B0F1C;border:1px solid #1E2740;color:#F6F1E7;font-size:16px;font-family:inherit}" +
    "#dii-cad .ce{min-height:18px;margin-top:6px;font-size:12px;color:#F0906B}" +
    "#dii-cad .cp{display:block;width:100%;min-height:50px;margin-top:12px;border:0;border-radius:14px;background:linear-gradient(90deg,#F3A94E,#E2703E);color:#1a1206;font-size:15px;font-weight:800;font-family:inherit}" +
    "#dii-cad .cp[disabled]{opacity:.6}" +
    "#dii-cad .cn{display:block;width:100%;min-height:42px;margin-top:6px;border:0;background:none;color:#A69C86;font-size:13px;font-family:inherit}" +
    "#dii-cad .cr{margin-top:12px;padding:10px 12px;border-radius:12px;background:#0B0F1C;border:1px solid #2F7D55;font-size:13px;line-height:1.5}";
  document.head.appendChild(st);

  function fermer() { var o = $("dii-cad"); if (o) o.remove(); }

  function ouvrir() {
    fermer();
    var choix = "plus90", numero = null;
    var o = document.createElement("div"); o.id = "dii-cad"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Offrir Diisoo Pro");
    o.innerHTML = '<div class="cb"><h3>🎁 Offrir Diisoo Pro</h3>' +
      '<p>Tu paies par carte (Visa, Mastercard), d\'où que tu sois. Diisoo Pro s\'active sur le numéro WhatsApp de ton proche au Sénégal.</p>' +
      '<div class="cl">1. La durée</div><div class="cs"></div>' +
      '<div class="cl">2. Le numéro WhatsApp de ton proche</div>' +
      '<div class="ct"><b>🇸🇳 +221</b><input type="tel" inputmode="tel" autocomplete="off" placeholder="77 123 45 67" aria-label="Numéro WhatsApp du proche"></div>' +
      '<div class="ce" aria-live="polite"></div>' +
      '<div class="cr" hidden></div>' +
      '<button type="button" class="cp">Continuer</button>' +
      '<button type="button" class="cn">Annuler</button>' +
      '<p style="text-align:center;font-size:11px">🔒 Page de paiement sécurisée PayTech. Wave et Orange Money y sont aussi proposés.</p></div>';
    document.body.appendChild(o);
    var seg = o.querySelector(".cs"), inp = o.querySelector("input"), err = o.querySelector(".ce"), rec = o.querySelector(".cr"), go = o.querySelector(".cp");
    function pack() { return packs().filter(function (x) { return x.id === choix; })[0]; }
    function retour() { numero = null; rec.hidden = true; go.textContent = "Continuer"; }
    packs().forEach(function (p) {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-id", p.id);
      b.innerHTML = "<b>" + p.nom + "</b><br><span>" + p.prix.replace(" FCFA", " F") + "</span>";
      b.onclick = function () { choix = p.id; Array.prototype.forEach.call(seg.children, function (x) { x.classList.toggle("on", x === b); }); retour(); };
      if (p.id === choix) b.classList.add("on");
      seg.appendChild(b);
    });
    inp.oninput = retour;
    o.querySelector(".cn").onclick = fermer;
    o.addEventListener("click", function (e) { if (e.target === o) fermer(); });
    go.onclick = function () {
      err.textContent = "";
      if (!numero) {
        var t = numeroSN(inp.value);
        if (!t.ok) { err.textContent = t.erreur; return; }
        numero = t.e164;
        var p = pack();
        rec.innerHTML = "Vérifie bien :<br><b>Diisoo Pro " + p.nom + "</b> pour le <b>" + joli(numero) + "</b><br>Montant : <b>" + p.prix + "</b>";
        rec.hidden = false;
        go.textContent = "💳 Payer " + p.prix + " par carte";
        return;
      }
      payer(numero, choix, go, err);
    };
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 150);
  }

  async function payer(numero, offre, go, err) {
    if (typeof db === "undefined" || !db || !db.functions) { err.textContent = "Paiement indisponible hors connexion."; return; }
    go.disabled = true; go.textContent = "Ouverture du paiement sécurisé...";
    try {
      var code = nouveauCodePro();   /* code du proche : il ouvre Diisoo Pro avec son numéro + ce code */
      try { localStorage.setItem(CLE, JSON.stringify({ n: numero, o: offre, t: Date.now(), c: code })); } catch (e) {}
      try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", "cadeau_paiement", offre); } catch (e) {}
      var r = await db.functions.invoke("bright-action", { body: { whatsapp: numero, offre: offre, cle: code } });
      var url = r && r.data && r.data.url;
      if (url && /^https:\/\/paytech\.sn\//.test(url)) { location.href = url; return; }
    } catch (e) {}
    try { localStorage.removeItem(CLE); } catch (e) {}
    go.disabled = false; go.textContent = "Réessayer";
    err.textContent = "Paiement indisponible pour le moment. Écris-nous sur WhatsApp, on t'aide.";
  }

  /* Retour de PayTech : si un cadeau etait en cours (moins de 2 h), on le dit a l'acheteur et il peut prevenir son proche. */
  function auRetour() {
    var q = ""; try { q = new URLSearchParams(location.search).get("paiement") || ""; } catch (e) {}
    if (!q) return;
    var c = null; try { c = JSON.parse(localStorage.getItem(CLE) || "null"); } catch (e) {}
    if (!c || !c.n || Date.now() - (c.t || 0) > 7200000) return;
    try { localStorage.removeItem(CLE); } catch (e) {}
    if (q !== "ok") return;
    var p = packs().filter(function (x) { return x.id === c.o; })[0] || packs()[0];
    setTimeout(function () {
      fermer();
      var o = document.createElement("div"); o.id = "dii-cad"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
      var msg = "Salaam ! Je t'ai offert Diisoo Pro (" + p.nom + ") pour apprendre l'anglais. Ouvre https://diisoo.sn et entre ce numéro WhatsApp : " + joli(c.n) + "." + (c.c ? " Puis touche Pro, « J'ai déjà un code » : " + c.c : "");
      var wa = "https://wa.me/" + String(c.n).replace(/\D/g, "") + "?text=" + encodeURIComponent(msg);
      o.innerHTML = '<div class="cb"><h3>🎁 Merci pour ton cadeau !</h3>' +
        '<p>Dès que PayTech confirme le paiement, Diisoo Pro ' + p.nom + ' est activé sur le <b>' + joli(c.n) + '</b>.' + (c.c ? ' Son code : <b>' + c.c + '</b>. Envoie-le-lui, il en a besoin.' : '') + '</p>' +
        '<a class="cp" style="text-align:center;line-height:50px;text-decoration:none" href="' + wa + '" target="_blank" rel="noopener">Prévenir mon proche sur WhatsApp</a>' +
        '<button type="button" class="cn">Fermer</button></div>';
      document.body.appendChild(o);
      o.querySelector(".cn").onclick = fermer;
    }, 9000);
  }

  /* Le bouton, sous les packs de l'ecran Premium (redessine par diisoo-premium.js) */
  function poser() {
    var box = $("premium-offers"); if (!box || $("dii-cadeau-b")) return;
    var slot = $("dp-cad-slot"), pc = box.querySelector(".dp-pc");
    if (!slot && !pc) return;
    var b = document.createElement("button"); b.type = "button"; b.id = "dii-cadeau-b";
    b.textContent = "🎁 Offrir Diisoo Pro à un proche au Sénégal";
    b.onclick = ouvrir;
    if (slot) { slot.appendChild(b); return; }   /* place prevue par diisoo-premium.js v4 */
    var carte = pc.closest(".dp-t") || pc.parentNode;
    carte.parentNode.insertBefore(b, carte.nextSibling);
  }
  setInterval(function () { try { poser(); } catch (e) {} }, 700);
  if (document.readyState === "complete") auRetour(); else window.addEventListener("load", auRetour);

  window.DiisooCadeau = { ouvrir: ouvrir };
})();
