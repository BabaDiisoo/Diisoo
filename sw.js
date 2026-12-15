const VERSION = "diisoo-cache-v379";
/* Liste allégée : ne pas y ajouter les fichiers déjà regroupés dans diisoo-b1.js à b6.js, sinon le téléphone les télécharge deux fois. */
const SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./diisoo-update.js",
  "./diisoo-correction.js",
  "./diisoo-b1.js",
  "./diisoo-b2.js",
  "./diisoo-b3.js",
  "./diisoo-b4.js",
  "./diisoo-b5.js",
  "./diisoo-b6.js",
  "./diisoo-pro.js",
  "./synchro.js",
  "./pwa-install.js",
  "./diisoo-tapis.js",
  "./diisoo-step4.js",
  "./diisoo-whatsapp.js",
  "./diisoo-autoupdate.js", "./diisoo-field.js", "./diisoo-ai.js", "./diisoo-audio-cache.js",
  "./diisoo-secteurs-loader.js",
  "./diisoo-entree.js",
  "./privacy.html",
  "./confidentialite.html",
  "./diisoo-ios-fix.js",
  "./diisoo-ios-sonde.js",
  "./diisoo-premier-pas.js",
  "./diisoo-ielts-p1.js",
  "./diisoo-ielts-p2.js",
  "./diisoo-ielts-p3.js",
  "./diisoo-ielts-p4.js",
  "./diisoo-ielts-p5.js",
  "./diisoo-ielts-p6.js",
  "./diisoo-ielts-b2.js",
  "./diisoo-toefl.js",
  "./toefl-data.json",
  "./toefl-full-test-01.json",
  "./toefl-full-test-02.json",
  "./diisoo-toeic.js",
  "./toeic-data.json",
  "./toeic-full-test-01.json",
  "./diisoo-cambridge.js",
  "./cambridge-data.json",
  "./cambridge-a2-full-01.json",
  "./cambridge-b1-full-01.json",
  "./cambridge-b2-full-01.json",
  "./diisoo-duolingo.js",
  "./duolingo-data.json",
  "./duolingo-full-test-01.json",
  "./diisoo-pte.js",
  "./diisoo-voix-en.js",
  "./diisoo-voix-wo.js",
  "./pte-data.json",
  "./diisoo-ecran-simple.js",
  "./diisoo-parcours.js",
  "./diisoo-salon.js",
  "./diisoo-mots-plus.js",
"./supabase-js-2.118.0.js",
  "./diisoo-tests-extra.js",
  "./diisoo-focus.js",
  "./diisoo-exams.js",
  "./diisoo-images.js",
  "./diisoo-piliers-1-2.js",
  "./diisoo-pilier3-business.js",
  "./diisoo-pilier4-ielts.js",
  "./wolof_extraction_v1.json",
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0",
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/+esm",
  "https://cdn.jsdelivr.net/npm/@gradio/client@2.9.0/dist/index.min.js",
  "https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
];
const EXCLUS = ["version.json", "supabase.co", "supabase.in", "query.wikidata.org", "hf.space", "huggingface.co", "gradio.live", "paytech.sn", "soynade"];

/* Préchargement par petits lots (au lieu de 155 téléchargements simultanés). Sur iPhone, lots de 6 et sans le bundle
   unique (1,1 Mo, simple secours) ni les bibliothèques externes : Safari manque de mémoire et ferme la page sinon. */
const IOS_SW = /iPhone|iPad|iPod/.test(self.navigator.userAgent || "");
const INUTILES_IOS = ["./diisoo-bundle.js", "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0", "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/+esm", "https://cdn.jsdelivr.net/npm/@gradio/client@2.9.0/dist/index.min.js", "./wolof_extraction_v1.json"];
function liste() {
  return IOS_SW ? SHELL.filter((u) => !INUTILES_IOS.includes(u)) : SHELL;
}
async function prechargerParLots(c, urls, taille) {
  for (let i = 0; i < urls.length; i += taille) {
    await Promise.all(urls.slice(i, i + taille).map((u) => c.add(u).catch(() => {})));
  }
}

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERSION).then((c) => prechargerParLots(c, liste(), IOS_SW ? 6 : 12))
  );
});

self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSION && !k.startsWith("diisoo-audio-")).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function garder(req, res) {
  if (res && (res.ok || res.type === "opaque")) {
    const copie = res.clone();
    caches.open(VERSION).then((c) => c.put(req, copie)).catch(() => {});
  }
  return res;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (EXCLUS.some((x) => req.url.includes(x))) return;
  if (req.headers.has("range")) return;
  if (!/^https?:/i.test(req.url)) return;

  e.respondWith(
    caches.match(req, { ignoreSearch: req.mode === "navigate" }).then((cache) => {
      const reseau = fetch(req).then((res) => garder(req, res)).catch(() => null);
      if (cache) {
        e.waitUntil(reseau);
        return cache;
      }
      return reseau.then((res) => {
        if (res) return res;
        if (req.mode === "navigate") return caches.match("./index.html");
        return Response.error();
      });
    })
  );
});

/* journal des rappels : savoir si la notification est recue et cliquee (type action, ecran sw) */
function journalRappel(nom, detail) {
  try {
    return fetch("https://jkwtyoefqvafnlqkhium.supabase.co/rest/v1/diisoo_evenements", {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: "sb_publishable__lzrlmMaJdFC_kav6DkfEA_UbH6DiTC", Authorization: "Bearer sb_publishable__lzrlmMaJdFC_kav6DkfEA_UbH6DiTC", Prefer: "return=minimal" },
      body: JSON.stringify({ anon: "sw" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), type: "action", nom: nom, detail: String(detail || "").slice(0, 200), ecran: "sw", version: "sw" })
    }).catch(function () {});
  } catch (x) { return Promise.resolve(); }
}

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.titre || "Diisoo", {
      body: d.corps || "Ton objectif du jour t'attend.",
      icon: "./icon-192.png", badge: "./badge-96.png",
      tag: "diisoo-rappel", renotify: false,
      data: { url: d.url || "/?source=rappel" }
    }).then(function () { return journalRappel("rappel_affiche", ""); }, function (err) { return journalRappel("rappel_erreur", err && err.message); })
  ]));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(journalRappel("rappel_clic", ""));
  const url = (e.notification.data && e.notification.data.url) || "/?source=rappel";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ("focus" in c) return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
