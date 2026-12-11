"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/beheer/toegang";

export async function bewaarAansluiting(id: string, naam: string, kenmerk: string): Promise<{ fout?: string }> {
  if (!isUuid(id)) return { fout: "Onbekende aansluiting." };
  const n = naam.trim();
  const k = kenmerk.trim();
  if (n.length > 80 || k.length > 80) return { fout: "Naam en kenmerk mogen maximaal 80 tekens zijn." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("werk_aansluiting_bij", { p_id: id, p_naam: n, p_kenmerk: k });
  if (error) {
    console.error("Aansluiting bijwerken mislukt:", error.message);
    return { fout: "Opslaan is niet gelukt. Probeer het opnieuw." };
  }
  revalidatePath("/portaal", "layout");
  return {};
}
