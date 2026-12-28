import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Kaart, PaginaKop, datumNL } from "@/components/omgeving/kop";
import { NaamCel } from "./naam-cel";
import { AANSLUITING_STATUS, CONTRACT_STATUS, METERTYPE, Status, VERMOGENSKLASSE, einddatum } from "@/lib/omgeving-labels";

export const metadata: Metadata = { title: "Aansluitingen en contracten", robots: { index: false } };

async function Register() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("aansluitingen")
    .select("id, ean, naam, kenmerk, metertype, vermogensklasse, meetwijze, realtime, adres, status, startdatum")
    .order("aangemaakt_op");
  if (error) return <p className="text-fout">Aansluitingen ophalen mislukt.</p>;
  if (!data?.length) return <p className="text-zacht">Er zijn nog geen aansluitingen aan je account gekoppeld.</p>;

  return (
    <div className="-mx-5 overflow-x-auto sm:mx-0">
      <table className="w-full min-w-[960px] text-left text-sm">
        <thead className="border-b border-lijn text-zacht">
          <tr>
            <th scope="col" className="px-5 py-3 font-medium sm:px-3">Naam en kenmerk</th>
            <th scope="col" className="px-3 py-3 font-medium">EAN-code</th>
            <th scope="col" className="px-3 py-3 font-medium">Meter</th>
            <th scope="col" className="px-3 py-3 font-medium">Locatie</th>
            <th scope="col" className="px-3 py-3 font-medium">Vermogen</th>
            <th scope="col" className="px-3 py-3 font-medium">Meetwijze</th>
            <th scope="col" className="px-3 py-3 font-medium">Realtime</th>
            <th scope="col" className="px-3 py-3 font-medium">Sinds</th>
            <th scope="col" className="px-3 py-3 font-medium">Status</th>
            <th scope="col" className="px-3 py-3"><span className="sr-only">Acties</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-lijn">
          {data.map((a) => (
            <tr key={a.id} className="align-top">
              <td className="px-5 py-3 sm:px-3">
                <NaamCel id={a.id} naam={a.naam} kenmerk={a.kenmerk} />
              </td>
              <td className="px-3 py-3 font-mono text-[13px]">{a.ean}</td>
              <td className="px-3 py-3">{METERTYPE[a.metertype] ?? a.metertype}</td>
              <td className="px-3 py-3 text-zacht">{a.adres ?? "–"}</td>
              <td className="px-3 py-3 text-zacht">{a.vermogensklasse ? VERMOGENSKLASSE[a.vermogensklasse] : "–"}</td>
              <td className="px-3 py-3 capitalize text-zacht">{a.meetwijze ?? "–"}</td>
              <td className="px-3 py-3 text-zacht">{a.realtime ? "Ja" : "Nee"}</td>
              <td className="px-3 py-3 text-zacht">{datumNL(a.startdatum)}</td>
              <td className="px-3 py-3"><Status s={AANSLUITING_STATUS[a.status]} /></td>
              <td className="px-3 py-3 text-right">
                <Link href={`/portaal?aansluiting=${a.id}`} className="text-accent-tekst hover:underline">Meetdata</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function Contracten() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contracten")
    .select("id, status, getekend_op, ingangsdatum, looptijd_jaren, document_pad, offertes(nummer, totaal_per_maand)")
    .order("ingangsdatum", { ascending: false });
  if (error) return <p className="text-fout">Contracten ophalen mislukt.</p>;
  if (!data?.length) return <p className="text-zacht">Er zijn nog geen contracten.</p>;

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {data.map((c) => {
        const o = (Array.isArray(c.offertes) ? c.offertes[0] : c.offertes) as { nummer: string } | null;
        return (
          <li key={c.id} className="rounded-lg border border-lijn bg-nacht/40 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">Meetcontract {o?.nummer ? `· ${o.nummer}` : ""}</p>
                <p className="mt-1 text-sm text-zacht">
                  {datumNL(c.ingangsdatum)} t/m {datumNL(einddatum(c.ingangsdatum, c.looptijd_jaren))} · {c.looptijd_jaren} jaar
                </p>
              </div>
              <Status s={CONTRACT_STATUS[c.status]} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={`/portaal/contracten/${c.id}`} className="rounded-md bg-accent px-3.5 py-2 text-sm font-medium text-inkt hover:bg-accent-licht">
                Contract inzien
              </Link>
              {c.document_pad && (
                <a href={`/api/contract/${c.id}`} className="rounded-md border border-tekst/25 px-3.5 py-2 text-sm hover:border-tekst">
                  Getekend document (PDF)
                </a>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function Aansluitingen() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <PaginaKop titel="Aansluitingen & contracten" tekst="Je aansluitregister en je meetcontracten op één plek. Geef je aansluitingen een eigen naam of kenmerk, zodat je ze overal herkent." />
      <Kaart titel="Aansluitregister">
        <Suspense fallback={<p className="text-zacht">Laden…</p>}>
          <Register />
        </Suspense>
      </Kaart>
      <Kaart titel="Contracten">
        <Suspense fallback={<p className="text-zacht">Laden…</p>}>
          <Contracten />
        </Suspense>
      </Kaart>
    </div>
  );
}
