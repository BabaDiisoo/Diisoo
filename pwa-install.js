/* pwa-install.js v7 (25 déc. 2026 23:30 : flèche en diagonale vers le coin, fenêtre TikTok en une ligne, ?enfant2=0 coupe).
 * v6 (25 déc. 2026 soir : mode « enfant de 7 ans », grande flèche vers le vrai bouton du téléphone, ?enfant=0 coupe).
 * v5 (25 déc. 2026 : fenêtre « Sors de TikTok » sans faux bouton, voir sortir2).
 * v4 (24 déc. 2026, demande de Babacar : « le bouton Installer ne mène nulle part »).
 * Causes trouvées : (1) sur ordinateur, l'écran « fait pour ton téléphone » faisait copier un lien ?garder=1 qui, ouvert sur l'ordinateur, rouvrait le même écran (boucle) ;
 * (2) quand Diisoo est déjà installé, Chrome ne propose plus l'installation et le bouton restait visible ; (3) dans TikTok/Instagram, « Ouvrir dans Chrome/Safari » a échoué 8 fois sur 8 (installer_sortir_bloque).
 * v4 : l'appli déjà installée est reconnue (getInstalledRelatedApps, manifest related_applications) et le bouton se cache ; ordinateur = installation directe si Chrome la permet,
 * sinon « Ouvrir dans l'appli » / ⊕ en haut à droite + QR code pour le téléphone ; ?garder=1 ne rouvre plus rien sur ordinateur ; dans les applis, le geste ⋯ passe en premier.
 * v3 (22 déc. 2026) : plus aucune impasse.
 * Android : on attend que le téléphone soit prêt (installation en UN toucher) avant de proposer les gestes à la main, qui créaient parfois un simple raccourci.
 * Applis (TikTok, Google...) et navigateurs sans installation : le bouton, l'autre chemin et le lien à copier sont sur le même écran. Ordinateur : son propre écran.
 * v2 : « Garder Diisoo », UNE seule fenêtre d'installation, dans l'application, sans changer de page.
 * Mesure du 14 au 21 déc. : 19 personnes sur iPhone ont touché « C'est fait », une seule a ouvert Diisoo depuis son icône.
 * Causes traitées : gestes différents selon l'iPhone et le navigateur (depuis iOS 26, « Partager » est caché derrière ⋯ dans Safari),
 * applis (TikTok, Google...) d'où l'installation est impossible, et « C'est fait » cru sur parole.
 * Chaque téléphone voit seulement SES gestes. L'installation compte quand l'icône est vraiment ouverte (app_ouverte).
 * Essai d'un cas sur ordinateur : ?cas=safari26 (direct, safari, chromeios, appios, appandroid, samsung, android, ordinateur). */
