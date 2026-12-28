"use client";

import { useEffect, useMemo, useState } from "react";
import type { Punt } from "@/lib/meetdata/ophalen";
import { formaat, plusDagen } from "@/lib/meetdata/periode";
import type { PortaalAansluiting } from "./dashboard";
import { Legenda, LijnGrafiek, StaafGrafiek, type Reeks } from "./grafieken";

const JAARKLEUREN = ["var(--color-data)", "var(--color-zacht)", "var(--color-terug)", "#8e5cc0", "#c8566b"];
const MAANDEN = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
const MAANDEN_LANG = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
const DAGEN = ["ma", "di", "wo", "do", "vr", "za", "zo"];
const DAGEN_LANG = ["maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "zondag"];
const getal1 = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });

type JaarData = { punten: Punt[] };
type Profiel = { afname: (number | null)[]; terug: (number | null)[] };

function useJson<T>(url: string | null) {
  const [staat, setStaat] = useState<{ url: string; data: T | null; fout: string | null } | null>(null);
  useEffect(() => {
    if (!url) return;
    const ac = new AbortController();
    fetch(url, { signal: ac.signal })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.fout ?? "Ophalen mislukt.");
        setStaat({ url, data: j as T, fout: null });
      })
      .catch((e) => {
        if (e.name !== "AbortError") setStaat({ url, data: null, fout: e.message });
      });
    return () => ac.abort();
  }, [url]);
  const actueel = staat && staat.url === url ? staat : null;
  return { data: actueel?.data ?? null, fout: actueel?.fout ?? null, laden: !!url && !actueel };
}

