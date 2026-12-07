import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import type { Product } from "@/lib/types";
import { priceFrom } from "@/lib/catalog";
import { formatPrice } from "@/lib/commerce/money";

type HeadingLevel = "h2" | "h3";

/**
 * Carte produit : tout le bloc est un seul lien (un seul arrêt au clavier).
 * L'image est décorative (alt="") car le titre est déjà dans le lien.
 */
/** `eager` : image chargée tout de suite (cartes visibles dès l'arrivée sur la page). */
export function ProductCard({ product, headingLevel: Heading = "h3", eager }: { product: Product; headingLevel?: HeadingLevel; eager?: boolean }) {
  const from = priceFrom(product);
  const soldOut = from == null;
  return (
    <Link href={siteConfig.routes.product(product.slug)} className="group block rounded-card">
      <div className="rounded-card bg-surface relative aspect-[5/7] overflow-hidden">
        <Image
          src={product.images[0].src}
          alt=""
          fill
          loading={eager ? "eager" : undefined}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
        />
        {soldOut && <span className="bg-background absolute top-3 left-3 rounded-full px-3 py-1 text-xs">Indisponible</span>}
      </div>
      <div className="mt-3 space-y-0.5">
        <Heading className="font-serif text-lg leading-tight underline-offset-4 group-hover:underline sm:text-xl">{product.title}</Heading>
        {!soldOut && (
          <p className="text-muted text-sm">
            {product.variants.length > 1 ? "À partir de " : ""}
            {formatPrice(from)}
          </p>
        )}
      </div>
    </Link>
  );
}

/**
 * `aboveFold` : la grille est en haut de page (listes de produits) → la première
 * rangée se charge sans attendre. Sinon (produits liés, sections), chargement différé.
 */
export function ProductGrid({ products, headingLevel, aboveFold }: { products: Product[]; headingLevel?: HeadingLevel; aboveFold?: boolean }) {
  if (!products.length) return <p className="text-muted">Aucune création pour le moment.</p>;
  return (
    <ul role="list" className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((p, i) => (
        <li key={p.slug}>
          <ProductCard product={p} headingLevel={headingLevel} eager={aboveFold && i < 4} />
        </li>
      ))}
    </ul>
  );
}
