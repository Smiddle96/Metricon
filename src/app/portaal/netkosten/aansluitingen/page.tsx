import type { Metadata } from "next";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { PaginaKop } from "@/components/omgeving/kop";
import { NetkostenOverzicht } from "@/components/portaal/netkosten/overzicht";
import { laadNetkostenAansluitingen } from "@/lib/netkosten/laden";

export const metadata: Metadata = { title: "Netkosten per aansluiting", robots: { index: false } };

async function Inhoud() {
  const supabase = await createClient();
  const { lijst, migratieNodig, fout } = await laadNetkostenAansluitingen(supabase, undefined, "periode");
  if (migratieNodig) return <p className="text-zacht">Netkosten zijn nog niet beschikbaar: de database wordt bijgewerkt.</p>;
  if (fout) return <p className="text-fout">Aansluitingen ophalen mislukt.</p>;
  if (!lijst.length) return <p className="text-zacht">Er zijn nog geen aansluitingen aan je account gekoppeld.</p>;
  return <NetkostenOverzicht aansluitingen={lijst} />;
}

export default function NetkostenPerAansluiting() {
  return (
    <>
      <PaginaKop
        titel="Netkosten per aansluiting"
        tekst="Wat je de netbeheerder per maand betaalt voor transport, berekend uit je meetdata en het tarief van dat jaar."
      />
      <Suspense fallback={<p className="text-zacht">Je aansluitingen worden geladen…</p>}>
        <Inhoud />
      </Suspense>
    </>
  );
}
