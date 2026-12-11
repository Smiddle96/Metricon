export const METERTYPE: Record<string, string> = {
  hoofdmeter: "Hoofdmeter",
  tussenmeter: "Tussenmeter",
  brutoproductiemeter: "Brutoproductiemeter",
};
export const VERMOGENSKLASSE: Record<string, string> = {
  tot_1mw: "Tot 1 MW",
  "1_2mw": "1 tot 2 MW",
  boven_2mw: "Meer dan 2 MW",
};
export const AANSLUITING_STATUS: Record<string, { label: string; kleur: string }> = {
  aangevraagd: { label: "Aangevraagd", kleur: "text-zacht border-lijn" },
  in_overdracht: { label: "In overdracht", kleur: "text-accent border-accent/40" },
  actief: { label: "Actief", kleur: "text-terug border-terug/40" },
  opgezegd: { label: "Opgezegd", kleur: "text-zacht border-lijn" },
};
export const CONTRACT_STATUS: Record<string, { label: string; kleur: string }> = {
  getekend: { label: "Getekend", kleur: "text-accent border-accent/40" },
  actief: { label: "Actief", kleur: "text-terug border-terug/40" },
  beeindigd: { label: "Beëindigd", kleur: "text-zacht border-lijn" },
};

export function Status({ s }: { s: { label: string; kleur: string } | undefined }) {
  if (!s) return null;
  return <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${s.kleur}`}>{s.label}</span>;
}

export const euro = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" });

/** Einddatum = ingangsdatum + looptijd (laatste dag ervoor). */
export function einddatum(ingang: string | null, jaren: number) {
  if (!ingang) return null;
  const d = new Date(`${ingang}T12:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() + jaren);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
