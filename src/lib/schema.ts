import { SITE_NAAM, SITE_OMSCHRIJVING, SITE_URL } from "./site";

export const ORGANISATIE_ID = `${SITE_URL}/#organisatie`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function organisatieSchema() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORGANISATIE_ID,
        name: SITE_NAAM,
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/merk/metricon-beeldmerk.png`, width: 512, height: 512 },
        description: SITE_OMSCHRIJVING,
        areaServed: { "@type": "Country", name: "Nederland" },
        knowsAbout: [
          "Meetdiensten grootverbruik",
          "Hoofdmeter elektriciteit",
          "Tussenmeter",
          "Brutoproductiemeter",
          "MLOEA",
          "Kwartierwaarden",
          "kW-max",
          "Gecontracteerd transportvermogen",
          "Netcongestie",
        ],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: SITE_NAAM,
        inLanguage: "nl-NL",
        publisher: { "@id": ORGANISATIE_ID },
      },
    ],
  };
}

export function dienstenSchema(meters: { naam: string; slug: string; wat: string; waarvoor: string }[]) {
  return {
    "@context": "https://schema.org",
    "@graph": meters.map((m) => ({
      "@type": "Service",
      name: m.naam,
      serviceType: "Meetdienst grootverbruik",
      description: `${m.wat} ${m.waarvoor}`,
      provider: { "@id": ORGANISATIE_ID },
      areaServed: { "@type": "Country", name: "Nederland" },
      url: `${SITE_URL}/kennisbank/${m.slug}`,
    })),
  };
}

export function faqSchema(items: { vraag: string; antwoord: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.vraag,
      acceptedAnswer: { "@type": "Answer", text: i.antwoord },
    })),
  };
}

export function artikelSchema(a: { slug: string; titel: string; samenvatting: string; categorie: string; bijgewerkt: string }) {
  const url = `${SITE_URL}/kennisbank/${a.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: a.titel,
        description: a.samenvatting,
        inLanguage: "nl-NL",
        url,
        mainEntityOfPage: url,
        articleSection: a.categorie,
        dateModified: a.bijgewerkt,
        author: { "@id": ORGANISATIE_ID },
        publisher: { "@id": ORGANISATIE_ID },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Kennisbank", item: `${SITE_URL}/kennisbank` },
          { "@type": "ListItem", position: 2, name: a.titel, item: url },
        ],
      },
    ],
  };
}
