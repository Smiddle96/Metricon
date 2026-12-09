import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ChatWidget } from "@/components/chat-widget";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Metricon – meetbedrijf voor hoofdmeters, tussenmeters en BPM",
    template: "%s – Metricon",
  },
  description:
    "Metricon is een meetbedrijf voor hoofdmeters, tussenmeters en brutoproductiemeters. Snelle klantenservice, scherpe prijzen en een dataportal waarin je je meetdata in één klik downloadt.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="nl" className={`${schibsted.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#inhoud"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-papier focus:px-3 focus:py-2"
        >
          Naar de inhoud
        </a>
        <SiteHeader />
        <main id="inhoud" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <ChatWidget />
      </body>
    </html>
  );
}
