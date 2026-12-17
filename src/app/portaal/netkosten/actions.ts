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
};

export async function bewaarNetgegevens(id: string, g: Netgegevens): Promise<{ fout?: string }> {
  if (!isUuid(id)) return { fout: "Onbekende aansluiting." };
  const postcode = normaliseerPostcode(g.postcode);
  if (postcode && !isPostcode(postcode)) return { fout: "Vul een geldige postcode in, bijv. 3511AB." };
  if (g.netbeheerder && !isNetbeheerder(g.netbeheerder)) return { fout: "Kies een netbeheerder uit de lijst." };
  if (g.netvlak && !isNetvlak(g.netvlak)) return { fout: "Kies een tariefcategorie uit de lijst." };
  const kw = g.gecontracteerdKw.trim() ? Number(g.gecontracteerdKw.replace(",", ".")) : null;
  if (kw != null && (!Number.isFinite(kw) || kw <= 0 || kw > 1_000_000)) return { fout: "Vul het gecontracteerd vermogen in kW in." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("werk_netgegevens_bij", {
    p_id: id,
    p_postcode: postcode,
    p_netbeheerder: g.netbeheerder,
    p_netvlak: g.netvlak,
    p_gecontracteerd_kw: kw == null ? null : Math.round(kw * 10) / 10,
    p_bron: g.uitCodeboek ? "eancodeboek" : "handmatig",
  });
  if (error) {
    console.error("Netgegevens bijwerken mislukt:", error.message);
    return { fout: "Opslaan is niet gelukt. Probeer het opnieuw." };
  }
  revalidatePath("/portaal/netkosten");
  return {};
}
