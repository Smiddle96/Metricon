"use client";

import type { NetkostenAansluiting } from "@/lib/netkosten/laden";
import { factor, feestdagen, type TdtmUitkomst } from "@/lib/netkosten/tdtm";
import { Legenda, StaafGrafiek } from "../grafieken";

const euro0 = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const getal1 = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });
const getal2 = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const maandKort = new Intl.DateTimeFormat("nl-NL", { month: "short", timeZone: "UTC" });
const moment = new Intl.DateTimeFormat("nl-NL", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Amsterdam" });
const delen = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23", weekday: "short", timeZone: "Europe/Amsterdam" });
const pct = (nu: number, toen: number) => {
  const v = (nu / toen - 1) * 100;
  return `${v >= 0 ? "+" : "−"}${getal1.format(Math.abs(v))}%`;
};

const ONDERDEEL: Record<string, string> = {
  vastrecht: "Vastrecht",
  kwContract: "Gecontracteerd vermogen (niet gewogen)",
  kwMax: "kW-max → gewogen kW-max",
  kwh: "kWh → tijdsafhankelijk kWh-tarief",
};

const FACTOR_KLEUR = ["#7dd3a8", "#4fc3e0", "#9fb3c8", "#f2b544", "#f27a6e"];

/** Wegingsfactor van een kwartier (Nederlandse tijd), voor het tonen van dure momenten. */
function factorVan(iso: string) {
  const p = Object.fromEntries(delen.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  const dag = `${p.year}-${p.month}-${p.day}`;
  const vrij = p.weekday === "Sat" || p.weekday === "Sun" || feestdagen(Number(p.year)).has(dag);
  return factor(Number(p.month), Number(p.hour), vrij);
}

export function TdtmBlok({ a, u }: { a: NetkostenAansluiting; u: TdtmUitkomst | null }) {
  if (!a.tdtm) {
    return <p className="text-sm text-zacht">De schatting voor 2028 verschijnt zodra de database is bijgewerkt en er meetdata is.</p>;
  }
  if (!u) return null;
  const [gunstig, midden, ongunstig] = u.scenario;
  const kwhTot = a.maanden.reduce((s, m) => s + m.kwh, 0);
  const perFactor = (["f010", "f025", "f058", "f082", "f100"] as const).map((k, i) => ({
    factor: [0.1, 0.25, 0.58, 0.82, 1][i],
    kwh: a.maanden.reduce((s, m) => s + m.kwhPerFactor[k], 0),
    kleur: FACTOR_KLEUR[i],
  }));
  const duur = [...a.maanden]
    .filter((m) => m.gewogenPiekMoment)
    .sort((x, y) => y.gewogenPiekKw - x.gewogenPiekKw)
    .slice(0, 3)
    .map((m) => {
      const f = factorVan(m.gewogenPiekMoment!);
      return { m, f, kw: m.gewogenPiekKw / f };
    });

  return (
    <div className="space-y-6">
      <dl className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border-t-2 border-t-accent/70 bg-nacht/40 p-4">
          <dt className="text-sm text-zacht">Nu (tarieven {u.basisjaar})</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums text-accent-tekst">{euro0.format(u.nu)}</dd>
          <dd className="text-xs text-zacht">per jaar, zelfde verbruik</dd>
        </div>
        <div className="rounded-lg border-t-2 border-t-accent/70 bg-nacht/40 p-4">
          <dt className="text-sm text-zacht">2028 met tijdsafhankelijke tarieven{u.laagspanning ? " (grove indicatie)" : ""}</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums text-accent-tekst">{euro0.format(midden.totaal)}</dd>
          <dd className={`text-xs ${midden.totaal > u.nu ? "text-fout" : "text-terug"}`}>{pct(midden.totaal, u.nu)} t.o.v. nu (middenscenario)</dd>
        </div>
        <div className="rounded-lg border-t-2 border-t-accent/70 bg-nacht/40 p-4">
          <dt className="text-sm text-zacht">Bandbreedte</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums">
            {euro0.format(gunstig.totaal)} – {euro0.format(ongunstig.totaal)}
          </dd>
          <dd className="text-xs text-zacht">
            {pct(gunstig.totaal, u.nu)} tot {pct(ongunstig.totaal, u.nu)}
          </dd>
        </div>
      </dl>

      {u.pieken.gemeten > 0 && a.maanden.some((m) => m.piekKw > 0) && u.regels.some((r) => r.onderdeel === "kwMax") && (
        <div>
          <h3 className="text-sm font-medium text-tekst">Gemeten en gewogen kW-max per maand</h3>
          <p className="mb-2 text-sm text-zacht">
            Straks telt je hoogste piek ná weging. Samen {getal1.format((u.pieken.gewogen / u.pieken.gemeten) * 100)}% van je gemeten pieken.
          </p>
          <StaafGrafiek
            categorieen={a.maanden.map((m) => maandKort.format(new Date(m.maand)))}
            reeksen={[
              { naam: "Gemeten", kleur: "var(--color-as)", waarden: a.maanden.map((m) => m.piekKw), extra: a.maanden.map((m) => (m.piekMoment ? moment.format(new Date(m.piekMoment)) : null)) },
              { naam: "Gewogen", kleur: "var(--color-data)", waarden: a.maanden.map((m) => m.gewogenPiekKw), extra: a.maanden.map((m) => (m.gewogenPiekMoment ? moment.format(new Date(m.gewogenPiekMoment)) : null)) },
            ]}
            eenheid="kW"
            hoogte={230}
          />
          <Legenda items={[{ naam: "Gemeten (nu)", kleur: "var(--color-as)" }, { naam: "Gewogen (vanaf 2028)", kleur: "var(--color-data)" }]} />
        </div>
      )}

      <div>
        <h3 className="text-sm font-medium text-tekst">Wanneer je stroom afneemt</h3>
        <p className="mb-2 text-sm text-zacht">
          Je gemiddelde wegingsfactor is {getal2.format(u.eigenFactor)}; bij een vlak profiel is dat {getal2.format(u.vlakFactor)}.{" "}
          {u.eigenFactor > u.vlakFactor + 0.01
            ? "Je neemt relatief veel af in dure uren."
            : u.eigenFactor < u.vlakFactor - 0.01
              ? "Je neemt relatief veel af in goedkope uren."
              : "Je profiel ligt dicht bij gemiddeld."}
        </p>
        <div className="flex h-4 w-full overflow-hidden rounded" role="img" aria-label="Verdeling van je verbruik over de wegingsfactoren">
          {perFactor.map((p) => (
            <div key={p.factor} style={{ width: `${kwhTot ? (p.kwh / kwhTot) * 100 : 0}%`, background: p.kleur }} />
          ))}
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-zacht">
          {perFactor.map((p) => (
            <li key={p.factor} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm" style={{ background: p.kleur }} />
              Factor {getal2.format(p.factor)}: {kwhTot ? getal1.format((p.kwh / kwhTot) * 100) : 0}%
            </li>
          ))}
        </ul>
      </div>

      {duur.length > 0 && u.regels.some((r) => r.onderdeel === "kwMax") && (
        <div>
          <h3 className="text-sm font-medium text-tekst">Je duurste pieken straks</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {duur.map(({ m, f, kw }) => (
              <li key={m.maand}>
                {moment.format(new Date(m.gewogenPiekMoment!))}: {getal1.format(kw)} kW × {getal2.format(f)} ={" "}
                <span className="font-medium">{getal1.format(m.gewogenPiekKw)} kW</span>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-sm text-zacht">Wie deze pieken naar een uur met een lagere factor verschuift, verlaagt de gewogen kW-max direct.</p>
        </div>
      )}

      <div className="-mx-5 overflow-x-auto sm:mx-0">
        <table className="w-full min-w-[520px] text-sm">
          <caption className="sr-only">Opbouw netkosten nu en in 2028 (middenscenario)</caption>
          <thead className="border-b border-lijn text-zacht">
            <tr>
              <th scope="col" className="px-5 py-2 text-left font-medium sm:px-3">Onderdeel</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">Nu</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">2028 (midden)</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">Verschil</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lijn">
            {u.regels.map((r) => (
              <tr key={r.onderdeel}>
                <th scope="row" className="px-5 py-2 text-left font-normal sm:px-3">{ONDERDEEL[r.onderdeel]}</th>
                <td className="px-3 py-2 text-right tabular-nums">{euro0.format(r.nu)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{euro0.format(r.straks)}</td>
                <td className="px-3 py-2 text-right tabular-nums text-zacht">{r.nu ? pct(r.straks, r.nu) : "–"}</td>
              </tr>
            ))}
            <tr className="font-semibold">
              <th scope="row" className="px-5 py-2 text-left sm:px-3">Totaal per jaar</th>
              <td className="px-3 py-2 text-right tabular-nums">{euro0.format(u.nu)}</td>
              <td className="px-3 py-2 text-right tabular-nums">{euro0.format(midden.totaal)}</td>
              <td className="px-3 py-2 text-right tabular-nums">{pct(midden.totaal, u.nu)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <details className="text-sm text-zacht">
        <summary className="cursor-pointer text-tekst/90 hover:text-tekst">Hoe we schatten</summary>
        <div className="mt-2 space-y-2">
          <p>
            We volgen het ontwerpbesluit van de ACM van 8 oktober 2026: vanaf 1 januari 2028 weegt elk uur met een factor van 0,10
            tot 1,00, afhankelijk van maand, uur en werkdag of niet-werkdag (weekend en officiële feestdagen). Je kW-max wordt de
            hoogste gewogen kwartierpiek van de maand en de kWh worden per uur gewogen. Het gecontracteerd vermogen en het
            vastrecht veranderen niet, en de verdeling van de kosten over de tariefonderdelen blijft gelijk.
          </p>
          <p>
            De bedragen voor 2028 zijn nog niet bekend. We gaan uit van de tarieven van {u.basisjaar} en rekenen met de
            prijsstijging per gewogen eenheid die de ACM zelf heeft ingeschat: een kWmax-gewogen-tarief dat 20% tot 40% hoger
            ligt dan het huidige kWmax-tarief, en een hoogste kWh-tarief (factor 1,00) dat 45% tot 75% hoger ligt dan het huidige
            kWh-tarief. Gunstig, midden en ongunstig zijn de onderkant, het midden en de bovenkant van die bandbreedtes. De ACM
            baseert zich op de netvlakken TS en MS; voor de andere categorieën gebruiken we dezelfde bandbreedte.
          </p>
          {u.laagspanning && (
            <p>
              Laagspanning: de ACM geeft hiervoor geen prognose, omdat het normaal- en laagtarief per kWh opgaan in één
              tijdsafhankelijk tarief. We rekenen kostenneutraal vanuit het gemiddelde kWh-tarief bij een vlak profiel. Dit is een
              grove indicatie.
            </p>
          )}
          <p>
            Niet meegenomen: de nieuwe tarieven voor teruglevering, de algemene tariefstijging in 2028 en de uitzondering voor een
            netbeheerder bij wie het grootste deel van het verbruik in de goedkope uren valt (dan vervalt de weging). Het besluit
            is nog niet definitief.
          </p>
        </div>
      </details>
    </div>
  );
}
