import type { Metadata } from "next";
import { ProductGrid } from "@/components/product/product-card";
import { ShopNav } from "@/components/product/shop-nav";
import { getCategories, getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Ma boutique",
  description: "Toutes les créations SaPoésie : illustrations chrétiennes, stickers, marque-pages, coloriages et livres.",
};

export default async function ShopPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return (
    <div className="container-site py-10 md:py-14">
      <h1 className="text-4xl sm:text-5xl lg:text-6xl">Ma boutique</h1>
      <p className="text-muted mt-3">
        {products.length} création{products.length > 1 ? "s" : ""}
      </p>
      <ShopNav categories={categories} />
      <ProductGrid products={products} headingLevel="h2" />
    </div>
  );
}
