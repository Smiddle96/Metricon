"use client";

import { useMemo, useState } from "react";
import { NAMEN } from "@/lib/netkosten/tarieven-data";
import { berekenNetkosten, TARIEFJAREN, type MaandVerbruik, type Netkosten } from "@/lib/netkosten/rekenen";
import { COMPONENT_LABEL, NETVLAK_LABEL, WEEKPIEK_NETVLAKKEN, type NetbeheerderCode, type Netvlak } from "@/lib/netkosten/typen";
import { StaafGrafiek } from "../grafieken";
import { NetgegevensForm } from "./netgegevens-form";

export type NetkostenAansluiting = {
  id: string;
  ean: string;
  naam: string | null;
  kenmerk: string | null;
  adres: string | null;
  postcode: string | null;
  netbeheerder: NetbeheerderCode | null;
  netvlak: Netvlak | null;
  gecontracteerdKw: number | null;
  uitCodeboek: boolean;
  maanden: MaandVerbruik[];
};

const euro0 = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const getal0 = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });
const getal1 = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });
const maandJaar = new Intl.DateTimeFormat("nl-NL", { month: "long", year: "numeric", timeZone: "UTC" });
const pct = (nu: number, toen: number) => {
  const v = (nu / toen - 1) * 100;
  return `${v >= 0 ? "+" : ""}${getal0.format(v)}%`;
};

const HUIDIG_JAAR = Math.min(Math.max(new Date().getFullYear(), TARIEFJAREN[0]), TARIEFJAREN[TARIEFJAREN.length - 1]);

function kostenPerJaar(a: NetkostenAansluiting): (Netkosten | null)[] {
  if (!a.netbeheerder || !a.netvlak || !a.maanden.length) return TARIEFJAREN.map(() => null);
  return TARIEFJAREN.map((jaar) =>
    berekenNetkosten({ netbeheerder: a.netbeheerder!, netvlak: a.netvlak!, jaar, maanden: a.maanden, gecontracteerdKw: a.gecontracteerdKw }),
  );
}

export function NetkostenOverzicht({ aansluitingen }: { aansluitingen: NetkostenAansluiting[] }) {
  const kosten = useMemo(() => aansluitingen.map(kostenPerJaar), [aansluitingen]);
  const compleet = aansluitingen.map((_, i) => kosten[i].some(Boolean));
  const aantalCompleet = compleet.filter(Boolean).length;

  // Portefeuille: alleen jaren waarin elke complete aansluiting een uitkomst heeft.
  const totalen = TARIEFJAREN.map((_, j) => {
    const r = kosten.filter((_, i) => compleet[i]).map((k) => k[j]);
    return r.length && r.every(Boolean) ? r.reduce((s, k) => s + k!.totaal, 0) : null;
  });
  const iNu = TARIEFJAREN.indexOf(HUIDIG_JAAR);
  const iVolgend = iNu + 1 < TARIEFJAREN.length ? iNu + 1 : null;

  return (
    <div className="space-y-8">
      {aantalCompleet > 1 && (
        <section className="rounded-xl border border-lijn bg-vlak p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Portefeuille</h2>
          <p className="mt-1 text-sm text-zacht">
            {aantalCompleet} van {aansluitingen.length} aansluitingen, elk met het verbruik van de laatste 12 maanden, doorgerekend met de tarieven van elk jaar.
          </p>
          <Kerncijfers totalen={totalen} iNu={iNu} iVolgend={iVolgend} />
          <div className="mt-4">
            <StaafGrafiek categorieen={TARIEFJAREN.map(String)} reeksen={[{ naam: "Netkosten", kleur: "#f2b544", waarden: totalen }]} eenheid="€" />
          </div>
        </section>
      )}

      {aansluitingen.map((a, i) => (
        <AansluitingKaart key={a.id} a={a} kosten={kosten[i]} iNu={iNu} iVolgend={iVolgend} />
      ))}

      <div className="space-y-1 text-sm text-zacht">
        <p>
          Hoe we rekenen: transportdienst van de netbeheerder (vastrecht, gecontracteerd vermogen, kW-max per maand en kWh),
          met de maximale tarieven die de ACM per jaar vaststelt. Niet inbegrepen: de periodieke aansluitvergoeding,
          blindvermogen, btw, energiebelasting en je energieleverancier.
        </p>
        <p>
          Om jaren eerlijk te vergelijken passen we de tarieven van elk jaar toe op hetzelfde verbruik: de laatste 12
          volledige maanden met meetdata. Het laag-tarief per kWh (alleen laagspanning) rekenen we voor werkdagen van 23 tot 7
          uur en het weekend.
        </p>
      </div>
    </div>
  );
}

