// Prijsregels: vaste code, geen AI. Berekent per offerteregel de maandprijs
// uit de tabel `prijzen`. Ontbreekt een prijs, dan blijft die regel leeg en
// kan de offerte niet worden goedgekeurd.

import type { Meetwijze, Metertype, Vermogensklasse } from "./constanten";

export type Prijs = {
  metertype: Metertype;
  vermogensklasse: "tot_1mw" | "1_2mw";
  meetwijze: Meetwijze;
  looptijd_jaren: number;
  maandprijs: number;
  realtime_toeslag: number | null;
  voorlopig: boolean;
  geldig_vanaf: string;
  geldig_tot: string | null;
};

export type RegelInvoer = {
  metertype: Metertype;
  vermogensklasse: Vermogensklasse;
  meetwijze: Meetwijze;
  aantal: number;
  realtime: boolean;
};

export type OfferteRegel = RegelInvoer & {
  maandprijs: number | null;
  realtime_toeslag: number | null;
  prijs_per_meter: number | null;
  subtotaal_per_maand: number | null;
  voorlopig: boolean;
  melding: string | null;
};

export type Berekening = {
  regels: OfferteRegel[];
  totaal_per_maand: number | null;
  bevat_voorlopige_prijzen: boolean;
  ontbrekende_prijzen: boolean;
};

const rond = (n: number) => Math.round(n * 100) / 100;

function geldigOp(p: Prijs, datum: string) {
  return p.geldig_vanaf <= datum && (p.geldig_tot === null || p.geldig_tot >= datum);
}

export function zoekPrijs(
  prijzen: Prijs[],
  regel: RegelInvoer,
  looptijd: number,
  datum: string,
): Prijs | null {
  const kandidaten = prijzen
    .filter(
      (p) =>
        p.metertype === regel.metertype &&
        p.vermogensklasse === regel.vermogensklasse &&
        p.meetwijze === regel.meetwijze &&
        p.looptijd_jaren === looptijd &&
        geldigOp(p, datum),
    )
    // De meest recente geldige prijs wint.
    .sort((a, b) => (a.geldig_vanaf < b.geldig_vanaf ? 1 : -1));
  return kandidaten[0] ?? null;
}

export function berekenOfferte(
  invoer: RegelInvoer[],
  prijzen: Prijs[],
  looptijd: number,
  datum: string = new Date().toISOString().slice(0, 10),
): Berekening {
  const regels: OfferteRegel[] = invoer.map((r) => {
    const leeg = {
      ...r,
      maandprijs: null,
      realtime_toeslag: null,
      prijs_per_meter: null,
      subtotaal_per_maand: null,
      voorlopig: false,
    };
    if (r.vermogensklasse === "boven_2mw") {
      return { ...leeg, melding: "Meer dan 2 MW: prijs op aanvraag bij EVA Meet." };
    }
    if (r.vermogensklasse === "onbekend") {
      return { ...leeg, melding: "Vermogensklasse onbekend: eerst navragen bij de klant." };
    }
    const prijs = zoekPrijs(prijzen, r, looptijd, datum);
    if (!prijs) {
      return { ...leeg, melding: `Geen prijs in de prijstabel voor deze combinatie en ${looptijd} jaar.` };
    }
    if (r.realtime && prijs.realtime_toeslag === null) {
      return { ...leeg, melding: "Realtime gevraagd, maar er is geen realtime-toeslag vastgelegd." };
    }
    const toeslag = r.realtime ? (prijs.realtime_toeslag ?? 0) : 0;
    const perMeter = rond(prijs.maandprijs + toeslag);
    return {
      ...r,
      maandprijs: prijs.maandprijs,
      realtime_toeslag: r.realtime ? toeslag : null,
      prijs_per_meter: perMeter,
      subtotaal_per_maand: rond(perMeter * r.aantal),
      voorlopig: prijs.voorlopig,
      melding: prijs.voorlopig ? "Voorlopige prijs." : null,
    };
  });

  const ontbrekend = regels.some((r) => r.subtotaal_per_maand === null);
  return {
    regels,
    totaal_per_maand: ontbrekend || regels.length === 0
      ? null
      : rond(regels.reduce((som, r) => som + (r.subtotaal_per_maand ?? 0), 0)),
    bevat_voorlopige_prijzen: regels.some((r) => r.voorlopig),
    ontbrekende_prijzen: ontbrekend || regels.length === 0,
  };
}

// Eerste opzet van de regels op basis van wat de klant in het formulier invulde.
export function regelsUitAanvraag(aanvraag: {
  metertypes: string | null;
  vermogensklasse: string | null;
  aansluitingen: string | null;
  realtime: boolean | null;
}): RegelInvoer[] {
  const types = (aanvraag.metertypes ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter((t): t is Metertype =>
      t === "hoofdmeter" || t === "tussenmeter" || t === "brutoproductiemeter",
    );
  const klasse = (
    ["tot_1mw", "1_2mw", "boven_2mw"].includes(aanvraag.vermogensklasse ?? "")
      ? aanvraag.vermogensklasse
      : "onbekend"
  ) as Vermogensklasse;
  return types.map((metertype) => ({
    metertype,
    vermogensklasse: klasse,
    meetwijze: "indirect" as const,
    aantal: 1,
    realtime: Boolean(aanvraag.realtime),
  }));
}

export function euro(bedrag: number | null) {
  if (bedrag === null) return "–";
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(bedrag);
}
