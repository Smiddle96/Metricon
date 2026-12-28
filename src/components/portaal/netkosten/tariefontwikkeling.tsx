"use client";

import { useMemo, useState } from "react";
import { BRONNEN, GRENZEN, NAMEN, TARIEVEN } from "@/lib/netkosten/tarieven-data";
import { TARIEFJAREN } from "@/lib/netkosten/rekenen";
import { COMPONENT_LABEL, NETVLAK_LABEL, type Component, type NetbeheerderCode, type Netvlak } from "@/lib/netkosten/typen";
import { VerschilStaven } from "./verschil-staven";
import { VergelijkStaven } from "./vergelijk-staven";
import { KLEUR } from "./kleuren";

const NETVLAKKEN: Netvlak[] = ["LS", "MSLS", "MS", "MST", "HSMS", "TS"];
const COMPONENTEN: Component[] = ["kwMax", "kwContract", "kwhNormaal", "kwhLaag", "vastrecht"];
const VOLGORDE: NetbeheerderCode[] = ["liander", "enexis", "stedin", "westland", "coteq", "rendo", "enduris"];

const knop = (actief: boolean) =>
  `rounded-md px-3 py-1.5 text-sm transition-colors ${actief ? "bg-accent text-inkt" : "bg-vlak-licht text-zacht hover:text-tekst"}`;

function opmaakVoor(c: Component) {
  const decimalen = c === "kwhNormaal" || c === "kwhLaag" ? 4 : 2;
  const f = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: c === "vastrecht" ? 0 : 2, maximumFractionDigits: decimalen });
  return (v: number) => f.format(v);
}

