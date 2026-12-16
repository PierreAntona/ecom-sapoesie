"use client";

import { type PointerEvent, useEffect, useRef } from "react";
import { useCart } from "@/lib/commerce/cart-store";
import { closeWithTransition, supportsTopLayerExit } from "../ui/top-layer";
import { CartLines } from "./cart-lines";

/** Le pointeur est-il hors du panneau (donc sur le fond) ? */
const isOutside = (e: PointerEvent<HTMLDialogElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
const hasNativeLightDismiss = () => "closedBy" in HTMLDialogElement.prototype;

/**
 * Panneau latéral du panier. <dialog> natif + showModal() : piège du focus,
 * fermeture avec Échap, contenu derrière rendu inerte, focus rendu au bouton
 * d'ouverture à la fermeture — sans librairie. Clic sur le fond = fermeture
 * (closedby="any", avec un repli pour Safari qui ne le connaît pas encore).
 * Glisse depuis la droite à l'ouverture comme à la fermeture (classe `drawer`).
 */
export function CartDrawer() {
  const isOpen = useCart((s) => s.isOpen);
  const close = useCart((s) => s.close);
  const announcement = useCart((s) => s.announcement);
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);

  useEffect(() => {
    void useCart.persist.rehydrate();
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (isOpen) {
      dialog.removeAttribute("data-closing"); // rouvert pendant sa fermeture animée
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) void closeWithTransition(dialog);
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      {...({ closedby: "any" } as object)}
      aria-labelledby="cart-title"
      aria-describedby="cart-status"
      onClose={close}
      // Échap / clic sur le fond : là où la sortie n'est pas animée nativement
      // (Firefox, Safari), on passe par closeWithTransition pour la jouer quand même
      onCancel={(e) => {
        if (supportsTopLayerExit()) return;
        e.preventDefault();
        close();
      }}
      // Repli de closedby : appui ET relâchement hors du panneau (une sélection de
      // texte qui finit sur le fond ne ferme pas le panier)
      onPointerDown={(e) => {
        pressedOutside.current = !hasNativeLightDismiss() && isOutside(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutside.current && isOutside(e)) close();
        pressedOutside.current = false;
      }}
      className="drawer bg-background text-foreground m-0 ml-auto h-dvh max-h-none w-full max-w-md p-0 sm:border-l sm:border-border"
    >
      <div className="flex h-full flex-col px-4 py-4 sm:px-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 id="cart-title" className="text-3xl">
            Mon panier
          </h2>
          <button type="button" onClick={close} className="-mr-2 grid size-11 place-items-center rounded-full">
            <span className="sr-only">Fermer le panier</span>
            <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        {/*
          Annonces pendant que le panier est ouvert : le reste de la page est alors
          inerte et sa zone d'annonce (CartAnnouncer) n'est plus lue. Sert aussi de
          description du panneau : « … ajouté au panier » est lu à l'ouverture.
        */}
        <p id="cart-status" role="status" className="sr-only">
          {isOpen ? announcement : ""}
        </p>
        <div className="min-h-0 flex-1">
          <CartLines onNavigate={close} />
        </div>
      </div>
    </dialog>
  );
}

/**
 * Zone invisible qui annonce "retiré du panier"… aux lecteurs d'écran quand le
 * panneau est fermé (page /panier). Panneau ouvert, c'est lui qui annonce.
 */
export function CartAnnouncer() {
  const announcement = useCart((s) => (s.isOpen ? "" : s.announcement));
  return (
    <div role="status" aria-live="polite" className="sr-only">
      {announcement}
    </div>
  );
}
