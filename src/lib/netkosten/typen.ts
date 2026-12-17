// Typen en vaste labels voor netkosten (transporttarieven van de netbeheerder).

export type NetbeheerderCode = "liander" | "enexis" | "stedin" | "westland" | "coteq" | "rendo" | "enduris";

/** Netvlak (deelmarkt) zoals in de tarievenbladen van de ACM. */
export type Netvlak = "LS" | "MSLS" | "MS" | "MST" | "HSMS" | "HSMS600" | "TS" | "TS600" | "HS" | "HS600";

export type Component = "vastrecht" | "kwContract" | "kwMax" | "kwMaxWeek" | "kwhNormaal" | "kwhLaag";

export type Tariefset = Partial<Record<Component, number>>;

/** Netbeheerders die nu een gebied beheren (Enduris is sinds 2022 onderdeel van Stedin). */
export const ACTIEVE_NETBEHEERDERS: NetbeheerderCode[] = ["liander", "enexis", "stedin", "westland", "coteq", "rendo"];

export const NETVLAK_LABEL: Record<Netvlak, string> = {
  LS: "Laagspanning (LS)",
  MSLS: "Trafo MS/LS",
  MS: "Middenspanning (MS)",
  MST: "MS-transport",
  HSMS: "Trafo HS+TS/MS",
  HSMS600: "Trafo HS+TS/MS, max. 600 uur",
  TS: "Tussenspanning (TS)",
  TS600: "Tussenspanning, max. 600 uur",
  HS: "Hoogspanning (HS)",
  HS600: "Hoogspanning, max. 600 uur",
};

/** Volgorde van klein naar groot. */
export const NETVLAK_VOLGORDE: Netvlak[] = ["LS", "MSLS", "MS", "MST", "HSMS", "HSMS600", "TS", "TS600", "HS", "HS600"];

/** Netvlakken met een weekpiek (600-uurscontract); daar rekent het portaal (nog) niet mee. */
export const WEEKPIEK_NETVLAKKEN: Netvlak[] = ["HSMS600", "TS600", "HS600"];

export const COMPONENT_LABEL: Record<Component, { naam: string; eenheid: string }> = {
  vastrecht: { naam: "Vastrecht transport", eenheid: "€/jaar" },
  kwContract: { naam: "Gecontracteerd vermogen", eenheid: "€/kW/jaar" },
  kwMax: { naam: "kW-max", eenheid: "€/kW/maand" },
  kwMaxWeek: { naam: "kW-max per week", eenheid: "€/kW/week" },
  kwhNormaal: { naam: "kWh (normaal)", eenheid: "€/kWh" },
  kwhLaag: { naam: "kWh (laag)", eenheid: "€/kWh" },
};

export const isNetbeheerder = (w: unknown): w is NetbeheerderCode =>
  typeof w === "string" && (ACTIEVE_NETBEHEERDERS as string[]).includes(w);
export const isNetvlak = (w: unknown): w is Netvlak => typeof w === "string" && (NETVLAK_VOLGORDE as string[]).includes(w);
