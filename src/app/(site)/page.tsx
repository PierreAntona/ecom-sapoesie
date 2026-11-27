import type { Metadata } from "next";
import { SectionRenderer } from "@/components/sections/section-renderer";
import { getHomePage, getSettings } from "@/lib/catalog";

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([getHomePage(), getSettings()]);
  return { title: { absolute: `${settings.name} | ${page.title}` }, description: page.description };
}

export default async function HomePage() {
  const page = await getHomePage();
  return <SectionRenderer sections={page.sections} />;
}
