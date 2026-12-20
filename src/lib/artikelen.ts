// Kennisbank: achtergrondartikelen. Houd de inhoud feitelijk en algemeen;
// geen prijzen of beloftes die nog niet vastliggen.

/** Visueel blok onder een sectie: grafiek of tabel, gevuld uit vaste data. */
export type ArtikelBlok =
  | { type: "factorschema" }
  | { type: "tarieventabel"; netvlak: "MS" | "MSLS" | "LS"; component: "kwMax" | "kwContract" | "kwhNormaal" }
  | { type: "tariefgrafiek" };

export type Sectie = { kop: string; alineas: string[]; lijst?: string[]; blok?: ArtikelBlok };

export type Artikel = {
  slug: string;
  titel: string;
  /** Korte omschrijving voor de overzichtspagina en zoekmachines */
  samenvatting: string;
  categorie: "Meters" | "Meetdata" | "Overstappen" | "Netkosten";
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
  {
    slug: "tijdsafhankelijke-transporttarieven-2028",
    titel: "Tijdsafhankelijke transporttarieven vanaf 2028: wat verandert er voor grootverbruik",
    samenvatting:
      "Vanaf 1 januari 2028 telt het tijdstip van je verbruik mee in de netkosten. Wat het ontwerpbesluit van de ACM regelt, hoe de wegingsfactoren werken en wat je nu al kunt doen.",
    categorie: "Netkosten",
    intro:
      "Grootverbruikers betalen de netbeheerder nu voor hun gecontracteerd vermogen, hun hoogste kwartierpiek per maand (de kW-max) en, op laagspanning, voor hun kWh. Vanaf 1 januari 2028 maakt het voor een groot deel van die kosten uit wanneer je stroom afneemt. Dat staat in het ontwerpbesluit dat de ACM op 8 oktober 2026 publiceerde. Het besluit is nog niet definitief; deze uitleg volgt het ontwerp.",
    secties: [
      {
        kop: "Waarom tijdsafhankelijke tarieven",
        alineas: [
          "Het elektriciteitsnet zit op veel plekken vol, vooral op winteravonden en doordeweekse ochtenden. Op zonnige middagen is er juist ruimte. Met tijdsafhankelijke transporttarieven wil de ACM verbruik in drukke uren duurder maken en in rustige uren goedkoper, zodat bedrijven hun verbruik verschuiven en het net beter wordt benut.",
          "Het gaat om grote aansluitingen: volgens de netbeheerders ongeveer 70.000 grootverbruikers. TenneT werkt op het hoogspanningsnet al sinds 2025 met een tijdsafhankelijk tarief. De nieuwe regels gelden voor afname; voor teruglevering loopt een apart traject.",
        ],
      },
      {
        kop: "Hoe de wegingsfactoren werken",
        alineas: [
          "Elk uur van het jaar krijgt een wegingsfactor: 0,10, 0,25, 0,58, 0,82 of 1,00. Welke factor geldt, hangt af van het seizoen, het uur en of het een werkdag is of een weekend- of feestdag. Het ontwerp kent drie seizoenen: winter (november tot en met februari), overgang (maart, april, september en oktober) en zomer (mei tot en met augustus).",
          "Op werkdagen in de winter tellen de uren van 8 tot 10 uur 's ochtends en van 4 tot 10 uur 's middags en 's avonds volledig mee (factor 1,00). Het goedkoopst zijn zomermiddagen op werkdagen van 1 tot 3 uur en overdag in het weekend van maart tot en met oktober (factor 0,10). 's Nachts geldt het hele jaar factor 0,58. Weekenddagen en officiële feestdagen hebben een eigen schema. Hieronder het volledige schema uit het ontwerpbesluit.",
        ],
        blok: { type: "factorschema" },
      },
      {
        kop: "Van kW-max naar gewogen kW-max",
        alineas: [
          "In plaats van je hoogste gemeten kwartierpiek per maand betaal je straks voor je hoogste gewogen piek: per kwartier wordt het vermogen vermenigvuldigd met de wegingsfactor van dat uur, en het hoogste resultaat van de maand telt. Een piek van 100 kW om 2 uur 's middags op een werkdag in juli telt dan als 10 kW; dezelfde piek om 6 uur 's avonds op een werkdag in januari telt als 100 kW.",
          "Voor het kWh-tarief werkt het vergelijkbaar: het tarief per kWh wordt per uur gewogen met dezelfde factoren. Het gecontracteerd vermogen wordt niet gewogen. Hoe de kosten over deze onderdelen worden verdeeld, verschilt per tariefcategorie:",
        ],
        lijst: [
          "In een deel van de tariefcategorieën bestaat het tarief voor de helft uit gecontracteerd vermogen en voor de helft uit gewogen kW-max.",
          "In andere categorieën gelden een gewogen kW-max en een tijdsafhankelijk kWh-tarief.",
          "Voor grootverbruik op laagspanning (boven 3x80A) bestaat het tarief vooral uit een tijdsafhankelijk kWh-tarief, met een klein deel gecontracteerd vermogen.",
        ],
      },
      {
        kop: "Wat betekent dit voor je netkosten",
        alineas: [
          "De nieuwe tariefstructuur is kostenneutraal bedoeld: de netbeheerders halen samen evenveel op als zonder tijdsafhankelijkheid. De prijs per gewogen kW en per gewogen kWh ligt daarom hoger dan de huidige prijzen. Wie vooral in dure uren afneemt, gaat meer betalen; wie in rustige uren afneemt, minder. Volgens het ontwerp wordt 50 tot 75% van het transporttarief tijdsafhankelijk, en bij sommige categorieën meer.",
          "De ACM heeft zelf ingeschat hoe de tarieven veranderen, voor middenspanning en tussenspanning: het tarief per gewogen kW-max komt 20 tot 40% hoger te liggen dan het huidige kW-max-tarief, en het kWh-tarief in de duurste uren 45 tot 75% hoger. In de goedkoopste uren betaal je per kWh 80 tot 85% minder dan nu. De verdeling van de kosten over gecontracteerd vermogen, kW-max en kWh blijft gelijk. Voor laagspanning geeft de ACM geen prognose.",
          "De bedragen voor 2028 zijn nog niet bekend; die publiceren de netbeheerders met hun tarieven voor dat jaar. Los daarvan stijgen de nettarieven al in 2027. Volgens het tarievenbesluit van de ACM gaan de elektriciteitstarieven van Liander in 2027 gemiddeld met 27% omhoog.",
        ],
      },
      {
        kop: "Wat je nu al kunt doen",
        alineas: [
          "Je verbruiksprofiel bepaalt straks een groot deel van je netkosten. Dat profiel staat al in je kwartierwaarden. Wie die naast het tijdschema legt, ziet welke pieken in dure uren vallen en welke verschuiving het meeste oplevert.",
        ],
        lijst: [
          "Bekijk in welke uren je maandpieken vallen, vooral in de wintermaanden.",
          "Ga na welke processen je kunt verschuiven, zoals opstarttijden, laden van voertuigen en koeling.",
          "Neem het tijdschema mee in investeringen in batterijen, laadpleinen en warmtepompen.",
          "Controleer of je gecontracteerd vermogen nog past bij je werkelijke pieken.",
        ],
      },
    ],
    faq: [
      {
        vraag: "Wanneer gaan de tijdsafhankelijke transporttarieven in?",
        antwoord:
          "Volgens het ontwerpbesluit van de ACM per 1 januari 2028. Het definitieve besluit wordt rond de jaarwisseling van 2026 op 2027 verwacht.",
      },
      {
        vraag: "Voor wie gelden ze?",
        antwoord:
          "Voor grote aansluitingen, de grootverbruikers. Kleinverbruikers (tot en met 3x80A) vallen er niet onder. Het gaat om afname; voor teruglevering loopt een apart traject.",
      },
      {
        vraag: "Is het een dynamisch tarief?",
        antwoord:
          "Nee. Het tijdschema met wegingsfactoren staat vooraf vast en verandert niet per dag of met de drukte op het net.",
      },
      {
        vraag: "Ga ik meer betalen?",
        antwoord:
          "Dat hangt af van wanneer je afneemt. Omdat het systeem kostenneutraal is, betalen bedrijven met veel verbruik in dure uren meer en bedrijven die in rustige uren afnemen minder. De bedragen voor 2028 zijn nog niet bekend.",
      },
    ],
    bronnen: [
      { titel: "ACM: ontwerp codebesluit tijdsafhankelijke tarieven voor grote aansluitingen", url: "https://www.acm.nl/nl/publicaties/ontwerp-codebesluit-tijdsafhankelijke-tarieven-voor-grote-aansluitingen" },
      { titel: "ACM: overzicht netcongestiemaatregelen, update 11 november 2026", url: "https://www.acm.nl/system/files/documents/overzicht-netcongestiemaatregelen-update-11-november-2026.pdf" },
      { titel: "Solar Magazine: tijdsafhankelijke nettarieven voor 70.000 grootverbruikers", url: "https://solarmagazine.nl/nieuws-zonne-energie/i43213/netbeheerders-vragen-waakhond-om-tijdsafhankelijke-nettarieven-voor-70-000-grootverbruikers" },
    ],
    bijgewerkt: "2026-12-20",
    gerelateerd: ["nettarieven-per-netbeheerder", "kwartierwaarden-en-kw-max"],
  },
  {
    slug: "nettarieven-per-netbeheerder",
    titel: "Nettarieven per netbeheerder 2020–2027: kW-max, kW-contract en kWh voor grootverbruik",
    samenvatting:
      "De transporttarieven van Liander, Enexis, Stedin, Westland Infra, Coteq en RENDO sinds 2020 naast elkaar. Met tabellen per tariefonderdeel en een grafiek om zelf te vergelijken.",
    categorie: "Netkosten",
    intro:
      "Een grootverbruiker betaalt de regionale netbeheerder voor het transport van elektriciteit. De ACM stelt die tarieven elk jaar per netbeheerder vast. Sinds 2020 zijn ze flink gestegen: het kW-max-tarief op middenspanning is bij vijf van de zes netbeheerders meer dan verdubbeld. Hieronder staan de tarieven uit de tarievenbladen van de ACM naast elkaar.",
    secties: [
      {
        kop: "Waaruit het transporttarief bestaat",
        alineas: [
          "Voor een grootverbruikaansluiting bestaat het transporttarief uit een paar vaste onderdelen. Welke onderdelen gelden, hangt af van de tariefcategorie (het netvlak) waarop je bent aangesloten.",
        ],
        lijst: [
          "Vastrecht transport: een vast bedrag per jaar.",
          "Gecontracteerd vermogen (kW-contract): per kW transportvermogen dat je hebt afgesproken, per jaar.",
          "kW-max: per kW van je hoogste kwartierpiek in de maand, per maand. Niet op laagspanning.",
          "kWh: per afgenomen kWh, op middenspanning en lager. Op laagspanning met een normaal- en een laagtarief.",
        ],
      },
      {
        kop: "kW-max per netbeheerder (middenspanning)",
        alineas: [
          "Het kW-max-tarief op middenspanning ligt in 2027 tussen € 2,73 (Westland Infra) en € 4,55 (Liander) per kW per maand. Ten opzichte van 2026 stijgt het het hardst bij Liander (+27%) en Enexis (+22%). Sinds 2020 is het tarief bij Enexis het meest gestegen: van € 1,42 naar € 4,45 (+213%).",
        ],
        blok: { type: "tarieventabel", netvlak: "MS", component: "kwMax" },
      },
      {
        kop: "Gecontracteerd vermogen per netbeheerder (middenspanning)",
        alineas: [
          "Het tarief voor gecontracteerd vermogen op middenspanning ligt in 2027 tussen € 14,83 (Westland Infra) en € 30,87 (RENDO) per kW per jaar. Bij de meeste netbeheerders is het tussen 2020 en 2027 ongeveer verdubbeld.",
        ],
        blok: { type: "tarieventabel", netvlak: "MS", component: "kwContract" },
      },
      {
        kop: "kWh-tarief per netbeheerder (middenspanning)",
        alineas: [
          "Het tarief per kWh op middenspanning ligt in 2027 tussen € 0,0192 (Coteq) en € 0,0357 (Enexis). Bij Liander stijgt het in 2027 met 52%, bij Enexis met 45%.",
        ],
        blok: { type: "tarieventabel", netvlak: "MS", component: "kwhNormaal" },
      },
      {
        kop: "Zelf vergelijken",
        alineas: [
          "Kies een tariefcategorie en een of meer netbeheerders. Met één netbeheerder zie je per jaar de procentuele verandering; met meerdere staan de staven naast elkaar.",
        ],
        blok: { type: "tariefgrafiek" },
      },
      {
        kop: "Waar je op let bij het vergelijken",
        alineas: [
          "Je kiest je netbeheerder niet: die hangt af van waar je aansluiting ligt. De vergelijking laat vooral zien hoe snel de tarieven in jouw gebied stijgen en wat dat betekent voor je begroting.",
          "Elke netbeheerder legt de grenzen tussen de tariefcategorieën anders. Bij Liander valt middenspanning tussen 136 kW en 2 MW, bij Enexis tussen 125 en 1.500 kW, bij Stedin tussen 151 en 1.500 kW. Coteq en RENDO laten laagspanning doorlopen tot 3x225A. In het tarievenblad 2027 van Westland Infra heet de middenspanningscategorie MS-distributie (vanaf 1 MW); vergelijk die cijfers daarom met voorzichtigheid met eerdere jaren.",
          "De bedragen zijn de maximale tarieven die de ACM vaststelt, exclusief btw. De periodieke aansluitvergoeding, energiebelasting en de kosten van je energieleverancier zitten er niet in. Vanaf 2028 worden kW-max en kWh tijdsafhankelijk.",
        ],
      },
    ],
    faq: [
      {
        vraag: "Wat is het kW-max-tarief van Liander in 2027?",
        antwoord:
          "Voor middenspanning (meer dan 136 kW tot en met 2 MW) € 4,55 per kW per maand, exclusief btw. In 2026 was dat € 3,57, een stijging van 27%.",
      },
      {
        vraag: "Welke netbeheerder heeft het hoogste kW-max-tarief op middenspanning?",
        antwoord:
          "In 2027 Liander met € 4,55 per kW per maand, gevolgd door Enexis (€ 4,45) en RENDO (€ 4,31). Westland Infra heeft het laagste tarief (€ 2,73).",
      },
      {
        vraag: "Hoeveel zijn de nettarieven sinds 2020 gestegen?",
        antwoord:
          "Het kW-max-tarief op middenspanning steeg tussen 2020 en 2027 met 152% (Stedin) tot 213% (Enexis); alleen bij Westland Infra minder (+80%). Het kWh-tarief op middenspanning ging bij de meeste netbeheerders meer dan drie keer zo hoog.",
      },
      {
        vraag: "Waar komen deze tarieven vandaan?",
        antwoord:
          "Uit de tarievenbladen die de ACM elk jaar per netbeheerder publiceert bij het tarievenbesluit elektriciteit. Daarin staan de maximale transporttarieven per tariefcategorie.",
      },
    ],
    bronnen: [
      { titel: "ACM: tarievenblad Liander elektriciteit 2027", url: "https://www.acm.nl/system/files/documents/tarievenblad-liander-elektriciteit-2027.xlsx" },
      { titel: "ACM: tarievenblad Enexis elektriciteit 2027", url: "https://www.acm.nl/system/files/documents/tarievenblad-enexis-elektriciteit-2027.xlsx" },
      { titel: "ACM: tarievenblad Stedin elektriciteit 2027", url: "https://www.acm.nl/system/files/documents/tarievenblad-stedin-elektriciteit-2027.xlsx" },
      { titel: "ACM: tarievenblad Westland Infra elektriciteit 2027", url: "https://www.acm.nl/system/files/documents/tarievenblad-westland-elektriciteit-2027.xlsx" },
      { titel: "ACM: tarievenblad Coteq elektriciteit 2027", url: "https://www.acm.nl/system/files/documents/tarievenblad-coteq-elektriciteit-2027.xlsx" },
      { titel: "ACM: tarievenblad RENDO elektriciteit 2027", url: "https://www.acm.nl/system/files/documents/tarievenblad-rendo-elektriciteit-2027.xlsx" },
    ],
    bijgewerkt: "2026-12-20",
    gerelateerd: ["tijdsafhankelijke-transporttarieven-2028", "kwartierwaarden-en-kw-max"],
  },
];

export const artikel = (slug: string) => artikelen.find((a) => a.slug === slug);
