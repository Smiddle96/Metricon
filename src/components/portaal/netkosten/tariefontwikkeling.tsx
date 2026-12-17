"use client";

import { useMemo, useState } from "react";
import { BRONNEN, GRENZEN, NAMEN, TARIEVEN } from "@/lib/netkosten/tarieven-data";
import { TARIEFJAREN } from "@/lib/netkosten/rekenen";
import { COMPONENT_LABEL, NETVLAK_LABEL, type Component, type NetbeheerderCode, type Netvlak } from "@/lib/netkosten/typen";
import { Legenda, LijnGrafiek, type Reeks } from "../grafieken";
import { KLEUR } from "./kleuren";

const NETVLAKKEN: Netvlak[] = ["LS", "MSLS", "MS", "MST", "HSMS", "TS"];
const COMPONENTEN: Component[] = ["kwMax", "kwContract", "kwhNormaal", "kwhLaag", "vastrecht"];
const VOLGORDE: NetbeheerderCode[] = ["liander", "enexis", "stedin", "westland", "coteq", "rendo", "enduris"];

const knop = (actief: boolean) =>
  `rounded-md px-3 py-1.5 text-sm transition-colors ${actief ? "bg-accent text-nacht" : "bg-vlak-licht text-zacht hover:text-tekst"}`;

function opmaakVoor(c: Component) {
  const decimalen = c === "kwhNormaal" || c === "kwhLaag" ? 4 : 2;
  const f = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: c === "vastrecht" ? 0 : 2, maximumFractionDigits: decimalen });
  return (v: number) => f.format(v);
}

export function Tariefontwikkeling() {
  const [netvlak, setNetvlak] = useState<Netvlak>("MS");
  const [component, setComponent] = useState<Component>("kwMax");
  const [index, setIndex] = useState(false);
  const [uit, setUit] = useState<NetbeheerderCode[]>([]);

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
    const lijst: (Reeks & { code: NetbeheerderCode; ruw: (number | null)[] })[] = [];
    for (const nb of VOLGORDE) {
      const ruw = TARIEFJAREN.map((j) => TARIEVEN[nb]?.[j]?.[netvlak]?.[comp] ?? null);
      if (ruw.every((v) => v == null)) continue;
      const basis = ruw.find((v) => v != null && v > 0) ?? null;
      const waarden = index ? ruw.map((v) => (v == null || !basis ? null : (v / basis) * 100)) : ruw;
      lijst.push({ code: nb, naam: NAMEN[nb], kleur: KLEUR[nb], stippel: nb === "enduris", waarden, ruw });
    }
    return lijst;
  }, [netvlak, comp, index]);

  const zichtbaar = reeksen.filter((r) => !uit.includes(r.code));
  const opmaak = index ? (v: number) => new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 }).format(v) : opmaakVoor(comp);
  const eenheid = index ? "(eerste jaar = 100)" : COMPONENT_LABEL[comp].eenheid;
  const maxWaarde = Math.max(0, ...zichtbaar.flatMap((r) => r.waarden.map((v) => v ?? 0)));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Tariefcategorie">
        {NETVLAKKEN.map((nv) => (
          <button key={nv} type="button" aria-pressed={nv === netvlak} onClick={() => setNetvlak(nv)} className={knop(nv === netvlak)}>
            {NETVLAK_LABEL[nv]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Tariefonderdeel">
          {beschikbaar.map((c) => (
            <button key={c} type="button" aria-pressed={c === comp} onClick={() => setComponent(c)} className={knop(c === comp)}>
              {COMPONENT_LABEL[c].naam}
            </button>
          ))}
        </div>
        <div className="flex gap-2" role="group" aria-label="Weergave">
          <button type="button" aria-pressed={!index} onClick={() => setIndex(false)} className={knop(!index)}>Tarief</button>
          <button type="button" aria-pressed={index} onClick={() => setIndex(true)} className={knop(index)}>Index</button>
        </div>
      </div>

      {reeksen.length ? (
        <>
          <LijnGrafiek
            reeksen={zichtbaar}
            eenheid={eenheid}
            labels={TARIEFJAREN.map((j, i) => ({ i, tekst: String(j) }))}
            titelVoor={(i) => `${COMPONENT_LABEL[comp].naam} ${TARIEFJAREN[i]}`}
            opmaak={opmaak}
            minTop={index ? 100 : maxWaarde < 1 ? 0.01 : 1}
          />
          <Legenda
            items={reeksen.map((r) => ({
              naam: r.naam,
              kleur: r.kleur,
              stippel: r.stippel,
              uit: uit.includes(r.code),
              onClick: () => setUit((u) => (u.includes(r.code) ? u.filter((x) => x !== r.code) : [...u, r.code])),
            }))}
          />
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
                    <a href={url} className="text-accent hover:underline" rel="noopener noreferrer" target="_blank">{j}</a>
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
