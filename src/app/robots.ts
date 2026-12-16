import type { MetadataRoute } from "next";
import { PRIVE_PADEN, SITE_LIVE, SITE_URL } from "@/lib/site";

// Zoekcrawlers van AI-diensten die we expliciet welkom heten zodra de site live is.
const AI_ZOEKCRAWLERS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "Claude-SearchBot",
  "Claude-User",
  "bingbot",
  "Googlebot",
];

export default function robots(): MetadataRoute.Robots {
  if (!SITE_LIVE) {
    // Nog niet gelanceerd: niemand indexeren.
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: [
      { userAgent: AI_ZOEKCRAWLERS, allow: "/", disallow: PRIVE_PADEN },
      { userAgent: "*", allow: "/", disallow: PRIVE_PADEN },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
