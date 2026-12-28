import { artikelen } from "@/lib/artikelen";
import { faqItems } from "@/lib/kennisbank";
import { SITE_NAAM, SITE_OMSCHRIJVING, SITE_URL } from "@/lib/site";

// llms.txt: een beknopte, machineleesbare kaart van de site voor AI-assistenten.
export function GET() {
  const regels = [
    `# ${SITE_NAAM}`,
    "",
    `> ${SITE_OMSCHRIJVING}`,
    "",
    "## Belangrijkste pagina's",
    "",
    `- [Startpagina](${SITE_URL}/): welke meters we verzorgen, het dataportaal en offerte aanvragen`,
    `- [Kennisbank](${SITE_URL}/kennisbank): uitleg over meters, meetdata en overstappen`,
    `- [Over ons](${SITE_URL}/over-ons): wie we zijn en hoe we werken`,
    "",
    "## Kennisbank",
    "",
    ...artikelen.map((a) => `- [${a.titel}](${SITE_URL}/kennisbank/${a.slug}): ${a.samenvatting}`),
    "",
    "## Veelgestelde vragen",
    "",
    ...faqItems.flatMap((f) => [`### ${f.vraag}`, "", f.antwoord, ""]),
  ];
  return new Response(regels.join("\n"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
