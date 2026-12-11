import { METERTYPE_LABEL } from "@/lib/beheer/constanten";

type Aansluiting = { ean: string; metertype: string; adres?: string | null; naam?: string | null; kenmerk?: string | null };

export const meterType = (t: string) => (METERTYPE_LABEL as Record<string, string>)[t] ?? t;

/** Leesbare omschrijving: eigen naam (of adres), type, kenmerk en EAN. */
export function aansluitingNaam(a: Aansluiting) {
  const kop = `${a.naam ?? a.adres ?? a.ean} · ${meterType(a.metertype)}`;
  return `${kop}${a.kenmerk ? ` · ${a.kenmerk}` : ""} · EAN ${a.ean}`;
}
