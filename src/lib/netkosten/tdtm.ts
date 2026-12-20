// Tijdsafhankelijke transporttarieven (TDTM) vanaf 1 januari 2028: een schatting.
//
// Volgens het ontwerp-codebesluit van de ACM (8 oktober 2026) weegt elk uur met een
// factor 0,10 / 0,25 / 0,58 / 0,82 / 1,00. De kW-max wordt de hoogste gewogen
// kwartierpiek van de maand; het kWh-tarief wordt per uur gewogen. Het gecontracteerd
// vermogen wordt niet gewogen. De bedragen voor 2028 zijn nog niet bekend.
//
// De schatting: de tarieven van het laatst bekende jaar, kostenneutraal omgerekend
// naar de gewogen grondslag. Omdat de netbeheerder evenveel ophaalt, stijgt de prijs per
// gewogen kW en per gewogen kWh. Hoeveel, hangt af van het gemiddelde profiel in het
// net; daarvoor rekenen we met drie scenario's. Niet meegenomen: de verschuiving van
// de verdeling tussen tariefonderdelen die de ACM per categorie voorstelt.
//
// Dezelfde factorregels staan in supabase/migrations/20261220_tdtm.sql; houd ze gelijk.

import { tariefset } from "./rekenen";
import type { NetbeheerderCode, Netvlak } from "./typen";

export const FACTOREN = [0.1, 0.25, 0.58, 0.82, 1] as const;
export type Factor = (typeof FACTOREN)[number];

/** Datum van Pasen (Gregoriaanse kalender). Maand 1-12. */
function pasen(j: number): { maand: number; dag: number } {
  const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const x = h + l - 7 * m + 114;
  return { maand: Math.floor(x / 31), dag: (x % 31) + 1 };
}

