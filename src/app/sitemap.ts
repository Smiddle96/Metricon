import type { MetadataRoute } from "next";
import { artikelen } from "@/lib/artikelen";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const vandaag = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: vandaag, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/kennisbank`, lastModified: vandaag, changeFrequency: "weekly", priority: 0.8 },
    ...artikelen.map((a) => ({
      url: `${SITE_URL}/kennisbank/${a.slug}`,
      lastModified: new Date(a.bijgewerkt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${SITE_URL}/over-ons`, lastModified: vandaag, changeFrequency: "monthly", priority: 0.5 },
  ];
}
