import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product/product-card";
import { ShopNav } from "@/components/product/shop-nav";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { siteConfig } from "@/config/site";
import { getCategories, getCategory, getCollection, getCollections, getProductsInCategory, getProductsInCollection } from "@/lib/catalog";

export const dynamicParams = false;
export const generateStaticParams = async () => (await getCollections()).map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const collection = await getCollection((await params).slug);
  return { title: collection?.title, description: collection?.description || undefined };
}

export default async function CollectionPage({ params }: PageProps<"/collections/[slug]">) {
  const { slug } = await params;
  const [collection, products, categories, allCollections] = await Promise.all([getCollection(slug), getProductsInCollection(slug), getCategories(), getCollections()]);
  if (!collection) notFound();
  // Catégorie parente = celle de la majorité de ses produits
  const categorySlug = products[0]?.category;
  const category = categorySlug ? await getCategory(categorySlug) : undefined;
  const siblings = category ? await getProductsInCategory(category.slug) : [];
  const collections = allCollections.filter((c) => siblings.some((p) => p.collections.includes(c.slug)));

  return (
    <div className="container-site py-8 md:py-12">
      <Breadcrumb
        items={[
          { label: "Accueil", href: "/" },
          ...(category ? [{ label: category.title, href: siteConfig.routes.category(category.slug) }] : [{ label: "Ma boutique", href: siteConfig.routes.shop }]),
          { label: collection.title },
        ]}
      />
      <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl">{collection.title}</h1>
      {collection.description && <p className="text-muted mt-4 max-w-2xl">{collection.description}</p>}
      <ShopNav categories={categories} currentCategory={category?.slug} collections={collections} currentCollection={slug} />
      <ProductGrid products={products} headingLevel="h2" />
    </div>
  );
}
