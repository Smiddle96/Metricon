"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Punt } from "@/lib/meetdata/ophalen";
import {
  formaat,
  grenzen,
  INTERVALLEN,
  periodeLabel,
  PERIODES,
  plusDagen,
  RESOLUTIE,
  RESOLUTIE_LABEL,
  verschuif,
  type Periode,
  type Resolutie,
} from "@/lib/meetdata/periode";
import { MeetGrafiek } from "./meet-grafiek";

export type PortaalAansluiting = {
  id: string;
  ean: string;
  naam?: string | null;
  kenmerk?: string | null;
  metertype: string;
  adres: string | null;
  laatsteDatum: string | null;
  eersteDatum?: string | null;
};

type Antwoord = { punten: Punt[]; resolutie: Resolutie; periode: Periode; van: string; tot: string };

const getal0 = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });
const getal1 = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const energie = (kwh: number) => (kwh >= 10000 ? `${getal1.format(kwh / 1000)} MWh` : `${getal0.format(kwh)} kWh`);

export function Dashboard({
  aansluiting: gekozen,
  bron = "/api/meetdata",
}: {
  aansluiting: PortaalAansluiting;
  bron?: string;
}) {
  const id = gekozen.id;
  const [periode, setPeriode] = useState<Periode>("week");
  // Start op de laatste volledige week met data.
  const [datum, setDatum] = useState(
    gekozen?.laatsteDatum ? plusDagen(gekozen.laatsteDatum, -7) : new Date().toISOString().slice(0, 10),
  );
  // Gekozen interval blijft bewaard zolang het bij de periode past.
  const [voorkeur, setVoorkeur] = useState<Resolutie | null>(null);
  const interval: Resolutie = voorkeur && INTERVALLEN[periode].includes(voorkeur) ? voorkeur : RESOLUTIE[periode];
  const [data, setData] = useState<Antwoord | null>(null);
  const [fout, setFout] = useState<{ sleutel: string; tekst: string } | null>(null);
  const [geladen, setGeladen] = useState("");
  const sleutel = `${id}|${periode}|${datum}|${interval}`;
  const laden = geladen !== sleutel;

  useEffect(() => {
    if (!id) return;
    const ac = new AbortController();
    const k = `${id}|${periode}|${datum}|${interval}`;
    fetch(`${bron}?aansluiting=${id}&periode=${periode}&datum=${datum}&interval=${interval}`, { signal: ac.signal })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.fout ?? "Ophalen mislukt.");
        setData(j);
        setFout(null);
        setGeladen(k);
      })
      .catch((e) => {
        if (e.name === "AbortError") return;
        setFout({ sleutel: `${id}|${periode}|${datum}`, tekst: e.message });
        setGeladen(k);
      });
    return () => ac.abort();
  }, [bron, id, periode, datum, interval]);

  const kpi = useMemo(() => {
    const p = data?.punten ?? [];
    if (!p.length || !data) return null;
    const afname = p.reduce((s, x) => s + x.afname_kwh, 0);
    const terug = p.reduce((s, x) => s + x.teruglevering_kwh, 0);
    const piek = p.reduce((a, b) => (b.piek_kw > a.piek_kw ? b : a));
    const uren = (Date.parse(`${data.tot}T00:00:00Z`) - Date.parse(`${data.van}T00:00:00Z`)) / 3.6e6;
    return { afname, terug, piek, gemiddeld: afname / uren };
  }, [data]);

  const { tot } = grenzen(periode, datum);
  const laatste = gekozen?.laatsteDatum;
  const volgendeUit = !!laatste && tot > laatste;

  return (
    <div className="space-y-6">
      {/* bediening */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-xl font-semibold">Verbruik per periode</h2>
        <div className="flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Periode" className="flex rounded-lg border border-lijn bg-vlak p-1">
            {PERIODES.map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={periode === p}
                onClick={() => setPeriode(p)}
                className={`rounded-md px-3 py-1.5 text-sm capitalize transition-colors ${
                  periode === p ? "bg-accent text-inkt" : "text-zacht hover:text-tekst"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setDatum(verschuif(periode, datum, -1))}
              aria-label={`Vorige ${periode}`}
              className="rounded-md border border-lijn px-3 py-1.5 text-zacht hover:text-tekst"
            >
              ‹
            </button>
            <p className="min-w-44 text-center text-sm font-medium" aria-live="polite">
              {periodeLabel(periode, datum)}
            </p>
            <button
              type="button"
              onClick={() => setDatum(verschuif(periode, datum, 1))}
              disabled={volgendeUit}
              aria-label={`Volgende ${periode}`}
              className="rounded-md border border-lijn px-3 py-1.5 text-zacht hover:text-tekst disabled:opacity-40"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {/* kerncijfers */}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Afname", waarde: kpi ? energie(kpi.afname) : "–", kleur: "text-data" },
          { label: "Teruglevering", waarde: kpi ? energie(kpi.terug) : "–", kleur: "text-terug" },
          {
            label: "Piek",
            waarde: kpi ? `${getal1.format(kpi.piek.piek_kw)} kW` : "–",
            extra: kpi ? formaat.datumTijd.format(new Date(kpi.piek.piek_moment)) : "",
            kleur: "text-accent-tekst",
          },
          { label: "Gemiddeld vermogen", waarde: kpi ? `${getal1.format(kpi.gemiddeld)} kW` : "–", kleur: "text-tekst" },
        ].map((k) => (
          <div key={k.label} className="rounded-xl border border-lijn bg-vlak px-4 py-3">
            <dt className="text-sm text-zacht">{k.label}</dt>
            <dd className={`mt-1 text-2xl font-semibold ${k.kleur}`}>{k.waarde}</dd>
            {"extra" in k && k.extra && <dd className="text-xs text-zacht">om {k.extra}</dd>}
          </div>
        ))}
      </dl>

      {/* grafiek */}
      <div className="rounded-xl border border-lijn bg-vlak p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-medium">
              {interval === "kwartier"
                ? "Vermogen per kwartier"
                : interval === "uur"
                  ? "Gemiddeld vermogen per uur"
                  : interval === "dag"
                    ? "Energie per dag"
                    : "Energie per maand"}
            </p>
            <div role="group" aria-label="Interval" className="flex rounded-lg border border-lijn bg-nacht p-0.5">
              {INTERVALLEN[periode].map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={interval === r}
                  onClick={() => setVoorkeur(r)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    interval === r ? "bg-vlak-licht text-tekst" : "text-zacht hover:text-tekst"
                  }`}
                >
                  {RESOLUTIE_LABEL[r]}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4 text-zacht">
            <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-data" />Afname</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-terug" />Teruglevering</span>
            {interval === "kwartier" && (
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-accent" />Piek</span>
            )}
          </div>
        </div>
        <div className={`transition-opacity ${laden ? "opacity-50" : ""}`}>
          {fout && fout.sleutel === sleutel ? (
            <p role="alert" className="py-16 text-center text-fout">{fout.tekst}</p>
          ) : data && data.punten.length ? (
            <MeetGrafiek punten={data.punten} periode={data.periode ?? periode} resolutie={data.resolutie} />
          ) : (
            <p className="py-16 text-center text-zacht">
              {laden ? "Meetdata wordt geladen…" : "Geen meetdata in deze periode. Kies een andere periode."}
            </p>
          )}
        </div>
      </div>

      {/* downloaden */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-lijn bg-vlak p-4 sm:p-5">
        <div>
          <p className="font-medium">Meetdata downloaden</p>
          <p className="text-sm text-zacht">
            Kwartierwaarden als CSV, direct te openen in Excel. Meer aansluitingen, een eigen periode of
            een ander interval kies je op de pagina{" "}
            <Link href="/portaal/downloads" className="text-accent-tekst hover:underline">Downloads</Link>.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={`${bron}/download?aansluiting=${id}&periode=${periode}&datum=${datum}`}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-inkt hover:bg-accent-licht"
          >
            Download {periode === "jaar" ? "dit jaar" : `deze ${periode}`}
          </a>
          {periode !== "jaar" && (
            <a
              href={`${bron}/download?aansluiting=${id}&periode=jaar&datum=${datum}`}
              className="rounded-md border border-tekst/30 px-4 py-2 text-sm font-medium hover:border-tekst"
            >
              Download heel {datum.slice(0, 4)}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
