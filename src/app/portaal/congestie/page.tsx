import type { Metadata } from "next";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { PaginaKop } from "@/components/omgeving/kop";
import { CongestieAnalyse } from "@/components/portaal/congestie/analyse";

export const metadata: Metadata = { title: "Congestieanalyse", robots: { index: false } };

async function Inhoud() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("aansluitingen")
    .select("id, ean, naam, kenmerk, metertype, adres, gecontracteerd_kw, aansluitcapaciteit_kw, gecontracteerd_terug_kw")
    .order("aangemaakt_op");
  if (error) return <p className="text-zacht">{error.code === "42703" ? "De congestieanalyse is nog niet beschikbaar: de database wordt bijgewerkt." : "Aansluitingen ophalen mislukt."}</p>;
  if (!data?.length) return <p className="text-zacht">Er zijn nog geen aansluitingen aan je account gekoppeld.</p>;
  return (
    <CongestieAnalyse
      aansluitingen={data.map((a) => ({
        id: a.id,
        label: a.naam ?? a.adres ?? `EAN …${a.ean.slice(-6)}`,
        gecontracteerdKw: a.gecontracteerd_kw == null ? null : Number(a.gecontracteerd_kw),
        capaciteitKw: a.aansluitcapaciteit_kw == null ? null : Number(a.aansluitcapaciteit_kw),
        terugKw: a.gecontracteerd_terug_kw == null ? null : Number(a.gecontracteerd_terug_kw),
      }))}
    />
  );
}

export default function Congestie() {
  return (
    <div className="mx-auto max-w-6xl">
      <PaginaKop
        titel="Congestieanalyse"
        tekst="Hoe je aansluitingen het gecontracteerd vermogen benutten: waar je pieken de grens raken en waar nog ruimte ligt. Per aansluiting of voor een selectie samen."
      />
      <Suspense fallback={<p className="text-zacht">Je aansluitingen worden geladen…</p>}>
        <Inhoud />
      </Suspense>
    </div>
  );
}
