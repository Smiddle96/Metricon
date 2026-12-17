import type { Metadata } from "next";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Kaart, PaginaKop } from "@/components/omgeving/kop";
import { NetkostenOverzicht, type NetkostenAansluiting } from "@/components/portaal/netkosten/overzicht";
import { Tariefontwikkeling } from "@/components/portaal/netkosten/tariefontwikkeling";
import type { MaandVerbruik } from "@/lib/netkosten/rekenen";
import { isNetbeheerder, isNetvlak } from "@/lib/netkosten/typen";

export const metadata: Metadata = { title: "Netkosten", robots: { index: false } };

type MaandRij = { maand: string; afname_kwh: number; afname_laag_kwh: number; piek_kw: number; kwartieren: number };

async function Aansluitingen() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("aansluitingen")
    .select("id, ean, naam, kenmerk, adres, postcode, netbeheerder, netvlak, gecontracteerd_kw, netbeheerder_bron")
    .order("aangemaakt_op");

  if (error) {
    // 42703: kolom bestaat niet, de migratie van 17-12-2026 is nog niet uitgevoerd.
    if (error.code === "42703") {
      return <p className="text-zacht">Netkosten zijn nog niet beschikbaar: de database wordt bijgewerkt.</p>;
    }
    return <p className="text-fout">Aansluitingen ophalen mislukt.</p>;
  }
  if (!data?.length) return <p className="text-zacht">Er zijn nog geen aansluitingen aan je account gekoppeld.</p>;

  const lijst: NetkostenAansluiting[] = await Promise.all(
    data.map(async (a) => {
      const { data: rijen } = await supabase.rpc("netkosten_maanden", { p_aansluiting: a.id });
      const maanden: MaandVerbruik[] = ((rijen ?? []) as MaandRij[]).map((r) => ({
        maand: r.maand,
        kwh: Number(r.afname_kwh),
        kwhLaag: Number(r.afname_laag_kwh),
        piekKw: Number(r.piek_kw),
      }));
      return {
        id: a.id,
        ean: a.ean,
        naam: a.naam,
        kenmerk: a.kenmerk,
        adres: a.adres,
        postcode: a.postcode,
        netbeheerder: isNetbeheerder(a.netbeheerder) ? a.netbeheerder : null,
        netvlak: isNetvlak(a.netvlak) ? a.netvlak : null,
        gecontracteerdKw: a.gecontracteerd_kw == null ? null : Number(a.gecontracteerd_kw),
        uitCodeboek: a.netbeheerder_bron === "eancodeboek",
        maanden,
      };
    }),
  );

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
