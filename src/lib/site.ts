// Centrale site-instellingen voor vindbaarheid (SEO en AI-zoekdiensten).
//
// LANCERINGSSCHAKELAAR: zet in Vercel de omgevingsvariabele SITE_LIVE=true
// (alleen voor Production) en deploy opnieuw. Tot die tijd:
// - blokkeert robots.txt alle crawlers;
// - krijgt elke pagina noindex/nofollow;
// - verwijzen canonieke URL's naar het Vercel-adres in plaats van www.metricon.nu.
// Previews (VERCEL_ENV=preview) worden nooit geïndexeerd.

export const SITE_URL_LIVE = "https://www.metricon.nu";

export const SITE_LIVE =
  process.env.SITE_LIVE === "true" && process.env.VERCEL_ENV !== "preview";

function huidigeUrl() {
  if (SITE_LIVE) return SITE_URL_LIVE;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}

/** Basis-URL voor canonieke links, sitemap en Open Graph. */
export const SITE_URL = huidigeUrl();

export const SITE_NAAM = "Metricon";

export const SITE_OMSCHRIJVING =
  "Metricon is een meetbedrijf voor grootverbruik: hoofdmeters elektriciteit, tussenmeters, brutoproductiemeters en MLOEA's. Snelle klantenservice, scherpe prijzen en een dataportaal waarin je je meetdata in één klik downloadt.";

/** Pagina's die nooit in zoekmachines horen. */
export const PRIVE_PADEN = [
  "/portaal",
  "/beheer",
  "/account",
  "/api/",
  "/auth/",
  "/inloggen",
  "/wachtwoord-vergeten",
];