export function Tariefontwikkeling() {
  const [netvlak, setNetvlak] = useState<Netvlak>("MS");
  const [component, setComponent] = useState<Component>("kwMax");
  const [gekozen, setGekozen] = useState<NetbeheerderCode[]>(["liander"]);

  // Componenten die in dit netvlak voorkomen.
  const beschikbaar = useMemo(
    () =>
      COMPONENTEN.filter((c) =>
        VOLGORDE.some((nb) => TARIEFJAREN.some((j) => TARIEVEN[nb]?.[j]?.[netvlak]?.[c] != null)),
      ),
    [netvlak],
  );
  const comp = beschikbaar.includes(component) ? component : beschikbaar[0];

  const reeksen = useMemo(() => {
    const lijst: { code: NetbeheerderCode; naam: string; kleur: string; ruw: (number | null)[] }[] = [];
    for (const nb of VOLGORDE) {
      const ruw = TARIEFJAREN.map((j) => TARIEVEN[nb]?.[j]?.[netvlak]?.[comp] ?? null);
      if (ruw.every((v) => v == null)) continue;
      lijst.push({ code: nb, naam: NAMEN[nb], kleur: KLEUR[nb], ruw });
    }
    return lijst;
  }, [netvlak, comp]);

  const nbInNetvlak = VOLGORDE.filter((nb) => TARIEFJAREN.some((j) => TARIEVEN[nb]?.[j]?.[netvlak]));
  const actief = nbInNetvlak.filter((nb) => gekozen.includes(nb));
  const zichtbaar = actief.length ? actief : nbInNetvlak.slice(0, 1);
  const wissel = (nb: NetbeheerderCode) =>
    setGekozen((g) => (g.includes(nb) ? (g.length > 1 ? g.filter((x) => x !== nb) : g) : [...g, nb]));
  // Eén grafiek per tariefonderdeel: kW-max en kW-contract.
  const grafieken = (["kwMax", "kwContract"] as const)
    .filter((c) => beschikbaar.includes(c))
    .map((c) => ({
      c,
      reeksen: zichtbaar.map((nb) => ({ nb, naam: NAMEN[nb], kleur: KLEUR[nb], waarden: TARIEFJAREN.map((j) => TARIEVEN[nb]?.[j]?.[netvlak]?.[c] ?? null) })),
    }))
    .filter((g) => g.reeksen.some((r) => r.waarden.some((v) => v != null)));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Tariefcategorie">
        {NETVLAKKEN.map((nv) => (
          <button key={nv} type="button" aria-pressed={nv === netvlak} onClick={() => setNetvlak(nv)} className={knop(nv === netvlak)}>
            {NETVLAK_LABEL[nv]}
          </button>
        ))}
      </div>
      {reeksen.length ? (
        <>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Netbeheerders vergelijken">
            <span className="mr-1 text-sm text-zacht">Netbeheerders (meerdere mogelijk):</span>
            {nbInNetvlak.map((nb) => (
              <button
                key={nb}
                type="button"
                aria-pressed={zichtbaar.includes(nb)}
                onClick={() => wissel(nb)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm ${
                  zichtbaar.includes(nb) ? "border-tekst/60 text-tekst" : "border-lijn text-zacht hover:text-tekst"
                }`}
              >
                <span className="h-2 w-2 rounded-sm" style={{ background: KLEUR[nb] }} />
                {NAMEN[nb]}
              </button>
            ))}
          </div>
          {grafieken.map(({ c, reeksen: rs }) => (
            <div key={c}>
              <h3 className="text-sm font-medium text-tekst">
                {COMPONENT_LABEL[c].naam} <span className="font-normal text-zacht">({COMPONENT_LABEL[c].eenheid})</span>
              </h3>
              {rs.length === 1 ? (
                <VerschilStaven
                  labels={TARIEFJAREN.map(String)}
                  waarden={rs[0].waarden}
                  kleur={rs[0].kleur}
                  opmaak={(v) => `${opmaakVoor(c)(v)} ${COMPONENT_LABEL[c].eenheid}`}
                  asOpmaak={opmaakVoor(c)}
                  labelOpmaak={opmaakVoor(c)}
                  eenheid={COMPONENT_LABEL[c].eenheid}
                  titel={`${COMPONENT_LABEL[c].naam} ${rs[0].naam} per jaar`}
                  hoogte={230}
                />
              ) : (
                <>
                  <VergelijkStaven
                    labels={TARIEFJAREN.map(String)}
                    reeksen={rs}
                    opmaak={(v) => `${opmaakVoor(c)(v)} ${COMPONENT_LABEL[c].eenheid}`}
                    asOpmaak={opmaakVoor(c)}
                    eenheid={COMPONENT_LABEL[c].eenheid}
                    titel={`${COMPONENT_LABEL[c].naam} per netbeheerder per jaar`}
                    hoogte={250}
                  />
                  <p className="mt-1 text-xs text-zacht">Ga met de muis over een jaar voor de bedragen en de verandering t.o.v. het jaar ervoor.</p>
                </>
              )}
            </div>
          ))}
          {netvlak === "LS" && (
            <p className="text-sm text-zacht">Op laagspanning rekent de netbeheerder geen kW-max, alleen gecontracteerd vermogen en kWh (zie de tabel hieronder).</p>
          )}
          <div className="flex flex-wrap items-center gap-2 border-t border-lijn pt-5" role="group" aria-label="Vergelijk netbeheerders op">
            <span className="mr-1 text-sm text-zacht">Vergelijk alle netbeheerders op:</span>
            {beschikbaar.map((c) => (
              <button key={c} type="button" aria-pressed={c === comp} onClick={() => setComponent(c)} className={knop(c === comp)}>
                {COMPONENT_LABEL[c].naam}
              </button>
            ))}
          </div>
          <div className="-mx-5 overflow-x-auto sm:mx-0">
            <table className="w-full min-w-[720px] text-right text-sm tabular-nums">
              <caption className="sr-only">
                {COMPONENT_LABEL[comp].naam} in {COMPONENT_LABEL[comp].eenheid}, {NETVLAK_LABEL[netvlak]}, per netbeheerder en jaar
              </caption>
              <thead className="border-b border-lijn text-zacht">
                <tr>
                  <th scope="col" className="px-5 py-2 text-left font-medium sm:px-3">{COMPONENT_LABEL[comp].eenheid}</th>
                  {TARIEFJAREN.map((j) => (
                    <th key={j} scope="col" className="px-3 py-2 font-medium">{j}</th>
                  ))}
                  <th scope="col" className="px-3 py-2 font-medium">Verschil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-lijn">
                {reeksen.map((r) => {
                  const eerste = r.ruw.find((v) => v != null && v > 0);
                  const laatste = [...r.ruw].reverse().find((v) => v != null);
                  const verschil = eerste && laatste != null ? (laatste / eerste - 1) * 100 : null;
                  return (
                    <tr key={r.code}>
                      <th scope="row" className="px-5 py-2 text-left font-normal sm:px-3">
                        <span className="mr-2 inline-block h-2 w-2 rounded-sm" style={{ background: r.kleur }} />
                        {r.naam}
                      </th>
                      {r.ruw.map((v, i) => (
                        <td key={i} className="px-3 py-2">{v == null ? "–" : opmaakVoor(comp)(v)}</td>
                      ))}
                      <td className="px-3 py-2">{verschil == null ? "–" : `${verschil >= 0 ? "+" : ""}${Math.round(verschil)}%`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p className="text-zacht">Geen tarieven voor deze combinatie.</p>
      )}

      <div className="space-y-2 text-sm text-zacht">
        <p>
          Maximale transporttarieven zoals de ACM ze per netbeheerder en jaar vaststelt, exclusief btw. Verschil: van het
          eerste tot het laatste jaar met een tarief. Enduris is sinds 2022 onderdeel van Stedin.
        </p>
        <details>
          <summary className="cursor-pointer text-tekst/90 hover:text-tekst">Welke aansluitingen vallen in deze categorie?</summary>
          <ul className="mt-2 space-y-1">
            {VOLGORDE.filter((nb) => GRENZEN[nb]?.grenzen[netvlak]).map((nb) => (
              <li key={nb}>
                <span className="text-tekst/90">{NAMEN[nb]}:</span> {GRENZEN[nb]!.grenzen[netvlak]}
              </li>
            ))}
          </ul>
        </details>
        <details>
          <summary className="cursor-pointer text-tekst/90 hover:text-tekst">Bronnen</summary>
          <ul className="mt-2 space-y-1">
            {VOLGORDE.filter((nb) => BRONNEN[nb]).map((nb) => (
              <li key={nb}>
                <span className="text-tekst/90">{NAMEN[nb]}:</span>{" "}
                {Object.entries(BRONNEN[nb]!).map(([j, url], i) => (
                  <span key={j}>
                    {i > 0 && ", "}
                    <a href={url} className="text-accent-tekst hover:underline" rel="noopener noreferrer" target="_blank">{j}</a>
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  );
}