const sleutel = (j: number, m: number, d: number) => `${j}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/** Nationale feestdagen die als weekenddag tellen (aanname, zie migratie). */
export function feestdagen(j: number): Set<string> {
  const p = pasen(j);
  const basis = Date.UTC(j, p.maand - 1, p.dag);
  const plus = (n: number) => {
    const d = new Date(basis + n * 86400000);
    return sleutel(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
  };
  const koningsdag = new Date(Date.UTC(j, 3, 27)).getUTCDay() === 0 ? sleutel(j, 4, 26) : sleutel(j, 4, 27);
  const s = new Set([sleutel(j, 1, 1), plus(0), plus(1), koningsdag, plus(39), plus(49), plus(50), sleutel(j, 12, 25), sleutel(j, 12, 26)]);
  if (j % 5 === 0) s.add(sleutel(j, 5, 5));
  return s;
}

/** Wegingsfactor voor een uur in Nederlandse tijd. vrij: weekend of feestdag. */
export function factor(maand: number, uur: number, vrij: boolean): Factor {
  if ([11, 12, 1, 2].includes(maand)) {
    if (!vrij) return uur <= 6 ? 0.58 : uur === 7 ? 0.82 : uur <= 9 ? 1 : uur <= 11 ? 0.82 : uur <= 14 ? 0.58 : uur === 15 ? 0.82 : uur <= 21 ? 1 : 0.82;
    return uur <= 16 ? 0.58 : uur <= 20 ? 0.82 : 0.58;
  }
  if ([3, 4, 9, 10].includes(maand)) {
    if (!vrij) return uur <= 10 ? 0.58 : uur <= 15 ? 0.25 : uur <= 18 ? 0.58 : 0.82;
    return uur <= 8 ? 0.58 : uur === 9 ? 0.25 : uur <= 15 ? 0.1 : uur <= 17 ? 0.25 : 0.58;
  }
  if (!vrij) return uur <= 8 ? 0.58 : uur <= 12 ? 0.25 : uur <= 14 ? 0.1 : uur <= 18 ? 0.25 : uur <= 20 ? 0.58 : 0.82;
  return uur <= 6 ? 0.58 : uur <= 8 ? 0.25 : uur <= 17 ? 0.1 : uur <= 19 ? 0.25 : 0.58;
}

/** Alle uren van een kalenderjaar (lokale kalender, zonder zomertijdcorrectie) met factor. */
export function urenVanJaar(j: number): { maand: number; uur: number; vrij: boolean; factor: Factor; dal: boolean }[] {
  const vrijeDagen = feestdagen(j);
  const uit = [];
  for (let t = Date.UTC(j, 0, 1); t < Date.UTC(j + 1, 0, 1); t += 86400000) {
    const d = new Date(t);
    const maand = d.getUTCMonth() + 1;
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6;
    const vrij = weekend || vrijeDagen.has(sleutel(j, maand, d.getUTCDate()));
    for (let uur = 0; uur < 24; uur++) uit.push({ maand, uur, vrij, factor: factor(maand, uur, vrij), dal: weekend || uur < 7 || uur >= 23 });
  }
  return uit;
}

/** Gemiddelde factor van een vlak profiel over een jaar. */
export function vlakkeFactor(j: number): number {
  const u = urenVanJaar(j);
  return u.reduce((s, x) => s + x.factor, 0) / u.length;
}

/** Aandeel daluren (laag-kWh-tarief) bij een vlak profiel. */
function vlakDalaandeel(j: number): number {
  const u = urenVanJaar(j);
  return u.filter((x) => x.dal).length / u.length;
}

export type TdtmMaand = {
  maand: string;
  kwh: number;
  kwhLaag: number;
  piekKw: number;
  piekMoment: string | null;
  gewogenPiekKw: number;
  gewogenPiekMoment: string | null;
  kwhPerFactor: Record<"f010" | "f025" | "f058" | "f082" | "f100", number>;
};

export type Scenario = { naam: string; rRef: number; fRef: number };

/**
 * Scenario's voor het net als geheel. rRef: gemiddelde verhouding gewogen / gemeten
 * maandpiek; fRef: gemiddelde factor per kWh. Hoe hoger, hoe lager de nieuwe
 * prijs per gewogen eenheid. Midden: vlak profiel voor de kWh en 0,80 voor de piek.
 */
export function scenarios(jaar = 2028): Scenario[] {
  const vlak = vlakkeFactor(jaar);
  return [
    { naam: "Gunstig", rRef: 0.9, fRef: 0.62 },
    { naam: "Midden", rRef: 0.8, fRef: vlak },
    { naam: "Ongunstig", rRef: 0.7, fRef: 0.52 },
  ];
}

export type TdtmRegel = { onderdeel: "vastrecht" | "kwContract" | "kwMax" | "kwh"; nu: number; straks: number };

export type TdtmUitkomst = {
  basisjaar: number;
  nu: number; // huidige structuur, tarieven basisjaar
  regels: TdtmRegel[]; // scenario midden
  scenario: { naam: string; totaal: number }[];
  eigenFactor: number; // gemiddelde factor van het eigen verbruik
  vlakFactor: number;
  pieken: { gemeten: number; gewogen: number }; // som over de maanden
};

/**
 * Schatting van de netkosten onder TDTM, toegepast op hetzelfde verbruik.
 * Basis: de tarieven van het laatst bekende jaar.
 */
export function schatTdtm(p: {
  netbeheerder: NetbeheerderCode;
  netvlak: Netvlak;
  basisjaar: number;
  maanden: TdtmMaand[];
  gecontracteerdKw: number | null;
}): TdtmUitkomst | null {
  const t = tariefset(p.netbeheerder, p.basisjaar, p.netvlak);
  if (!t || !p.maanden.length) return null;
  const deel = p.maanden.length / 12;
  const som = (f: (m: TdtmMaand) => number) => p.maanden.reduce((s, m) => s + f(m), 0);
  const kwh = som((m) => m.kwh);
  const laag = som((m) => m.kwhLaag);
  const gewogenKwh = som((m) => 0.1 * m.kwhPerFactor.f010 + 0.25 * m.kwhPerFactor.f025 + 0.58 * m.kwhPerFactor.f058 + 0.82 * m.kwhPerFactor.f082 + m.kwhPerFactor.f100);
  const piek = som((m) => m.piekKw);
  const gewogenPiek = som((m) => m.gewogenPiekKw);
  const contractKw = p.gecontracteerdKw ?? Math.max(...p.maanden.map((m) => m.piekKw));

  const vast = (t.vastrecht ?? 0) * deel;
  const contract = (t.kwContract ?? 0) * contractKw * deel;
  const kwMaxNu = (t.kwMax ?? 0) * piek;
  // kWh nu; bij normaal/laag geldt straks één tijdsafhankelijk tarief. Het
  // vertrekpunt is dan het gemiddelde tarief van een vlak profiel.
  const kwhNu = t.kwhLaag != null && t.kwhNormaal != null ? (kwh - laag) * t.kwhNormaal + laag * t.kwhLaag : kwh * (t.kwhNormaal ?? 0);
  const dal = vlakDalaandeel(2028);
  const kwhTarief = t.kwhLaag != null && t.kwhNormaal != null ? t.kwhNormaal * (1 - dal) + t.kwhLaag * dal : t.kwhNormaal ?? 0;

  const reken = (s: Scenario) => {
    const kwMax = ((t.kwMax ?? 0) * gewogenPiek) / s.rRef;
    const kwhStraks = (kwhTarief * gewogenKwh) / s.fRef;
    return { kwMax, kwh: kwhStraks, totaal: vast + contract + kwMax + kwhStraks };
  };
  const sc = scenarios(2028);
  const midden = reken(sc[1]);

  const regels: TdtmRegel[] = [];
  if (t.vastrecht != null) regels.push({ onderdeel: "vastrecht", nu: vast, straks: vast });
  if (t.kwContract != null) regels.push({ onderdeel: "kwContract", nu: contract, straks: contract });
  if (t.kwMax != null) regels.push({ onderdeel: "kwMax", nu: kwMaxNu, straks: midden.kwMax });
  if (t.kwhNormaal != null) regels.push({ onderdeel: "kwh", nu: kwhNu, straks: midden.kwh });

  return {
    basisjaar: p.basisjaar,
    nu: vast + contract + kwMaxNu + kwhNu,
    regels,
    scenario: sc.map((s) => ({ naam: s.naam, totaal: reken(s).totaal })),
    eigenFactor: kwh ? gewogenKwh / kwh : 0,
    vlakFactor: sc[1].fRef,
    pieken: { gemeten: piek, gewogen: gewogenPiek },
  };
}
