"use client";

import { useEffect, useMemo, useState } from "react";
import type { Punt } from "@/lib/meetdata/ophalen";
import { MeetGrafiek } from "./portaal/meet-grafiek";
import { Legenda, LijnGrafiek, StaafGrafiek } from "./portaal/grafieken";

type Demo = {
  start: string;
  afname: number[];
  terug: number[];
  profielJaar: (number | null)[];
  profielFeb: (number | null)[];
  profielWeek: (number | null)[];
  kwMax: number[];
  kwMaxMoment: string[];
};

const TABS = [
  { id: "week", label: "Verbruik per week" },
  { id: "profiel", label: "Weekprofiel" },
  { id: "kwmax", label: "kW-max per maand" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const MAANDEN = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
const DAGEN = ["ma", "di", "wo", "do", "vr", "za", "zo"];
const DAGEN_LANG = ["maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "zondag"];
const tijdstip = new Intl.DateTimeFormat("nl-NL", { timeZone: "Europe/Amsterdam", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// De grafieken uit het dataportaal, met vaste voorbeelddata, om op de startpagina mee te spelen.
export function PortaalDemo() {
  const [data, setData] = useState<Demo | null>(null);
  const [fout, setFout] = useState(false);
  const [tab, setTab] = useState<Tab>("week");
  const [interval, kiesInterval] = useState<"kwartier" | "uur">("kwartier");
  const [verborgen, setVerborgen] = useState<string[]>([]);

  useEffect(() => {
    fetch("/demo-portaal.json")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setFout(true));
  }, []);

  const punten = useMemo<Punt[]>(() => {
    if (!data) return [];
    const t0 = Date.parse(data.start);
    const kwartier = data.afname.map((a, i) => {
      const m = new Date(t0 + i * 9e5).toISOString();
      return { moment: m, afname_kwh: a, teruglevering_kwh: data.terug[i], piek_kw: a * 4, piek_moment: m };
    });
    if (interval === "kwartier") return kwartier;
    const uur: Punt[] = [];
    for (let i = 0; i < kwartier.length; i += 4) {
      const blok = kwartier.slice(i, i + 4);
      const piek = blok.reduce((x, y) => (y.piek_kw > x.piek_kw ? y : x));
      uur.push({
        moment: blok[0].moment,
        afname_kwh: blok.reduce((s, p) => s + p.afname_kwh, 0),
        teruglevering_kwh: blok.reduce((s, p) => s + p.teruglevering_kwh, 0),
        piek_kw: piek.piek_kw,
        piek_moment: piek.piek_moment,
      });
    }
    return uur;
  }, [data, interval]);

  const profielen = data
    ? [
        { sleutel: "jaar", naam: "Gemiddelde week van het jaar", kleur: "var(--color-zacht)", stippel: true, waarden: data.profielJaar },
        { sleutel: "feb", naam: "Gemiddelde week februari", kleur: "var(--color-data)", waarden: data.profielFeb },
        { sleutel: "week", naam: "Week 7", kleur: "var(--color-piek)", waarden: data.profielWeek },
      ]
    : [];
  const wissel = (k: string) => setVerborgen((v) => (v.includes(k) ? v.filter((x) => x !== k) : [...v, k]));
  const zichtbaar = profielen.filter((p) => !verborgen.includes(p.sleutel));

  return (
    <section id="demo" aria-labelledby="demo-kop" className="mx-auto w-full max-w-6xl px-5 pt-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="demo-kop" className="text-3xl font-semibold tracking-tight sm:text-4xl">Probeer het dataportaal</h2>
          <p className="mt-4 text-lg leading-relaxed text-zacht">
            Dit zijn de grafieken uit het portaal. Wissel van interval, zet lijnen aan en uit en beweeg over de grafiek
            voor de waarden per kwartier.
          </p>
        </div>
        <p className="rounded-full border border-lijn px-3 py-1 text-xs text-zacht">Voorbeelddata</p>
      </div>

      <div className="mt-8 rounded-2xl border border-lijn bg-vlak p-4 sm:p-6">
        <div role="tablist" aria-label="Grafiek" className="flex flex-wrap gap-1 border-b border-lijn pb-3">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              id={`demo-tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="demo-paneel"
              onClick={() => setTab(t.id)}
              className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                tab === t.id ? "bg-vlak-licht text-tekst" : "text-zacht hover:text-tekst"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div id="demo-paneel" role="tabpanel" aria-labelledby={`demo-tab-${tab}`} className="min-h-[380px] pt-4">
          {fout ? (
            <p className="py-24 text-center text-zacht">De voorbeelddata kon niet worden geladen.</p>
          ) : !data ? (
            <p className="py-24 text-center text-zacht">Grafieken laden…</p>
          ) : tab === "week" ? (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-3">
                  <p className="font-medium">{interval === "kwartier" ? "Vermogen per kwartier" : "Gemiddeld vermogen per uur"}</p>
                  <div role="group" aria-label="Interval" className="flex rounded-lg border border-lijn bg-nacht p-0.5">
                    {(["kwartier", "uur"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        aria-pressed={interval === r}
                        onClick={() => kiesInterval(r)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium ${interval === r ? "bg-vlak-licht text-tekst" : "text-zacht hover:text-tekst"}`}
                      >
                        {r === "kwartier" ? "15 min" : "Uur"}
                      </button>
                    ))}
                  </div>
                </div>
                <Legenda items={[{ naam: "Afname", kleur: "var(--color-data)" }, { naam: "Teruglevering", kleur: "var(--color-terug)" }]} />
              </div>
              <MeetGrafiek punten={punten} periode="week" resolutie={interval} />
            </>
          ) : tab === "profiel" ? (
            <>
              <Legenda
                items={profielen.map((p) => ({
                  naam: p.naam,
                  kleur: p.kleur,
                  stippel: p.stippel,
                  uit: verborgen.includes(p.sleutel),
                  onClick: () => wissel(p.sleutel),
                }))}
              />
              <div className="mt-3">
                {zichtbaar.length ? (
                  <LijnGrafiek
                    eenheid="kW"
                    hoogte={300}
                    labels={DAGEN.map((d, i) => ({ i: i * 96 + 48, tekst: d }))}
                    scheidingen={[1, 2, 3, 4, 5, 6].map((d) => d * 96)}
                    titelVoor={(i) =>
                      `${DAGEN_LANG[Math.floor(i / 96)] ?? ""} ${String(Math.floor((i % 96) / 4)).padStart(2, "0")}:${String((i % 4) * 15).padStart(2, "0")}`
                    }
                    reeksen={zichtbaar.map((p) => ({ naam: p.naam, kleur: p.kleur, stippel: p.stippel, waarden: p.waarden }))}
                  />
                ) : (
                  <p className="py-24 text-center text-zacht">Alle lijnen staan uit. Klik in de legenda om er een aan te zetten.</p>
                )}
              </div>
            </>
          ) : (
            <>
              <p className="mb-3 text-sm text-zacht">De hoogste kwartierpiek per maand. De hoogste maand is gemarkeerd.</p>
              <StaafGrafiek
                categorieen={MAANDEN}
                eenheid="kW"
                hoogte={300}
                markeerMax
                reeksen={[
                  {
                    naam: "kW-max",
                    kleur: "var(--color-data)",
                    waarden: data.kwMax,
                    extra: data.kwMaxMoment.map((m) => (m ? `op ${tijdstip.format(new Date(m))}` : null)),
                  },
                ]}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
