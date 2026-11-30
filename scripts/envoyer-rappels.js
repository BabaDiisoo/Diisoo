/* Envoie les rappels Diisoo (Web Push). Lance par GitHub Actions toutes les 15 minutes.
   Secrets requis : SUPABASE_URL, SUPABASE_SERVICE_KEY. Les cles VAPID sont creees au premier lancement et gardees
   dans la table privee diisoo_config (jamais affichees : seule la cle publique apparait dans le journal).
   DRY_RUN=true : n'envoie rien, liste seulement ce qui partirait. */
const webpush = require("web-push");
const URL_ = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const KEY = process.env.SUPABASE_SERVICE_KEY || "";
const DRY = String(process.env.DRY_RUN || "").toLowerCase() === "true";
const FENETRE = 240; /* minutes apres l'heure choisie pendant lesquelles on peut encore envoyer */

function aEnvoyer(r, maintenant) {
  const auj = maintenant.toISOString().slice(0, 10);
  const mins = maintenant.getUTCHours() * 60 + maintenant.getUTCMinutes();
  if (!r.actif) return false;
  if (String(r.dernier_jour || "").slice(0, 10) === auj) return false;      /* a deja pratique aujourd'hui */
  if (r.dernier_envoi && String(r.dernier_envoi).slice(0, 10) === auj) return false; /* deja rappele aujourd'hui */
  const h = Number(r.minutes_utc);
  if (!isFinite(h)) return false;
  return mins >= h && mins < h + FENETRE;
}
function message(r) {
  const s = Number(r.serie) || 0;
  return s > 1
    ? { titre: "🔥 Ta série de " + s + " jours t'attend", corps: "2 minutes suffisent pour la garder.", url: "/?source=rappel" }
    : { titre: "Diisoo : tes phrases du jour", corps: "2 minutes d'anglais, ça compte. On y va ?", url: "/?source=rappel" };
}
async function api(chemin, opt) {
  const r = await fetch(URL_ + "/rest/v1/" + chemin, Object.assign({ headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json", Prefer: "return=minimal" } }, opt));
  if (!r.ok) throw new Error(chemin + " -> " + r.status + " " + (await r.text()).slice(0, 200));
  return r;
}
async function chargerCles() {
  const lu = await (await api("diisoo_config?cle=eq.vapid&select=valeur", { method: "GET" })).json();
  if (lu.length && lu[0].valeur && lu[0].valeur.priv) return lu[0].valeur;
  const k = webpush.generateVAPIDKeys();
  const v = { pub: k.publicKey, priv: k.privateKey };
  await api("diisoo_config", { method: "POST", body: JSON.stringify({ cle: "vapid", valeur: v }) });
  console.log("NOUVELLE CLE PUBLIQUE VAPID (a donner a Claude) :", v.pub);
  return v;
}
async function main() {
  if (!URL_ || !KEY) throw new Error("SUPABASE_URL / SUPABASE_SERVICE_KEY manquants");
  const cles = await chargerCles();
  webpush.setVapidDetails("mailto:babacardioum477@gmail.com", cles.pub, cles.priv);
  const lignes = await (await api("diisoo_push?actif=eq.true&select=*", { method: "GET" })).json();
  const maintenant = new Date();
  const dues = lignes.filter(r => aEnvoyer(r, maintenant));
  console.log("abonnes actifs:", lignes.length, "| a rappeler maintenant:", dues.length, DRY ? "(essai, rien n'est envoye)" : "");
  let ok = 0, ko = 0, morts = 0;
  for (const r of dues) {
    if (DRY) { console.log(" ->", r.endpoint.slice(-12), "serie", r.serie, "heure", r.minutes_utc); continue; }
    const cible = "endpoint=eq." + encodeURIComponent(r.endpoint);
    try {
      await webpush.sendNotification({ endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } }, JSON.stringify(message(r)), { TTL: 6 * 3600 });
      await api("diisoo_push?" + cible, { method: "PATCH", body: JSON.stringify({ dernier_envoi: maintenant.toISOString() }) });
      ok++;
    } catch (e) {
      if (e && (e.statusCode === 404 || e.statusCode === 410)) { morts++; try { await api("diisoo_push?" + cible, { method: "PATCH", body: JSON.stringify({ actif: false }) }); } catch (x) {} }
      else { ko++; console.log("echec:", r.endpoint.slice(-12), e && (e.statusCode || e.message)); }
    }
  }
  console.log("envoyes:", ok, "| desabonnes:", morts, "| echecs:", ko);
}
if (require.main === module) main().catch(e => { console.error(e.message); process.exit(1); });
module.exports = { aEnvoyer, message };
