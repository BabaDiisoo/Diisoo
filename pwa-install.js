/* Un seul bouton « Installer », en bas a droite, sur l'accueil seulement. Il ouvre la page d'installation. */
(function () {
  const dejaInstallee = () =>
    window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (dejaInstallee()) return;
  let invite = null;

  const lire = () => { try { return localStorage.getItem("diisoo_app_installee") === "1"; } catch (e) { return false; } };
  const noter = (v) => { try { v ? localStorage.setItem("diisoo_app_installee", "1") : localStorage.removeItem("diisoo_app_installee"); } catch (e) {} };
  const ACCUEIL = "#screen-onboarding, #screen-dashboard";
  let installee = lire();

  const b = document.createElement("a");
  b.id = "dii-installer";
  b.href = "installer.html?de=app";
  b.textContent = "📲 Installer";
  b.style.cssText = "position:fixed;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:30;display:none;padding:13px 18px;border-radius:999px;background:#25D366;color:#06210F;font:800 16px system-ui,sans-serif;text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.45)";

  // visible seulement si l'accueil est a l'ecran : jamais pendant une lecon, un examen ou une fenetre
  function surAccueil() {
    const ecran = [...document.querySelectorAll(ACCUEIL)].find((e) => e.getClientRects().length);
    if (!ecran) return false;
    const x = window.innerWidth / 2;
    return [0.3, 0.5, 0.95].every((f) => {
      const el = document.elementFromPoint(x, window.innerHeight * f);
      return !el || el === b || el === document.body || el === document.documentElement || ecran.contains(el) || el.contains(ecran);
    });
  }
  function regler() {
    const voir = !installee && navigator.onLine !== false && surAccueil();
    b.style.display = voir ? "block" : "none";
    // sur le tableau de bord, un peu plus haut pour laisser libre la ligne ABC-GLOBAL
    const tableau = document.querySelector("#screen-dashboard");
    b.style.bottom = "calc(" + (tableau && tableau.getClientRects().length ? 42 : 14) + "px + env(safe-area-inset-bottom))";
  }

  // le navigateur propose l'installation : l'application n'est donc pas (ou plus) installee
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); invite = e; installee = false; noter(false); });
  window.addEventListener("appinstalled", () => { installee = true; noter(true); regler(); });

  // fin de la première leçon (diisoo-seance.js) : le même geste, en un toucher quand le téléphone le permet
  window.DiisooInstallerApp = {
    possible: () => !installee && navigator.onLine !== false,
    voix: () => { // consigne wolof déjà validée ; sur iPhone les gestes sont différents
      if (!invite) return;
      try { new Audio("aide-installation/installer.mp3").play().catch(() => {}); } catch (e) {}
    },
    lancer: () => {
      if (!invite) { location.href = "installer.html?de=app"; return; }
      const e = invite; invite = null;
      try { e.prompt(); e.userChoice.catch(() => {}); } catch (x) { location.href = "installer.html?de=app"; }
    }
  };
  function poser() {
    document.body.appendChild(b);
    regler();
    setInterval(regler, 700);
    document.addEventListener("click", () => setTimeout(regler, 50), true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", poser);
  else poser();
})();
