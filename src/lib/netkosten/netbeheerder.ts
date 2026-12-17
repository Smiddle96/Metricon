import type { NetbeheerderCode } from "./typen";

// Netbeheerder(s) elektriciteit bij een postcode, via de openbare API van het
// EAN-codeboek (EDSN, namens de gezamenlijke netbeheerders).
const EDSN = "https://gateway.edsn.nl/eancodeboek/v1/gridoperator";

export type GevondenNetbeheerder = { code: NetbeheerderCode | null; naam: string };

export function codeVoorNaam(naam: string): NetbeheerderCode | null {
  const n = naam.toLowerCase();
  if (n.includes("liander")) return "liander";
  if (n.includes("enexis")) return "enexis";
  if (n.includes("stedin")) return "stedin";
  if (n.includes("westland")) return "westland";
  if (n.includes("coteq")) return "coteq";
  if (n.includes("rendo")) return "rendo";
  return null;
}

export const normaliseerPostcode = (p: string) => p.replace(/\s+/g, "").toUpperCase();
export const isPostcode = (p: string) => /^[1-9][0-9]{3}[A-Z]{2}$/.test(p);

export async function netbeheerdersBijPostcode(postcode: string): Promise<GevondenNetbeheerder[]> {
  const pc = normaliseerPostcode(postcode);
  if (!isPostcode(pc)) throw new Error("Ongeldige postcode");
  const res = await fetch(`${EDSN}?postalCode=${pc}`, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`EAN-codeboek gaf ${res.status}`);
  const data = (await res.json()) as { gridOperators?: { gridOperatorName: string; productTypes?: string[] }[] };
  const elk = (data.gridOperators ?? []).filter((g) => g.productTypes?.includes("ELK"));
  const uniek = new Map<string, GevondenNetbeheerder>();
  for (const g of elk) uniek.set(g.gridOperatorName, { code: codeVoorNaam(g.gridOperatorName), naam: g.gridOperatorName });
  return [...uniek.values()];
}
