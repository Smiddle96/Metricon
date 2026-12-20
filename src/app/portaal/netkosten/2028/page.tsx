import type { Metadata } from "next";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Kaart, PaginaKop } from "@/components/omgeving/kop";
import { FactorSchema } from "@/components/portaal/netkosten/factor-schema";
import { Doorkijk2028 } from "@/components/portaal/netkosten/doorkijk-2028";
import { laadNetkostenAansluitingen } from "@/lib/netkosten/laden";

export const metadata: Metadata = { title: "Tijdsafhankelijke transporttarieven", robots: { index: false } };

async function Inhoud() {
  const supabase = await createClient();
  const { lijst, migratieNodig, fout } = await laadNetkostenAansluitingen(supabase, undefined, "twaalf");
  if (migratieNodig) return <p className="text-zacht">De doorkijk is nog niet beschikbaar: de database wordt bijgewerkt.</p>;
  if (fout) return <p className="text-fout">Aansluitingen ophalen mislukt.</p>;
  if (!lijst.length) return <p className="text-zacht">Er zijn nog geen aansluitingen aan je account gekoppeld.</p>;
  return <Doorkijk2028 aansluitingen={lijst} />;
}

export default function Doorkijk() {
  return (
    <div className="space-y-8">
      <PaginaKop
        titel="Tijdsafhankelijke transporttarieven"
        tekst="Vanaf 1 januari 2028 telt het tijdstip van je afname mee in de netkosten. Welke uren duur en goedkoop zijn, en wat het voor jouw aansluitingen betekent."
      />
      <Kaart titel="Dure en goedkope uren volgens de ACM">
        <FactorSchema />
      </Kaart>
      <Suspense fallback={<p className="text-zacht">De doorkijk wordt berekend…</p>}>
        <Inhoud />
      </Suspense>
    </div>
  );
}
