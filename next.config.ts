import type { NextConfig } from "next";

/**
 * Contenu dans content/ (édité via Keystatic) : pages générées au build (SSG),
 * pas besoin de Cache Components. Routes dynamiques : /api/* et /keystatic.
 */
const nextConfig: NextConfig = {
  // Plusieurs layouts racine (boutique + admin) → 404 globale dédiée
  experimental: { globalNotFound: true },
  // Le checkout relit les prix dans content/ à l'exécution : on embarque ces fichiers
  outputFileTracingIncludes: { "/api/checkout": ["./content/**/*"] },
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
