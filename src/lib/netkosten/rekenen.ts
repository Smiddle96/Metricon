// Netkosten (transportdienst) uit meetdata en de tarieven van de ACM.
// Puur rekenwerk, zonder taalmodel: dezelfde invoer geeft altijd dezelfde uitkomst.

import { TARIEVEN } from "./tarieven-data";
import { WEEKPIEK_NETVLAKKEN, type Component, type NetbeheerderCode, type Netvlak, type Tariefset } from "./typen";

export type MaandVerbruik = {
  maand: string; // JJJJ-MM-01
  kwh: number; // afname
  kwhLaag: number; // afname in daluren (werkdagen 23-7 uur en weekend)
  piekKw: number; // hoogste kwartierafname van de maand, in kW
};

export type Kostenregel = { component: Component; bedrag: number; toelichting: string };

export type Netkosten = {
  jaar: number;
  totaal: number;
  regels: Kostenregel[];
  /** Gecontracteerd vermogen niet bekend: gerekend met de hoogste piek. */
  contractGeschat: boolean;
};

export const TARIEFJAREN = Array.from(
  new Set(Object.values(TARIEVEN).flatMap((perJaar) => Object.keys(perJaar ?? {}).map(Number))),
).sort((a, b) => a - b);

export function tariefset(nb: NetbeheerderCode, jaar: number, netvlak: Netvlak): Tariefset | null {
  return TARIEVEN[nb]?.[jaar]?.[netvlak] ?? null;
}

/** Netvlakken waarvoor een netbeheerder in een jaar tarieven heeft. */
export function netvlakkenVan(nb: NetbeheerderCode, jaar?: number): Netvlak[] {
  const perJaar = TARIEVEN[nb];
  if (!perJaar) return [];
  const j = jaar ?? Math.max(...Object.keys(perJaar).map(Number));
  return Object.keys(perJaar[j] ?? {}) as Netvlak[];
}

const euro = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 4 });
const kw = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });
const kwh = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });

/**
 * Netkosten voor één tariefjaar, toegepast op de verbruiksmaanden van een aansluiting.
 * Vaste delen (vastrecht, gecontracteerd vermogen) naar rato van het aantal maanden.
 * Niet inbegrepen: periodieke aansluitvergoeding, blindvermogen, btw en heffingen.
 */
export function berekenNetkosten(p: {
  netbeheerder: NetbeheerderCode;
  netvlak: Netvlak;
  jaar: number;
  maanden: MaandVerbruik[];
  gecontracteerdKw: number | null;
}): Netkosten | null {
  if (WEEKPIEK_NETVLAKKEN.includes(p.netvlak) || !p.maanden.length) return null;
  const t = tariefset(p.netbeheerder, p.jaar, p.netvlak);
  if (!t) return null;

  const deel = p.maanden.length / 12;
  const totKwh = p.maanden.reduce((s, m) => s + m.kwh, 0);
  const laag = p.maanden.reduce((s, m) => s + m.kwhLaag, 0);
  const hoogstePiek = Math.max(...p.maanden.map((m) => m.piekKw));
  const contractKw = p.gecontracteerdKw ?? hoogstePiek;
  const regels: Kostenregel[] = [];

  if (t.vastrecht != null) {
    regels.push({ component: "vastrecht", bedrag: t.vastrecht * deel, toelichting: `${euro.format(t.vastrecht)} per jaar` });
  }
  if (t.kwContract != null) {
    regels.push({
      component: "kwContract",
      bedrag: t.kwContract * contractKw * deel,
      toelichting: `${kw.format(contractKw)} kW × ${euro.format(t.kwContract)} per kW per jaar`,
    });
  }
  if (t.kwMax != null) {
    const somPiek = p.maanden.reduce((s, m) => s + m.piekKw, 0);
    regels.push({
      component: "kwMax",
      bedrag: somPiek * t.kwMax,
      toelichting: `${kw.format(somPiek)} kW (som maandpieken) × ${euro.format(t.kwMax)}`,
    });
  }
  if (t.kwhLaag != null && t.kwhNormaal != null) {
    regels.push({
      component: "kwhNormaal",
      bedrag: (totKwh - laag) * t.kwhNormaal,
      toelichting: `${kwh.format(totKwh - laag)} kWh × ${euro.format(t.kwhNormaal)}`,
    });
    regels.push({ component: "kwhLaag", bedrag: laag * t.kwhLaag, toelichting: `${kwh.format(laag)} kWh × ${euro.format(t.kwhLaag)}` });
  } else if (t.kwhNormaal != null) {
    regels.push({
      component: "kwhNormaal",
      bedrag: totKwh * t.kwhNormaal,
      toelichting: `${kwh.format(totKwh)} kWh × ${euro.format(t.kwhNormaal)}`,
    });
  }

  return {
    jaar: p.jaar,
    totaal: regels.reduce((s, r) => s + r.bedrag, 0),
    regels,
    contractGeschat: p.gecontracteerdKw == null && t.kwContract != null,
  };
}
