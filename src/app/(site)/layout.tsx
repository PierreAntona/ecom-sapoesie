import type { Metadata } from "next";
import { SiteChrome } from "@/components/layout/site-chrome";
import { siteConfig } from "@/config/site";
import { getSettings } from "@/lib/catalog";
import { fontVariables } from "../fonts";
import "../globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: settings.name, template: `${settings.name} | %s` },
    description: settings.description,
    openGraph: { siteName: settings.name, locale: siteConfig.locale.replace("-", "_"), type: "website" },
  };
}

/** Layout racine de la boutique (l'admin /keystatic a le sien). */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  return (
    <html lang={siteConfig.lang} className={fontVariables}>
      <body className="flex min-h-dvh flex-col">
        <SiteChrome settings={settings}>{children}</SiteChrome>
      </body>
    </html>
  );
}
