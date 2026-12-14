let invite = null;
let bouton = null;

const dejaInstallee = () =>
  window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;

const aPratique = () => { try { if (localStorage.getItem("diisoo_premiere_faite") === "1") return true; var s = JSON.parse(localStorage.getItem("diisoo_streak") || "null"); return !!(s && s.count > 0); } catch (e) { return false; } };
let attente = null;

function creer(texte, action) {
  if (bouton || dejaInstallee()) return;
  /* pas avant la premiere lecon, ni pendant une lecon : on revient voir toutes les 5 secondes */
  if (!aPratique() || document.querySelector("#dsn:not(.hidden)")) { clearTimeout(attente); attente = setTimeout(() => creer(texte, action), 5000); return; }
  bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = texte;
  bouton.style.cssText = "position:fixed;left:10px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:30;padding:8px 12px;border-radius:999px;border:0;background:linear-gradient(135deg,#F3A94E,#E1693F);color:#241505;font:800 11px system-ui,sans-serif";
  bouton.addEventListener("click", action);
  document.body.appendChild(bouton);
}

function retirer() {
  if (bouton) { bouton.remove(); bouton = null; }
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  invite = e;
  console.log("[diisoo-pwa] installation possible");
  creer("📲 Installer Diisoo", async () => {
    if (!invite) return;
    invite.prompt();
    try {
      const r = await invite.userChoice;
      console.log("[diisoo-pwa] choix :", r.outcome);
    } catch (err) { console.error("[diisoo-pwa]", err); }
    invite = null;
    retirer();
  });
});

window.addEventListener("appinstalled", () => {
  console.log("[diisoo-pwa] application installee");
  invite = null;
  retirer();
});

const iOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
if (iOS && !dejaInstallee()) {
  const attendre = () => creer("📲 Installer Diisoo", () => {
    if (window.DiisooGuide) window.DiisooGuide.ouvrir(); else alert("Sur iPhone : touche le bouton Partager, puis « Sur l'écran d'accueil ».");
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", attendre);
  else attendre();
}
