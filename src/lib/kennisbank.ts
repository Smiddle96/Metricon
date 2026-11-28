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
      "Metricon regelt de meting van grootverbruikaansluitingen. Je sluit je meetcontract bij ons af, wij zijn je vaste aanspreekpunt en factureren. De meter en de officiële meetdata worden verzorgd door een erkend meetverantwoordelijke waarmee we samenwerken. Daarbovenop krijg je ons platform, waarin je je meetdata bekijkt, analyseert en downloadt.",
    trefwoorden: ["wat doet", "wie zijn", "metricon", "meetbedrijf", "dienst", "aanbieden"],
    faq: true,
  },
  {
    id: "voor-wie",
    vraag: "Voor welke aansluitingen is Metricon bedoeld?",
    antwoord:
      "Voor grootverbruikaansluitingen, dus aansluitingen groter dan 3x80A. Denk aan productiebedrijven, logistiek, retail, vastgoed en bedrijventerreinen. Heb je meerdere aansluitingen, dan zie je ze in het platform naast elkaar.",
    trefwoorden: ["grootverbruik", "3x80", "aansluiting", "voor wie", "kleinverbruik", "geschikt", "doelgroep"],
    faq: true,
  },
  {
    id: "kosten",
    vraag: "Wat kost het?",
    antwoord:
      "Je betaalt een vaste prijs per aansluiting per jaar. Die hangt af van het type aansluiting en of je realtime data wilt. Een offerte op maat krijg je na een korte aanvraag met je aansluitgegevens.",
    trefwoorden: ["kost", "prijs", "tarief", "betalen", "euro", "duur", "goedkoop", "offerte"],
    faq: true,
  },
  {
    id: "overstappen",
    vraag: "Hoe werkt overstappen?",
    antwoord:
      "Je vraagt een offerte aan met je aansluitgegevens (EAN-code en aansluitwaarde). Na akkoord teken je digitaal. De overstap wordt daarna voor je geregeld en we houden je op de hoogte tot de meting loopt. We kijken vooraf samen naar de einddatum van je huidige meetcontract, zodat je niet dubbel betaalt.",
    trefwoorden: ["overstap", "overstappen", "wisselen", "opzeggen", "huidig meetbedrijf", "contract", "einddatum"],
    faq: true,
  },
  {
    id: "platform",
    vraag: "Wat kan ik in het platform?",
    antwoord:
      "Je ziet je verbruik en teruglevering per kwartier, dag, maand en jaar, en realtime als je meting dat ondersteunt. Je downloadt data in één klik als CSV of Excel, ook voor meerdere aansluitingen tegelijk. Je ziet je pieken tegenover je gecontracteerd transportvermogen, je basislast en je eigen verbruik van zonnestroom. Je kunt een melding instellen als je een drempel nadert, en je krijgt periodiek een rapport per mail. Het platform is in ontwikkeling; deelnemers aan de pilot bepalen mee wat er als eerste komt.",
    trefwoorden: ["platform", "portaal", "dashboard", "grafiek", "download", "export", "csv", "excel", "analyse", "inzicht", "data"],
    faq: true,
  },
  {
    id: "realtime",
    vraag: "Krijg ik realtime data?",
    antwoord:
      "Realtime data is mogelijk als optie, afhankelijk van je meetinrichting. Standaard krijg je kwartierwaarden. In de offerte staat wat er voor jouw aansluiting kan.",
    trefwoorden: ["realtime", "live", "seconde", "direct", "actueel"],
  },
  {
    id: "transportvermogen",
    vraag: "Wat heb ik aan inzicht in mijn transportvermogen?",
    antwoord:
      "Ga je boven je gecontracteerd transportvermogen, dan kan dat extra kosten geven en bij netcongestie problemen opleveren. In het platform zie je hoe dicht je pieken bij je grens komen en kun je een melding instellen, bijvoorbeeld bij 90%. Zo zie je ook of je contract past bij je werkelijke gebruik.",
    trefwoorden: ["transportvermogen", "piek", "pieken", "overschrijding", "netcongestie", "gecontracteerd", "kw"],
  },
  {
    id: "storing",
    vraag: "Wat als mijn meter storing heeft?",
    antwoord:
      "Meld het bij ons. Wij zetten de storing door naar de meetverantwoordelijke die de meter beheert en houden je op de hoogte.",
    trefwoorden: ["storing", "kapot", "defect", "werkt niet", "meter doet", "geen data"],
  },
  {
    id: "pilot",
    vraag: "Wat houdt de pilot in?",
    antwoord:
      "We starten met een kleine groep bedrijven. Als deelnemer krijg je als eerste toegang tot het platform en praat je mee over welke functies we als eerste bouwen. Aanmelden kan onderaan de startpagina.",
    trefwoorden: ["pilot", "aanmelden", "deelnemen", "starten", "wanneer", "beschikbaar"],
    faq: true,
  },
  {
    id: "privacy",
    vraag: "Wat gebeurt er met mijn data?",
    antwoord:
      "Je meetdata is van jou. We gebruiken haar om je de meetdienst en het platform te leveren en delen haar niet met anderen voor hun eigen doeleinden. Meer staat in onze privacyverklaring.",
    trefwoorden: ["privacy", "avg", "gdpr", "gegevens", "veilig", "beveiliging", "data van mij"],
  },
  {
    id: "contact",
    vraag: "Hoe neem ik contact op met een medewerker?",
    antwoord:
      "Laat je vraag achter via het aanmeldformulier onderaan de startpagina. Een medewerker neemt dan contact met je op.",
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
