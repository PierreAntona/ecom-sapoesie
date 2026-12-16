"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Link as LinkValue } from "@/lib/types";
import { NavLinks } from "./nav-links";

const MENU_ID = "menu-mobile";

/**
 * Menu mobile en popover natif (popover="auto" + popovertarget) : le navigateur
 * gère l'ouverture, la fermeture avec Échap ou par un clic à côté, et rend le
 * focus au bouton. Le panneau se place sous le header (anchor positioning,
 * classe `menu-popover` de globals.css) et se ferme à chaque changement de page.
 */
export function MobileMenu({ links }: { links: LinkValue[] }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const isOpen = useRef(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // Navigateurs sans l'API popover (iOS < 18.3…) : polyfill chargé à la demande
    if (!Object.hasOwn(HTMLElement.prototype, "popover")) void import("@oddbird/popover-polyfill");

    const panel = panelRef.current;
    if (!panel) return;
    // Sans anchor positioning : on cale le panneau sous le header nous-mêmes,
    // à l'ouverture puis à chaque défilement (le bandeau d'annonce s'en va)
    const needsPlacing = !CSS.supports("anchor-name", "--a");
    const place = () => {
      const header = document.getElementById("site-header");
      if (isOpen.current && header) panel.style.top = `${header.getBoundingClientRect().bottom}px`;
    };
    const onToggle = (e: Event) => {
      isOpen.current = (e as ToggleEvent).newState === "open";
      setOpen(isOpen.current);
      if (needsPlacing) place();
    };
    panel.addEventListener("toggle", onToggle);
    if (needsPlacing) window.addEventListener("scroll", place, { passive: true });
    return () => {
      panel.removeEventListener("toggle", onToggle);
      window.removeEventListener("scroll", place);
    };
  }, []);

  // Ferme le menu après navigation
  useEffect(() => {
    if (isOpen.current) panelRef.current?.hidePopover();
  }, [pathname]);

  return (
    <nav aria-label="Menu principal" className="md:hidden">
      <button
        type="button"
        popoverTarget={MENU_ID}
        aria-controls={MENU_ID}
        aria-expanded={open}
        className="-ml-2 grid size-11 place-items-center rounded-full"
      >
        <span className="sr-only">Menu</span>
        <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      <div ref={panelRef} id={MENU_ID} popover="auto" className="menu-popover bg-background text-foreground shadow-sm">
        <NavLinks links={links} className="container-site flex flex-col py-4 font-serif text-2xl" linkClassName="flex min-h-12 items-center" />
      </div>
    </nav>
  );
}
