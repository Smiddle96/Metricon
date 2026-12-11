const METER: Record<string, string> = {
  hoofdmeter: "Hoofdmeter",
  tussenmeter: "Tussenmeter",
  brutoproductiemeter: "Brutoproductiemeter",
};

type Aansluiting = { ean: string; metertype: string; adres?: string | null; naam?: string | null; kenmerk?: string | null };

/** Leesbare omschrijving: eigen naam (of type en adres), kenmerk en EAN. */
export function aansluitingNaam(a: Aansluiting) {
  const type = METER[a.metertype] ?? a.metertype;
  const kop = a.naam ? `${a.naam} (${type.toLowerCase()})` : `${type} · ${a.adres ?? a.ean}`;
  return `${kop}${a.kenmerk ? ` · ${a.kenmerk}` : ""} · EAN ${a.ean}`;
}

export const meterType = (t: string) => METER[t] ?? t;