function Kerncijfers({ totalen, iNu, iVolgend }: { totalen: (number | null)[]; iNu: number; iVolgend: number | null }) {
  const nu = totalen[iNu];
  const volgend = iVolgend != null ? totalen[iVolgend] : null;
  const eerste = totalen.find((t) => t != null) ?? null;
  const iEerste = totalen.findIndex((t) => t != null);
  return (
    <dl className="mt-4 grid gap-3 sm:grid-cols-3">
      <div className="rounded-lg bg-nacht/40 p-4">
        <dt className="text-sm text-zacht">Tarieven {TARIEFJAREN[iNu]}</dt>
        <dd className="mt-1 text-2xl font-semibold tabular-nums">{nu != null ? euro0.format(nu) : "–"}</dd>
        <dd className="text-xs text-zacht">per jaar</dd>
      </div>
      {iVolgend != null && (
        <div className="rounded-lg bg-nacht/40 p-4">
          <dt className="text-sm text-zacht">Tarieven {TARIEFJAREN[iVolgend]}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{volgend != null ? euro0.format(volgend) : "–"}</dd>
          <dd className="text-xs text-zacht">{volgend != null && nu ? `${pct(volgend, nu)} t.o.v. ${TARIEFJAREN[iNu]}` : ""}</dd>
        </div>
      )}
      <div className="rounded-lg bg-nacht/40 p-4">
        <dt className="text-sm text-zacht">Sinds {iEerste >= 0 ? TARIEFJAREN[iEerste] : "–"}</dt>
        <dd className="mt-1 text-2xl font-semibold tabular-nums">{nu != null && eerste ? pct(nu, eerste) : "–"}</dd>
        <dd className="text-xs text-zacht">{eerste != null ? `was ${euro0.format(eerste)} per jaar` : ""}</dd>
      </div>
    </dl>
  );
}

function AansluitingKaart({
  a,
  kosten,
  iNu,
  iVolgend,
}: {
  a: NetkostenAansluiting;
  kosten: (Netkosten | null)[];
  iNu: number;
  iVolgend: number | null;
}) {
  const [bewerken, setBewerken] = useState(false);
  const [gekozen, setGekozen] = useState(iVolgend ?? iNu);
  const titel = a.naam ?? (a.adres || `EAN ${a.ean}`);
  const totalen = kosten.map((k) => k?.totaal ?? null);
  const k = kosten[gekozen];
  const vorig = gekozen > 0 ? kosten[gekozen - 1] : null;
  const compleet = Boolean(a.netbeheerder && a.netvlak);
  const kwh = a.maanden.reduce((s, m) => s + m.kwh, 0);
  const piek = a.maanden.length ? Math.max(...a.maanden.map((m) => m.piekKw)) : 0;

  return (
    <section className="rounded-xl border border-lijn bg-vlak p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{titel}</h2>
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
            start={{ postcode: a.postcode, netbeheerder: a.netbeheerder, netvlak: a.netvlak, gecontracteerdKw: a.gecontracteerdKw, uitCodeboek: a.uitCodeboek }}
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

      {kosten.some(Boolean) && (
        <>
          <p className="mt-5 text-sm text-zacht">
            Verbruik {maandJaar.format(new Date(a.maanden[0].maand))} t/m {maandJaar.format(new Date(a.maanden[a.maanden.length - 1].maand))}
            {a.maanden.length < 12 ? ` (${a.maanden.length} maanden)` : ""}: {getal0.format(kwh)} kWh, hoogste piek {getal1.format(piek)} kW.
          </p>
          <div className="mt-3">
            <StaafGrafiek
              categorieen={TARIEFJAREN.map(String)}
              reeksen={[{ naam: "Netkosten", kleur: "#f2b544", waarden: totalen }]}
              eenheid="€"
              hoogte={220}
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Tariefjaar">
            {TARIEFJAREN.map((j, i) =>
              kosten[i] ? (
                <button
                  key={j}
                  type="button"
                  aria-pressed={i === gekozen}
                  onClick={() => setGekozen(i)}
                  className={`rounded-md px-3 py-1.5 text-sm ${i === gekozen ? "bg-accent text-nacht" : "bg-vlak-licht text-zacht hover:text-tekst"}`}
                >
                  {j}
                </button>
              ) : null,
            )}
          </div>
          {k && (
            <div className="-mx-5 mt-4 overflow-x-auto sm:mx-0">
              <table className="w-full min-w-[560px] text-sm">
                <caption className="sr-only">Opbouw netkosten met de tarieven van {k.jaar}</caption>
                <thead className="border-b border-lijn text-zacht">
                  <tr>
                    <th scope="col" className="px-5 py-2 text-left font-medium sm:px-3">Onderdeel</th>
                    <th scope="col" className="px-3 py-2 text-left font-medium">Berekening</th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">{k.jaar}</th>
                    {vorig && <th scope="col" className="px-3 py-2 text-right font-medium">t.o.v. {vorig.jaar}</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-lijn">
                  {k.regels.map((r) => {
                    const oud = vorig?.regels.find((x) => x.component === r.component);
                    return (
                      <tr key={r.component}>
                        <th scope="row" className="px-5 py-2 text-left font-normal sm:px-3">{COMPONENT_LABEL[r.component].naam}</th>
                        <td className="px-3 py-2 text-zacht">{r.toelichting}</td>
                        <td className="px-3 py-2 text-right tabular-nums">{euro0.format(r.bedrag)}</td>
                        {vorig && <td className="px-3 py-2 text-right tabular-nums text-zacht">{oud && oud.bedrag ? pct(r.bedrag, oud.bedrag) : "–"}</td>}
                      </tr>
                    );
                  })}
                  <tr className="font-semibold">
                    <th scope="row" className="px-5 py-2 text-left sm:px-3">Totaal per jaar</th>
                    <td />
                    <td className="px-3 py-2 text-right tabular-nums">{euro0.format(k.totaal)}</td>
                    {vorig && <td className="px-3 py-2 text-right tabular-nums">{pct(k.totaal, vorig.totaal)}</td>}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
          {k?.contractGeschat && (
            <p className="mt-3 text-sm text-zacht">
              Gecontracteerd vermogen nog niet ingevuld: we rekenen met je hoogste piek ({getal1.format(piek)} kW). Vul het in
              voor een exacte berekening.
            </p>
          )}
        </>
      )}
    </section>
  );
}
