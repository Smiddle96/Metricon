import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isUuid, vereisBeheerder } from "@/lib/beheer/toegang";
import {
  LOOPTIJDEN,
  MEETWIJZEN,
  METERTYPES,
  METERTYPE_LABEL,
  OFFERTE_STATUSSEN,
  OFFERTE_STATUS_LABEL,
  VERMOGENSKLASSEN,
  VERMOGENSKLASSE_LABEL,
  labelVan,
} from "@/lib/beheer/constanten";
import { euro, type OfferteRegel } from "@/lib/beheer/prijsregels";
import { keurOfferteGoed, slaOfferteOp, wijsOfferteAf } from "../../acties";
import { Label, datum, datumTijd, knop, knopLicht, veld } from "../../ui";

export const metadata: Metadata = { title: "Offerte", robots: { index: false } };

const cel = "px-2 py-2 align-top";
const klein = "w-full rounded border border-lijn bg-vlak px-2 py-1.5 text-sm";

async function Offerte({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { supabase } = await vereisBeheerder();

  const { data: o } = await supabase
    .from("offertes")
    .select("*, aanvragen(id, bedrijf, naam, email, huidig_tarief)")
    .eq("id", id)
    .maybeSingle();
  if (!o) notFound();

  const regels = (o.regels ?? []) as OfferteRegel[];
  const aanvraag = o.aanvragen as { id: string; bedrijf: string; naam: string; email: string; huidig_tarief: number | null } | null;
  const bewerkbaar = ["concept", "ter_controle", "afgewezen"].includes(o.status);
  const beoordeelbaar = ["concept", "ter_controle"].includes(o.status);
  const goedkeurbaar = beoordeelbaar && !o.ontbrekende_prijzen && !o.bevat_voorlopige_prijzen;

  const huidigTarief = aanvraag?.huidig_tarief === null || aanvraag?.huidig_tarief === undefined ? null : Number(aanvraag.huidig_tarief);
  const aantalMeters = regels.reduce((s, r) => s + r.aantal, 0);
  const besparing =
    huidigTarief !== null && o.totaal_per_maand !== null && aantalMeters > 0
      ? huidigTarief * aantalMeters - Number(o.totaal_per_maand)
      : null;

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Offerte {o.nummer}</h1>
        <Label toon={o.status === "goedgekeurd" ? "goed" : o.status === "afgewezen" ? "let-op" : "neutraal"}>
          {labelVan(OFFERTE_STATUSSEN, OFFERTE_STATUS_LABEL, o.status) ?? o.status}
        </Label>
      </div>
      <p className="mt-2 text-sm text-zacht">
        {aanvraag ? (
          <>
            Voor{" "}
            <Link href={`/beheer/aanvragen/${aanvraag.id}`} className="underline underline-offset-2">
              {aanvraag.bedrijf}
            </Link>{" "}
            ({aanvraag.naam}) ·{" "}
          </>
        ) : null}
        aangemaakt {datumTijd(o.aangemaakt_op)} door {o.opgesteld_door} · geldig tot {datum(o.geldig_tot) ?? "–"}
      </p>

      {o.bevat_voorlopige_prijzen && (
        <p className="mt-6 rounded-md border border-accent bg-accent-zacht px-4 py-3 text-sm">
          Deze offerte gebruikt voorlopige prijzen. Goedkeuren kan pas als de prijzen in de prijstabel
          definitief zijn (voorlopig = nee).
        </p>
      )}
      {o.ontbrekende_prijzen && (
        <p className="mt-3 rounded-md border border-fout/40 bg-vlak px-4 py-3 text-sm text-fout">
          Niet elke regel heeft een prijs. Zie de melding per regel.
        </p>
      )}
      {o.status === "afgewezen" && o.controle_opmerking && (
        <p className="mt-3 rounded-md border border-lijn bg-vlak px-4 py-3 text-sm">
          <span className="font-medium">Afgewezen:</span> {o.controle_opmerking}
        </p>
      )}

      <form action={slaOfferteOp} className="mt-8">
        <input type="hidden" name="id" value={o.id} />
        <fieldset disabled={!bewerkbaar} className="space-y-6">
          <div className="overflow-x-auto rounded-lg border border-lijn bg-vlak">
            <table className="w-full min-w-[56rem] text-left text-sm">
              <thead className="border-b border-lijn text-zacht">
                <tr>
                  <th className={`${cel} font-medium`}>Meter</th>
                  <th className={`${cel} font-medium`}>Vermogen</th>
                  <th className={`${cel} font-medium`}>Meetwijze</th>
                  <th className={`${cel} w-20 font-medium`}>Aantal</th>
                  <th className={`${cel} font-medium`}>Realtime</th>
                  <th className={`${cel} text-right font-medium`}>Per meter p/m</th>
                  <th className={`${cel} text-right font-medium`}>Subtotaal p/m</th>
                  <th className={`${cel} font-medium`}>Weg</th>
                </tr>
              </thead>
              <tbody>
                {regels.map((r, i) => (
                  <tr key={i} className="border-b border-lijn">
                    <td className={cel}>
                      <select name="metertype" defaultValue={r.metertype} className={klein}>
                        {METERTYPES.map((m) => <option key={m} value={m}>{METERTYPE_LABEL[m]}</option>)}
                      </select>
                      {r.melding && <p className="mt-1 text-xs text-zacht">{r.melding}</p>}
                    </td>
                    <td className={cel}>
                      <select name="vermogensklasse" defaultValue={r.vermogensklasse} className={klein}>
                        {VERMOGENSKLASSEN.map((k) => <option key={k} value={k}>{VERMOGENSKLASSE_LABEL[k]}</option>)}
                      </select>
                    </td>
                    <td className={cel}>
                      <select name="meetwijze" defaultValue={r.meetwijze} className={klein}>
                        {MEETWIJZEN.map((w) => <option key={w} value={w}>{w}</option>)}
                      </select>
                    </td>
                    <td className={cel}>
                      <input name="aantal" type="number" min={1} max={999} defaultValue={r.aantal} className={klein} />
                    </td>
                    <td className={cel}>
                      <input type="checkbox" name={`realtime_${i}`} value="ja" defaultChecked={r.realtime} className="h-4 w-4 accent-accent" />
                    </td>
                    <td className={`${cel} text-right`}>{euro(r.prijs_per_meter)}</td>
                    <td className={`${cel} text-right font-medium`}>{euro(r.subtotaal_per_maand)}</td>
                    <td className={cel}>
                      <input type="checkbox" name={`verwijder_${i}`} value="ja" aria-label="Regel verwijderen" className="h-4 w-4 accent-accent" />
                    </td>
                  </tr>
                ))}
                {bewerkbaar && (
                  <tr className="border-b border-lijn bg-nacht/50">
                    <td className={cel}>
                      <select name="nieuw_metertype" defaultValue="" className={klein}>
                        <option value="">+ Regel toevoegen</option>
                        {METERTYPES.map((m) => <option key={m} value={m}>{METERTYPE_LABEL[m]}</option>)}
                      </select>
                    </td>
                    <td className={cel}>
                      <select name="nieuw_vermogensklasse" defaultValue="tot_1mw" className={klein}>
                        {VERMOGENSKLASSEN.map((k) => <option key={k} value={k}>{VERMOGENSKLASSE_LABEL[k]}</option>)}
                      </select>
                    </td>
                    <td className={cel}>
                      <select name="nieuw_meetwijze" defaultValue="indirect" className={klein}>
                        {MEETWIJZEN.map((w) => <option key={w} value={w}>{w}</option>)}
                      </select>
                    </td>
                    <td className={cel}>
                      <input name="nieuw_aantal" type="number" min={1} max={999} defaultValue={1} className={klein} />
                    </td>
                    <td className={cel}>
                      <input type="checkbox" name="nieuw_realtime" value="ja" className="h-4 w-4 accent-accent" />
                    </td>
                    <td className={cel} colSpan={3} />
                  </tr>
                )}
              </tbody>
              <tfoot>
                <tr>
                  <td className={`${cel} font-medium`} colSpan={6}>Totaal per maand, excl. btw</td>
                  <td className={`${cel} text-right text-base font-semibold`}>
                    {euro(o.totaal_per_maand === null ? null : Number(o.totaal_per_maand))}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="grid gap-6 sm:grid-cols-[12rem_1fr]">
            <label className="block text-sm font-medium">
              Looptijd
              <select name="looptijd_jaren" defaultValue={o.looptijd_jaren} className={veld}>
                {LOOPTIJDEN.map((j) => <option key={j} value={j}>{j} jaar</option>)}
              </select>
            </label>
            <div className="text-sm">
              <p className="font-medium">Besparing ten opzichte van huidig tarief</p>
              <p className="mt-1 text-zacht">
                {besparing === null
                  ? "Niet te berekenen: huidig tarief of totaalprijs ontbreekt."
                  : `${euro(besparing)} per maand (${euro(besparing * 12)} per jaar), op basis van ${euro(huidigTarief)} per meter per maand zoals opgegeven door de klant.`}
              </p>
            </div>
          </div>

          <label className="block text-sm font-medium">
            Begeleidende tekst
            <textarea name="begeleidende_tekst" rows={8} defaultValue={o.begeleidende_tekst ?? ""} className={veld}
              placeholder="Later schrijft de offerte-agent hier een voorstel. Bedragen komen altijd uit de tabel hierboven." />
          </label>

          {bewerkbaar && <button type="submit" className={knopLicht}>Opslaan en herberekenen</button>}
        </fieldset>
      </form>

      {beoordeelbaar && (
        <div className="mt-10 grid gap-6 border-t border-lijn pt-8 sm:grid-cols-2">
          <form action={keurOfferteGoed} className="rounded-lg border border-lijn bg-vlak p-5">
            <input type="hidden" name="id" value={o.id} />
            <h2 className="font-semibold">Goedkeuren</h2>
            <p className="mt-1 text-sm text-zacht">
              Sla eerst je wijzigingen op. Goedkeuren rekent de prijzen opnieuw uit de prijstabel.
            </p>
            <button type="submit" disabled={!goedkeurbaar} className={`${knop} mt-4`}>Offerte goedkeuren</button>
          </form>
          <form action={wijsOfferteAf} className="rounded-lg border border-lijn bg-vlak p-5">
            <input type="hidden" name="id" value={o.id} />
            <h2 className="font-semibold">Terugsturen</h2>
            <label className="mt-2 block text-sm">
              Reden (verplicht)
              <textarea name="controle_opmerking" required rows={3} className={veld} />
            </label>
            <button type="submit" className={`${knopLicht} mt-4`}>Afwijzen met reden</button>
          </form>
        </div>
      )}

      {o.status === "goedgekeurd" && (
        <p className="mt-10 border-t border-lijn pt-8 text-sm text-zacht">
          Goedgekeurd op {datumTijd(o.controle_op)}. Versturen ter ondertekening volgt in een volgende stap.
        </p>
      )}
    </>
  );
}

export default function OffertePagina({ params }: { params: Promise<{ id: string }> }) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-14">
      <Link href="/beheer" className="text-sm text-zacht hover:text-tekst">← Alle aanvragen</Link>
      <div className="mt-4">
        <Suspense fallback={<p className="text-zacht">Offerte wordt geladen…</p>}>
          <Offerte params={params} />
        </Suspense>
      </div>
    </section>
  );
}
