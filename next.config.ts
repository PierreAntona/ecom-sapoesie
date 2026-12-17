import type { NextConfig } from "next";

/**
 * Contenu dans content/ (édité via Keystatic) : pages générées au build (SSG),
 * pas besoin de Cache Components. Routes dynamiques : /api/* et /keystatic.
 */

/**
 * Anciennes adresses du site Medusa → nouvelles pages (redirections 301,
 * pour Google et les liens partagés sur Instagram).
 */
const OLD_CATEGORIES: Record<string, string> = {
  pcat_01KNHPZ972N3YXKSV2DEHYD512: "illustrations",
  pcat_01KNHQ02CDX8R0AX47HY6F09XZ: "stickers",
  pcat_01KNHQ0KPPER4JS7F139XX18P4: "marque-pages",
  pcat_01M7CRBN3RG6KEST0K762V2C42: "livres",
};
const OLD_COLLECTIONS: Record<string, string> = {
  pcol_01KNHPD59C5F3BAV4VSVC65FA6: "verset-illustre-pour-le-salon",
  pcol_01KNHQ81K1ESM2Z266E1G6KM5Q: "verset-illustre-pour-la-chambre",
  pcol_01KNHPY558BDH9HN8N0JQZET2J: "illustration-calligraphiee",
  pcol_01KNHSHTC2TQREJ1ZKR9ANX60Y: "des-filles-et-des-fruits",
  pcol_01KNHV3Y6YMCGX417WBXDZM21A: "des-filles-et-des-fleurs",
  pcol_01KNHVARYNW0VZC3ET3SNA0Q71: "jesus-is-my-portion",
  pcol_01KNHVS0VQ6CX7JJC3XVHND4H6: "minimaliste",
  pcol_01KQ238R5DBNYGJ19G80SAWYES: "stickers-taille-s",
  pcol_01KQ2FP764YZH2YN04CTX04ZP3: "stickers-taille-m",
  pcol_01KQ2FPMTGGH1C8PM8MNGT6442: "stickers-taille-l",
  pcol_01KRN6D7249XX4FTF0FRF7ZY6T: "maman-et-fille-du-tres-haut",
};
/** Anciens identifiants de collection (avec accents) → nouveaux */
const OLD_COLLECTION_HANDLES: Record<string, string> = {
  "verset-illustré": "verset-illustre-pour-le-salon",
  "verset-illustré-pour-la-chambre": "verset-illustre-pour-la-chambre",
  "illustration-calligraphiée-pour-le-salon": "illustration-calligraphiee",
  "citation-en-anglais": "jesus-is-my-portion",
};

async function redirects() {
  return [
    // Filtres de l'ancienne boutique : /products?category=pcat_… / ?collection=pcol_…
    ...Object.entries(OLD_CATEGORIES).map(([id, slug]) => ({
      source: "/products",
      has: [{ type: "query" as const, key: "category", value: id }],
      destination: `/categories/${slug}`,
      permanent: true,
    })),
    ...Object.entries(OLD_COLLECTIONS).map(([id, slug]) => ({
      source: "/products",
      has: [{ type: "query" as const, key: "collection", value: id }],
      destination: `/collections/${slug}`,
      permanent: true,
    })),
    // Anciennes pages de collection (identifiants avec accents, encodés dans l'URL)
    ...Object.entries(OLD_COLLECTION_HANDLES).map(([handle, slug]) => ({
      source: `/collections/${encodeURIComponent(handle)}`,
      destination: `/collections/${slug}`,
      permanent: true,
    })),
    // Routes du starter Medusa
    { source: "/fr", destination: "/", permanent: true },
    { source: "/fr/:path*", destination: "/:path*", permanent: true },
    { source: "/store", destination: "/products", permanent: true },
    { source: "/cart", destination: "/panier", permanent: true },
    { source: "/account/:path*", destination: "/", permanent: false },
    { source: "/account", destination: "/", permanent: false },
  ];
}

/** En-têtes de sécurité appliqués à toutes les pages. */
async function headers() {
  return [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
      ],
    },
  ];
}

const nextConfig: NextConfig = {
  redirects,
  headers,
  // Plusieurs layouts racine (boutique + admin) → 404 globale dédiée
  experimental: { globalNotFound: true },
  // En mode GitHub, l'admin Keystatic redirige localhost vers 127.0.0.1 (adresse de
  // retour OAuth de l'app GitHub) : sans ça, Next bloque ses ressources de dev.
  allowedDevOrigins: ["127.0.0.1"],
  // Ces routes lisent content/ à l'exécution (prix au paiement, réglages pour
  // les emails) : on embarque explicitement ces fichiers dans leurs fonctions.
  outputFileTracingIncludes: {
    "/api/checkout": ["./content/**/*"],
    "/api/webhooks/stripe": ["./content/**/*"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
