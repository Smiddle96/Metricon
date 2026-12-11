import type { SupabaseClient } from "@supabase/supabase-js";
import type { PortaalAansluiting } from "@/components/portaal/dashboard";

const datumNL = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }); // JJJJ-MM-DD

/** Aansluitingen van de ingelogde gebruiker (RLS), met eerste en laatste dag met meetdata. */
export async function laadAansluitingen(supabase: SupabaseClient): Promise<PortaalAansluiting[]> {
  const { data: rijen } = await supabase
    .from("aansluitingen")
    .select("id, ean, naam, kenmerk, metertype, adres")
    .order("aangemaakt_op");

  return Promise.all(
    (rijen ?? []).map(async (a) => {
      const [{ data: laatste }, { data: eerste }] = await Promise.all([
        supabase.from("meetwaarden").select("tijdstip").eq("aansluiting_id", a.id).order("tijdstip", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("meetwaarden").select("tijdstip").eq("aansluiting_id", a.id).order("tijdstip", { ascending: true }).limit(1).maybeSingle(),
      ]);
      return {
        ...a,
        laatsteDatum: laatste ? datumNL.format(new Date(laatste.tijdstip)) : null,
        eersteDatum: eerste ? datumNL.format(new Date(eerste.tijdstip)) : null,
      };
    }),
  );
}
