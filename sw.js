const VERSION = "diisoo-cache-v692";
/* Liste allégée : ne pas y ajouter les fichiers déjà regroupés dans diisoo-b1.js à b6.js, sinon le téléphone les télécharge deux fois. */
/* 1er janv. 2027 (lot 5) : retirés du préchargement : supabase-js de jsdelivr en version non module (jamais chargée : la page prend
   la copie locale supabase-js-2.118.0.js et diisoo-pro.js la version +esm) et le client Gradio (seulement pour la voix Oolel en ligne,
   inutile sans internet). Ils restent chargés à la demande comme avant. */
const SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./diisoo-update.js",
  "./diisoo-contenu-pro.js",
  "./diisoo-correction.js",
  "./diisoo-mode-test.js",
  "./diisoo-corrige-moi.js",
  "./diisoo-examen-ia.js",
  "./diisoo-examens-senegal.js",
  "./diisoo-sn-banque.js",
  "./diisoo-business-senegal.js",
  "./diisoo-parole.js",
  "./diisoo-ia.js",
  "./diisoo-chat.js",
  "./diisoo-menu.js",
  "./diisoo-onglets.js",
  "./diisoo-finitions.js",
  "./diisoo-debord.js",
  "./diisoo-revision-wo.js",
  "./diisoo-son-reponse.js",
  "./diisoo-offre.js",
  "./diisoo-mots-plus2.js",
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
  "./diisoo-lien-whatsapp.js",
  "./diisoo-wo-complement.js",
  "./diisoo-wo-voix.js",
  "./diisoo-drapeaux.js",
  "./diisoo-step4.js",
  "./diisoo-whatsapp.js",
  "./diisoo-config.js",
  "./diisoo-cadeau.js",
  "./diisoo-autoupdate.js", "./diisoo-field.js", "./diisoo-ai.js", "./diisoo-audio-cache.js", "./diisoo-precharge.js",
  "./diisoo-secteurs-loader.js",
  "./diisoo-entree.js",
  "./privacy.html",
  "./confidentialite.html",
  "./a-propos.html",
  "./about.html",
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
  "./diisoo-hors-ligne.js",
  "./pte-data.json",
  "./diisoo-ecran-simple.js",
  "./diisoo-mobilite.js",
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
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/+esm",
  "https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
];
const RUNTIME = "diisoo-runtime";
const EXCLUS = ["version.json", "supabase.co", "supabase.in", "query.wikidata.org", "hf.space", "huggingface.co", "gradio.live", "bictorys.com", "soynade"];

/* Préchargement par petits lots (au lieu de 155 téléchargements simultanés). Sur iPhone, lots de 6 et sans le bundle
   unique (1,1 Mo, simple secours) ni les bibliothèques externes : Safari manque de mémoire et ferme la page sinon. */
const IOS_SW = /iPhone|iPad|iPod/.test(self.navigator.userAgent || "");
const INUTILES_IOS = ["./diisoo-bundle.js", "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0", "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/+esm", "https://cdn.jsdelivr.net/npm/@gradio/client@2.9.0/dist/index.min.js", "./wolof_extraction_v1.json"];
function liste() {
  return IOS_SW ? SHELL.filter((u) => !INUTILES_IOS.includes(u)) : SHELL;
}
/* Mise a jour par fichiers changes : on repart de la copie de la version precedente et on ne telecharge que ce qui a change.
   Pour chaque fichier on redemande a l'hebergeur avec l'ETag garde (304 = identique : on recopie ; 200 = nouveau : on le range).
   Sans copie precedente, ou sans ETag, on telecharge en entier comme avant. La version reste ATOMIQUE : rien n'est servi
   tant que la nouvelle version n'est pas complete (voir plus bas). */
async function versionPrecedente() {
  try {
    const ks = (await caches.keys()).filter((k) => /^diisoo-cache-v\d+$/.test(k) && k !== VERSION);
    ks.sort((a, b) => parseInt(b.slice(14), 10) - parseInt(a.slice(14), 10));
    return ks.length ? await caches.open(ks[0]) : null;
  } catch (x) { return null; }
}
async function ranger(c, vieux, u) {
  try {
    const ancien = vieux ? await vieux.match(u) : null;
    const etag = ancien && ancien.headers.get("etag"), lm = ancien && ancien.headers.get("last-modified");
    if (ancien && (etag || lm)) {
      const h = new Headers();
      if (etag) h.set("If-None-Match", etag); else h.set("If-Modified-Since", lm);
      const r = await fetch(new Request(u, { headers: h, cache: "no-store" }));
      if (r.status === 304) { await c.put(u, ancien.clone()); return; }
      if (r.ok) { await c.put(u, r); return; }
    }
    /* 1er janv. 2027 : cache "no-cache" au lieu de "reload". Le navigateur redemande toujours a l'hebergeur si le fichier a change
       (jamais de copie ancienne, comme avant), mais s'il est identique (304) il reprend la copie qu'il vient de telecharger pour la page,
       au lieu de tout retelecharger : premiere visite = environ deux fois moins de donnees. */
    await c.add(new Request(u, { cache: "no-cache" }));
  } catch (x) {}
}
async function prechargerParLots(c, urls, taille, vieux) {
  for (let i = 0; i < urls.length; i += taille) {
    await Promise.all(urls.slice(i, i + taille).map((u) => ranger(c, vieux, u)));
  }
}

