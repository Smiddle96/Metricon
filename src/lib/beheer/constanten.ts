// Vaste keuzelijsten voor aanvragen, offertes en prijzen.
// Houd deze gelijk aan de check-constraints in supabase/migrations.

export const METERTYPES = ["hoofdmeter", "tussenmeter", "brutoproductiemeter", "mloea"] as const;
export type Metertype = (typeof METERTYPES)[number];

export const METERTYPE_LABEL: Record<Metertype, string> = {
  hoofdmeter: "Hoofdmeter elektriciteit",
  tussenmeter: "Tussenmeter",
  brutoproductiemeter: "Brutoproductiemeter",
  mloea: "MLOEA",
};

/** Meervoud, voor koppen en opsommingen. */
export const METERTYPE_MEERVOUD: Record<Metertype, string> = {
  hoofdmeter: "Hoofdmeters elektriciteit",
  tussenmeter: "Tussenmeters",
  brutoproductiemeter: "Brutoproductiemeters",
  mloea: "MLOEA's",
};

export const VERMOGENSKLASSEN = ["tot_1mw", "1_2mw", "boven_2mw", "onbekend"] as const;
export type Vermogensklasse = (typeof VERMOGENSKLASSEN)[number];

export const VERMOGENSKLASSE_LABEL: Record<Vermogensklasse, string> = {
  tot_1mw: "Tot 1 MW",
  "1_2mw": "1 tot 2 MW",
  boven_2mw: "Meer dan 2 MW",
  onbekend: "Weet ik niet",
};

export const MEETWIJZEN = ["indirect", "direct"] as const;
export type Meetwijze = (typeof MEETWIJZEN)[number];

export const AANVRAAG_STATUSSEN = [
  "nieuw",
  "in_behandeling",
  "offerte_concept",
  "offerte_verstuurd",
  "gewonnen",
  "verloren",
  "ongeldig",
] as const;
export type AanvraagStatus = (typeof AANVRAAG_STATUSSEN)[number];

export const AANVRAAG_STATUS_LABEL: Record<AanvraagStatus, string> = {
  nieuw: "Nieuw",
  in_behandeling: "In behandeling",
  offerte_concept: "Conceptofferte",
  offerte_verstuurd: "Offerte verstuurd",
  gewonnen: "Gewonnen",
  verloren: "Verloren",
  ongeldig: "Ongeldig",
};

export const OFFERTE_STATUSSEN = [
  "concept",
  "ter_controle",
  "goedgekeurd",
  "afgewezen",
  "verstuurd",
  "getekend",
  "verlopen",
] as const;
export type OfferteStatus = (typeof OFFERTE_STATUSSEN)[number];

export const OFFERTE_STATUS_LABEL: Record<OfferteStatus, string> = {
  concept: "Concept",
  ter_controle: "Ter controle",
  goedgekeurd: "Goedgekeurd",
  afgewezen: "Afgewezen",
  verstuurd: "Verstuurd",
  getekend: "Getekend",
  verlopen: "Verlopen",
};

export const LOOPTIJDEN = [1, 3, 5, 10, 15] as const;

export function isEen<T extends readonly string[]>(lijst: T, waarde: unknown): waarde is T[number] {
  return typeof waarde === "string" && (lijst as readonly string[]).includes(waarde);
}

export function labelVan<T extends readonly string[]>(
  lijst: T,
  labels: Record<T[number], string>,
  waarde: unknown,
): string | null {
  return isEen(lijst, waarde) ? labels[waarde as T[number]] : null;
}
