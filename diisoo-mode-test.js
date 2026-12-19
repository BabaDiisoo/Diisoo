/* diisoo-mode-test.js v2 : mode test des nouveautés IA (Corrige-moi, comparaison des modèles, Comprendre mes fautes).
   Actif sur un appareil si :
   - un lien de test a été ouvert ici (?corrige=1, ?comparer=1, ?examia=1 ; =0 pour retirer), ou
   - le compte connecté est administrateur (fonction is_admin de Supabase). Ainsi le mode test marche aussi dans l'appli installée,
     où l'on ne peut pas ouvrir de lien. ?test=0 coupe le mode admin sur cet appareil, ?test=1 le remet.
   Les élèves ne voient rien de nouveau. Un petit badge « Mode test » s'affiche quand quelque chose est actif.
   La fonction Supabase vérifie toujours elle-même le compte admin pour la comparaison. */
(function () {
  "use strict";
  var CLES = { corrige: "diisoo_corrige_moi", comparer: "diisoo_comparer", examia: "diisoo_examia" };
  var ADMIN = "diisoo_test_admin", OFF = "diisoo_test_off";
  /* Ouverts à tous depuis le 19 déc. 2026 (décision de Babacar) : Corrige-moi et Comprendre mes fautes.
     Le comparateur de modèles (comparer) reste réservé au mode test / compte admin. ?corrige=0 ou ?examia=0 les retire sur un appareil. */
  var OUVERT = { corrige: true, examia: true };
  function lire(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ecrire(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }

  try {
    var p = new URLSearchParams(location.search);
    Object.keys(CLES).forEach(function (n) {
      var v = p.get(n);
      if (v === "1") ecrire(CLES[n], "1");
      if (v === "0") ecrire(CLES[n], OUVERT[n] ? "0" : null);
    });
    var t = p.get("test");
    if (t === "0") { ecrire(OFF, "1"); ecrire(ADMIN, null); }
    if (t === "1") ecrire(OFF, null);
  } catch (e) {}

  function admin() { return lire(ADMIN) === "1" && lire(OFF) !== "1"; }
  function actif(nom) {
    if (OUVERT[nom]) return lire(CLES[nom]) !== "0";
    return admin() || (CLES[nom] ? lire(CLES[nom]) === "1" : false);
  }
  function unActif() { return admin() || Object.keys(CLES).some(function (n) { return !OUVERT[n] && lire(CLES[n]) === "1"; }); }

  function badge() {
    if (!unActif() || !document.body || document.getElementById("diisoo-badge-test")) return;
    var b = document.createElement("div");
    b.id = "diisoo-badge-test";
    b.textContent = "Mode test";
    b.setAttribute("aria-hidden", "true");
    b.style.cssText = "position:fixed;left:8px;bottom:8px;z-index:9999;pointer-events:none;font:700 10px/1 sans-serif;" +
      "padding:4px 8px;border-radius:999px;border:1px solid #F28C28;color:#F28C28;background:rgba(11,15,28,.85)";
    document.body.appendChild(b);
  }

  function annoncer() { badge(); try { window.dispatchEvent(new Event("diisoo-mode-test")); } catch (e) {} }

  /* Vérifie le compte admin une fois la connexion Supabase prête (jusqu'à 60 s après l'ouverture). */
  var essais = 0, ecoute = false;
  async function verifierAdmin() {
    if (lire(OFF) === "1") return;
    var sb = null;
    try { sb = (typeof db !== "undefined" && db && db.rpc && db.auth) ? db : null; } catch (e) {}
    if (!sb) { if (++essais < 60) setTimeout(verifierAdmin, 1000); return; }
    /* Connexion faite plus tard (après les 60 s) : on revérifie à ce moment-là. */
    if (!ecoute) { ecoute = true; try { sb.auth.onAuthStateChange(function (ev) { if (ev === "SIGNED_IN") { essais = 0; verifierAdmin(); } }); } catch (e) {} }
    try {
      var s = await sb.auth.getSession();
      if (!s || !s.data || !s.data.session) { if (++essais < 60) setTimeout(verifierAdmin, 1000); return; }
      var r = await sb.rpc("is_admin");
      var etait = admin();
      if (r && !r.error && r.data === true) { ecrire(ADMIN, "1"); if (!etait) annoncer(); }
      else if (r && !r.error) ecrire(ADMIN, null);
    } catch (e) {}
  }

  window.DiisooTest = { actif: actif };
  function pret() { badge(); verifierAdmin(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pret); else pret();
})();
