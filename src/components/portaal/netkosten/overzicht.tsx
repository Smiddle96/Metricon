"use client";

import { useMemo, useState } from "react";
import { NAMEN } from "@/lib/netkosten/tarieven-data";
import { periodeKosten, telMaandenOp, type NetkostenAansluiting } from "@/lib/netkosten/laden";
import type { MaandKosten } from "@/lib/netkosten/rekenen";
import { NETVLAK_LABEL, WEEKPIEK_NETVLAKKEN } from "@/lib/netkosten/typen";
import { MaandGrafieken } from "./kosten-grafieken";
import { AansluitingKiezer, JaarKiezer, jarenLijst } from "../aansluiting-kiezer";
import { NetgegevensForm } from "./netgegevens-form";

const euro0 = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const getal0 = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });
const getal1 = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });
const maandJaar = new Intl.DateTimeFormat("nl-NL", { month: "long", year: "numeric", timeZone: "UTC" });
const maandKort = new Intl.DateTimeFormat("nl-NL", { month: "short", year: "numeric", timeZone: "UTC" });

/** Netkosten per aansluiting over de beschikbare meetdata, elke maand met het tarief van dat jaar. */
export function NetkostenOverzicht({ aansluitingen }: { aansluitingen: NetkostenAansluiting[] }) {
  const kosten = useMemo(() => aansluitingen.map(periodeKosten), [aansluitingen]);
  const [gekozen, setGekozen] = useState(aansluitingen.map((a) => a.id));
  const metData = useMemo(
    () => [...new Set(aansluitingen.flatMap((a) => a.maanden.map((m) => Number(m.maand.slice(0, 4)))))].sort((x, y) => x - y),
    [aansluitingen],
  );
  const [jaarKeuze, setJaarKeuze] = useState<number | null>(null);
  const jaar = jaarKeuze ?? metData[metData.length - 1] ?? new Date().getFullYear();

  // Alleen de maanden van het gekozen jaar.
  const inJaar = aansluitingen.map((a, i) => {
    const idx = a.maanden.map((m, j) => (Number(m.maand.slice(0, 4)) === jaar ? j : -1)).filter((j) => j >= 0);
    return { a: { ...a, maanden: idx.map((j) => a.maanden[j]) }, kosten: idx.map((j) => kosten[i][j]) };
  });
  const selectie = inJaar.filter((x) => gekozen.includes(x.a.id));
  const metUitkomst = selectie.filter((x) => x.kosten.some(Boolean));
  const opgeteld = telMaandenOp(metUitkomst.map((x) => x.kosten));
  const kies = (labelVan: NetkostenAansluiting) => labelVan.naam ?? labelVan.adres ?? `EAN …${labelVan.ean.slice(-6)}`;

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-lijn bg-linear-to-b from-vlak-licht/70 to-vlak p-5 sm:p-6">
        <AansluitingKiezer aansluitingen={aansluitingen.map((a) => ({ id: a.id, label: kies(a) }))} gekozen={gekozen} onChange={setGekozen} />
        <JaarKiezer jaren={jarenLijst(metData)} metData={metData} jaar={jaar} onChange={setJaarKeuze} />
      </section>

      {selectie.length > 1 && (
        <section className="rounded-xl border border-lijn bg-linear-to-b from-vlak-licht/70 to-vlak p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><span aria-hidden="true" className="h-4 w-1 rounded-full bg-accent" />{selectie.length === aansluitingen.length ? "Hele portefeuille" : `Selectie van ${selectie.length} aansluitingen`}, {jaar}</h2>
          <p className="mt-1 text-sm text-zacht">
            {metUitkomst.length} van {selectie.length} aansluitingen met netgegevens en meetdata in {jaar}, per maand opgeteld.
          </p>
          {opgeteld.length ? (
            <>
              <Kerncijfers maanden={opgeteld} />
              <div className="mt-6">
                <MaandGrafieken maanden={opgeteld} />
              </div>
            </>
          ) : (
            <p className="mt-4 text-sm text-zacht">Geen netkosten te berekenen voor {jaar}.</p>
          )}
          <h3 className="mt-6 text-sm font-medium text-tekst">Per aansluiting</h3>
          <div className="-mx-5 mt-2 overflow-x-auto sm:mx-0">
            <table className="w-full min-w-[720px] text-right text-sm tabular-nums">
              <caption className="sr-only">Netkosten per aansluiting in {jaar}</caption>
              <thead className="border-b border-lijn text-zacht">
                <tr>
                  <th scope="col" className="px-5 py-2 text-left font-medium sm:px-3">Aansluiting</th>
                  <th scope="col" className="px-3 py-2 text-left font-medium">Netbeheerder</th>
                  <th scope="col" className="px-3 py-2 font-medium">kW-max</th>
                  <th scope="col" className="px-3 py-2 font-medium">kW-contract</th>
                  <th scope="col" className="px-3 py-2 font-medium">kWh</th>
                  <th scope="col" className="px-3 py-2 font-medium">Totaal</th>
                  <th scope="col" className="px-3 py-2"><span className="sr-only">Bekijken</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lijn">
                {selectie.map(({ a, kosten: k }) => {
                  const som = (c: "kwMax" | "kwContract" | "kwh" | "totaal") => k.reduce((s, x) => s + (x?.[c] ?? 0), 0);
                  const heeft = k.some(Boolean);
                  return (
                    <tr key={a.id}>
                      <th scope="row" className="px-5 py-2 text-left font-normal sm:px-3">{kies(a)}</th>
                      <td className="px-3 py-2 text-left text-zacht">{a.netbeheerder ? NAMEN[a.netbeheerder] : "nog niet ingevuld"}</td>
                      <td className="px-3 py-2">{heeft ? euro0.format(som("kwMax")) : "–"}</td>
                      <td className="px-3 py-2">{heeft ? euro0.format(som("kwContract")) : "–"}</td>
                      <td className="px-3 py-2">{heeft ? euro0.format(som("kwh")) : "–"}</td>
                      <td className="px-3 py-2 font-medium">{heeft ? euro0.format(som("totaal")) : "–"}</td>
                      <td className="px-3 py-2">
                        <button type="button" onClick={() => setGekozen([a.id])} className="text-accent-tekst hover:underline">Bekijk</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {selectie.length === 1 && <AansluitingKaart key={selectie[0].a.id} a={selectie[0].a} kosten={selectie[0].kosten} />}

      <div className="space-y-1 text-sm text-zacht">
        <p>
          Hoe we rekenen: transportdienst van de netbeheerder (vastrecht, gecontracteerd vermogen, kW-max per maand en kWh), met
          de maximale tarieven die de ACM per jaar vaststelt. Elke maand rekenen we met het tarief van dat kalenderjaar; vastrecht
          en gecontracteerd vermogen voor 1/12 per maand. Niet inbegrepen: de periodieke aansluitvergoeding, blindvermogen, btw,
          energiebelasting en je energieleverancier.
        </p>
        <p>Het laag-tarief per kWh (alleen laagspanning) rekenen we voor werkdagen van 23 tot 7 uur en het weekend.</p>
      </div>
    </div>
  );
}

function Kerncijfers({ maanden }: { maanden: MaandKosten[] }) {
  if (!maanden.length) return null;
  const totaal = maanden.reduce((s, m) => s + m.totaal, 0);
  const perJaar = new Map<number, { totaal: number; n: number }>();
  for (const m of maanden) {
    const j = perJaar.get(m.jaar) ?? { totaal: 0, n: 0 };
    j.totaal += m.totaal;
    j.n += 1;
    perJaar.set(m.jaar, j);
  }
  return (
    <dl className="mt-4 grid gap-3 sm:grid-cols-3">
      <div className="rounded-lg border-t-2 border-t-accent/70 bg-nacht/40 p-4">
        <dt className="text-sm text-zacht">
          {maandKort.format(new Date(maanden[0].maand))} t/m {maandKort.format(new Date(maanden[maanden.length - 1].maand))}
        </dt>
        <dd className="mt-1 text-2xl font-semibold tabular-nums text-accent-tekst">{euro0.format(totaal)}</dd>
        <dd className="text-xs text-zacht">{maanden.length} maanden</dd>
      </div>
      <div className="rounded-lg border-t-2 border-t-accent/70 bg-nacht/40 p-4">
        <dt className="text-sm text-zacht">Gemiddeld per maand</dt>
        <dd className="mt-1 text-2xl font-semibold tabular-nums text-accent-tekst">{euro0.format(totaal / maanden.length)}</dd>
      </div>
      <div className="rounded-lg border-t-2 border-t-accent/70 bg-nacht/40 p-4">
        <dt className="text-sm text-zacht">Per kalenderjaar</dt>
        {[...perJaar.entries()].map(([j, v]) => (
          <dd key={j} className="mt-1 tabular-nums">
            {j}: <span className="font-semibold">{euro0.format(v.totaal)}</span>
            {v.n < 12 && <span className="text-xs text-zacht"> ({v.n} mnd)</span>}
          </dd>
        ))}
      </div>
    </dl>
  );
}

function AansluitingKaart({ a, kosten }: { a: NetkostenAansluiting; kosten: (MaandKosten | null)[] }) {
  const [bewerken, setBewerken] = useState(false);
  const titel = a.naam ?? (a.adres || `EAN ${a.ean}`);
  const compleet = Boolean(a.netbeheerder && a.netvlak);
  const metKosten = kosten.filter((k): k is MaandKosten => k != null);
  const zonderTarief = a.maanden.filter((_, i) => !kosten[i]).map((m) => m.maand);
  const onvolledig = metKosten.filter((k) => !k.volledig).map((k) => k.maand);
  const kwh = a.maanden.reduce((s, m) => s + m.kwh, 0);
  const piek = a.maanden.length ? Math.max(...a.maanden.map((m) => m.piekKw)) : 0;
  const verbruik = new Map(a.maanden.map((m) => [m.maand, m]));

  return (
    <section className="rounded-xl border border-lijn bg-linear-to-b from-vlak-licht/70 to-vlak p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold"><span aria-hidden="true" className="h-4 w-1 rounded-full bg-accent" />{titel}</h2>
          <p className="text-sm text-zacht">
            <span className="font-mono">{a.ean}</span>
            {a.kenmerk ? ` · ${a.kenmerk}` : ""}
          </p>
        </div>
        {!bewerken && (
          <button type="button" onClick={() => setBewerken(true)} className="rounded-md border border-tekst/25 px-3 py-1.5 text-sm hover:border-tekst">
            {compleet ? "Netgegevens wijzigen" : "Netgegevens invullen"}
          </button>
        )}
      </div>

      {bewerken ? (
        <div className="mt-4">
          <NetgegevensForm
            id={a.id}
            start={{ postcode: a.postcode, netbeheerder: a.netbeheerder, netvlak: a.netvlak, gecontracteerdKw: a.gecontracteerdKw, uitCodeboek: a.uitCodeboek, capaciteitKw: a.capaciteitKw, terugKw: a.terugKw }}
            onKlaar={() => setBewerken(false)}
          />
        </div>
      ) : (
        <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-zacht">Netbeheerder</dt>
            <dd>
              {a.netbeheerder ? NAMEN[a.netbeheerder] : "Nog niet bekend"}
              {a.netbeheerder && <span className="text-zacht">{a.uitCodeboek ? " · uit EAN-codeboek" : " · zelf ingevuld"}</span>}
            </dd>
          </div>
          <div>
            <dt className="text-zacht">Tariefcategorie</dt>
            <dd>{a.netvlak ? NETVLAK_LABEL[a.netvlak] : "Nog niet bekend"}</dd>
          </div>
          <div>
            <dt className="text-zacht">Gecontracteerd vermogen</dt>
            <dd>{a.gecontracteerdKw != null ? `${getal1.format(a.gecontracteerdKw)} kW` : "Nog niet bekend"}</dd>
          </div>
          <div>
            <dt className="text-zacht">Aansluitcapaciteit</dt>
            <dd>{a.capaciteitKw != null ? `${getal1.format(a.capaciteitKw)} kW` : "Niet ingevuld"}</dd>
          </div>
          <div>
            <dt className="text-zacht">Gecontracteerd teruglevering</dt>
            <dd>{a.terugKw != null ? `${getal1.format(a.terugKw)} kW` : "Niet ingevuld"}</dd>
          </div>
        </dl>
      )}

      {!compleet && !bewerken && (
        <p className="mt-4 text-sm text-zacht">
          Vul de netbeheerder en de tariefcategorie in om je netkosten te zien. De netbeheerder zoeken we op met je postcode; de
          categorie en het gecontracteerd vermogen staan op de factuur van je netbeheerder.
        </p>
      )}
      {compleet && a.netvlak && WEEKPIEK_NETVLAKKEN.includes(a.netvlak) && (
        <p className="mt-4 text-sm text-zacht">Voor contracten van maximaal 600 uur rekent het portaal nog niet.</p>
      )}
      {compleet && !a.maanden.length && <p className="mt-4 text-sm text-zacht">Er is nog geen meetdata voor deze aansluiting.</p>}

      {metKosten.length > 0 && (
        <>
          <p className="mt-5 text-sm text-zacht">
            Meetdata {maandJaar.format(new Date(a.maanden[0].maand))} t/m {maandJaar.format(new Date(a.maanden[a.maanden.length - 1].maand))}:{" "}
            {getal0.format(kwh)} kWh, hoogste piek {getal1.format(piek)} kW.
          </p>
          <Kerncijfers maanden={metKosten} />
          <div className="mt-6">
            <MaandGrafieken maanden={metKosten} compact />
          </div>

          <h3 className="mt-6 text-sm font-medium text-tekst">Per maand</h3>
          <div className="-mx-5 mt-2 overflow-x-auto sm:mx-0">
            <table className="w-full min-w-[760px] text-right text-sm tabular-nums">
              <caption className="sr-only">Netkosten per maand</caption>
              <thead className="border-b border-lijn text-zacht">
                <tr>
                  <th scope="col" className="px-5 py-2 text-left font-medium sm:px-3">Maand</th>
                  <th scope="col" className="px-3 py-2 font-medium">Piek (kW)</th>
                  <th scope="col" className="px-3 py-2 font-medium">kW-max</th>
                  <th scope="col" className="px-3 py-2 font-medium">kW-contract</th>
                  <th scope="col" className="px-3 py-2 font-medium">Vastrecht</th>
                  <th scope="col" className="px-3 py-2 font-medium">kWh</th>
                  <th scope="col" className="px-3 py-2 font-medium">Totaal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lijn">
                {metKosten.map((k) => (
                  <tr key={k.maand}>
                    <th scope="row" className="px-5 py-2 text-left font-normal sm:px-3">
                      {maandKort.format(new Date(k.maand))}
                      {!k.volledig && <span className="text-zacht"> *</span>}
                    </th>
                    <td className="px-3 py-2 text-zacht">{getal1.format(verbruik.get(k.maand)?.piekKw ?? 0)}</td>
                    <td className="px-3 py-2">{euro0.format(k.kwMax)}</td>
                    <td className="px-3 py-2">{euro0.format(k.kwContract)}</td>
                    <td className="px-3 py-2">{euro0.format(k.vastrecht)}</td>
                    <td className="px-3 py-2">{euro0.format(k.kwh)}</td>
                    <td className="px-3 py-2 font-medium">{euro0.format(k.totaal)}</td>
                  </tr>
                ))}
                <tr className="font-semibold">
                  <th scope="row" className="px-5 py-2 text-left sm:px-3">Totaal</th>
                  <td />
                  {(["kwMax", "kwContract", "vastrecht", "kwh", "totaal"] as const).map((c) => (
                    <td key={c} className="px-3 py-2">{euro0.format(metKosten.reduce((s, k) => s + k[c], 0))}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          {onvolledig.length > 0 && <p className="mt-2 text-sm text-zacht">* Maand met onvolledige meetdata.</p>}
          {a.gecontracteerdKw == null && (
            <p className="mt-2 text-sm text-zacht">
              Gecontracteerd vermogen nog niet ingevuld: we rekenen met je hoogste piek ({getal1.format(piek)} kW).
            </p>
          )}
          {zonderTarief.length > 0 && (
            <p className="mt-2 text-sm text-zacht">
              Voor {zonderTarief.length} {zonderTarief.length === 1 ? "maand" : "maanden"} zijn de tarieven nog niet bekend; die tellen niet mee.
            </p>
          )}
        </>
      )}
    </section>
  );
}
