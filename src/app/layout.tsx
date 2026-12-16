import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ChatWidget } from "@/components/chat-widget";
import { JsonLd } from "@/components/json-ld";
import { organisatieSchema } from "@/lib/schema";
import { SITE_LIVE, SITE_NAAM, SITE_URL } from "@/lib/site";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Lanceringsschakelaar: zie src/lib/site.ts
  robots: SITE_LIVE ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: { type: "website", locale: "nl_NL", siteName: SITE_NAAM },
  twitter: { card: "summary_large_image" },
  title: {
    default: "Metricon – meetbedrijf voor hoofdmeters, tussenmeters, BPM en MLOEA",
    template: "%s – Metricon",
  },
  description:
    "Metricon is een meetbedrijf voor hoofdmeters elektriciteit, tussenmeters, brutoproductiemeters en MLOEA's. Snelle klantenservice, scherpe prijzen en een dataportal waarin je je meetdata in één klik downloadt.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="nl" className={`${schibsted.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#inhoud"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-vlak focus:px-3 focus:py-2"
        >
          Naar de inhoud
        </a>
        {/* Footer en chat worden in de persoonlijke omgeving via CSS verborgen (zie globals.css) */}
        <JsonLd data={organisatieSchema()} />
        <SiteHeader />
        <main id="inhoud" className="flex flex-1 flex-col">
          {children}
        </main>
        <div className="site-chrome contents">
          <SiteFooter />
          <ChatWidget />
        </div>
      </body>
    </html>
  );
}
