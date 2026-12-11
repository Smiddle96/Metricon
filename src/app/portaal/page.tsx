import type { Metadata } from "next";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { laadAansluitingen } from "@/lib/meetdata/aansluitingen";
import { PortaalWeergave } from "@/components/portaal/weergave";
import { PaginaKop } from "@/components/omgeving/kop";

export const metadata: Metadata = { title: "Dataportaal", robots: { index: false } };

async function Meters({ zoek }: { zoek: Promise<Record<string, string | string[] | undefined>> }) {
  const supabase = await createClient();
  const aansluitingen = await laadAansluitingen(supabase);

  const gevraagd = (await zoek).aansluiting;
  const start = typeof gevraagd === "string" && aansluitingen.some((a) => a.id === gevraagd) ? gevraagd : aansluitingen[0]?.id;

  return <PortaalWeergave aansluitingen={aansluitingen} startId={start} />;
}

export default function Portaal({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <div className="mx-auto max-w-7xl">
      <PaginaKop
        titel="Dataportaal"
        tekst="Je verbruik, teruglevering en pieken per aansluiting. Kies een periode en interval, of bekijk de analyses."
      />
      <Suspense fallback={<p className="text-zacht">Je meters worden geladen…</p>}>
        <Meters zoek={searchParams} />
      </Suspense>
    </div>
  );
}
