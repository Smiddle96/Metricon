"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type GegevensStatus = { ok: boolean; melding: string } | null;

const v = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

export async function bewaarGegevens(_vorige: GegevensStatus, form: FormData): Promise<GegevensStatus> {
  const bedrijfsnaam = v(form, "bedrijfsnaam", 200);
  const naam = v(form, "naam", 200);
  const kvk = v(form, "kvk", 8);
  const factuurEmail = v(form, "factuur_email", 320);
  if (!bedrijfsnaam) return { ok: false, melding: "Vul de bedrijfsnaam in." };
  if (!naam) return { ok: false, melding: "Vul je naam in." };
  if (kvk && !/^\d{8}$/.test(kvk)) return { ok: false, melding: "Een KvK-nummer heeft 8 cijfers." };
  if (factuurEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(factuurEmail))
    return { ok: false, melding: "Vul een geldig e-mailadres voor facturen in." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("werk_mijn_gegevens_bij", {
    p_bedrijfsnaam: bedrijfsnaam,
    p_kvk: kvk,
    p_btw_nummer: v(form, "btw_nummer", 20),
    p_factuur_email: factuurEmail,
    p_straat: v(form, "straat", 200),
    p_postcode: v(form, "postcode", 10),
    p_plaats: v(form, "plaats", 100),
    p_naam: naam,
    p_telefoon: v(form, "telefoon", 50),
  });
  if (error) {
    console.error("Gegevens opslaan mislukt:", error.message);
    return { ok: false, melding: "Je gegevens zijn niet opgeslagen. Probeer het opnieuw." };
  }
  revalidatePath("/portaal/gegevens");
  return { ok: true, melding: "Je gegevens zijn opgeslagen." };
}
