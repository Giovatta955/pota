import type { Metadata } from "next";
import "./globals.css";
import { site } from "@/lib/site";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — preparazione a TFA sostegno e concorso docenti`, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { type: "website", locale: "it_IT", siteName: site.name, title: site.name, description: site.description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body className="min-h-screen bg-white pb-20 text-slate-900 antialiased">
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
