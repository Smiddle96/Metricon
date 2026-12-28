"use client";

import { useEffect, useState } from "react";
import { AansluitingKiezer, JaarKiezer, jarenLijst } from "../aansluiting-kiezer";
import Link from "next/link";
import { Legenda, LijnGrafiek, StaafGrafiek } from "../grafieken";
import { AfdrukKnop } from "@/components/omgeving/afdrukken";

type Maand = { maand: number; piek: number; piek_moment: string; gemiddeld: number; piek_ander: number; boven: number; boven_kwh: number; kwartieren: number };
type Analyse = {
  kwartieren: number;
  piek: number | null;
  piekMoment: string | null;
  gemiddeld: number | null;
  piekAnder: number | null;
  kwh: number | null;
  somIndividuelePieken: number | null;
  boven: number;
  bovenKwh: number;
  duurkromme: number[] | null;
  maanden: Maand[];
  uurMaand: [number, number, number, number][];
  top: { tijdstip: string; kw: number }[];
};

type Aansluiting = { id: string; label: string; gecontracteerdKw: number | null; capaciteitKw: number | null; terugKw: number | null };
type Richting = "afname" | "teruglevering";

const getal0 = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });
const getal1 = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });
const moment = new Intl.DateTimeFormat("nl-NL", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });
const MAANDEN = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];

/** Kleur voor benutting (aandeel van de grens). */
function benuttingKleur(f: number) {
  if (f > 1) return "#f27a6e";
  if (f > 0.85) return "#f2b544";
  if (f > 0.7) return "#f7d58a";
  if (f > 0.5) return "#9fb3c8";
  return "#7dd3a8";
}

