import type { Metadata } from "next";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import type { PortaalAansluiting } from "@/components/portaal/dashboard";
import { PortaalWeergave } from "@/components/portaal/weergave";
import { PaginaKop } from "@/components/omgeving/kop";

export const metadata: Metadata = { title: "Dataportaal", robots: { index: false } };

const datumNL = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }); // JJJJ-MM-DD

async function Meters({ zoek }: { zoek: Promise<Record<string, string | string[] | undefined>> }) {
  const supabase = await createClient();
  const { data: rijen } = await supabase
    .from("aansluitingen")
    .select("id, ean, metertype, adres")
    .order("aangemaakt_op");

  const aansluitingen: PortaalAansluiting[] = await Promise.all(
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

  const gevraagd = (await zoek).aansluiting;
  const start = typeof gevraagd === "string" && aansluitingen.some((a) => a.id === gevraagd) ? gevraagd : aansluitingen[0]?.id;

  return <PortaalWeergave aansluitingen={aansluitingen} startId={start} />;
}

export default function Portaal({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <div className="mx-auto max-w-7xl">
      <PaginaKop
        titel="Dataportaal"
        tekst="Je verbruik, teruglevering en pieken per aansluiting. Kies een periode of download de kwartierwaarden."
      />
      <Suspense fallback={<p className="text-zacht">Je meters worden geladen…</p>}>
        <Meters zoek={searchParams} />
      </Suspense>
    </div>
  );
}
