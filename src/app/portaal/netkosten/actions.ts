"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/beheer/toegang";
import { isPostcode, normaliseerPostcode } from "@/lib/netkosten/netbeheerder";
import { isNetbeheerder, isNetvlak } from "@/lib/netkosten/typen";

export type Netgegevens = {
  postcode: string;
  netbeheerder: string;
  netvlak: string;
  gecontracteerdKw: string;
  uitCodeboek: boolean;
  capaciteitKw?: string;
  terugKw?: string;
};

export async function bewaarNetgegevens(id: string, g: Netgegevens): Promise<{ fout?: string }> {
  if (!isUuid(id)) return { fout: "Onbekende aansluiting." };
  const postcode = normaliseerPostcode(g.postcode);
  if (postcode && !isPostcode(postcode)) return { fout: "Vul een geldige postcode in, bijv. 3511AB." };
  if (g.netbeheerder && !isNetbeheerder(g.netbeheerder)) return { fout: "Kies een netbeheerder uit de lijst." };
  if (g.netvlak && !isNetvlak(g.netvlak)) return { fout: "Kies een tariefcategorie uit de lijst." };
  const leesKw = (w?: string) => (w && w.trim() ? Number(w.replace(",", ".")) : null);
  const geldig = (v: number | null) => v == null || (Number.isFinite(v) && v > 0 && v <= 1_000_000);
  const kw = leesKw(g.gecontracteerdKw);
  if (!geldig(kw)) return { fout: "Vul het gecontracteerd vermogen in kW in." };
  const capaciteit = leesKw(g.capaciteitKw);
  if (!geldig(capaciteit)) return { fout: "Vul de aansluitcapaciteit in kW in." };
  const terug = leesKw(g.terugKw);
  if (!geldig(terug)) return { fout: "Vul het gecontracteerd vermogen voor teruglevering in kW in." };
  const rond = (v: number | null) => (v == null ? null : Math.round(v * 10) / 10);

  const supabase = await createClient();
  const { error } = await supabase.rpc("werk_netgegevens_bij", {
    p_id: id,
    p_postcode: postcode,
    p_netbeheerder: g.netbeheerder,
    p_netvlak: g.netvlak,
    p_gecontracteerd_kw: rond(kw),
    p_bron: g.uitCodeboek ? "eancodeboek" : "handmatig",
    p_aansluitcapaciteit_kw: rond(capaciteit),
    p_gecontracteerd_terug_kw: rond(terug),
  });
  if (error) {
    console.error("Netgegevens bijwerken mislukt:", error.message);
    return { fout: "Opslaan is niet gelukt. Probeer het opnieuw." };
  }
  revalidatePath("/portaal", "layout");
  return {};
}
