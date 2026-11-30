/* Diisoo : cle publique des rappels, lue depuis Supabase (une seule source de verite).
   - tout abonnement push utilise la cle serveur (RPC cle_vapid_publique)
   - un telephone deja abonne avec l'ancienne cle est reabonne en silence puis reenregistre (RPC enregistrer_push)
   Interrupteur : ?rappelcle=0 */
(function () {
  "use strict";
  if (/[?&]rappelcle=0/.test(location.search) || window.__rappelCle) return;
  if (!("PushManager" in window) || !("serviceWorker" in navigator)) return;
  window.__rappelCle = 1;
  var LS = "diisoo_vapid_pub";
  function b64(s) {
    var p = "=".repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")), o = new Uint8Array(r.length);
    for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i);
    return o;
  }
  function buf(a) { return btoa(String.fromCharCode.apply(null, new Uint8Array(a))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function appel(nom, corps) {
    if (typeof SUPABASE_URL === "undefined" || typeof SUPABASE_KEY === "undefined") return Promise.reject(new Error("pas de config"));
    return fetch(SUPABASE_URL + "/rest/v1/rpc/" + nom, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY },
      body: JSON.stringify(corps || {})
    });
  }
  function cle() {
    try { var c = localStorage.getItem(LS); if (c) return Promise.resolve(c); } catch (e) {}
    return appel("cle_vapid_publique", {}).then(function (r) { return r.ok ? r.json() : null; }).then(function (v) {
      if (typeof v === "string" && v.length > 60) { try { localStorage.setItem(LS, v); } catch (e) {} return v; }
      return null;
    }).catch(function () { return null; });
  }
  var orig = PushManager.prototype.subscribe;
  PushManager.prototype.subscribe = function (opts) {
    var self = this, a = arguments;
    return cle().then(function (k) {
      if (k) a = [Object.assign({}, opts || {}, { userVisibleOnly: true, applicationServerKey: b64(k) })];
      return orig.apply(self, a);
    });
  };
  function minutesUtc(hhmm) {
    var h = (hhmm || "18:00").split(":"), d = new Date(), loc = (+h[0] || 0) * 60 + (+h[1] || 0);
    loc = Math.max(360, Math.min(1319, loc)); d.setHours(Math.floor(loc / 60), loc % 60, 0, 0);
    return d.getUTCHours() * 60 + d.getUTCMinutes();
  }
  function migrer() {
    try {
      if (Notification.permission !== "granted" || localStorage.getItem("diisoo_rappel_on") !== "1") return;
      Promise.all([cle(), navigator.serviceWorker.ready]).then(function (x) {
        var k = x[0], reg = x[1]; if (!k) return;
        return reg.pushManager.getSubscription().then(function (s) {
          if (!s) return;
          var cur = s.options && s.options.applicationServerKey ? new Uint8Array(s.options.applicationServerKey) : null, neuf = b64(k), pareil = !!cur && cur.length === neuf.length;
          if (pareil) for (var i = 0; i < cur.length; i++) if (cur[i] !== neuf[i]) { pareil = false; break; }
          if (pareil) return;
          return s.unsubscribe().then(function () { return reg.pushManager.subscribe({ userVisibleOnly: true }); }).then(function (n) {
            var o = null; try { o = JSON.parse(localStorage.getItem("diisoo_obj") || "null"); } catch (e) {}
            var st = 0; try { st = ((JSON.parse(localStorage.getItem("diisoo_streak") || "null")) || {}).count || 0; } catch (e) {}
            return appel("enregistrer_push", {
              p_endpoint: n.endpoint, p_p256dh: buf(n.getKey("p256dh")), p_auth: buf(n.getKey("auth")),
              p_minutes_utc: minutesUtc(o && o.heure), p_serie: st, p_but: (o && o.but) || "general",
              p_jour: new Date().toISOString().slice(0, 10), p_faits: (function () { try { return (typeof getDailyGoal === "function" ? getDailyGoal().done : 0) || 0; } catch (e) { return 0; } })()
            });
          });
        });
      }).catch(function () {});
    } catch (e) {}
  }
  setTimeout(migrer, 6000);
})();