self.addEventListener("install", (e) => {
  e.waitUntil(
    Promise.all([caches.open(VERSION), versionPrecedente()]).then(([c, vieux]) => prechargerParLots(c, liste(), IOS_SW ? 6 : 12, vieux))
    /* 25 dec. : une MISE A JOUR ne prend plus la main toute seule. Elle attend que la page la demande a un moment calme
       (diisoo-update.js : eleve sorti de l'appli depuis l'accueil, ou appli fermee). Premiere installation : prise immediate. */
    .then(() => { if (!self.registration.active) return self.skipWaiting(); })
  );
});

self.addEventListener("message", (e) => {
  /* Seul diisoo-update.js v2 (moment calme) peut faire prendre la main a la nouvelle version.
     Les anciennes pages envoyaient SKIP_WAITING des le telechargement : ignore, la version attend la fermeture. */
  if (e.data && e.data.type === "SKIP_WAITING" && e.data.calme === true) self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== RUNTIME && !k.startsWith("diisoo-audio-")).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* VERSION ATOMIQUE. Tous les fichiers de l'application sont telecharges ensemble a l'installation et ne sont jamais
   remplaces un par un ensuite : une nouvelle version ne peut donc plus se melanger avec l'ancienne.
   - Fichiers de la version : toujours pris dans ce jeu (rapide et hors ligne).
   - Autres fichiers de code : reseau d'abord, copie de secours rangee dans la version.
   - Sons, images, bibliotheques externes : cache d'abord, rafraichis en arriere-plan (ne dependent pas de la version). */
const CODE = /\.(js|html|css|json|webmanifest)$/i;
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (EXCLUS.some((x) => req.url.includes(x))) return;
  if (req.headers.has("range")) return;
  if (!/^https?:/i.test(req.url)) return;
  const url = new URL(req.url), ici = url.origin === self.location.origin;

  e.respondWith((async () => {
    const coque = await caches.open(VERSION);
    const dedans = await coque.match(req, { ignoreSearch: true });
    if (dedans) return dedans;
    if (ici && (req.mode === "navigate" || CODE.test(url.pathname))) {
      try {
        const res = await Promise.race([fetch(req), new Promise((_, non) => setTimeout(non, 8000))]);
        if (res && res.ok) coque.put(req, res.clone()).catch(() => {});
        return res;
      } catch (x) {
        if (req.mode === "navigate") return (await coque.match("./index.html")) || Response.error();
        return Response.error();
      }
    }
    const rt = await caches.open(RUNTIME);
    const ancien = await rt.match(req);
    const reseau = fetch(req).then((res) => { if (res && (res.ok || res.type === "opaque")) rt.put(req, res.clone()).catch(() => {}); return res; }).catch(() => null);
    if (ancien) { e.waitUntil(reseau); return ancien; }
    return (await reseau) || Response.error();
  })());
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
      tag: d.tag || "diisoo-rappel", renotify: false,
      data: { url: d.url || "/?source=rappel", admin: !!d.admin } /* 1er janv. 2027 : alertes d'achat de l'administrateur, hors du compte des rappels */
    }).then(function () { return d.admin ? null : journalRappel("rappel_affiche", ""); }, function (err) { return journalRappel("rappel_erreur", err && err.message); })
  ]));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const admin = !!(e.notification.data && e.notification.data.admin);
  if (!admin) e.waitUntil(journalRappel("rappel_clic", ""));
  const url = (e.notification.data && e.notification.data.url) || "/?source=rappel";
  if (admin) { e.waitUntil(self.clients.openWindow(url)); return; }
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    /* 24 dec. : le rappel ouvre la mission du jour, meme si Diisoo est deja ouvert (avant : simple retour a l'ecran en cours) */
    for (const c of cs) {
      if ("focus" in c) return c.focus().then(function (w) { try { if (w && w.navigate && /mission=1/.test(url)) return w.navigate(url); } catch (x) {} return w; });
    }
    return self.clients.openWindow(url);
  }));
});
