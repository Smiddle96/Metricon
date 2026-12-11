// Periodes in Nederlandse tijd. Datums als 'JJJJ-MM-DD'; omrekenen naar een
// tijdstip met de juiste UTC-offset (zomer- of wintertijd).

export type Periode = "dag" | "week" | "maand" | "jaar";
export type Resolutie = "kwartier" | "uur" | "dag" | "maand";

export const PERIODES: Periode[] = ["dag", "week", "maand", "jaar"];

export const RESOLUTIE: Record<Periode, Resolutie> = {
  dag: "kwartier",
  week: "kwartier",
  maand: "dag",
  jaar: "maand",
};

/** Intervallen die per periode te kiezen zijn (niet te veel punten voor een grafiek). */
export const INTERVALLEN: Record<Periode, Resolutie[]> = {
  dag: ["kwartier", "uur"],
  week: ["kwartier", "uur", "dag"],
  maand: ["kwartier", "uur", "dag"],
  jaar: ["uur", "dag", "maand"],
};

export const RESOLUTIES: Resolutie[] = ["kwartier", "uur", "dag", "maand"];
export const RESOLUTIE_LABEL: Record<Resolutie, string> = {
  kwartier: "15 min",
  uur: "Uur",
  dag: "Dag",
  maand: "Maand",
};
export const isResolutie = (s: unknown): s is Resolutie =>
  typeof s === "string" && (RESOLUTIES as string[]).includes(s);

const DATUM = /^\d{4}-\d{2}-\d{2}$/;
export const isDatum = (s: unknown): s is string =>
  typeof s === "string" && DATUM.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
export const isPeriode = (s: unknown): s is Periode =>
  typeof s === "string" && (PERIODES as string[]).includes(s);

const naarUtc = (d: string) => new Date(`${d}T00:00:00Z`);
const naarDatum = (x: Date) => x.toISOString().slice(0, 10);

export function plusDagen(d: string, n: number) {
  const x = naarUtc(d);
  x.setUTCDate(x.getUTCDate() + n);
  return naarDatum(x);
}

/** Begin (inclusief) en eind (exclusief) van de periode rond datum d. */
export function grenzen(periode: Periode, d: string): { van: string; tot: string } {
  const x = naarUtc(d);
  if (periode === "dag") return { van: d, tot: plusDagen(d, 1) };
  if (periode === "week") {
    const dagVanWeek = (x.getUTCDay() + 6) % 7; // maandag = 0
    const van = plusDagen(d, -dagVanWeek);
    return { van, tot: plusDagen(van, 7) };
  }
  if (periode === "maand") {
    const van = naarDatum(new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), 1)));
    const tot = naarDatum(new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 1)));
    return { van, tot };
  }
  return {
    van: `${x.getUTCFullYear()}-01-01`,
    tot: `${x.getUTCFullYear() + 1}-01-01`,
  };
}

/** Datum in de vorige of volgende periode. */
export function verschuif(periode: Periode, d: string, richting: -1 | 1) {
  const { van, tot } = grenzen(periode, d);
  return richting === 1 ? tot : grenzen(periode, plusDagen(van, -1)).van;
}

/** Middernacht Nederlandse tijd als ISO-tijdstip met offset. */
export function middernachtNL(d: string) {
  for (const offset of ["+01:00", "+02:00"]) {
    const t = new Date(`${d}T00:00:00${offset}`);
    const delen = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Amsterdam",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23",
    }).formatToParts(t);
    const v = Object.fromEntries(delen.map((p) => [p.type, p.value]));
    if (`${v.year}-${v.month}-${v.day}` === d && v.hour === "00") return t.toISOString();
  }
  return new Date(`${d}T00:00:00+01:00`).toISOString();
}

const tz = { timeZone: "Europe/Amsterdam" } as const;
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("nl-NL", { ...tz, ...o });

export const formaat = {
  tijd: fmt({ hour: "2-digit", minute: "2-digit" }),
  dagKort: fmt({ weekday: "short", day: "numeric" }),
  dagMaand: fmt({ day: "numeric", month: "short" }),
  datum: fmt({ day: "numeric", month: "long", year: "numeric" }),
  datumTijd: fmt({ day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
  maand: fmt({ month: "short" }),
  maandJaar: fmt({ month: "long", year: "numeric" }),
};

export function periodeLabel(periode: Periode, d: string) {
  const { van, tot } = grenzen(periode, d);
  const t = (s: string) => new Date(`${s}T12:00:00Z`);
  if (periode === "dag") return formaat.datum.format(t(van));
  if (periode === "week") return `${formaat.dagMaand.format(t(van))} – ${formaat.datum.format(t(plusDagen(tot, -1)))}`;
  if (periode === "maand") return formaat.maandJaar.format(t(van));
  return van.slice(0, 4);
}
