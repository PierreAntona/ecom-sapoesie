/**
 * Fermeture animée des éléments du « top layer » (<dialog>, popover).
 *
 * Chrome et Edge animent la sortie en CSS seul (transition de `overlay` et de
 * `display`). Firefox et Safari ne savent pas encore : l'élément disparaîtrait
 * d'un coup. On pose alors `data-closing` (le CSS joue la transition de sortie),
 * on attend la fin de l'animation, puis on ferme pour de bon.
 */

let displayTransition: boolean | undefined;

/** `display` peut-il être animé ? (Firefox l'annonce sans le faire : on teste pour de vrai.) */
function canTransitionDisplay() {
  if (displayTransition !== undefined) return displayTransition;
  if (!CSS.supports("transition-behavior", "allow-discrete")) return (displayTransition = false);
  const probe = document.createElement("div");
  // !important : passe devant la réduction globale des animations (globals.css)
  probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(probe);
  void getComputedStyle(probe).display;
  probe.style.display = "none";
  displayTransition = getComputedStyle(probe).display === "block";
  probe.remove();
  return displayTransition;
}

/** Le navigateur anime-t-il seul la sortie du top layer ? */
export const supportsTopLayerExit = () => CSS.supports("overlay", "auto") && canTransitionDisplay();

/** Ferme un <dialog> en laissant jouer sa transition de sortie, quel que soit le navigateur. */
export async function closeWithTransition(dialog: HTMLDialogElement) {
  if (!supportsTopLayerExit()) {
    dialog.setAttribute("data-closing", "");
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length) {
      await Promise.race([Promise.allSettled(animations.map((a) => a.finished)), new Promise((r) => setTimeout(r, 1000))]);
    }
    // Rouvert entre-temps : on ne ferme plus
    if (!dialog.hasAttribute("data-closing")) return;
    dialog.removeAttribute("data-closing");
  }
  dialog.close();
}
