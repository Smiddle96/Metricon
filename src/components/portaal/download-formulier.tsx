"use client";

import { useMemo, useState } from "react";
import { aansluitingNaam } from "@/lib/meetdata/naam";
import { formaat, plusDagen, RESOLUTIE_LABEL, RESOLUTIES, type Resolutie } from "@/lib/meetdata/periode";
import type { PortaalAansluiting } from "./dashboard";

const PER_DAG: Record<Resolutie, number> = { kwartier: 96, uur: 24, dag: 1, maand: 1 / 28 };
const MAX_REGELS = 600_000;
const getal = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });
const lang = (d: string) => formaat.datum.format(new Date(`${d}T12:00:00Z`));
const veld = "rounded-md border border-lijn bg-nacht px-3 py-2 text-sm text-tekst focus:border-accent focus:outline-none [color-scheme:dark]";

function Stap({ nr, titel, children }: { nr: number; titel: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-lijn bg-linear-to-b from-vlak-licht/70 to-vlak p-5 sm:p-6">
      <h2 className="flex items-center gap-3 font-semibold">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-vlak-licht text-xs text-zacht">{nr}</span>
        {titel}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function DownloadFormulier({ aansluitingen }: { aansluitingen: PortaalAansluiting[] }) {
  const laatste = aansluitingen.map((a) => a.laatsteDatum).filter((d): d is string => !!d).sort().at(-1) ?? new Date().toISOString().slice(0, 10);
  const eerste = aansluitingen.map((a) => a.eersteDatum).filter((d): d is string => !!d).sort()[0] ?? laatste;

  const presets = useMemo(() => {
    const j = Number(laatste.slice(0, 4));
    const m = Number(laatste.slice(5, 7));
    const maandStart = (jj: number, mm: number) => `${jj}-${String(mm).padStart(2, "0")}-01`;
    const vorigeM = m === 1 ? [j - 1, 12] : [j, m - 1];
    return [
      { label: "Laatste 7 dagen", van: plusDagen(laatste, -6), tm: laatste },
      { label: "Laatste maand", van: maandStart(j, m), tm: laatste },
      { label: "Vorige maand", van: maandStart(vorigeM[0], vorigeM[1]), tm: plusDagen(maandStart(j, m), -1) },
      { label: `Jaar ${j}`, van: `${j}-01-01`, tm: laatste < `${j}-12-31` ? laatste : `${j}-12-31` },
      { label: "Alles", van: eerste, tm: laatste },
    ].filter((p) => p.van <= p.tm && p.tm >= eerste);
  }, [eerste, laatste]);

  const [gekozen, setGekozen] = useState<string[]>(aansluitingen.map((a) => a.id));
  const [van, setVan] = useState(presets[1]?.van ?? eerste);
  const [tm, setTm] = useState(presets[1]?.tm ?? laatste);
  const [interval, kiesInterval] = useState<Resolutie>("kwartier");

  const dagen = van && tm && tm >= van ? (Date.parse(tm) - Date.parse(van)) / 864e5 + 1 : 0;
  const regels = Math.ceil(dagen * PER_DAG[interval]) * gekozen.length;
  const fout = !gekozen.length
    ? "Kies minimaal één aansluiting."
    : !dagen
      ? "De einddatum ligt vóór de begindatum."
      : regels > MAX_REGELS
        ? "Deze download is te groot. Kies een kortere periode, een groter interval of minder aansluitingen."
        : null;

  const alles = gekozen.length === aansluitingen.length;
  const href = `/api/meetdata/export?aansluitingen=${gekozen.join(",")}&van=${van}&tm=${tm}&interval=${interval}`;

  return (
    <div className="space-y-5">
      <Stap nr={1} titel="Aansluitingen">
        <div className="mb-3 flex items-center justify-between gap-3 text-sm">
          <p className="text-zacht">
            {gekozen.length} van {aansluitingen.length} gekozen
          </p>
          <button
            type="button"
            onClick={() => setGekozen(alles ? [] : aansluitingen.map((a) => a.id))}
            className="text-accent hover:underline"
          >
            {alles ? "Niets selecteren" : "Alles selecteren"}
          </button>
        </div>
        <ul className="divide-y divide-lijn rounded-lg border border-lijn">
          {aansluitingen.map((a) => {
            const aan = gekozen.includes(a.id);
            return (
              <li key={a.id}>
                <label className="flex cursor-pointer items-start gap-3 px-4 py-3 hover:bg-vlak-licht/50">
                  <input
                    type="checkbox"
                    checked={aan}
                    onChange={() => setGekozen((g) => (aan ? g.filter((x) => x !== a.id) : [...g, a.id]))}
                    className="mt-1 h-4 w-4 accent-[#f2b544]"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm text-tekst">{aansluitingNaam(a)}</span>
                    <span className="block text-xs text-zacht">
                      {a.eersteDatum && a.laatsteDatum
                        ? `Meetdata van ${lang(a.eersteDatum)} t/m ${lang(a.laatsteDatum)}`
                        : "Nog geen meetdata"}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </Stap>

      <Stap nr={2} titel="Periode">
        <div className="flex flex-wrap gap-2">
          {presets.map((p) => {
            const actief = p.van === van && p.tm === tm;
            return (
              <button
                key={p.label}
                type="button"
                aria-pressed={actief}
                onClick={() => {
                  setVan(p.van);
                  setTm(p.tm);
                }}
                className={`rounded-full border px-3 py-1 text-sm ${actief ? "border-accent bg-accent-zacht text-accent" : "border-lijn text-zacht hover:text-tekst"}`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap items-end gap-4">
          <label className="text-sm text-zacht">
            Van
            <input type="date" value={van} min={eerste} max={laatste} onChange={(e) => setVan(e.target.value)} className={`mt-1 block ${veld}`} />
          </label>
          <label className="text-sm text-zacht">
            Tot en met
            <input type="date" value={tm} min={eerste} max={laatste} onChange={(e) => setTm(e.target.value)} className={`mt-1 block ${veld}`} />
          </label>
          {dagen > 0 && <p className="pb-2 text-sm text-zacht">{getal.format(dagen)} {dagen === 1 ? "dag" : "dagen"}</p>}
        </div>
      </Stap>

      <Stap nr={3} titel="Interval">
        <div role="radiogroup" aria-label="Interval" className="flex flex-wrap gap-2">
          {RESOLUTIES.map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={interval === r}
              onClick={() => kiesInterval(r)}
              className={`rounded-md border px-4 py-2 text-sm ${interval === r ? "border-accent bg-accent-zacht text-accent" : "border-lijn text-zacht hover:text-tekst"}`}
            >
              {RESOLUTIE_LABEL[r]}
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-zacht">
          {interval === "kwartier"
            ? "Kwartierwaarden zoals gemeten, in kWh per kwartier."
            : `Opgeteld per ${interval}, met de hoogste kwartierpiek (kW) per ${interval} erbij.`}
        </p>
      </Stap>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-lijn bg-diep p-5 sm:p-6">
        <div className="text-sm">
          {fout ? (
            <p role="alert" className="text-fout">{fout}</p>
          ) : (
            <>
              <p className="font-medium text-tekst">
                {gekozen.length === 1 ? "1 aansluiting" : `${gekozen.length} aansluitingen`}, {lang(van)} t/m {lang(tm)}, per {RESOLUTIE_LABEL[interval].toLowerCase()}
              </p>
              <p className="text-zacht">
                Ongeveer {getal.format(regels)} regels · CSV met puntkomma en decimale komma
              </p>
            </>
          )}
        </div>
        {fout ? (
          <span aria-disabled="true" className="cursor-not-allowed rounded-md bg-accent/40 px-5 py-2.5 font-medium text-nacht">
            Downloaden
          </span>
        ) : (
          <a href={href} className="rounded-md bg-accent px-5 py-2.5 font-medium text-nacht hover:bg-accent-licht">
            Downloaden
          </a>
        )}
      </div>
    </div>
  );
}
