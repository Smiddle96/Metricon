import type { Metadata } from "next";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Kaart, PaginaKop } from "@/components/omgeving/kop";
import { NetkostenOverzicht } from "@/components/portaal/netkosten/overzicht";
import { laadNetkostenAansluitingen } from "@/lib/netkosten/laden";
import { Tariefontwikkeling } from "@/components/portaal/netkosten/tariefontwikkeling";

export const metadata: Metadata = { title: "Netkosten", robots: { index: false } };

async function Aansluitingen() {
  const supabase = await createClient();
  const { lijst, migratieNodig, fout } = await laadNetkostenAansluitingen(supabase);
  if (migratieNodig) return <p className="text-zacht">Netkosten zijn nog niet beschikbaar: de database wordt bijgewerkt.</p>;
  if (fout) return <p className="text-fout">Aansluitingen ophalen mislukt.</p>;
  if (!lijst.length) return <p className="text-zacht">Er zijn nog geen aansluitingen aan je account gekoppeld.</p>;

  return <NetkostenOverzicht aansluitingen={lijst} />;
}

export default function Netkosten() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PaginaKop
        titel="Netkosten"
        tekst="Wat je de netbeheerder betaalt voor transport, per aansluiting en voor je hele portefeuille. Met de tarieven van alle regionale netbeheerders sinds 2020."
      />
      <Suspense fallback={<p className="text-zacht">Je aansluitingen worden geladen…</p>}>
        <Aansluitingen />
      </Suspense>
      <Kaart titel="Tariefontwikkeling per netbeheerder">
        <Tariefontwikkeling />
      </Kaart>
    </div>
  );
}