/** Maandagen van weken die in het jaar beginnen. */
function weken(jaar: number) {
  const uit: { start: string; nr: number }[] = [];
  const d = new Date(Date.UTC(jaar, 0, 1));
  while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() + 1);
  while (d.getUTCFullYear() === jaar) {
    // ISO-weeknummer
    const t = new Date(d);
    t.setUTCDate(t.getUTCDate() + 3);
    const jan4 = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
    const nr = 1 + Math.round(((t.getTime() - jan4.getTime()) / 864e5 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
    uit.push({ start: d.toISOString().slice(0, 10), nr });
    d.setUTCDate(d.getUTCDate() + 7);
  }
  return uit;
}

function Paneel({ titel, tekst, rechts, children }: { titel: string; tekst?: string; rechts?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-lijn bg-vlak p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{titel}</h3>
          {tekst && <p className="mt-0.5 text-sm text-zacht">{tekst}</p>}
        </div>
        {rechts}
      </div>
      {children}
    </section>
  );
}

function Status({ laden, fout, leeg }: { laden: boolean; fout: string | null; leeg?: boolean }) {
  if (fout) return <p role="alert" className="py-12 text-center text-fout">{fout}</p>;
  if (laden) return <p className="py-12 text-center text-zacht">Laden…</p>;
  if (leeg) return <p className="py-12 text-center text-zacht">Geen meetdata in deze periode.</p>;
  return null;
}

const keuze = "rounded-md border border-lijn bg-nacht px-2.5 py-1.5 text-sm text-tekst focus:border-accent-tekst focus:outline-none";

export function Analyse({ aansluiting, bron = "/api/meetdata" }: { aansluiting: PortaalAansluiting; bron?: string }) {
  const id = aansluiting.id;
  const laatste = aansluiting.laatsteDatum ?? new Date().toISOString().slice(0, 10);
  const eerste = aansluiting.eersteDatum ?? laatste;
  const beschikbaar = useMemo(() => {
    const r: number[] = [];
    for (let j = Number(laatste.slice(0, 4)); j >= Number(eerste.slice(0, 4)); j--) r.push(j);
    return r;
  }, [eerste, laatste]);

  const [jaar, setJaar] = useState(beschikbaar[0]);
  const [maand, setMaand] = useState(Number(laatste.slice(5, 7)) - 1);
  const [week, setWeek] = useState<string | null>(null);
  const [verborgen, setVerborgen] = useState<string[]>([]);
  const wekenLijst = useMemo(() => weken(jaar), [jaar]);
  // Weken waarvan de maandag in de gekozen maand valt (4 of 5)
  const wekenInMaand = wekenLijst.filter((w) => Number(w.start.slice(5, 7)) - 1 === maand);
  const [vergelijk, setVergelijk] = useState<number[]>(() => beschikbaar.slice(0, 3));

  // Weekprofiel: jaargemiddelde, gemiddelde van de gekozen maand en eventueel één week
  const mm = (m: number) => String(m + 1).padStart(2, "0");
  const maandVan = `${jaar}-${mm(maand)}-01`;
  const maandTot = maand === 11 ? `${jaar + 1}-01-01` : `${jaar}-${mm(maand + 1)}-01`;
  const gekozenWeek = wekenInMaand.find((w) => w.start === week) ?? null;
  const basis = useJson<Profiel>(`${bron}/weekprofiel?aansluiting=${id}&van=${jaar}-01-01&tot=${jaar + 1}-01-01`);
  const maandProfiel = useJson<Profiel>(`${bron}/weekprofiel?aansluiting=${id}&van=${maandVan}&tot=${maandTot}`);
  const weekProfiel = useJson<Profiel>(
    gekozenWeek ? `${bron}/weekprofiel?aansluiting=${id}&van=${gekozenWeek.start}&tot=${plusDagen(gekozenWeek.start, 7)}` : null,
  );
  const maandMetData = (m: number) => `${jaar}-${mm(m)}-01` <= laatste && `${jaar}-${mm(m)}-31` >= eerste;
  const profielReeksen = [
    { sleutel: "jaar", naam: `Gemiddelde week ${jaar}`, kleur: "var(--color-zacht)", stippel: true, data: basis.data },
    { sleutel: "maand", naam: `Gemiddelde week ${MAANDEN_LANG[maand]}`, kleur: "var(--color-data)", data: maandProfiel.data },
    ...(gekozenWeek
      ? [{ sleutel: "week", naam: `Week ${gekozenWeek.nr}`, kleur: "var(--color-piek)", data: weekProfiel.data }]
      : []),
  ];
  const profielLaden = basis.laden || maandProfiel.laden || weekProfiel.laden;
  const profielFout = basis.fout ?? maandProfiel.fout ?? weekProfiel.fout;
  const zichtbaar = profielReeksen.filter((r) => !verborgen.includes(r.sleutel) && r.data);
  const wissel = (k: string) => setVerborgen((v) => (v.includes(k) ? v.filter((x) => x !== k) : [...v, k]));

  // Jaarcijfers per maand (voor kW-max en vergelijking)
  const jaarUrls = useMemo(
    () => Array.from(new Set([jaar, ...vergelijk])).sort(),
    [jaar, vergelijk],
  );
  const jaarStaat = useJaarData(bron, id, jaarUrls);
  const perJaar = jaarUrls.map((j) => ({ jaar: j, ...jaarStaat(j) }));
  const gekozenJaar = perJaar.find((p) => p.jaar === jaar);

  const jaren = useJson<{ jaren: { jaar: number; afname_kwh: number; teruglevering_kwh: number; piek_kw: number }[] }>(
    `${bron}/jaren?aansluiting=${id}`,
  );

  const perMaand = (punten: Punt[] | undefined, veld: "afname_kwh" | "piek_kw") => {
    const w: (number | null)[] = Array(12).fill(null);
    const ex: (string | null)[] = Array(12).fill(null);
    for (const p of punten ?? []) {
      const m = Number(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam", month: "2-digit" }).format(new Date(p.moment))) - 1;
      w[m] = veld === "afname_kwh" ? p.afname_kwh : p.piek_kw;
      if (veld === "piek_kw") ex[m] = `op ${formaat.datumTijd.format(new Date(p.piek_moment))}`;
    }
    return { w, ex };
  };

  const kwMax = perMaand(gekozenJaar?.data?.punten, "piek_kw");
  const labels = DAGEN.map((d, i) => ({ i: i * 96 + 48, tekst: d }));
  const scheidingen = [1, 2, 3, 4, 5, 6].map((d) => d * 96);
  const titelVoor = (i: number) => {
    const dag = DAGEN_LANG[Math.floor(i / 96)] ?? "";
    const k = i % 96;
    return `${dag} ${String(Math.floor(k / 4)).padStart(2, "0")}:${String((k % 4) * 15).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-lijn pt-8">
        <div>
          <h2 className="text-xl font-semibold">Analyse</h2>
          <p className="mt-1 text-sm text-zacht">Profielen, pieken en jaren met elkaar vergelijken.</p>
        </div>
        <label className="flex items-center gap-2 text-sm text-zacht">
          Jaar
          <select value={jaar} onChange={(e) => setJaar(Number(e.target.value))} className={keuze}>
            {beschikbaar.map((j) => (
              <option key={j} value={j}>{j}</option>
            ))}
          </select>
        </label>
      </div>

      {/* 1. Weekprofiel */}
      <Paneel
        titel="Gemiddeld weekprofiel"
        tekst={`Gemiddeld vermogen per kwartier van de week. Kies een maand en eventueel een week; klik in de legenda om lijnen aan of uit te zetten.`}
      >
        <div className="space-y-2">
          <div role="group" aria-label="Maand" className="flex flex-wrap gap-1">
            {MAANDEN.map((m, i) => {
              const actief = maand === i;
              const leeg = !maandMetData(i);
              return (
                <button
                  key={m}
                  type="button"
                  aria-pressed={actief}
                  aria-label={MAANDEN_LANG[i]}
                  disabled={leeg}
                  onClick={() => {
                    setMaand(i);
                    setWeek(null);
                  }}
                  className={`min-w-11 rounded-md px-2 py-1 text-xs font-medium capitalize transition-colors ${
                    actief ? "bg-data text-white" : "border border-lijn text-zacht hover:border-tekst/40 hover:text-tekst"
                  } disabled:cursor-not-allowed disabled:opacity-35`}
                >
                  {m}
                </button>
              );
            })}
          </div>
          <div role="group" aria-label={`Weken in ${MAANDEN_LANG[maand]}`} className="flex flex-wrap items-center gap-1">
            <span className="mr-1 text-xs text-zacht">Week:</span>
            {wekenInMaand.map((w) => {
              const actief = week === w.start;
              const eind = plusDagen(w.start, 6);
              const leeg = w.start > laatste || eind < eerste;
              return (
                <button
                  key={w.start}
                  type="button"
                  aria-pressed={actief}
                  disabled={leeg}
                  onClick={() => {
                    setWeek(actief ? null : w.start);
                    if (!actief) setVerborgen((v) => v.filter((x) => x !== "week"));
                  }}
                  title={`${formaat.dagMaand.format(new Date(`${w.start}T12:00:00Z`))} – ${formaat.dagMaand.format(new Date(`${eind}T12:00:00Z`))}`}
                  className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                    actief ? "bg-accent text-inkt" : "border border-lijn text-zacht hover:border-tekst/40 hover:text-tekst"
                  } disabled:cursor-not-allowed disabled:opacity-35`}
                >
                  Wk {w.nr}
                  <span className={`ml-1 font-normal ${actief ? "text-inkt/80" : "text-zacht/70"}`}>
                    {Number(w.start.slice(8, 10))}/{Number(w.start.slice(5, 7))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4">
          <Legenda
            items={profielReeksen.map((r) => ({
              naam: r.naam,
              kleur: r.kleur,
              stippel: r.stippel,
              uit: verborgen.includes(r.sleutel),
              onClick: () => wissel(r.sleutel),
            }))}
          />
        </div>
        <div className="mt-2">
          {profielFout ? (
            <Status laden={false} fout={profielFout} />
          ) : basis.data && maandProfiel.data ? (
            zichtbaar.length ? (
              <div className={profielLaden ? "opacity-60 transition-opacity" : ""}>
                <LijnGrafiek
                  eenheid="kW"
                  labels={labels}
                  scheidingen={scheidingen}
                  titelVoor={titelVoor}
                  reeksen={zichtbaar.map((r) => ({ naam: r.naam, kleur: r.kleur, stippel: r.stippel, waarden: r.data!.afname }))}
                />
              </div>
            ) : (
              <p className="py-16 text-center text-zacht">Alle lijnen staan uit. Klik in de legenda om er een aan te zetten.</p>
            )
          ) : (
            <Status laden fout={null} />
          )}
        </div>
      </Paneel>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* 2. kW-max per maand */}
        <Paneel titel="Hoogste kwartierpiek per maand" tekst={`kW-max per maand in ${jaar}. De hoogste maand is gemarkeerd.`}>
          {gekozenJaar?.data ? (
            <StaafGrafiek
              categorieen={MAANDEN}
              eenheid="kW"
              markeerMax
              reeksen={[{ naam: "kW-max", kleur: "var(--color-data)", waarden: kwMax.w, extra: kwMax.ex }]}
            />
          ) : (
            <Status laden={!!gekozenJaar?.laden} fout={gekozenJaar?.fout ?? null} />
          )}
        </Paneel>

        {/* 3. Verbruik per jaar */}
        <Paneel titel="Verbruik per jaar" tekst="Totale afname en teruglevering per kalenderjaar.">
          {jaren.data ? (
            <>
              <StaafGrafiek
                categorieen={jaren.data.jaren.map((j) => String(j.jaar))}
                eenheid="MWh"
                reeksen={[
                  { naam: "Afname", kleur: "var(--color-data)", waarden: jaren.data.jaren.map((j) => j.afname_kwh / 1000) },
                  { naam: "Teruglevering", kleur: "var(--color-terug)", waarden: jaren.data.jaren.map((j) => j.teruglevering_kwh / 1000) },
                ]}
              />
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <Legenda items={[{ naam: "Afname", kleur: "var(--color-data)" }, { naam: "Teruglevering", kleur: "var(--color-terug)" }]} />
                {jaren.data.jaren.length < 2 && (
                  <p className="text-xs text-zacht">Meer jaren verschijnen hier zodra er meer meetdata is.</p>
                )}
              </div>
            </>
          ) : (
            <Status laden={jaren.laden} fout={jaren.fout} />
          )}
        </Paneel>
      </div>

      {/* 4. Maandverbruik vergelijken */}
      <Paneel
        titel="Maandverbruik vergelijken"
        tekst="Afname per maand. Kies welke jaren je naast elkaar wilt zien."
        rechts={
          <div role="group" aria-label="Jaren" className="flex flex-wrap gap-2">
            {beschikbaar.map((j, i) => {
              const aan = vergelijk.includes(j);
              return (
                <button
                  key={j}
                  type="button"
                  aria-pressed={aan}
                  onClick={() =>
                    setVergelijk((v) => (aan ? (v.length > 1 ? v.filter((x) => x !== j) : v) : [...v, j].sort((a, b) => b - a)))
                  }
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm ${aan ? "border-tekst/40 text-tekst" : "border-lijn text-zacht"}`}
                >
                  <span className="h-2 w-2 rounded-full" style={{ background: JAARKLEUREN[i % JAARKLEUREN.length], opacity: aan ? 1 : 0.4 }} />
                  {j}
                </button>
              );
            })}
          </div>
        }
      >
        {perJaar.every((p) => p.data) ? (
          <>
            <StaafGrafiek
              categorieen={MAANDEN}
              eenheid="MWh"
              reeksen={beschikbaar
                .map((j, i) => ({ j, kleur: JAARKLEUREN[i % JAARKLEUREN.length] }))
                .filter(({ j }) => vergelijk.includes(j))
                .sort((a, b) => a.j - b.j)
                .map(({ j, kleur }): Reeks => ({
                  naam: String(j),
                  kleur,
                  waarden: perMaand(perJaar.find((p) => p.jaar === j)?.data?.punten, "afname_kwh").w.map((v) => (v == null ? null : v / 1000)),
                }))}
            />
            <p className="mt-1 text-xs text-zacht">
              {beschikbaar.length < 2
                ? "Er is nu één jaar meetdata. Zodra er meer jaren zijn, vergelijk je ze hier maand voor maand."
                : `Totaal ${vergelijk
                    .map((j) => {
                      const s = (perJaar.find((p) => p.jaar === j)?.data?.punten ?? []).reduce((a, b) => a + b.afname_kwh, 0);
                      return `${j}: ${getal1.format(s / 1000)} MWh`;
                    })
                    .join(" · ")}`}
            </p>
          </>
        ) : (
          <Status laden={perJaar.some((p) => p.laden)} fout={perJaar.find((p) => p.fout)?.fout ?? null} />
        )}
      </Paneel>
    </div>
  );
}

// Jaarcijfers per maand voor meerdere jaren tegelijk, met een eenvoudige cache.
const cache = new Map<string, Promise<JaarData>>();
function haal(url: string) {
  let p = cache.get(url);
  if (!p) {
    p = fetch(url).then(async (r) => {
      const j = await r.json();
      if (!r.ok) throw new Error(j.fout ?? "Ophalen mislukt.");
      return j as JaarData;
    });
    cache.set(url, p);
    p.catch(() => cache.delete(url));
  }
  return p;
}

function useJaarData(bron: string, id: string, jaren: number[]) {
  const [staat, setStaat] = useState<Record<string, { data: JaarData | null; fout: string | null }>>({});
  const url = (j: number) => `${bron}?aansluiting=${id}&periode=jaar&datum=${j}-01-01`;
  const sleutel = jaren.map(url).join("|");
  useEffect(() => {
    let actief = true;
    for (const u of sleutel.split("|")) {
      haal(u)
        .then((d) => actief && setStaat((s) => ({ ...s, [u]: { data: d, fout: null } })))
        .catch((e) => actief && setStaat((s) => ({ ...s, [u]: { data: null, fout: e.message } })));
    }
    return () => {
      actief = false;
    };
  }, [sleutel]);
  return (j: number) => {
    const s = staat[url(j)];
    return { data: s?.data ?? null, fout: s?.fout ?? null, laden: !s };
  };
}