(function () {
  "use strict";
  const UA = navigator.userAgent || "";
  const standalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  const suivi = (n, d) => { try { if (window.DiisooSuivi && DiisooSuivi.noter) DiisooSuivi.noter("action", n, d || ""); } catch (e) {} };
  const lire = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const ecrire = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  const IOS = /iPhone|iPad|iPod/.test(UA);
  if (standalone()) {
    /* la preuve d'une vraie installation : Diisoo ouvert depuis son icône */
    setTimeout(() => suivi("app_ouverte", (IOS ? "iphone" : /Android/.test(UA) ? "android" : "autre") + (lire("diisoo_app_ouverte") ? "|retour" : "|premiere")), 3500);
    setTimeout(() => ecrire("diisoo_app_ouverte", "1"), 4500);
    return;
  }
  let invite = null, installee = lire("diisoo_app_installee") === "1", forme = "";
  try { forme = new URLSearchParams(location.search).get("cas") || ""; } catch (e) {}

  const MOBILE = IOS || /Android/.test(UA);
  /* 24 déc. : Diisoo déjà installé sur cet appareil ? (Chrome Android, et ordinateur quand le navigateur le permet) */
  function verifierInstallee() {
    try {
      if (!navigator.getInstalledRelatedApps) return;
      navigator.getInstalledRelatedApps().then((l) => {
        if (l && l.length) { const avant = installee; installee = true; ecrire("diisoo_app_installee", "1"); if (!avant) suivi("installer_deja", MOBILE ? "mobile" : "ordinateur"); regler(); }
      }).catch(() => {});
    } catch (e) {}
  }
  function cas() {
    if (forme) return forme;
    if (/musical_ly|TikTok|Bytedance|Instagram|FBAN|FBAV|Snapchat/i.test(UA) || /GSA\//.test(UA)) return IOS ? "appios" : "appandroid";
    if (invite) return "direct";
    if (installee) return "deja";
    if (!MOBILE) return "ordinateur";
    /* page ouverte à l'intérieur d'une autre appli, ou navigateur Android qui ne sait pas installer : on passe par Chrome ou Safari */
    if (/; wv\)|OPR\/|Opera|Firefox|MiuiBrowser|UCBrowser|HuaweiBrowser|PHX\/|HiBrowser|DuckDuckGo/i.test(UA) && !IOS) return "appandroid";
    if (IOS && !/Safari\//.test(UA)) return "appios";
    if (IOS) {
      if (/CriOS|EdgiOS|FxiOS/.test(UA)) return "chromeios";
      /* depuis iOS 26, Safari annonce toujours « iPhone OS 18_x » : la vraie version est dans Version/ */
      return +((/Version\/(\d+)/.exec(UA) || [])[1] || 0) >= 26 ? "safari26" : "safari";
    }
    return /SamsungBrowser/i.test(UA) ? "samsung" : "android";
  }
  const PARTAGE = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg>';
  const PLUS = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
  const AJOUT = [PLUS, "Descends, puis touche <b>« Sur l'écran d'accueil »</b>"], FIN = ["✓", "Touche <b>« Ajouter »</b>"];
  const GESTES = {
    safari26: { ou: "bas", l: [["⋯", "Touche <b>⋯</b> en bas de l'écran"], [PARTAGE, "Touche <b>« Partager »</b>"], AJOUT, FIN] },
    safari: { ou: "bas", l: [[PARTAGE, "Touche <b>Partager</b> en bas de l'écran"], AJOUT, FIN] },
    chromeios: { ou: "haut", l: [[PARTAGE, "Touche <b>Partager</b> en haut, à côté de l'adresse"], AJOUT, FIN] },
    samsung: { ou: "bas", l: [["≡", "Touche <b>≡</b> en bas à droite"], ["＋", "Touche <b>« Ajouter la page à »</b>, puis <b>« Écran d'accueil »</b>"], FIN] },
    android: { ou: "haut", l: [["⋮", "Touche <b>⋮</b> en haut à droite"], ["📲", "Touche <b>« Ajouter à l'écran d'accueil »</b>"], ["✓", "Touche <b>« Installer »</b> (pas « Créer un raccourci »)"]] }
  };
  const CSS =
    "#gd{position:fixed;inset:0;z-index:2147483000;background:rgba(5,8,16,.9);display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,-apple-system,Roboto,sans-serif}" +
    "#gd.gd-bas{align-items:flex-start;padding-top:calc(20px + env(safe-area-inset-top))}#gd.gd-haut{align-items:flex-end;padding-bottom:calc(20px + env(safe-area-inset-bottom))}" +
    "#gd .bx{width:100%;max-width:420px;max-height:calc(100dvh - 110px);overflow-y:auto;background:#111727;border:1px solid #2A3654;border-radius:22px;padding:18px 16px 12px;color:#F6F1E7;text-align:center}" +
    "#gd .tt{display:flex;align-items:center;gap:12px;text-align:left;margin-bottom:12px}#gd .tt img{width:52px;height:52px;border-radius:13px}#gd h3{font-size:20px;font-weight:800;margin:0;line-height:1.2}#gd p{font-size:15px;color:#C9BFA8;margin:3px 0 0;line-height:1.4}" +
    "#gd ol{list-style:none;margin:0 0 12px;padding:0;display:flex;flex-direction:column;gap:8px}#gd li{display:flex;align-items:center;gap:12px;text-align:left;background:#0B0F1C;border:1px solid #1E2740;border-radius:14px;padding:10px 12px;font-size:16px;line-height:1.35}" +
    "#gd li i{flex:none;width:42px;height:42px;border-radius:11px;background:#F6F1E7;color:#141A2B;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:24px;font-weight:900}" +
    "#gd .go{display:flex;align-items:center;justify-content:center;width:100%;min-height:58px;border:0;border-radius:18px;background:#25D366;color:#06210F;font:800 18px system-ui,sans-serif;text-decoration:none;box-sizing:border-box}" +
    "#gd .no{width:100%;min-height:46px;margin-top:4px;border:0;background:none;color:#A69C86;font:600 15px system-ui,sans-serif}" +
    "#gd .gd-fl{position:fixed;left:50%;margin-left:-22px;width:44px;font-size:40px;line-height:1;text-align:center;color:#25D366;font-weight:900;animation:gdf .7s ease-in-out infinite alternate}" +
    "#gd.gd-bas .gd-fl{bottom:calc(4px + env(safe-area-inset-bottom))}#gd.gd-haut .gd-fl{top:calc(4px + env(safe-area-inset-top));left:auto;right:12px}@keyframes gdf{to{transform:translateY(8px)}}" +
    "@media (prefers-reduced-motion:reduce){#gd .gd-fl{animation:none}}" +
    /* 24 déc. (objectif « un enfant de 7 ans y arrive seul ») : étapes numérotées, et dessin du menu de l'appli pour sortir de TikTok */
    "#gd li em{flex:none;width:18px;font-style:normal;font-weight:900;font-size:20px;color:#25D366;text-align:center}" +
    "#gd .mk{display:flex;align-items:center;justify-content:space-between;height:46px;margin:2px 0 6px;padding:0 10px 0 14px;background:#0B0F1C;border:1px solid #1E2740;border-radius:12px;color:#6F7894;font-size:13px}" +
    "#gd .mk b{width:36px;height:36px;border-radius:50%;border:3px solid #25D366;display:flex;align-items:center;justify-content:center;color:#F6F1E7;font-size:22px;line-height:1;animation:gdp 1s ease-in-out infinite alternate}@keyframes gdp{to{transform:scale(1.12)}}" +
    "#gd .mn{display:flex;align-items:center;gap:10px;margin:2px 0 6px;padding:11px 12px;background:#F6F1E7;color:#141A2B;border-radius:12px;font-weight:800;font-size:15px;text-align:left;box-shadow:0 0 0 3px #25D366}" +
    "#gd .et{display:flex;align-items:center;gap:8px;margin:8px 0 2px;font-weight:800;font-size:16px;text-align:left}#gd .et em{font-style:normal;color:#25D366;font-size:20px}";
  /* 25 déc. soir (Babacar : « qu'un enfant de 7 ans puisse installer », capture TikTok Android) : la petite flèche verte tombait sur le bouton « Install » de la page
     et semblait le montrer. Mode « enfant » : fond opaque (la page ne se voit plus), très grande flèche animée qui pointe le VRAI bouton du téléphone
     (⋯ en haut à droite dans TikTok, ⋯ en bas à droite dans Safari d'iOS 26, Partager en bas au milieu avant iOS 26), une bulle « Touche ici », moins de mots.
     Interrupteur : ?enfant=0 remet l'affichage d'avant sur ce téléphone, ?enfant=1 le nouveau (par défaut : nouveau). */
  const ENFANT = (() => { try { const m = /[?&]enfant=([01])/.exec(location.search); if (m) ecrire("diisoo_enfant", m[1]); } catch (e) {} return lire("diisoo_enfant") !== "0"; })();
  const CSS_ENFANT =
    "#gd.gd-enf{background:rgba(5,8,16,.97)}" +
    "#gd.gd-enf .gd-fl{display:none}" +
    "#gd .gd-gf{position:fixed;z-index:2;display:flex;flex-direction:column;align-items:center;pointer-events:none;color:#25D366;font-family:system-ui,sans-serif}" +
    "#gd .gd-gf b{display:block;font-size:92px;line-height:.8;font-weight:900;text-shadow:0 0 18px rgba(37,211,102,.55);animation:gdg .6s ease-in-out infinite alternate}" +
    "#gd .gd-gf span{display:block;margin:4px 0;padding:7px 13px;border-radius:999px;background:#25D366;color:#06210F;font:900 17px system-ui,sans-serif;white-space:nowrap;box-shadow:0 4px 14px rgba(0,0,0,.5)}" +
    "#gd .gd-gf.hd{top:calc(2px + env(safe-area-inset-top));right:4px}#gd .gd-gf.hd b{animation-name:gdgh}" +
    "#gd .gd-gf.bd{bottom:calc(2px + env(safe-area-inset-bottom));right:4px;flex-direction:column-reverse}" +
    "#gd .gd-gf.bc{bottom:calc(2px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);flex-direction:column-reverse}" +
    "@keyframes gdg{to{transform:translateY(14px)}}@keyframes gdgh{from{transform:translateY(10px)}to{transform:translateY(-4px)}}" +
    "#gd .gd-gf.gd-fort b{color:#F5D58A;animation-duration:.22s}" +
    "@media (prefers-reduced-motion:reduce){#gd .gd-gf b{animation:none}}" +
    "#gd.gd-enf.gd-haut{align-items:flex-end}#gd.gd-enf.gd-bas{align-items:flex-start;padding-top:calc(14px + env(safe-area-inset-top))}" +
    "#gd.gd-enf.gd-bas .bx{max-height:calc(100dvh - 170px)}#gd.gd-enf.gd-haut .bx{max-height:calc(100dvh - 170px)}" +
    "#gd .ge{display:flex;align-items:center;gap:12px;margin:8px 0;padding:10px 12px;background:#0B0F1C;border:1px solid #1E2740;border-radius:16px;text-align:left;font-size:18px;font-weight:800;line-height:1.3}" +
    "#gd .ge>em{flex:none;font-style:normal;color:#25D366;font-size:24px;font-weight:900;width:18px;text-align:center}" +
    "#gd .ge>i{flex:none;width:54px;height:54px;border-radius:14px;background:#F6F1E7;color:#141A2B;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:28px;font-weight:900}" +
    "#gd .ge>i svg{width:30px;height:30px}" +
    "#gd .ge .pi{display:inline-block;margin-top:4px;padding:6px 10px;border-radius:9px;background:#DFF7E8;color:#141A2B;font-size:15px;font-weight:800;outline:2px solid #25D366}";
  /* 25 déc. 23:25 (Babacar : « la flèche doit être en 135 degrés », « plus simple pour un enfant de 7 ans ») : flèche en diagonale qui pointe le coin du vrai bouton,
     doigt 👆 dans la bulle, fenêtre TikTok réduite à une ligne « Touche ⋯ là-haut » + un seul dessin ⋯ → Ouvrir dans le navigateur.
     Interrupteur : ?enfant2=0 remet la flèche droite et les 2 étapes du 25 déc. soir (?enfant=0 coupe tout le mode enfant). */
  const ENFANT2 = (() => { try { const m = /[?&]enfant2=([01])/.exec(location.search); if (m) ecrire("diisoo_enfant2", m[1]); } catch (e) {} return lire("diisoo_enfant2") !== "0"; })();
  const FLECHE = '<svg viewBox="0 0 100 100" width="104" height="104" aria-hidden="true"><path d="M50 8 L88 50 H64 V92 H36 V50 H12 Z" fill="#25D366" stroke="#06210F" stroke-width="3" stroke-linejoin="round"/></svg>';
  const CSS_ENFANT2 =
    "#gd .gd-gf.d2{flex-direction:column;align-items:flex-end}" +
    "#gd .gd-gf.d2 i{display:block;line-height:0;filter:drop-shadow(0 0 14px rgba(37,211,102,.6))}" +
    "#gd .gd-gf.d2.hd i{transform:rotate(45deg);animation:gd2h .55s ease-in-out infinite alternate}" +
    "#gd .gd-gf.d2.bd{flex-direction:column-reverse}#gd .gd-gf.d2.bd i{transform:rotate(135deg);animation:gd2b .55s ease-in-out infinite alternate}" +
    "#gd .gd-gf.d2.bc{align-items:center}#gd .gd-gf.d2.bc i{transform:rotate(180deg);animation:gd2c .55s ease-in-out infinite alternate}" +
    "@keyframes gd2h{from{transform:translate(-16px,16px) rotate(45deg)}to{transform:translate(0,0) rotate(45deg)}}" +
    "@keyframes gd2b{from{transform:translate(-16px,-16px) rotate(135deg)}to{transform:translate(0,0) rotate(135deg)}}" +
    "@keyframes gd2c{from{transform:translateY(-16px) rotate(180deg)}to{transform:translateY(0) rotate(180deg)}}" +
    "#gd .gd-gf.d2 span{margin:-6px 22px 0 0;font-size:19px}#gd .gd-gf.d2.bd span,#gd .gd-gf.d2.bc span{margin:0 22px -6px 0}#gd .gd-gf.d2.bc span{margin-right:0}" +
    "#gd .gd-gf.d2.gd-fort span{background:#F5D58A}" +
    "@media (prefers-reduced-motion:reduce){#gd .gd-gf.d2 i{animation:none!important}}" +
    "#gd .g1{display:flex;align-items:center;justify-content:center;gap:10px;margin:6px 0 12px;padding:14px 10px;background:#0B0F1C;border:2px dashed #2A3654;border-radius:18px}" +
    "#gd .g1 i{flex:none;width:64px;height:64px;border-radius:16px;background:#F6F1E7;color:#141A2B;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:34px;font-weight:900}" +
    "#gd .g1 b{font-size:30px;color:#25D366}#gd .g1 .pi{display:inline-block;border-radius:10px;background:#DFF7E8;color:#141A2B;font-weight:800;outline:2px solid #25D366;font-size:16px;padding:9px 11px;text-align:left;line-height:1.25}";
  let coinSuivant = null; /* {c:"hd"|"bd"|"bc", t:"Touche ici"} : posé juste avant dessiner() */
  let boite = null, origine = "", vue = "";
  const q = (s) => boite && boite.querySelector(s);
  function fermer(raison) { if (!boite) return; if (raison) suivi("installer_ferme", vue + "|" + raison); boite.remove(); boite = null; vue = ""; }
  function dessiner(cls, titre, sous, corps) {
    if (!document.getElementById("gd-css")) { const st = document.createElement("style"); st.id = "gd-css"; st.textContent = CSS; document.head.appendChild(st); }
    if (!boite) { boite = document.createElement("div"); boite.id = "gd"; boite.setAttribute("role", "dialog"); boite.setAttribute("aria-modal", "true"); boite.setAttribute("aria-label", "Garder Diisoo"); document.body.appendChild(boite); }
    boite.className = cls ? "gd-" + cls : "";
    boite.innerHTML = '<div class="bx"><div class="tt"><img src="icon-192.png" alt=""><div><h3>' + titre + "</h3><p>" + sous + "</p></div></div>" + corps + "</div>" + (cls ? '<div class="gd-fl" aria-hidden="true">' + (cls === "bas" ? "↓" : "↑") + "</div>" : "");
    const gc = coinSuivant; coinSuivant = null;
    if (ENFANT && gc && cls) {
      if (!document.getElementById("gd-css-enf")) { const st = document.createElement("style"); st.id = "gd-css-enf"; st.textContent = CSS_ENFANT; document.head.appendChild(st); }
      boite.classList.add("gd-enf");
      const g = document.createElement("div"); g.className = "gd-gf " + gc.c; g.setAttribute("aria-hidden", "true");
      if (ENFANT2) {
        if (!document.getElementById("gd-css-enf2")) { const st = document.createElement("style"); st.id = "gd-css-enf2"; st.textContent = CSS_ENFANT2; document.head.appendChild(st); }
        g.classList.add("d2"); g.innerHTML = "<i>" + FLECHE + "</i><span>👆 " + gc.t + "</span>";
      } else g.innerHTML = "<b>" + (gc.c === "hd" ? "↑" : "↓") + "</b><span>" + gc.t + "</span>";
      boite.appendChild(g);
      suivi("installer_enfant_vue", vue + "|" + gc.c);
    }
    const non = q(".no"); if (non && !non.onclick) non.onclick = () => fermer("plus_tard");
  }
  /* voix wolof déjà validées ; les gestes d'iOS 26 et de Chrome n'ont pas encore la leur : pas de bouton plutôt qu'une mauvaise consigne */
  const VOIX = { direct: "installer", android: "installer", safari: "iphone", appandroid: "sortie-tiktok2", appios: "sortie-tiktok2" }; /* sortie-tiktok : vocal Oolel envoyé par Babacar le 25 déc. 23:40, silences retirés */
  function son(c) {
    const t = q(".tt"); if (!VOIX[c] || !t) return;
    const s = document.createElement("button"); s.type = "button"; s.textContent = "🔊"; s.setAttribute("aria-label", "Écouter en wolof");
    s.style.cssText = "margin-left:auto;flex:none;width:48px;height:48px;border:0;border-radius:50%;background:#F5A524;font-size:22px";
    s.onclick = () => { try { new Audio("aide-installation/" + VOIX[c] + ".mp3").play().catch(() => {}); } catch (e) {} };
    t.appendChild(s);
  }
  const NON = '<button type="button" class="no">Plus tard</button>';
  function lienSortie() { let r = ""; try { r = window.DiisooSuivi && DiisooSuivi.anon ? "&r=" + DiisooSuivi.anon() : ""; } catch (e) {} return "diisoo.sn/?garder=1&source=" + (/TikTok|musical_ly|Bytedance/i.test(UA) ? "tiktok" : "appli") + r; }
  function copier(b) {
    const u = "https://" + lienSortie(), ok = () => { b.textContent = "✅ Copié. Colle-le dans " + (IOS ? "Safari" : /Android/.test(UA) ? "Chrome" : "ton téléphone"); suivi("installer_copier", vue); };
    const secours = () => { try { const t = document.createElement("textarea"); t.value = u; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); ok(); } catch (e) { b.textContent = "Écris dans le navigateur : diisoo.sn"; } };
    try { navigator.clipboard.writeText(u).then(ok, secours); } catch (e) { secours(); }
  }
  /* 25 déc. (Babacar, capture Android) : le cadre vert « Ouvrir dans le navigateur » ressemblait à un bouton ; le toucher lançait l'ouverture forcée
     et TikTok affichait « L'action ne peut pas être réalisée ». Le bouton gris « Essayer d'ouvrir dans Chrome » n'a marché pour personne (9 sur 9).
     v5 : deux dessins du vrai menu de l'appli, qui ne font rien quand on les touche (sauf montrer la flèche), plus de bouton gris, « Copier le lien » et « Plus tard » gardés.
     Interrupteur : ?sortie2=0 remet l'ancienne fenêtre sur ce téléphone, ?sortie2=1 la nouvelle (par défaut : nouvelle). */
  const SORTIE2 = (() => { try { const m = /[?&]sortie2=([01])/.exec(location.search); if (m) ecrire("diisoo_sortie2", m[1]); } catch (e) {} return lire("diisoo_sortie2") !== "0"; })();
  function sortir(c) {
    const nav = c === "appios" ? "Safari" : "Chrome", lien = lienSortie();
    const appli = /TikTok|musical_ly|Bytedance/i.test(UA) ? "TikTok" : /Instagram/i.test(UA) ? "Instagram" : /FBAN|FBAV/.test(UA) ? "Facebook" : "cette appli";
    if (SORTIE2) return sortir2(c, nav, appli);
    const cible = c === "appios" ? "x-safari-https://" + lien : "intent://" + lien + "#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.android.chrome;S.browser_fallback_url=" + encodeURIComponent("https://" + lien) + ";end";
    /* 24 déc. : le bouton « Ouvrir dans … » échouait 8 fois sur 8 dans ces applis ; le geste ⋯ passe en premier, le bouton reste en second */
    dessiner("haut", "Sors de " + appli, "Pour garder Diisoo, ouvre-le dans " + nav + ". 2 touches :",
      '<div class="et"><em>1</em>Touche ⋯ en haut à droite</div><div class="mk"><span>' + appli + '</span><b>⋯</b></div>' +
      '<div class="et"><em>2</em>Touche :</div><div class="mn">🌐 Ouvrir dans le navigateur</div>' +
      '<a class="go" id="gd-sortir" style="background:#1E2740;color:#F6F1E7;min-height:50px;font-size:16px;margin-top:10px">Essayer d\'ouvrir dans ' + nav + '</a><button type="button" class="go" id="gd-copier" style="background:none;color:#C9BFA8;min-height:44px;font-size:15px;margin-top:6px">📋 Copier le lien</button>' + NON);
    q("#gd-sortir").setAttribute("href", cible);
    q("#gd-sortir").onclick = () => {
      suivi("installer_sortir", c);
      setTimeout(() => { if (boite && vue === c && document.visibilityState !== "hidden") suivi("installer_sortir_bloque", c); }, 1800);
    };
    q("#gd-copier").onclick = (e) => copier(e.currentTarget);
    /* un enfant touche le dessin : on tente aussi l'ouverture (rien de pire qu'un dessin qui ne répond pas) */
    [q(".mk"), q(".mn")].forEach((el) => { if (el) { el.style.cursor = "pointer"; el.onclick = () => q("#gd-sortir").click(); } });
  }
  function sortir2(c, nav, appli) {
    let EN = false; try { EN = (window.DiisooLang && DiisooLang.actuelle === "en") || lire("diisoo_lang") === "en"; } catch (e) {}
    const T = EN
      ? { t: "Open Diisoo in " + nav, s: "It doesn't work well inside " + appli + ".", e1: "Tap <b>⋯</b> at the very top right", e2: "In " + appli + "'s menu, tap:", m: "Open in browser", d: "Picture only", h: "This is a picture. Tap the real <b>⋯</b> at the very top of your screen ↑", cp: "📋 Copy the link", non: "Later" }
      : { t: "Ouvre Diisoo dans " + nav, s: "Dans " + appli + ", Diisoo marche mal.", e1: "Touche <b>⋯</b> tout en haut à droite", e2: "Dans le menu de " + appli + ", touche :", m: "Ouvrir dans le navigateur", d: "Dessin", h: "Ceci est un dessin. Touche le vrai <b>⋯</b> tout en haut de ton écran ↑", cp: "📋 Copier le lien", non: "Plus tard" };
    if (!document.getElementById("gd-css2")) {
      const st = document.createElement("style"); st.id = "gd-css2";
      st.textContent =
        "#gd .dz{position:relative;margin:4px 0 8px;padding:10px;border:2px dashed #3A4766;border-radius:14px;pointer-events:auto;user-select:none;-webkit-user-select:none;cursor:default}" +
        "#gd .dz s{position:absolute;top:-10px;right:10px;padding:0 6px;background:#111727;color:#6F7894;font:600 11px system-ui,sans-serif;text-decoration:none;letter-spacing:.3px}" +
        "#gd .dz .br{display:flex;align-items:center;justify-content:space-between;height:34px;padding:0 6px 0 10px;background:#0B0F1C;border-radius:8px;color:#6F7894;font-size:12px}" +
        "#gd .dz .br b{width:30px;height:30px;border-radius:50%;border:3px solid #25D366;display:flex;align-items:center;justify-content:center;color:#F6F1E7;font-size:18px;line-height:1}" +
        "#gd .dz .me{width:72%;margin-left:auto;background:#F6F1E7;border-radius:8px;padding:6px 8px;text-align:left;box-shadow:0 4px 10px rgba(0,0,0,.4)}" +
        "#gd .dz .me i{display:block;height:7px;margin:5px 0;border-radius:4px;background:#D9D1BF;width:70%}" +
        "#gd .dz .me u{display:block;margin:4px -4px;padding:5px 4px;border-radius:6px;background:#DFF7E8;color:#141A2B;font:700 13px system-ui,sans-serif;text-decoration:none;outline:2px solid #25D366}" +
        "#gd .hn{display:none;margin:2px 0 8px;padding:8px 10px;border-radius:10px;background:#2A2410;color:#F5D58A;font-size:14px;line-height:1.35;text-align:left}#gd .hn.on{display:block}" +
        "#gd.gd-haut .gd-fl.gd-fort{animation-duration:.25s;color:#F5D58A}";
      document.head.appendChild(st);
    }
    if (ENFANT) {
      const E = EN
        ? { t: "2 taps to keep Diisoo", s: "", h1: "Tap <b>⋯</b> up there", h2: "Then tap:", m: "Open in browser", bulle: "Tap here", h: "That's a picture. Tap the real <b>⋯</b> where the green arrow points ↗" }
        : { t: "2 touches pour garder Diisoo", s: "", h1: "Touche <b>⋯</b> là-haut", h2: "Puis touche :", m: "Ouvrir dans le navigateur", bulle: "Touche ici", h: "C'est un dessin. Touche le vrai <b>⋯</b>, là où montre la flèche verte ↗" };
      if (ENFANT2) {
        coinSuivant = { c: "hd", t: E.bulle };
        dessiner("haut", EN ? "Tap ⋯ up there" : "Touche ⋯ là-haut", "",
          '<div class="g1 dz"><i>⋯</i><b>→</b><span class="pi">🌐 ' + E.m + '</span></div>' +
          '<div class="hn" role="status">' + E.h + '</div>' +
          '<button type="button" class="go" id="gd-copier" style="background:none;color:#C9BFA8;min-height:44px;font-size:15px;margin-top:2px;border:1px solid #2A3654">' + T.cp + '</button>' +
          '<button type="button" class="no">' + T.non + '</button>');
        const p0 = q(".tt p"); if (p0 && !p0.textContent) p0.remove();
        if (!EN) {
          son(c);
          /* la voix wolof part une fois toute seule quand le téléphone le permet ; sinon le bouton 🔊 reste */
          try { new Audio("aide-installation/sortie-tiktok2.mp3").play().then(() => suivi("installer_voix_auto", c), () => {}); } catch (e) {}
        }
      } else {
      coinSuivant = { c: "hd", t: E.bulle + " ⋯" };
      dessiner("haut", E.t, E.s,
        '<div class="ge dz"><em>1</em><i>⋯</i><span>' + E.h1 + ' <span style="color:#25D366">↗</span></span></div>' +
        '<div class="ge dz"><em>2</em><i>🌐</i><span>' + E.h2 + '<br><span class="pi">' + E.m + '</span></span></div>' +
        '<div class="hn" role="status">' + E.h + '</div>' +
        '<button type="button" class="go" id="gd-copier" style="background:none;color:#C9BFA8;min-height:44px;font-size:15px;margin-top:4px;border:1px solid #2A3654">' + T.cp + '</button>' +
        '<button type="button" class="no">' + T.non + '</button>');
      const p = q(".tt p"); if (p && !p.textContent) p.remove();
      }
    } else
    dessiner("haut", T.t, T.s,
      '<div class="et"><em>1</em><span>' + T.e1 + '</span></div>' +
      '<div class="dz" aria-hidden="true"><s>' + T.d + '</s><div class="br"><span>' + appli + '</span><b>⋯</b></div></div>' +
      '<div class="et"><em>2</em><span>' + T.e2 + '</span></div>' +
      '<div class="dz" aria-hidden="true"><s>' + T.d + '</s><div class="me"><i></i><u>🌐 ' + T.m + '</u><i style="width:55%"></i></div></div>' +
      '<div class="hn" role="status">' + T.h + '</div>' +
      '<button type="button" class="go" id="gd-copier" style="background:none;color:#C9BFA8;min-height:44px;font-size:15px;margin-top:2px;border:1px solid #2A3654">' + T.cp + '</button>' +
      '<button type="button" class="no">' + T.non + '</button>');
    suivi("installer_sortie2_vue", c);
    q("#gd-copier").onclick = (e) => copier(e.currentTarget);
    /* un dessin touché : rien ne s'ouvre, on montre le vrai ⋯ (flèche plus forte) et on le note */
    boite.querySelectorAll(".dz").forEach((el, k) => {
      el.onclick = (ev) => {
        ev.preventDefault(); suivi("installer_dessin_touche", c + "|" + (k + 1));
        const h = q(".hn"); if (h) h.classList.add("on");
        const f = boite && boite.querySelector(".gd-gf, .gd-fl"); if (f) { f.classList.add("gd-fort"); setTimeout(() => f.classList.remove("gd-fort"), 2500); }
      };
    });
  }
  /* Android : le téléphone autorise l'installation en un toucher après environ 30 secondes sur Diisoo. On attend ce moment au lieu
     d'envoyer la personne dans les menus. « Faire à la main » reste possible tout de suite. */
  function attendre(c) {
    const reste = Math.max(6, 36 - Math.round(performance.now() / 1000));
    dessiner("", "Ton téléphone se prépare", "Le bouton Installer arrive ici. Reste sur cette page.", '<p style="font-size:13.5px;margin:0 0 10px">Diisoo est déjà sur ton téléphone ? Touche son icône.</p><div style="height:8px;border-radius:99px;background:#1E2740;overflow:hidden;margin:4px 0 14px"><i id="gd-bar" style="display:block;height:100%;width:4%;background:#25D366;border-radius:99px;transition:width ' + reste + 's linear"></i></div><button type="button" class="no" id="gd-main" style="color:#F3A94E">Installer à la main</button>' + NON);
    const barre = q("#gd-bar"); setTimeout(() => { barre.style.width = "100%"; }, 60);
    const t = setTimeout(() => { if (boite && q("#gd-bar") === barre) { suivi("installer_attente_finie", c); gestes(c); } }, reste * 1000);
    q("#gd-main").onclick = () => { clearTimeout(t); suivi("installer_main", c); gestes(c); };
  }
  /* 24 déc. : plus de lien à copier sur ordinateur (il rouvrait ce même écran). Un seul geste pour l'ordinateur, un QR code pour le téléphone. */
  function ordinateur() {
    const chrome = /Chrome\/|Edg\//.test(UA) && !/OPR\//.test(UA);
    dessiner("", "Diisoo sur cet ordinateur", chrome ? "Regarde en haut à droite, à côté de l'adresse :" : "Diisoo s'installe avec Chrome ou Edge.",
      (chrome ? '<ol><li><i>⊕</i><span>Clique sur <b>⊕</b> ou sur <b>« Ouvrir dans l\'appli »</b></span></li></ol>' : "") +
      '<p style="margin:4px 0 8px"><b style="color:#F6F1E7">Sur ton téléphone :</b> scanne ce code avec l\'appareil photo</p>' +
      '<img src="qr-diisoo.png" alt="Code QR vers diisoo.sn" width="148" height="148" style="display:block;margin:0 auto 10px;border-radius:12px;image-rendering:pixelated;background:#fff">' +
      '<button type="button" class="go" id="gd-fin">OK</button>');
    q("#gd-fin").onclick = () => fermer("ok");
  }
  function deja() {
    dessiner("", "Diisoo est déjà installé", MOBILE ? "Touche l'icône Diisoo sur ton écran d'accueil." : "Clique sur « Ouvrir dans l'appli » en haut à droite.", '<button type="button" class="go" id="gd-fin">OK</button>');
    q("#gd-fin").onclick = () => fermer("deja");
  }
  /* mode enfant : où est le vrai bouton sur ce téléphone, et ce que dit la bulle */
  const COINS = { safari26: { c: "bd", t: "Touche ⋯" }, safari: { c: "bc", t: "Touche Partager" }, chromeios: { c: "hd", t: "Touche Partager" }, samsung: { c: "bd", t: "Touche ≡" }, android: { c: "hd", t: "Touche ⋮" } };
  const COURT = {
    safari26: [["⋯", "Touche <b>⋯</b> en bas à droite"], [PARTAGE, "Touche <b>Partager</b>"], [PLUS, "Descends, touche <b>« Sur l'écran d'accueil »</b>"], ["✓", "Touche <b>Ajouter</b>"]],
    safari: [[PARTAGE, "Touche <b>Partager</b> en bas"], [PLUS, "Descends, touche <b>« Sur l'écran d'accueil »</b>"], ["✓", "Touche <b>Ajouter</b>"]],
    chromeios: [[PARTAGE, "Touche <b>Partager</b> en haut"], [PLUS, "Descends, touche <b>« Sur l'écran d'accueil »</b>"], ["✓", "Touche <b>Ajouter</b>"]]
  };
  function gestes(c) {
    const g = GESTES[c] || GESTES.android;
    if (ENFANT) {
      const k = GESTES[c] ? c : "android", l = COURT[k] || g.l;
      coinSuivant = COINS[k] || null;
      dessiner(g.ou, "Garde Diisoo", "", l.map((e, n) => '<div class="ge"><em>' + (n + 1) + "</em><i>" + e[0] + "</i><span>" + e[1] + "</span></div>").join("") + (IOS ? "" : '<p style="font-size:13.5px;margin:4px 0 8px">En navigation privée, l\'installation est impossible.</p>') + '<button type="button" class="go" id="gd-ajoute" style="margin-top:6px">J\'ai touché « ' + (c === "android" ? "Installer" : "Ajouter") + " »</button>" + NON);
      const p = q(".tt p"); if (p && !p.textContent) p.remove();
      q("#gd-ajoute").onclick = () => verifier(c); son(c); return;
    }
    dessiner(g.ou, "Garde Diisoo", "Comme une application. " + g.l.length + " gestes :", "<ol>" + g.l.map((e, k) => "<li><em>" + (k + 1) + "</em><i>" + e[0] + "</i><span>" + e[1] + "</span></li>").join("") + '</ol>' + (IOS ? "" : '<p style="font-size:13.5px;margin:0 0 10px">En navigation privée, l\'installation est impossible.</p>') + '<button type="button" class="go" id="gd-ajoute">J\'ai touché « ' + (c === "android" ? "Installer" : "Ajouter") + " »</button>" + NON);
    q("#gd-ajoute").onclick = () => verifier(c); son(c);
  }
  /* on ne croit plus « C'est fait » : la personne regarde son écran */
  function verifier(c) {
    suivi("installer_dit_fait", c);
    dessiner("", "Regarde ton écran d'accueil", "Vois-tu cette icône Diisoo ?", '<button type="button" class="go" id="gd-oui">Oui, je la vois</button><button type="button" class="no" id="gd-non" style="color:#F3A94E">Non, revoir les gestes</button>');
    q("#gd-non").onclick = () => { suivi("installer_icone_non", c); gestes(c); };
    q("#gd-oui").onclick = () => { suivi("installer_icone_oui", c); reussi(); };
  }
  function reussi() {
    dessiner("", "Bravo, Diisoo est à toi", "Demain, touche cette icône sur ton écran d'accueil.", '<button type="button" class="go" id="gd-fin">Continuer</button>');
    q("#gd-fin").onclick = () => fermer();
  }
  function demander(c) {
    const e = invite; if (!e) { gestes(/SamsungBrowser/i.test(UA) ? "samsung" : "android"); return; }
    invite = null; suivi("installer_bouton", origine);
    try {
      e.prompt();
      e.userChoice.then((r) => { suivi("installer_reponse", r && r.outcome === "accepted" ? "accepte" : "refuse"); if (!r || r.outcome !== "accepted") fermer(); else dessiner("", "Installation en cours", MOBILE ? "L'icône Diisoo arrive sur ton écran d'accueil." : "L'icône Diisoo arrive sur ton ordinateur.", '<button type="button" class="go" id="gd-fin">Continuer</button>'); const f = q("#gd-fin"); if (f) f.onclick = () => fermer(); }, () => fermer());
    } catch (x) { gestes("android"); }
  }
  function ouvrir(d) {
    if (boite) return;
    origine = d || "app"; const c = vue = cas(); suivi("installer_vu", c + "|" + origine);
    if (c === "appios" || c === "appandroid") return sortir(c);
    if (c === "direct") {
      dessiner("", "Garde Diisoo", MOBILE ? "Gratuit. Une icône sur ton téléphone, comme une application." : "Gratuit. Une icône sur cet ordinateur, comme une application.", '<button type="button" class="go" id="gd-go">📲 Installer Diisoo</button>' + NON);
      q("#gd-go").onclick = () => demander(c); son(c); return;
    }
    if (c === "ordinateur") return ordinateur();
    if (c === "deja") return deja();
    if (c === "android" || c === "samsung") return attendre(c);
    gestes(c);
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); invite = e; installee = false; ecrire("diisoo_app_installee", null);
    /* le téléphone propose l'installation en un toucher pendant qu'on montre les gestes : le bouton les remplace */
    if (boite && /^(android|samsung|ordinateur)$/.test(vue) && (q("ol") || q("#gd-bar") || q("#gd-copier"))) { boite.remove(); boite = null; ouvrir(origine); }
  });
  window.addEventListener("appinstalled", () => { installee = true; ecrire("diisoo_app_installee", "1"); suivi("installer_installe", origine); if (boite) reussi(); regler(); });

  window.DiisooInstallerApp = {
    possible: () => !installee && navigator.onLine !== false,
    voix: () => { if (!invite) return; try { new Audio("aide-installation/installer.mp3").play().catch(() => {}); } catch (e) {} },
    ouvrir: ouvrir,
    /* un toucher sur « Installer » : la fenêtre du téléphone tout de suite si possible, sinon les gestes de ce téléphone */
    lancer: (d) => { origine = d || "app"; if (invite && cas() === "direct") { vue = "direct"; demander("direct"); } else ouvrir(d); }
  };

  /* bouton d'accueil : gardé caché pour la pastille de diisoo-onglets.js, visible dans l'ancienne présentation */
  const b = document.createElement("button");
  b.id = "dii-installer"; b.type = "button"; b.textContent = "📲 Installer";
  b.onclick = () => window.DiisooInstallerApp.lancer("accueil");
  b.style.cssText = "position:fixed;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:30;display:none;padding:13px 18px;border:0;border-radius:999px;background:#25D366;color:#06210F;font:800 16px system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.45)";
  function surAccueil() {
    const ecran = [...document.querySelectorAll("#screen-onboarding, #screen-dashboard")].find((e) => e.getClientRects().length);
    if (!ecran) return false;
    const x = window.innerWidth / 2;
    return [0.3, 0.5, 0.95].every((f) => {
      const el = document.elementFromPoint(x, window.innerHeight * f);
      return !el || el === b || el === document.body || el === document.documentElement || ecran.contains(el) || el.contains(ecran);
    });
  }
  function regler() {
    b.style.display = !installee && navigator.onLine !== false && surAccueil() ? "block" : "none";
    const tableau = document.querySelector("#screen-dashboard");
    b.style.bottom = "calc(" + (tableau && tableau.getClientRects().length ? 42 : 14) + "px + env(safe-area-inset-bottom))";
  }
  function poser() {
    document.body.appendChild(b); regler(); setInterval(regler, 700);
    document.addEventListener("click", () => setTimeout(regler, 50), true);
    /* arrivé de TikTok par « Ouvrir dans Chrome / Safari » : on montre directement comment garder Diisoo */
    /* 24 déc. : seulement sur téléphone, et pas si Diisoo est déjà installé (sur ordinateur, ce lien rouvrait sans fin l'écran « fait pour ton téléphone ») */
    verifierInstallee();
    if (/[?&]garder=1/.test(location.search) && MOBILE) setTimeout(() => { if (!installee || invite) ouvrir("sortie"); }, 1600);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", poser); else poser();
})();
