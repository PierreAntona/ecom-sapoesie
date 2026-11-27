import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionRenderer } from "@/components/sections/section-renderer";
import { getPage, getPageSlugs } from "@/lib/catalog";

/** Pages éditoriales (content/pages) : à propos, CGV, mentions légales… */
export const dynamicParams = false;
export const generateStaticParams = async () => (await getPageSlugs()).map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const page = await getPage((await params).slug);
  return { title: page?.title, description: page?.description };
}

export default async function Page({ params }: PageProps<"/[slug]">) {
  const page = await getPage((await params).slug);
  if (!page) notFound();
  return <SectionRenderer sections={page.sections} />;
}
