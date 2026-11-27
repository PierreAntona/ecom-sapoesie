/**
 * Configuration "technique" de la boutique : devise, locale, pays livrés,
 * routes… Le contenu éditorial (produits, pages, menus, livraison) est dans
 * src/content/.
 *
 * 👉 Pour dupliquer la boutique : voir docs/DUPLICATION.md.
 */

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteConfig = {
  /** URL publique (sans slash final) : NEXT_PUBLIC_SITE_URL, sinon le domaine Vercel. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000"),
  locale: "fr-FR",
  /** Langue HTML + langue de la page Stripe Checkout. */
  lang: "fr" as const,
  currency: "eur" as const,

  commerce: {
    /** Pays autorisés pour la livraison (codes ISO 3166-1 alpha-2). */
    shippingCountries: ["FR", "BE", "CH", "LU", "MC"] as const,
    /** Quantité max par ligne de panier. */
    maxQuantityPerLine: 10,
    /**
     * Mention affichée sous les prix. Micro-entreprise : TVA non applicable.
     * Mettre `null` pour ne rien afficher.
     */
    taxNotice: "TVA non applicable, art. 293 B du CGI",
    /** Collecter le téléphone au checkout (utile pour certains transporteurs). */
    collectPhone: false,
  },

  routes: {
    shop: "/products",
    product: (slug: string) => `/products/${slug}`,
    category: (slug: string) => `/categories/${slug}`,
    collection: (slug: string) => `/collections/${slug}`,
    page: (slug: string) => `/${slug}`,
    cart: "/panier",
    checkoutSuccess: "/commande/confirmation",
  },
} as const;

export type SiteConfig = typeof siteConfig;
