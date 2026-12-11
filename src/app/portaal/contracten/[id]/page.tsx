import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/beheer/toegang";
import { Kaart, datumNL } from "@/components/omgeving/kop";
import { AfdrukKnop } from "@/components/omgeving/afdrukken";
import { CONTRACT_STATUS, METERTYPE, Status, VERMOGENSKLASSE, einddatum, euro } from "@/lib/omgeving-labels";

export const metadata: Metadata = { title: "Contract", robots: { index: false } };

type Regel = {
  metertype: string;
  vermogensklasse: string;
  meetwijze: string;
  aantal: number;
  realtime: boolean;
  prijs_per_meter: number | null;
  subtotaal_per_maand: number | null;
};

function Gegeven({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-zacht">{term}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}

async function Contract({ id }: { id: string }) {
  const supabase = await createClient();
  const { data: c } = await supabase
    .from("contracten")
    .select(
      "id, status, getekend_op, ingangsdatum, looptijd_jaren, document_pad, klant_id, klanten(bedrijfsnaam, kvk, straat, postcode, plaats), offertes(nummer, regels, totaal_per_maand, bevat_voorlopige_prijzen)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!c) notFound();

  const k = (Array.isArray(c.klanten) ? c.klanten[0] : c.klanten) as Record<string, string | null> | null;
  const o = (Array.isArray(c.offertes) ? c.offertes[0] : c.offertes) as {
    nummer: string;
    regels: Regel[];
    totaal_per_maand: number | null;
    bevat_voorlopige_prijzen: boolean;
  } | null;
  const { data: aansluitingen } = await supabase
    .from("aansluitingen")
    .select("ean, metertype, adres")
    .eq("klant_id", c.klant_id)
    .order("aangemaakt_op");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-lijn pb-6">
        <div>
          <p className="text-sm text-zacht print:hidden">
            <Link href="/portaal/aansluitingen" className="hover:text-tekst">Aansluitingen & contracten</Link> / Contract
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
            Meetcontract {o?.nummer ? <span className="text-zacht">{o.nummer}</span> : null}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {c.document_pad && (
            <a href={`/api/contract/${c.id}`} className="rounded-md border border-tekst/25 px-4 py-2 text-sm hover:border-tekst print:hidden">
              Getekend document (PDF)
            </a>
          )}
          <AfdrukKnop />
        </div>
      </div>

      {o?.bevat_voorlopige_prijzen && (
        <p className="rounded-lg border border-accent/40 bg-accent-zacht px-4 py-3 text-sm">
          Dit contract bevat voorlopige prijzen (demo).
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Kaart titel="Partijen">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Gegeven term="Leverancier">Metricon</Gegeven>
            <Gegeven term="Klant">
              {k?.bedrijfsnaam ?? "–"}
              {k?.kvk && <span className="block text-sm text-zacht">KvK {k.kvk}</span>}
              {(k?.straat || k?.plaats) && (
                <span className="block text-sm text-zacht">
                  {[k?.straat, [k?.postcode, k?.plaats].filter(Boolean).join(" ")].filter(Boolean).join(", ")}
                </span>
              )}
            </Gegeven>
          </dl>
        </Kaart>
        <Kaart titel="Looptijd">
          <dl className="grid gap-4 sm:grid-cols-2">
            <Gegeven term="Status"><Status s={CONTRACT_STATUS[c.status]} /></Gegeven>
            <Gegeven term="Getekend op">{datumNL(c.getekend_op)}</Gegeven>
            <Gegeven term="Ingangsdatum">{datumNL(c.ingangsdatum)}</Gegeven>
            <Gegeven term="Einddatum">
              {datumNL(einddatum(c.ingangsdatum, c.looptijd_jaren))}
              <span className="block text-sm text-zacht">{c.looptijd_jaren} jaar</span>
            </Gegeven>
          </dl>
        </Kaart>
      </div>

      <Kaart titel="Diensten en prijzen">
        {o?.regels?.length ? (
          <div className="-mx-5 overflow-x-auto sm:mx-0">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-lijn text-zacht">
                <tr>
                  <th scope="col" className="px-5 py-2.5 font-medium sm:px-3">Meter</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Vermogen</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Meetwijze</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Realtime</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">Aantal</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">Per meter / mnd</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">Per maand</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lijn">
                {o.regels.map((r, i) => (
                  <tr key={i}>
                    <td className="px-5 py-2.5 sm:px-3">{METERTYPE[r.metertype] ?? r.metertype}</td>
                    <td className="px-3 py-2.5 text-zacht">{VERMOGENSKLASSE[r.vermogensklasse] ?? "–"}</td>
                    <td className="px-3 py-2.5 capitalize text-zacht">{r.meetwijze}</td>
                    <td className="px-3 py-2.5 text-zacht">{r.realtime ? "Ja" : "Nee"}</td>
                    <td className="px-3 py-2.5 text-right">{r.aantal}</td>
                    <td className="px-3 py-2.5 text-right">{r.prijs_per_meter != null ? euro.format(r.prijs_per_meter) : "–"}</td>
                    <td className="px-3 py-2.5 text-right">{r.subtotaal_per_maand != null ? euro.format(r.subtotaal_per_maand) : "–"}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-lijn font-semibold">
                  <td colSpan={6} className="px-5 py-3 text-right sm:px-3">Totaal per maand, excl. btw</td>
                  <td className="px-3 py-3 text-right">{o.totaal_per_maand != null ? euro.format(o.totaal_per_maand) : "–"}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <p className="text-zacht">Geen prijsregels bij dit contract.</p>
        )}
      </Kaart>

      <Kaart titel="Aansluitingen">
        <ul className="divide-y divide-lijn text-sm">
          {(aansluitingen ?? []).map((a) => (
            <li key={a.ean} className="flex flex-wrap justify-between gap-2 py-2.5">
              <span className="font-mono text-[13px]">{a.ean}</span>
              <span className="text-zacht">{METERTYPE[a.metertype] ?? a.metertype} · {a.adres ?? "–"}</span>
            </li>
          ))}
        </ul>
      </Kaart>

      <p className="text-xs text-zacht">
        Dit is een overzicht van je contract. Bij verschillen is het getekende contract leidend.
      </p>
    </div>
  );
}

async function Laden({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  return <Contract id={id} />;
}

export default function ContractPagina({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="mx-auto max-w-5xl">
      <Suspense fallback={<p className="text-zacht">Contract wordt geladen…</p>}>
        <Laden params={params} />
      </Suspense>
    </div>
  );
}
