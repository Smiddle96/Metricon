import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isUuid, vereisBeheerder } from "@/lib/beheer/toegang";
import {
  AANVRAAG_STATUSSEN,
  AANVRAAG_STATUS_LABEL,
  OFFERTE_STATUSSEN,
  OFFERTE_STATUS_LABEL,
  VERMOGENSKLASSEN,
  VERMOGENSKLASSE_LABEL,
  labelVan,
} from "@/lib/beheer/constanten";
import { euro } from "@/lib/beheer/prijsregels";
import { maakConceptofferte, wijzigAanvraag } from "../../acties";
import { Gegeven, Label, datum, datumTijd, knop, knopLicht, veld } from "../../ui";

export const metadata: Metadata = { title: "Aanvraag", robots: { index: false } };

async function Aanvraag({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { supabase } = await vereisBeheerder();

  const [{ data: a }, { data: offertes }] = await Promise.all([
    supabase.from("aanvragen").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("offertes")
      .select("id, nummer, status, totaal_per_maand, aangemaakt_op, opgesteld_door")
      .eq("aanvraag_id", id)
      .order("aangemaakt_op", { ascending: false }),
  ]);
  if (!a) notFound();

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">{a.bedrijf}</h1>
        <p className="text-sm text-zacht">Ontvangen {datumTijd(a.aangemaakt_op)}</p>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div>
          <h2 className="text-lg font-semibold">Gegevens uit het formulier</h2>
          <dl className="mt-3">
            <Gegeven term="Contactpersoon">{a.naam}</Gegeven>
            <Gegeven term="E-mail">
              <a href={`mailto:${a.email}`} className="underline underline-offset-2">{a.email}</a>
            </Gegeven>
            <Gegeven term="Telefoon">{a.telefoon}</Gegeven>
            <Gegeven term="KvK-nummer">{a.kvk}</Gegeven>
            <Gegeven term="Meters">{a.metertypes?.split(",").join(", ")}</Gegeven>
            <Gegeven term="Aantal meters">{a.aansluitingen}</Gegeven>
            <Gegeven term="Vermogensklasse">
              {labelVan(VERMOGENSKLASSEN, VERMOGENSKLASSE_LABEL, a.vermogensklasse)}
            </Gegeven>
            <Gegeven term="Realtime data">{a.realtime ? "Ja" : "Nee"}</Gegeven>
            <Gegeven term="EAN-code(s)">{a.ean}</Gegeven>
            <Gegeven term="Huidig meetbedrijf">{a.huidig_meetbedrijf}</Gegeven>
            <Gegeven term="Einddatum contract">{datum(a.einddatum_contract)}</Gegeven>
            <Gegeven term="Huidig tarief">
              {a.huidig_tarief !== null ? `${euro(Number(a.huidig_tarief))} per meter per maand` : null}
            </Gegeven>
            <Gegeven term="Toelichting">
              {a.bericht ? <span className="whitespace-pre-wrap">{a.bericht}</span> : null}
            </Gegeven>
          </dl>

          <h2 className="mt-10 text-lg font-semibold">Offertes</h2>
          {offertes?.length ? (
            <ul className="mt-3 divide-y divide-lijn rounded-lg border border-lijn bg-vlak">
              {offertes.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                  <Link href={`/beheer/offertes/${o.id}`} className="font-medium underline-offset-2 hover:underline">
                    {o.nummer}
                  </Link>
                  <span className="text-zacht">
                    {datumTijd(o.aangemaakt_op)} · opgesteld door {o.opgesteld_door}
                  </span>
                  <span>{euro(o.totaal_per_maand === null ? null : Number(o.totaal_per_maand))} p/m</span>
                  <Label toon={o.status === "goedgekeurd" ? "goed" : "neutraal"}>
                    {labelVan(OFFERTE_STATUSSEN, OFFERTE_STATUS_LABEL, o.status) ?? o.status}
                  </Label>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-zacht">Nog geen offerte.</p>
          )}
          <form action={maakConceptofferte} className="mt-4">
            <input type="hidden" name="aanvraag_id" value={a.id} />
            <button type="submit" className={knop}>Conceptofferte maken</button>
            <p className="mt-2 text-xs text-zacht">
              Vult de regels in op basis van het formulier en rekent de prijzen uit de prijstabel.
            </p>
          </form>
        </div>

        <aside>
          <form action={wijzigAanvraag} className="rounded-lg border border-lijn bg-vlak p-5">
            <input type="hidden" name="id" value={a.id} />
            <label className="block text-sm font-medium">
              Status
              <select name="status" defaultValue={a.status} className={veld}>
                {AANVRAAG_STATUSSEN.map((s) => (
                  <option key={s} value={s}>{AANVRAAG_STATUS_LABEL[s]}</option>
                ))}
              </select>
            </label>
            <label className="mt-4 block text-sm font-medium">
              Interne notitie
              <textarea name="interne_notitie" rows={6} defaultValue={a.interne_notitie ?? ""} className={veld} />
            </label>
            <button type="submit" className={`${knopLicht} mt-4`}>Opslaan</button>
          </form>
        </aside>
      </div>
    </>
  );
}

export default function AanvraagPagina({ params }: { params: Promise<{ id: string }> }) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-14">
      <Link href="/beheer" className="text-sm text-zacht hover:text-tekst">← Alle aanvragen</Link>
      <div className="mt-4">
        <Suspense fallback={<p className="text-zacht">Aanvraag wordt geladen…</p>}>
          <Aanvraag params={params} />
        </Suspense>
      </div>
    </section>
  );
}
