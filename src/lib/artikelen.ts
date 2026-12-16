// Kennisbank: achtergrondartikelen. Houd de inhoud feitelijk en algemeen;
// geen prijzen of beloftes die nog niet vastliggen.

export type Sectie = { kop: string; alineas: string[]; lijst?: string[] };

export type Artikel = {
  slug: string;
  titel: string;
  /** Korte omschrijving voor de overzichtspagina en zoekmachines */
  samenvatting: string;
  categorie: "Meters" | "Meetdata" | "Overstappen";
  intro: string;
  secties: Sectie[];
  /** Vragen met antwoord, getoond onder het artikel en als FAQPage voor zoekmachines */
  faq?: { vraag: string; antwoord: string }[];
  bronnen?: { titel: string; url: string }[];
  /** Datum van de laatste inhoudelijke wijziging (JJJJ-MM-DD) */
  bijgewerkt: string;
  gerelateerd: string[];
};

/** Auteur die op artikelen en in de gestructureerde gegevens staat. */
export const ARTIKEL_AUTEUR = "Redactie Metricon";

export const artikelen: Artikel[] = [
  {
    slug: "hoofdmeter-elektriciteit",
    titel: "Hoofdmeter elektriciteit bij een grootverbruikaansluiting",
    categorie: "Meters",
    samenvatting: "De meter op je grootverbruikaansluiting: wat hij meet, wanneer je zelf een meetbedrijf kiest en wat er met de data gebeurt.",
    intro:
      "De hoofdmeter zit op het punt waar je installatie op het net van de netbeheerder is aangesloten. Hij meet alles wat je aansluiting van het net afneemt en wat je eraan teruglevert. Op die meting rekenen je netbeheerder en je energieleverancier af.",
    secties: [
      {
        kop: "Wanneer heb je een meetbedrijf nodig?",
        alineas: [
          "Bij een grote aansluiting, met een doorlaatwaarde groter dan 3x80 ampère, regel je de meting niet via de netbeheerder maar kies je zelf een meetbedrijf. Dat bedrijf is verantwoordelijk voor het plaatsen, beheren en uitlezen van de meter en voor het doorgeven van de meetdata aan de netbeheerder en je leverancier.",
          "Omdat je het meetbedrijf zelf kiest, kun je ook overstappen als prijs, service of het dataportaal je niet bevalt.",
        ],
      },
      {
        kop: "Wat meet een hoofdmeter?",
        alineas: [
          "Een hoofdmeter voor grootverbruik registreert de energie per kwartier, apart voor afname en teruglevering. Uit die kwartierwaarden volgen je verbruik per dag, maand en jaar, en je hoogste kwartierpiek per maand: de kW-max.",
        ],
        lijst: [
          "Afname en teruglevering per kwartier (kWh)",
          "Hoogste kwartierpiek per maand (kW-max)",
        ],
      },
      {
        kop: "Directe en indirecte meting",
        alineas: [
          "Bij een directe meting loopt de stroom door de meter zelf. Bij grotere aansluitingen is dat niet mogelijk; dan meet de meter via stroomtransformatoren die de stroom omlaag transformeren. Dat heet een indirecte meting. Welke vorm je hebt, hangt af van de grootte van je aansluiting.",
          "De eisen aan de meetinrichting, zoals de nauwkeurigheid van meter en transformatoren, staan in de Meetcode elektriciteit.",
        ],
      },
      {
        kop: "Waarvoor gebruik je de data?",
        alineas: [
          "De kwartierwaarden zijn de basis voor je facturen, maar ook voor je eigen sturing. Je ziet wanneer je pieken vallen, hoe dicht je bij je gecontracteerd transportvermogen komt en wat er 's nachts of in het weekend doorloopt.",
        ],
      },
    ],
    bijgewerkt: "2026-12-11",
    gerelateerd: ["kwartierwaarden-en-kw-max", "tussenmeter", "overstappen-van-meetbedrijf"],
  },
  {
    slug: "tussenmeter",
    titel: "Tussenmeter plaatsen: inzicht per gebouw of installatie",
    categorie: "Meters",
    samenvatting: "Een meter achter de hoofdmeter, voor inzicht per gebouw, huurder of installatie en om kosten door te belasten.",
    intro:
      "Een tussenmeter, ook wel submeter, zit achter de hoofdmeter in je eigen installatie. Hij meet een deel van je verbruik: een gebouw, een huurder, een productielijn of een installatie zoals een laadplein of koelinstallatie.",
    secties: [
      {
        kop: "Wat een tussenmeter wel en niet is",
        alineas: [
          "Je energieleverancier en netbeheerder rekenen af op de hoofdmeter. Een tussenmeter verandert daar niets aan: één aansluiting houdt één EAN-code en één leveringscontract, hoeveel tussenmeters je er ook achter plaatst. Met tussenmeters verdeel je die ene rekening en zie je waar de energie naartoe gaat.",
        ],
      },
      {
        kop: "Waarvoor gebruik je tussenmeters?",
        alineas: [],
        lijst: [
          "Verbruik doorbelasten aan huurders of bedrijfsonderdelen",
          "Inzicht per gebouw, hal of productielijn",
          "Het verbruik van grote installaties apart volgen, zoals laadpalen, koeling of persluchtinstallaties",
          "Besparingen meten: voor en na een maatregel",
        ],
      },
      {
        kop: "Doorbelasten: let op de eisen",
        alineas: [
          "Gebruik je een tussenmeter om energie met een ander te verrekenen, bijvoorbeeld met een huurder, dan moet die meter voldoen aan de Metrologiewet. Een meter die niet is gekeurd of verzegeld, voldoet niet, ook al meet hij misschien wel goed. Kies daarom voor een geschikte meter als je wilt doorbelasten.",
        ],
      },
      {
        kop: "Hoofdmeter en tussenmeters samen",
        alineas: [
          "Het meeste haal je eruit als je de hoofdmeter en de tussenmeters in hetzelfde systeem ziet. Dan zie je per kwartier welk deel van je verbruik waar zit, en wat er overblijft voor de rest van de installatie.",
        ],
      },
    ],
    bijgewerkt: "2026-12-11",
    gerelateerd: ["hoofdmeter-elektriciteit", "kwartierwaarden-en-kw-max"],
  },
  {
    slug: "brutoproductiemeter",
    titel: "Brutoproductiemeter voor SDE++ en garanties van oorsprong",
    categorie: "Meters",
    samenvatting: "Meet hoeveel stroom je installatie opwekt. Nodig voor onder meer SDE++ en garanties van oorsprong.",
    intro:
      "Een brutoproductiemeter (BPM) meet hoeveel elektriciteit een productie-installatie opwekt, bijvoorbeeld zonnepanelen of een windturbine. Bruto betekent: alles wat de installatie produceert, ook het deel dat je zelf direct verbruikt en dus nooit door de hoofdmeter gaat.",
    secties: [
      {
        kop: "Waarom een aparte productiemeting?",
        alineas: [
          "De hoofdmeter ziet alleen wat je teruglevert aan het net. Wat je zelf verbruikt van je eigen opwek, valt daar buiten. Voor subsidies en certificaten telt vaak de totale productie, en die meet je met een brutoproductiemeter.",
        ],
      },
      {
        kop: "SDE++",
        alineas: [
          "Krijg je SDE++-subsidie, dan ontvangt RVO je productiegegevens van VertiCer of van je meetbedrijf. Je stelt samen met het meetbedrijf een meetprotocol op, dat het meetbedrijf naar RVO stuurt. Check in je beschikking en bij RVO welke eisen voor jouw installatie gelden.",
        ],
      },
      {
        kop: "Garanties van oorsprong",
        alineas: [
          "Een garantie van oorsprong (GvO) is een digitaal certificaat dat aantoont dat stroom duurzaam is opgewekt. In Nederland geeft VertiCer (voorheen CertiQ) GvO's uit, op basis van gemeten productie. Bij wind- en zonne-energie met SDE++ is de waarde van GvO's onderdeel van het correctiebedrag.",
        ],
      },
      {
        kop: "Inzicht in je eigen verbruik",
        alineas: [
          "Combineer je de brutoproductiemeter met je hoofdmeter, dan zie je per kwartier hoeveel je opwekt, hoeveel je daarvan zelf gebruikt en hoeveel je teruglevert.",
        ],
      },
    ],
    bijgewerkt: "2026-12-11",
    gerelateerd: ["mloea", "hoofdmeter-elektriciteit", "kwartierwaarden-en-kw-max"],
  },
  {
    slug: "mloea",
    titel: "MLOEA aanvragen: meerdere leveranciers op één aansluiting",
    categorie: "Meters",
    samenvatting: "Meerdere leveranciers op één aansluiting: een extra allocatiepunt met een eigen meting en een eigen contract.",
    intro:
      "MLOEA staat voor meerdere leveranciers op één aansluiting. Daarmee kun je achter één netaansluiting voor een afgebakend deel van je installatie een eigen leverancier en programmaverantwoordelijke contracteren. Dat deel krijgt een eigen meting en een eigen EAN-code.",
    secties: [
      {
        kop: "Hoe werkt het?",
        alineas: [
          "Elke aansluiting heeft een primair allocatiepunt (PAP). Bij MLOEA kent de netbeheerder daarnaast één of meer secundaire allocatiepunten (SAP) toe. Op elk allocatiepunt kun je een eigen leveringscontract afsluiten, en op elk punt is een eigen meetinrichting nodig.",
          "De installatie achter een secundair allocatiepunt moet een afzonderlijke installatie zijn die niet elektrisch gekoppeld is of kan worden met een andere installatie. De precieze voorwaarden staan in de netcode en worden getoetst door je netbeheerder.",
        ],
      },
      {
        kop: "Wanneer is MLOEA interessant?",
        alineas: [
          "Bijvoorbeeld als je de stroom van een zonne-installatie aan een andere partij wilt verkopen dan je eigen leverancier, of als een laadplein of huurder achter jouw aansluiting een eigen contract wil. Zo kun je per deel de leverancier kiezen die het beste past, zonder een extra netaansluiting.",
        ],
      },
      {
        kop: "Eisen aan de meting",
        alineas: [
          "Omdat er op elk allocatiepunt wordt afgerekend, moet elke meting voldoen aan de eisen van de Meetcode elektriciteit. Een meter op een secundair allocatiepunt is dus een volwaardige afrekenmeter, met dezelfde eisen als een hoofdmeter. Dat geldt ook als een bestaande brutoproductiemeting wordt omgezet naar een MLOEA-meting.",
        ],
      },
      {
        kop: "Aanvragen",
        alineas: [
          "Een extra allocatiepunt vraag je aan bij je netbeheerder. Daarna regel je de meting op het nieuwe punt met een meetbedrijf, en sluit je voor dat punt een contract met de leverancier van je keuze.",
        ],
      },
    ],
    bijgewerkt: "2026-12-11",
    gerelateerd: ["brutoproductiemeter", "hoofdmeter-elektriciteit"],
  },
  {
    slug: "kwartierwaarden-en-kw-max",
    titel: "Kwartierwaarden, kW-max en gecontracteerd transportvermogen",
    categorie: "Meetdata",
    samenvatting: "Hoe je je meetdata leest: van kWh per kwartier naar vermogen, je maandpiek en je gecontracteerd transportvermogen.",
    intro:
      "Een grootverbruikmeter registreert je energie per kwartier. Met die kwartierwaarden kun je veel meer dan alleen je verbruik optellen. Je ziet er ook je vermogen, je pieken en je ruimte op het net in.",
    secties: [
      {
        kop: "Van kWh naar kW",
        alineas: [
          "Een kwartierwaarde is de energie in kWh die in dat kwartier is afgenomen of teruggeleverd. Vermenigvuldig je die met vier, dan heb je het gemiddelde vermogen in dat kwartier in kW. Neem je 25 kWh in een kwartier af, dan was je gemiddelde vermogen 100 kW.",
          "Tel je vier kwartieren op, dan heb je de energie per uur. Die is gelijk aan het gemiddelde vermogen in dat uur.",
        ],
      },
      {
        kop: "kW-max",
        alineas: [
          "De kW-max is het hoogste kwartiervermogen in een maand. Eén kwartier met een hoge piek bepaalt dus je kW-max voor die hele maand. Daarom loont het om te weten wanneer je pieken ontstaan, bijvoorbeeld als alles tegelijk opstart aan het begin van de dag.",
        ],
      },
      {
        kop: "Gecontracteerd transportvermogen",
        alineas: [
          "Met je netbeheerder heb je een gecontracteerd transportvermogen afgesproken: de capaciteit die je op het net mag gebruiken. Ga je daar boven, dan kan dat extra kosten geven, en in gebieden met netcongestie is extra ruimte vaak niet zomaar beschikbaar.",
          "Door je kwartierpieken naast je gecontracteerd vermogen te leggen, zie je of je contract past bij je werkelijke gebruik, en of je ruimte hebt voor bijvoorbeeld laadpalen of een warmtepomp.",
        ],
      },
      {
        kop: "Weekprofiel en basislast",
        alineas: [
          "Leg je alle weken van een periode over elkaar en neem je per kwartier het gemiddelde, dan krijg je een gemiddeld weekprofiel. Daarin zie je je werkpatroon, en wat er 's nachts en in het weekend doorloopt. Dat laatste is vaak de makkelijkste plek om te besparen.",
        ],
      },
    ],
    bijgewerkt: "2026-12-11",
    gerelateerd: ["hoofdmeter-elektriciteit", "tussenmeter"],
  },
  {
    slug: "overstappen-van-meetbedrijf",
    titel: "Overstappen van meetbedrijf: stappen, opzegtermijn en planning",
    categorie: "Overstappen",
    samenvatting:
      "Met een grootverbruikaansluiting kies je zelf je meetbedrijf. Zo stap je over: opzegtermijn checken, nieuw meetbedrijf kiezen, meterwissel plannen en je meetdata veiligstellen.",
    intro:
      "Heb je een grootverbruikaansluiting (groter dan 3x80A), dan kies je zelf je meetbedrijf en kun je dus ook overstappen. De overstap komt neer op vier dingen: je contract en opzegtermijn controleren, een nieuw meetbedrijf kiezen, de meterwissel laten plannen en je historische meetdata veiligstellen. Het nieuwe meetbedrijf regelt de wissel en de aanmelding bij de netbeheerder.",
    secties: [
      {
        kop: "Kun jij overstappen?",
        alineas: [
          "Je kunt van meetbedrijf wisselen als je een grootverbruikaansluiting hebt: voor elektriciteit is dat een aansluiting groter dan 3x80 ampère. Een grootverbruiker is wettelijk verplicht een erkend meetbedrijf aan te wijzen. Dat meetbedrijf plaatst en onderhoudt de meter, leest hem op afstand uit en geeft de meetgegevens door aan de netbeheerder.",
          "Bij een kleinverbruikaansluiting regelt de netbeheerder de meting. Daar kies je dus geen meetbedrijf en kun je ook niet overstappen.",
        ],
      },
      {
        kop: "Wanneer je kunt overstappen: kijk eerst naar je contract",
        alineas: [
          "Het moment van overstappen bepaal je met je huidige contract. Er zijn grofweg twee soorten.",
          "Een contract voor bepaalde tijd loopt vaak vijf jaar of langer. Stap je eerder over, dan kan je meetbedrijf een vergoeding vragen. Kijk dus naar de einddatum en naar wat er gebeurt als je die laat verlopen: sommige contracten worden stilzwijgend verlengd.",
          "Een contract voor onbepaalde tijd kun je opzeggen met inachtneming van een opzegtermijn, vaak enkele maanden. Veel bedrijven zitten na een oud vast contract op zo'n doorlopend contract, vaak tegen een hoger variabel tarief. Juist dan loont het om te vergelijken.",
          "Weet je de einddatum of opzegtermijn niet? Vraag dan bij je huidige meetbedrijf naar je contractvrije datum: de eerste datum waarop je zonder kosten kunt wisselen.",
        ],
      },
      {
        kop: "Stappenplan",
        alineas: [],
        lijst: [
          "Zoek de EAN-code van je aansluiting op: een code van 18 cijfers, te vinden op je factuur van het meetbedrijf of de netbeheerder.",
          "Vraag je contractvrije datum op bij je huidige meetbedrijf en noteer de opzegtermijn.",
          "Bepaal welke metingen je nodig hebt: alleen de hoofdmeter, of ook tussenmeters, een brutoproductiemeter of een MLOEA-meting.",
          "Vraag offertes aan en vergelijk niet alleen de prijs, maar ook de looptijd, de voorwaarden en wat je met je meetdata kunt.",
          "Teken bij het nieuwe meetbedrijf. Dat plant de meterwissel, meldt zich bij de netbeheerder aan als meetverantwoordelijke en stemt de datum af met je huidige meetbedrijf.",
          "Zorg dat je installatie klaar is voor de wissel (zie hieronder) en dat de meterruimte op de afgesproken dag toegankelijk is.",
          "Controleer na de wissel of je data binnenkomt en of de eerste factuur klopt.",
        ],
      },
      {
        kop: "Wat je vooraf regelt",
        alineas: [],
        lijst: [
          "Installatie-eisen: meetbedrijven stellen eisen aan de meetopstelling, bijvoorbeeld aan stroomtransformatoren bij een indirecte meting. Vraag de installatievoorschriften op en laat je installateur ze vooraf controleren. Is de installatie niet gereed, dan volgt een tweede afspraak en kunnen er kosten voor een loos bezoek komen.",
          "Toegang: zorg dat de sleutel van de meterruimte of kast op de dag van de wissel beschikbaar is. Ligt de meter in een ruimte van de netbeheerder, dan vraagt het meetbedrijf die toegang aan.",
          "Stroomonderbreking: vraag vooraf of de wissel een korte onderbreking vraagt. Dat hangt af van je meetopstelling.",
          "Historische data: download je meetdata bij je huidige meetbedrijf, liefst per kwartier en over alle jaren die je hebt. Na de overstap heb je daar vaak geen toegang meer toe.",
        ],
      },
      {
        kop: "Kosten en valkuilen",
        alineas: [],
        lijst: [
          "Dubbel betalen: zeg niet te laat op en stem de wisseldatum af op je contractvrije datum.",
          "Vergoeding bij voortijdig opzeggen: lees in je contract wat er geldt als je stopt voor de einddatum.",
          "Kosten voor het verwijderen of terugsturen van een meter: sommige contracten noemen die. De meter van je oude meetbedrijf blijft meestal van hen en gaat na de wissel terug.",
          "Alleen op prijs kiezen: let ook op de looptijd, indexatie, en hoe makkelijk je bij je eigen meetdata kunt.",
        ],
      },
      {
        kop: "Controleer de erkenning",
        alineas: [
          "Alleen een erkend meetbedrijf mag de meetverantwoordelijkheid voor je aansluiting dragen. Onder de nieuwe Energiewet verleent de ACM die erkenning; meetbedrijven met een erkenning van TenneT moeten die uiterlijk 31 december 2027 bij de ACM omzetten. Vraag je nieuwe meetbedrijf wie de erkende meetverantwoordelijke voor jouw aansluiting is.",
        ],
      },
      {
        kop: "Zo verloopt de overstap bij Metricon",
        alineas: [
          "Je vraagt een offerte aan, eventueel met je EAN-code en de einddatum van je huidige contract. We kijken met je mee naar de juiste metingen en het beste moment om over te stappen. Na akkoord teken je digitaal. Daarna coördineren wij de overstap met je huidige meetbedrijf en de netbeheerder, en houden we je op de hoogte tot je data in het dataportaal binnenkomt.",
        ],
      },
    ],
    faq: [
      {
        vraag: "Hoe lang duurt een overstap van meetbedrijf?",
        antwoord:
          "Dat hangt vooral af van je opzegtermijn of contractvrije datum en van de planning van de meterwissel. Reken voor de voorbereiding en planning op enkele weken. De wissel zelf is één bezoek op locatie.",
      },
      {
        vraag: "Raak ik mijn oude meetdata kwijt als ik overstap?",
        antwoord:
          "Je nieuwe meetbedrijf begint met meten vanaf de wissel. Je historische data staat bij je oude meetbedrijf. Download die daarom vóór de overstap, het liefst per kwartier en over alle beschikbare jaren.",
      },
      {
        vraag: "Kan ik ook mijn tussenmeters en brutoproductiemeter laten overgaan?",
        antwoord:
          "Ja. Geef bij je offerteaanvraag aan welke meters er op je locatie zitten, dan nemen we die mee in de offerte en in de planning.",
      },
      {
        vraag: "Moet ik zelf mijn netbeheerder of energieleverancier inlichten?",
        antwoord:
          "Nee, de aanmelding als meetverantwoordelijke bij de netbeheerder regelt het nieuwe meetbedrijf. Je energiecontract verandert niet door een overstap van meetbedrijf.",
      },
    ],
    bronnen: [
      { titel: "Ondernemersplein: eisen aan meetverantwoordelijke voor elektriciteit en gas", url: "https://ondernemersplein.overheid.nl/wetten-en-regels/eisen-aan-meetverantwoordelijke-voor-elektriciteit-en-gas/" },
      { titel: "Liander: grootverbruik en het verplichte meetbedrijf", url: "https://www.liander.nl/grootzakelijk/aansluiting/verhuizen/overnemen/niet" },
      { titel: "Gaslicht: wat doet een meetbedrijf voor grootverbruikers", url: "https://www.gaslicht.com/zakelijk/wat-doet-een-meetbedrijf-voor-grootverbruikers" },
    ],
    bijgewerkt: "2026-12-16",
    gerelateerd: ["hoofdmeter-elektriciteit", "kwartierwaarden-en-kw-max"],
  },
];

export const artikel = (slug: string) => artikelen.find((a) => a.slug === slug);