export function CongestieAnalyse({ aansluitingen }: { aansluitingen: Aansluiting[] }) {
  const [gekozen, setGekozen] = useState(aansluitingen.map((a) => a.id));
  const [richting, setRichting] = useState<Richting>("afname");
  const som = (veld: "gecontracteerdKw" | "capaciteitKw" | "terugKw") => {
    const k = aansluitingen.filter((a) => gekozen.includes(a.id)).map((a) => a[veld]);
    return k.length && k.every((v) => v != null) ? k.reduce((s, v) => s + v!, 0) : null;
  };
  const contractSom = som(richting === "afname" ? "gecontracteerdKw" : "terugKw");
  const capaciteitSom = som("capaciteitKw");
  const [grensInvoer, setGrensInvoer] = useState<string | null>(null);
  const grens = grensInvoer != null ? (Number(grensInvoer.replace(",", ".")) || null) : contractSom;

  const ids = gekozen.join(",");
  const [jarenData, setJarenData] = useState<{ ids: string; jaren: number[] } | null>(null);
  const [jaarKeuze, setJaarKeuze] = useState<number | null>(null);
  useEffect(() => {
    let weg = false;
    fetch(`/api/vermogensanalyse?jaren=1&ids=${ids}`)
      .then((r) => r.json())
      .then((j) => !weg && setJarenData({ ids, jaren: j.jaren ?? [] }));
    return () => {
      weg = true;
    };
  }, [ids]);
  const metData = jarenData?.ids === ids ? jarenData.jaren : [];
  const jaar = jaarKeuze != null && metData.includes(jaarKeuze) ? jaarKeuze : metData[metData.length - 1] ?? null;

  const sleutel = jaar ? `${ids}|${jaar}|${grens ?? ""}|${richting}` : null;
  const [res, setRes] = useState<{ sleutel: string; a?: Analyse; fout?: string } | null>(null);
  useEffect(() => {
    if (!sleutel || !jaar) return;
    let weg = false;
    fetch(`/api/vermogensanalyse?ids=${ids}&jaar=${jaar}&richting=${richting}${grens ? `&grens=${grens}` : ""}`)
      .then(async (r) => {
        const j = await r.json();
        if (!weg) setRes(r.ok ? { sleutel, a: j } : { sleutel, fout: j.fout ?? "De analyse kon niet worden gemaakt." });
      })
      .catch(() => !weg && setRes({ sleutel, fout: "De analyse kon niet worden gemaakt." }));
    return () => {
      weg = true;
    };
  }, [sleutel, ids, jaar, grens, richting]);
  const huidig = res && res.sleutel === sleutel ? res : null;

  return (
    <div className="space-y-8">
      <section className="space-y-4 rounded-xl border border-lijn bg-linear-to-b from-vlak-licht/70 to-vlak p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <AansluitingKiezer aansluitingen={aansluitingen} gekozen={gekozen} onChange={setGekozen} />
          <AfdrukKnop />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Richting">
          {(["afname", "teruglevering"] as const).map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={richting === r}
              onClick={() => {
                setRichting(r);
                setGrensInvoer(null);
              }}
              className={`rounded-md px-3 py-1.5 text-sm ${richting === r ? "bg-accent text-inkt" : "bg-vlak-licht text-zacht hover:text-tekst"}`}
            >
              {r === "afname" ? "Afname" : "Teruglevering"}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <JaarKiezer jaren={jarenLijst(metData)} metData={metData} jaar={jaar ?? new Date().getFullYear()} onChange={setJaarKeuze} />
          <label className="flex items-center gap-2 text-sm text-zacht">
            Grens (kW)
            <input
              value={grensInvoer ?? (contractSom != null ? String(contractSom).replace(".", ",") : "")}
              onChange={(e) => setGrensInvoer(e.target.value)}
              inputMode="decimal"
              placeholder="bijv. 125"
              className="w-28 rounded-md border border-lijn bg-nacht px-3 py-1.5 text-tekst focus:border-accent-tekst focus:outline-none"
            />
          </label>
          <p className="text-xs text-zacht">
            {grensInvoer == null
              ? contractSom != null
                ? `Standaard: het gecontracteerd vermogen voor ${richting} (opgeteld bij meerdere aansluitingen). `
                : `Vul een grens in, of het gecontracteerd vermogen voor ${richting}. `
              : "Eigen grens. "}
            {grensInvoer == null && (
              <Link href="/portaal/netkosten/aansluitingen" className="text-accent-tekst hover:underline">
                Gegevens per aansluiting wijzigen
              </Link>
            )}
            {grensInvoer != null && (
              <button type="button" onClick={() => setGrensInvoer(null)} className="text-accent-tekst hover:underline">
                Terug naar gecontracteerd vermogen
              </button>
            )}
          </p>
        </div>
      </section>

      {!jarenData || (jaar && !huidig) ? (
        <p className="text-zacht">De analyse wordt gemaakt…</p>
      ) : !jaar ? (
        <p className="text-zacht">Er is nog geen meetdata voor deze selectie.</p>
      ) : huidig?.fout ? (
        <p className="text-zacht">{huidig.fout}</p>
      ) : huidig?.a && huidig.a.kwartieren > 0 ? (
        <Resultaat a={huidig.a} grens={grens} capaciteit={capaciteitSom} richting={richting} aantal={gekozen.length} jaar={jaar} />
      ) : (
        <p className="text-zacht">Geen meetdata in {jaar} voor deze selectie.</p>
      )}
    </div>
  );
}

function Resultaat({
  a,
  grens,
  capaciteit,
  richting,
  aantal,
  jaar,
}: {
  a: Analyse;
  grens: number | null;
  capaciteit: number | null;
  richting: Richting;
  aantal: number;
  jaar: number;
}) {
  const ander = richting === "afname" ? "teruglevering" : "afname";
  const [heat, setHeat] = useState<"piek" | "gemiddeld">("piek");
  const piek = a.piek ?? 0;
  const ruimte = grens != null ? grens - piek : null;
  const dk = [...(a.duurkromme ?? [])].reverse(); // van hoog naar laag; index i = i/2 % van de tijd
  const basis = grens ?? piek;
  const gelijktijdigheid = aantal > 1 && a.somIndividuelePieken ? piek / a.somIndividuelePieken : null;

  const kaart = "rounded-lg border-t-2 border-t-accent/70 bg-vlak p-4";
  return (
    <div className="space-y-8">
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className={kaart}>
          <dt className="text-sm text-zacht">Hoogste piek {richting} {jaar}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums text-accent-tekst">{getal1.format(piek)} kW</dd>
          <dd className="text-xs text-zacht">{a.piekMoment ? moment.format(new Date(a.piekMoment)) : ""}</dd>
        </div>
        <div className={kaart}>
          <dt className="text-sm text-zacht">{ruimte != null && ruimte < 0 ? "Overschrijding" : "Ruimte bij de piek"}</dt>
          <dd className={`mt-1 text-2xl font-semibold tabular-nums ${ruimte != null && ruimte < 0 ? "text-fout" : "text-terug"}`}>
            {ruimte != null ? `${getal1.format(Math.abs(ruimte))} kW` : "–"}
          </dd>
          <dd className="text-xs text-zacht">{grens != null ? `${getal0.format((piek / grens) * 100)}% van ${getal1.format(grens)} kW` : "geen grens ingevuld"}</dd>
          {capaciteit != null && richting === "afname" && (
            <dd className="text-xs text-zacht">Tot de aansluitcapaciteit ({getal1.format(capaciteit)} kW): {getal1.format(capaciteit - piek)} kW</dd>
          )}
        </div>
        <div className={kaart}>
          <dt className="text-sm text-zacht">Boven de grens</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums">{grens != null ? `${getal0.format(a.boven)} kwartieren` : "–"}</dd>
          <dd className="text-xs text-zacht">{grens != null ? `${getal1.format(a.boven / 4)} uur, ${getal0.format(a.bovenKwh)} kWh erboven` : ""}</dd>
        </div>
        <div className={kaart}>
          {gelijktijdigheid != null ? (
            <>
              <dt className="text-sm text-zacht">Gelijktijdigheid</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums">{getal0.format(gelijktijdigheid * 100)}%</dd>
              <dd className="text-xs text-zacht">
                gezamenlijke piek t.o.v. de som van de losse pieken ({getal1.format(a.somIndividuelePieken!)} kW)
              </dd>
            </>
          ) : (
            <>
              <dt className="text-sm text-zacht">Gemiddeld vermogen</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums">{getal1.format(a.gemiddeld ?? 0)} kW</dd>
              <dd className="text-xs text-zacht">{getal0.format(a.kwh ?? 0)} kWh {richting}{a.piekAnder ? `, ${ander} max. ${getal1.format(a.piekAnder)} kW` : ""}</dd>
            </>
          )}
        </div>
      </dl>

      <section className="rounded-xl border border-lijn bg-linear-to-b from-vlak-licht/70 to-vlak p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><span aria-hidden="true" className="h-4 w-1 rounded-full bg-accent" />Belastingduurkromme</h2>
        <p className="mb-3 text-sm text-zacht">Alle kwartieren van {jaar}, gesorteerd van hoog naar laag. Waar de lijn onder de grens ligt, is er ruimte.</p>
        <LijnGrafiek
          reeksen={[
            { naam: "Vermogen", kleur: "var(--color-piek)", waarden: dk },
            ...(grens != null ? [{ naam: "Grens", kleur: "var(--color-fout)", waarden: dk.map(() => grens), stippel: true }] : []),
            ...(capaciteit != null && richting === "afname" ? [{ naam: "Aansluitcapaciteit", kleur: "var(--color-data)", waarden: dk.map(() => capaciteit), stippel: true }] : []),
          ]}
          eenheid="kW"
          labels={[0, 40, 80, 120, 160, 200].map((i) => ({ i, tekst: `${i / 2}%` }))}
          titelVoor={(i) => `${i / 2}% van de tijd hoger dan`}
          hoogte={260}
        />
        <Legenda
          items={[
            { naam: "Vermogen", kleur: "var(--color-piek)" },
            ...(grens != null ? [{ naam: "Grens", kleur: "var(--color-fout)", stippel: true }] : []),
            ...(capaciteit != null && richting === "afname" ? [{ naam: "Aansluitcapaciteit", kleur: "var(--color-data)", stippel: true }] : []),
          ]}
        />
        <div className="-mx-5 mt-4 overflow-x-auto sm:mx-0">
          <table className="w-full min-w-[520px] text-right text-sm tabular-nums">
            <caption className="sr-only">Vrije ruimte per aandeel van de tijd</caption>
            <thead className="border-b border-lijn text-zacht">
              <tr>
                <th scope="col" className="px-5 py-2 text-left font-medium sm:px-3">Gedurende</th>
                <th scope="col" className="px-3 py-2 font-medium">Vermogen maximaal</th>
                <th scope="col" className="px-3 py-2 font-medium">Vrije ruimte minstens</th>
                {capaciteit != null && richting === "afname" && <th scope="col" className="px-3 py-2 font-medium">Tot aansluitcapaciteit</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-lijn">
              {[100, 99, 95, 90, 75, 50].map((pct) => {
                const v = a.duurkromme?.[Math.round((pct / 100) * 200)] ?? 0;
                return (
                  <tr key={pct}>
                    <th scope="row" className="px-5 py-2 text-left font-normal sm:px-3">{pct}% van de tijd</th>
                    <td className="px-3 py-2">{getal1.format(v)} kW</td>
                    <td className={`px-3 py-2 ${grens != null && grens - v < 0 ? "text-fout" : ""}`}>{grens != null ? `${getal1.format(grens - v)} kW` : "–"}</td>
                    {capaciteit != null && richting === "afname" && <td className="px-3 py-2">{getal1.format(capaciteit - v)} kW</td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-lijn bg-linear-to-b from-vlak-licht/70 to-vlak p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><span aria-hidden="true" className="h-4 w-1 rounded-full bg-accent" />Pieken per maand</h2>
        <StaafGrafiek
          categorieen={a.maanden.map((m) => MAANDEN[m.maand - 1])}
          reeksen={[
            { naam: "Hoogste piek", kleur: "var(--color-piek)", waarden: a.maanden.map((m) => m.piek), extra: a.maanden.map((m) => moment.format(new Date(m.piek_moment))) },
            { naam: "Gemiddeld", kleur: "var(--color-data)", waarden: a.maanden.map((m) => m.gemiddeld) },
          ]}
          eenheid="kW"
          hoogte={240}
        />
        <Legenda items={[{ naam: "Hoogste piek", kleur: "var(--color-piek)" }, { naam: "Gemiddeld vermogen", kleur: "var(--color-data)" }]} />
        <div className="-mx-5 mt-4 overflow-x-auto sm:mx-0">
          <table className="w-full min-w-[720px] text-right text-sm tabular-nums">
            <caption className="sr-only">Pieken en overschrijdingen per maand</caption>
            <thead className="border-b border-lijn text-zacht">
              <tr>
                <th scope="col" className="px-5 py-2 text-left font-medium sm:px-3">Maand</th>
                <th scope="col" className="px-3 py-2 font-medium">Hoogste piek</th>
                <th scope="col" className="px-3 py-2 text-left font-medium">Moment</th>
                <th scope="col" className="px-3 py-2 font-medium">Benutting</th>
                <th scope="col" className="px-3 py-2 font-medium">Kwartieren boven grens</th>
                <th scope="col" className="px-3 py-2 font-medium">Piek {ander}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-lijn">
              {a.maanden.map((m) => (
                <tr key={m.maand}>
                  <th scope="row" className="px-5 py-2 text-left font-normal sm:px-3">{MAANDEN[m.maand - 1]}</th>
                  <td className="px-3 py-2">{getal1.format(m.piek)} kW</td>
                  <td className="px-3 py-2 text-left text-zacht">{moment.format(new Date(m.piek_moment))}</td>
                  <td className="px-3 py-2">
                    {grens != null ? (
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-sm" style={{ background: benuttingKleur(m.piek / grens) }} />
                        {getal0.format((m.piek / grens) * 100)}%
                      </span>
                    ) : (
                      "–"
                    )}
                  </td>
                  <td className={`px-3 py-2 ${m.boven > 0 ? "text-fout" : ""}`}>{grens != null ? getal0.format(m.boven) : "–"}</td>
                  <td className="px-3 py-2 text-zacht">{getal1.format(m.piek_ander)} kW</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-xl border border-lijn bg-linear-to-b from-vlak-licht/70 to-vlak p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold"><span aria-hidden="true" className="h-4 w-1 rounded-full bg-accent" />Wanneer het druk is op je aansluiting</h2>
            <p className="text-sm text-zacht">
              {heat === "piek" ? "Hoogste" : "Gemiddeld"} vermogen per uur en maand, als aandeel van {grens != null ? "de grens" : "de jaarpiek"}.
            </p>
          </div>
          <div className="flex gap-2" role="group" aria-label="Weergave">
            {(["piek", "gemiddeld"] as const).map((h) => (
              <button
                key={h}
                type="button"
                aria-pressed={heat === h}
                onClick={() => setHeat(h)}
                className={`rounded-md px-3 py-1.5 text-sm ${heat === h ? "bg-accent text-inkt" : "bg-vlak-licht text-zacht hover:text-tekst"}`}
              >
                {h === "piek" ? "Hoogste" : "Gemiddeld"}
              </button>
            ))}
          </div>
        </div>
        <div className="-mx-5 overflow-x-auto sm:mx-0">
          <table className="w-full min-w-[760px] border-separate border-spacing-[2px] text-center text-[11px] tabular-nums">
            <caption className="sr-only">Vermogen per uur en maand</caption>
            <thead>
              <tr>
                <th scope="col" className="w-10 text-left font-normal text-zacht"><span className="sr-only">Maand</span></th>
                {Array.from({ length: 24 }, (_, u) => (
                  <th key={u} scope="col" className="font-normal text-zacht">{u}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MAANDEN.map((naam, mi) => (
                <tr key={naam}>
                  <th scope="row" className="pr-1 text-left font-normal text-zacht">{naam}</th>
                  {Array.from({ length: 24 }, (_, u) => {
                    const cel = a.uurMaand.find((c) => c[0] === mi + 1 && c[1] === u);
                    if (!cel) return <td key={u} className="h-6 rounded-[3px] bg-vlak-licht" />;
                    const v = heat === "piek" ? cel[2] : cel[3];
                    return (
                      <td
                        key={u}
                        className="h-6 rounded-[3px] font-medium text-inkt"
                        style={{ background: benuttingKleur(v / basis) }}
                        title={`${naam}, ${String(u).padStart(2, "0")}:00–${String(u + 1).padStart(2, "0")}:00: ${getal1.format(v)} kW (${getal0.format((v / basis) * 100)}%)`}
                      >
                        <span className="hidden xl:inline">{getal0.format(v)}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-zacht">
          {[
            ["< 50%", 0.4],
            ["50–70%", 0.6],
            ["70–85%", 0.8],
            ["85–100%", 0.9],
            ["> 100%", 1.1],
          ].map(([l, f]) => (
            <li key={l as string} className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm" style={{ background: benuttingKleur(f as number) }} />
              {l}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-lijn bg-linear-to-b from-vlak-licht/70 to-vlak p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><span aria-hidden="true" className="h-4 w-1 rounded-full bg-accent" />Hoogste kwartieren</h2>
        <ol className="mt-3 grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
          {a.top.map((t, i) => (
            <li key={t.tijdstip} className="flex justify-between gap-3 border-b border-lijn py-1.5">
              <span className="text-zacht">{i + 1}. {moment.format(new Date(t.tijdstip))}</span>
              <span className="tabular-nums">
                {getal1.format(t.kw)} kW{grens != null ? <span className={t.kw > grens ? "text-fout" : "text-zacht"}> ({getal0.format((t.kw / grens) * 100)}%)</span> : null}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <p className="text-sm text-zacht">
        Vermogen per kwartier = kWh in dat kwartier × 4 ({richting}). Bij meerdere aansluitingen tellen we per kwartier op, zodat je
        ziet hoe de pieken samenvallen. De grens is standaard het gecontracteerd transportvermogen; de fysieke aansluitcapaciteit kan
        hoger liggen.
      </p>
    </div>
  );
}
