import type { SupabaseClient } from "@supabase/supabase-js";
import { grenzen, middernachtNL, RESOLUTIE, type Periode, type Resolutie } from "./periode";

export type Punt = {
  moment: string;
  afname_kwh: number;
  teruglevering_kwh: number;
  piek_kw: number;
  piek_moment: string;
};

/**
 * Haalt de meetreeks op via de database-functie `meetreeks`. De rechten van
 * de ingelogde gebruiker gelden (RLS). Haalt in blokken van 1000 op, omdat de
 * API per verzoek maximaal 1000 rijen teruggeeft.
 */
export async function haalReeks(
  supabase: SupabaseClient,
  aansluiting: string,
  periode: Periode,
  datum: string,
  resolutie: Resolutie = RESOLUTIE[periode],
): Promise<Punt[]> {
  const { van, tot } = grenzen(periode, datum);
  return haalBereik(supabase, aansluiting, van, tot, resolutie);
}

/** Meetreeks tussen twee datums (van inclusief, tot exclusief, Nederlandse tijd). */
export async function haalBereik(
  supabase: SupabaseClient,
  aansluiting: string,
  van: string,
  tot: string,
  resolutie: Resolutie,
): Promise<Punt[]> {
  const args = {
    p_aansluiting: aansluiting,
    p_van: middernachtNL(van),
    p_tot: middernachtNL(tot),
    p_resolutie: resolutie,
  };
  const blok = 1000;
  const uit: Punt[] = [];
  for (let start = 0; ; start += blok) {
    const { data, error } = await supabase.rpc("meetreeks", args).range(start, start + blok - 1);
    if (error) throw new Error(error.message);
    const rijen = (data ?? []) as Record<string, string | number>[];
    for (const r of rijen) {
      uit.push({
        moment: String(r.moment),
        afname_kwh: Number(r.afname_kwh),
        teruglevering_kwh: Number(r.teruglevering_kwh),
        piek_kw: Number(r.piek_kw),
        piek_moment: String(r.piek_moment),
      });
    }
    if (rijen.length < blok) break;
  }
  return uit;
}
