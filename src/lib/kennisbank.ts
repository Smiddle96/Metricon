// Eén bron voor de veelgestelde vragen op de site én de chatbot.
// Pas hier de antwoorden aan; ze verschijnen dan op beide plekken.
// Let op: noem hier geen prijzen of beloftes die nog niet vastliggen.

export type Kennisitem = {
  id: string;
  vraag: string;
  antwoord: string;
  trefwoorden: string[];
  /** Toon deze vraag in de FAQ op de startpagina */
  faq?: boolean;
};

export const kennisbank: Kennisitem[] = [
  {
    id: "wat-doet-metricon",
    vraag: "Wat doet Metricon?",
    antwoord:
      "Metricon is een meetbedrijf voor grootverbruik. We verzorgen hoofdmeters elektriciteit, tussenmeters, brutoproductiemeters en MLOEA's: plaatsen, beheren en uitlezen. Je meetdata zie je in ons dataportal, waar je haar ook in één klik downloadt. Je hebt één aanspreekpunt voor alles.",
    trefwoorden: ["wat doet", "wie zijn", "metricon", "meetbedrijf", "dienst", "aanbieden"],
    faq: true,
  },
  {
    id: "meters",
    vraag: "Welke meters verzorgen jullie?",
    antwoord:
      "Hoofdmeters elektriciteit voor je grootverbruikaansluiting, tussenmeters voor submetingen achter de hoofdmeter, brutoproductiemeters (BPM) voor de productie van bijvoorbeeld je zonne-installatie, en MLOEA's: een eigen meting per allocatiepunt als je meerdere leveranciers op één aansluiting hebt. Je kunt ze combineren; in het dataportal zie je alle meters naast elkaar. In de kennisbank lees je meer per type meter.",
    trefwoorden: ["welke meters", "meters", "soorten meters", "type meter", "wat meten"],
    faq: true,
  },
  {
    id: "hoofdmeter",
    vraag: "Wat is een hoofdmeter elektriciteit?",
    antwoord:
      "De hoofdmeter meet wat je grootverbruikaansluiting van het net afneemt en eraan teruglevert. Op die meetdata baseren netbeheerder en energieleverancier hun facturen. Bij een aansluiting groter dan 3x80A kies je zelf een meetbedrijf.",
    trefwoorden: ["hoofdmeter", "hoofdmeting", "grootverbruik", "3x80", "aansluiting", "verplicht"],
  },
  {
    id: "tussenmeter",
    vraag: "Waarvoor gebruik je een tussenmeter?",
    antwoord:
      "Een tussenmeter meet een deel van je verbruik achter de hoofdmeter, bijvoorbeeld per gebouw, per huurder of per installatie zoals een laadplein of koelinstallatie. Handig voor inzicht en om kosten door te belasten.",
    trefwoorden: ["tussenmeter", "tussenmeting", "submeting", "submeter", "huurder", "doorbelasten", "laadplein"],
    faq: true,
  },
  {
    id: "bpm",
    vraag: "Wat is een brutoproductiemeter?",
    antwoord:
      "Een brutoproductiemeter (BPM) meet hoeveel stroom je installatie opwekt, bijvoorbeeld zonnepanelen. Die meting is onder meer nodig voor SDE++ en voor garanties van oorsprong. Check bij je subsidievoorwaarden wat er voor jouw installatie geldt.",
    trefwoorden: ["brutoproductiemeter", "bpm", "productiemeter", "productie", "zonnepanelen", "opwek", "sde", "garantie van oorsprong", "gvo"],
    faq: true,
  },
  {
    id: "mloea",
    vraag: "Wat is een MLOEA?",
    antwoord:
      "MLOEA staat voor meerdere leveranciers op één aansluiting. De netbeheerder kent naast het primaire allocatiepunt een of meer secundaire allocatiepunten toe, elk met een eigen meting en een eigen leveringscontract. Zo kun je bijvoorbeeld je zonne-installatie of laadplein een eigen leverancier geven, zonder extra netaansluiting. Elke meting moet voldoen aan de eisen van een afrekenmeter. Je vraagt het extra allocatiepunt aan bij je netbeheerder.",
    trefwoorden: ["mloea", "meerdere leveranciers", "allocatiepunt", "secundair", "sap", "pap", "eigen leverancier"],
    faq: true,
  },
  {
    id: "kosten",
    vraag: "Wat kost het?",
    antwoord:
      "Je betaalt een vaste, scherpe prijs per meter, afhankelijk van het type meter en of je realtime data wilt. Het dataportal zit bij de prijs inbegrepen. Vraag een offerte aan, dan krijg je een prijs voor jouw situatie.",
    trefwoorden: ["wat kost", "kost", "prijs", "tarief", "betalen", "euro", "duur", "goedkoop", "offerte", "scherp"],
    faq: true,
  },
  {
    id: "klantenservice",
    vraag: "Hoe snel helpen jullie bij een vraag?",
    antwoord:
      "Snel. Veel vragen beantwoorden we direct, ook via deze chat. Voor alles wat maatwerk vraagt, pakt een medewerker je vraag meteen op. Je hoeft niet in een wachtrij te hangen.",
    trefwoorden: ["klantenservice", "snel", "service", "wachttijd", "reactie", "helpen", "support"],
    faq: true,
  },
  {
    id: "overstappen",
    vraag: "Hoe werkt overstappen?",
    antwoord:
      "Je vraagt een offerte aan, eventueel met je EAN-code. Na akkoord teken je digitaal. De overstap van je huidige meetbedrijf regelen wij en we houden je op de hoogte tot je data binnenkomt. Vooraf kijken we samen naar de einddatum van je huidige contract, zodat je niet dubbel betaalt.",
    trefwoorden: ["overstap", "overstappen", "wisselen", "opzeggen", "huidig meetbedrijf", "contract", "einddatum"],
    faq: true,
  },
  {
    id: "dataportal",
    vraag: "Wat kan ik in het dataportal?",
    antwoord:
      "Je ziet je meetdata per kwartier, dag, maand en jaar, en realtime als je meting dat ondersteunt. Je downloadt in één klik als CSV of Excel, over elke periode en voor meerdere meters tegelijk. Je ziet je pieken tegenover je gecontracteerd transportvermogen, je basislast en je eigen verbruik van zonnestroom. Je stelt meldingen in en krijgt periodiek een rapport per mail.",
    trefwoorden: ["portal", "dataportal", "portaal", "dashboard", "grafiek", "analyse", "inzicht", "inloggen"],
    faq: true,
  },
  {
    id: "downloaden",
    vraag: "Hoe download ik mijn meetdata?",
    antwoord:
      "In het dataportal kies je de meters en de periode en klik je op downloaden. Je krijgt de kwartierwaarden als CSV of Excel. Je kunt ook een automatische export per mail instellen.",
    trefwoorden: ["download", "downloaden", "export", "exporteren", "csv", "excel", "kwartierwaarden", "data ophalen"],
  },
  {
    id: "realtime",
    vraag: "Krijg ik realtime data?",
    antwoord:
      "Realtime data is mogelijk als optie, afhankelijk van je meetinrichting. Standaard krijg je kwartierwaarden. In de offerte staat wat er voor jouw meters kan.",
    trefwoorden: ["realtime", "live", "seconde", "direct", "actueel"],
  },
  {
    id: "transportvermogen",
    vraag: "Wat heb ik aan inzicht in mijn transportvermogen?",
    antwoord:
      "Ga je boven je gecontracteerd transportvermogen, dan kan dat extra kosten geven en bij netcongestie problemen opleveren. In het dataportal zie je hoe dicht je pieken bij je grens komen en kun je een melding instellen, bijvoorbeeld bij 90%. Zo zie je ook of je contract past bij je werkelijke gebruik.",
    trefwoorden: ["transportvermogen", "piek", "pieken", "overschrijding", "netcongestie", "gecontracteerd", "kw"],
  },
  {
    id: "storing",
    vraag: "Wat als mijn meter storing heeft?",
    antwoord:
      "Meld het bij ons via de chat of het contactformulier. We pakken de storing direct op en houden je op de hoogte tot het is opgelost.",
    trefwoorden: ["storing", "kapot", "defect", "werkt niet", "meter doet", "geen data"],
  },
  {
    id: "privacy",
    vraag: "Wat gebeurt er met mijn data?",
    antwoord:
      "Je meetdata is van jou. We gebruiken haar om je de meetdienst en het dataportal te leveren en delen haar niet met anderen voor hun eigen doeleinden. Meer staat in onze privacyverklaring.",
    trefwoorden: ["privacy", "avg", "gdpr", "gegevens", "veilig", "beveiliging", "data van mij"],
  },
  {
    id: "contact",
    vraag: "Hoe neem ik contact op met een medewerker?",
    antwoord:
      "Laat je vraag achter via het offerteformulier onderaan de startpagina. Een medewerker neemt dan contact met je op.",
    trefwoorden: ["contact", "medewerker", "mens", "bellen", "telefoon", "mail", "spreken"],
  },
];

export const faqItems = kennisbank.filter((k) => k.faq);

const normaliseer = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/** Zoekt het best passende antwoord op trefwoorden. Geeft null als niets past. */
export function zoekAntwoord(vraag: string): Kennisitem | null {
  const v = normaliseer(vraag);
  let beste: Kennisitem | null = null;
  let besteScore = 0;
  for (const item of kennisbank) {
    let score = 0;
    for (const t of item.trefwoorden) {
      if (v.includes(normaliseer(t))) score += t.includes(" ") ? 2 : 1;
    }
    if (score > besteScore) {
      besteScore = score;
      beste = item;
    }
  }
  return besteScore > 0 ? beste : null;
}
