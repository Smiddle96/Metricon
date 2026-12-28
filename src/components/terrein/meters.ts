// De meters op het 3D-bedrijventerrein. Tekst hier aanpassen, niet in de scène.
export type MeterId = "hoofdmeter" | "bpm-zon" | "bpm-wind" | "tussen-1" | "tussen-2" | "tussen-3" | "tussen-batterij" | "tussen-laadplein";

export type MeterInfo = {
  id: MeterId;
  soort: "Hoofdmeter" | "Brutoproductiemeter" | "Tussenmeter";
  plek: string;
  tekst: string;
  /** Positie van het meetpunt in de scène [x, y, z] */
  positie: [number, number, number];
};

const tussenTekst =
  "Meet het verbruik van één productielijn, achter de hoofdmeter. Zo zie je per lijn wat die verbruikt en waar je kunt besparen, en kun je kosten eerlijk doorbelasten.";

export const meters: MeterInfo[] = [
  {
    id: "hoofdmeter",
    soort: "Hoofdmeter",
    plek: "Kantoren, fabriek, batterij en laadplein",
    tekst:
      "Meet alles wat de aansluiting van het net afneemt en eraan teruglevert. De basis voor de facturen van netbeheerder en leverancier, en verplicht bij een aansluiting groter dan 3x80A.",
    positie: [-2.9, 0, -3.0],
  },
  {
    id: "bpm-zon",
    soort: "Brutoproductiemeter",
    plek: "Zonnepark",
    tekst:
      "Meet hoeveel stroom de zonnepanelen opwekken, voordat er iets wordt verbruikt. Onder meer nodig voor SDE++ en voor garanties van oorsprong.",
    positie: [4.4, 0, 0.9],
  },
  {
    id: "bpm-wind",
    soort: "Brutoproductiemeter",
    plek: "Windpark",
    tekst:
      "Meet hoeveel stroom de windmolens opwekken, apart van het zonnepark. Zo zie je per installatie wat die oplevert en heb je de productiecijfers voor subsidie en garanties van oorsprong op orde.",
    positie: [5.2, 0, -3.0],
  },
  { id: "tussen-1", soort: "Tussenmeter", plek: "Productielijn 1", tekst: tussenTekst, positie: [-2.6, 0, 2.6] },
  { id: "tussen-2", soort: "Tussenmeter", plek: "Productielijn 2", tekst: tussenTekst, positie: [-2.6, 0, 3.8] },
  { id: "tussen-3", soort: "Tussenmeter", plek: "Productielijn 3", tekst: tussenTekst, positie: [-2.6, 0, 5.0] },
  {
    id: "tussen-batterij",
    soort: "Tussenmeter",
    plek: "Batterij",
    tekst:
      "Meet hoeveel stroom de batterij laadt en ontlaadt, achter de hoofdmeter. Zo zie je of de batterij op de juiste momenten werkt en wat hij doet met je pieken.",
    positie: [5.3, 0, -0.35],
  },
  {
    id: "tussen-laadplein",
    soort: "Tussenmeter",
    plek: "Laadplein",
    tekst:
      "Meet wat het laadplein verbruikt, los van de rest van het terrein. Zo zie je wat laden doet met je piekvermogen en kun je de kosten apart toerekenen.",
    positie: [10.6, 0, 2.3],
  },
];
