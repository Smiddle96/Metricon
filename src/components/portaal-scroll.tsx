"use client";

import { useEffect, useRef, useState } from "react";
import { GECONTRACTEERD, PortaalGrafiek, profiel, tijd } from "./load-chart";

const stappen = [
  {
    titel: "Al je meters, per kwartier",
    tekst: "Hoofdmeters, tussenmeters, brutoproductiemeters en MLOEA's op één plek. Je ziet direct je piek, je basislast en wat je vandaag hebt verbruikt.",
  },
  {
    titel: "Een melding voordat het misgaat",
    tekst: "Nadert een meter de drempel die je zelf instelt, bijvoorbeeld 90% van je transportvermogen? Dan krijg je meteen bericht.",
  },
  {
    titel: "Downloaden in één klik",
    tekst: "Kies je meters en je periode en download de kwartierwaarden als CSV of Excel. Of laat de export automatisch in je mailbox komen.",
  },
];

const data = profiel();
const piekK = data.indexOf(Math.max(...data));
const piek = data[piekK];
const basislast = Math.min(...data);
const mwh = (data.reduce((a, b) => a + b, 0) * 0.25) / 1000;

function Persoon() {
  // Iemand op de rug gezien, achter het scherm. Bewust zonder gezicht.
  return (
    <svg viewBox="0 0 220 230" className="h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id="rand" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* stoelleuning */}
      <rect x="38" y="112" width="144" height="118" rx="26" fill="#2b3750" />
      <rect x="38" y="112" width="144" height="118" rx="26" fill="none" stroke="#3b4966" strokeWidth="2" />
      {/* schouders en romp */}
      <path d="M30 230 C30 168 60 138 110 136 C160 138 190 168 190 230 Z" fill="#3f4e6d" />
      <path d="M30 230 C30 168 60 138 110 136 C160 138 190 168 190 230 Z" fill="url(#rand)" opacity="0.5" />
      {/* nek */}
      <rect x="96" y="106" width="28" height="36" rx="10" fill="#c99f7c" />
      {/* hoofd met haar */}
      <ellipse cx="110" cy="80" rx="38" ry="44" fill="#2a3346" />
      <path d="M72 78 C72 46 92 34 110 34 C132 34 150 48 149 80 C140 64 124 58 110 58 C94 58 80 64 72 78 Z" fill="#1a2336" />
      <ellipse cx="110" cy="80" rx="38" ry="44" fill="url(#rand)" opacity="0.45" />
    </svg>
  );
}

export function PortaalScroll() {
  const sectie = useRef<HTMLElement>(null);
  const [stap, setStap] = useState(0);

  useEffect(() => {
    const update = () => {
      const el = sectie.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const ruimte = el.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, ruimte)));
      setStap(p < 0.34 ? 0 : p < 0.67 ? 1 : 2);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section ref={sectie} id="dataportaal" aria-labelledby="dataportaal-titel" className="relative h-[300vh] scroll-mt-16">
      <div className="sticky top-16 flex h-[calc(100vh-4rem)] items-center overflow-hidden">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-8 px-5 lg:grid-cols-[0.85fr_1.65fr] lg:gap-14">
          {/* uitleg per stap */}
          <div>
            <h2 id="dataportaal-titel" className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Het dataportaal
            </h2>
            <ol className="mt-6 space-y-2 lg:mt-8 lg:space-y-6">
              {stappen.map((s, i) => (
                <li
                  key={s.titel}
                  aria-current={stap === i ? "step" : undefined}
                  className={`border-l-2 pl-4 transition-colors duration-300 ${
                    stap === i ? "border-accent" : "border-lijn"
                  } ${stap === i ? "" : "hidden lg:block"}`}
                >
                  <h3 className={`text-lg font-semibold transition-colors ${stap === i ? "text-tekst" : "text-zacht/85"}`}>
                    {s.titel}
                  </h3>
                  <p className={`mt-1 leading-relaxed transition-colors ${stap === i ? "text-zacht" : "text-zacht/80"}`}>
                    {s.tekst}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* werkplek met groot scherm */}
          <div className="relative">
            <div aria-hidden="true" className="absolute -inset-10 -z-10 rounded-full bg-data/10 blur-3xl" />
            {/* monitor */}
            <div className="rounded-2xl border border-lijn bg-inkt p-2 shadow-[0_30px_80px_-30px_rgba(26,35,54,0.45)]">
              <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-vlak text-[11px] text-tekst sm:text-xs">
                {/* bovenbalk */}
                <div className="op-donker flex items-center justify-between bg-diep px-3 py-2">
                  <span className="font-semibold">Metricon dataportaal</span>
                  <span className="rounded-full border border-lijn px-2 py-0.5 text-[10px] text-zacht">Voorbeelddata</span>
                </div>
                <div className="flex h-[calc(100%-2.25rem)]">
                  {/* zijbalk */}
                  <div className="hidden w-[26%] shrink-0 border-r border-lijn p-3 sm:block">
                    <p className="text-[10px] text-zacht">Meters</p>
                    <ul className="mt-2 space-y-1">
                      {[
                        ["Hoofdmeter", "Kantoren", true],
                        ["BPM", "Zonnepark", false],
                        ["BPM", "Windpark", false],
                        ["Tussenmeter", "Lijn 1", false],
                        ["Tussenmeter", "Lijn 2", false],
                        ["Tussenmeter", "Lijn 3", false],
                      ].map(([s, p, a]) => (
                        <li
                          key={`${s}${p}`}
                          className={`rounded px-2 py-1 ${a ? "bg-vlak-licht text-tekst" : "text-zacht"} ${
                            stap === 2 ? "ring-1 ring-data/40" : ""
                          } transition-shadow`}
                        >
                          <span className="block">{s as string}</span>
                          <span className="block text-[10px] text-zacht">{p as string}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {/* hoofdvlak */}
                  <div className="min-w-0 flex-1 p-3">
                    <div className="flex items-baseline justify-between">
                      <p className="font-semibold">Hoofdmeter · Kantoren</p>
                      <p className="text-[10px] text-zacht">Vandaag, per kwartier</p>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {[
                        ["Piek", `${piek} kW`, stap === 1],
                        ["Basislast", `${basislast} kW`, false],
                        ["Verbruik", `${mwh.toFixed(1).replace(".", ",")} MWh`, false],
                      ].map(([l, w, uit]) => (
                        <div
                          key={l as string}
                          className={`rounded-md border px-2 py-1.5 transition-colors duration-300 ${
                            uit ? "border-accent/60 bg-accent-zacht" : "border-lijn bg-vlak"
                          }`}
                        >
                          <p className="text-[10px] text-zacht">{l as string}</p>
                          <p className="text-sm font-semibold sm:text-base">{w as string}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2">
                      <PortaalGrafiek melding={stap >= 1} />
                    </div>
                  </div>
                </div>

                {/* melding */}
                <div
                  role="presentation"
                  className={`absolute right-3 top-11 w-[58%] max-w-xs rounded-lg border border-accent/60 bg-[#1a1508]/95 p-3 shadow-xl transition-all duration-500 sm:w-[44%] ${
                    stap === 1 ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
                  }`}
                >
                  <p className="flex items-center gap-1.5 font-semibold text-accent-tekst">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    Piek nadert je grens
                  </p>
                  <p className="mt-1 leading-snug text-tekst/90">
                    Hoofdmeter Kantoren: {piek} kW om {tijd(piekK)}, {Math.round((piek / GECONTRACTEERD) * 100)}% van je
                    gecontracteerd vermogen.
                  </p>
                </div>

                {/* downloaden */}
                <div
                  role="presentation"
                  className={`absolute bottom-3 right-3 w-[66%] max-w-sm rounded-lg border border-data/50 bg-vlak/95 p-3 shadow-xl backdrop-blur transition-all duration-500 sm:w-[48%] ${
                    stap === 2 ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                  }`}
                >
                  <p className="font-semibold">Meetdata downloaden</p>
                  <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-zacht">
                    <span>Meters</span>
                    <span className="text-tekst">6 geselecteerd</span>
                    <span>Periode</span>
                    <span className="text-tekst">1 jan – 30 nov</span>
                    <span>Formaat</span>
                    <span className="flex gap-1">
                      <span className="rounded bg-data/20 px-1.5 text-tekst">CSV</span>
                      <span className="rounded border border-lijn px-1.5">Excel</span>
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-lijn">
                    <div
                      className={`h-full rounded-full bg-data transition-[width] duration-1000 ease-out ${
                        stap === 2 ? "w-full delay-300" : "w-0"
                      }`}
                    />
                  </div>
                  <p
                    className={`mt-1.5 text-data transition-opacity duration-300 ${
                      stap === 2 ? "opacity-100 delay-1000" : "opacity-0"
                    }`}
                  >
                    ✓ metricon_kwartierwaarden.csv gedownload
                  </p>
                </div>
              </div>
            </div>
            {/* voet en bureau */}
            <div aria-hidden="true" className="mx-auto h-6 w-16 bg-gradient-to-b from-[#8d97aa] to-[#b4bccb]" />
            <div aria-hidden="true" className="mx-auto h-2 w-40 rounded-t-md bg-[#a3adbe]" />
            <div aria-hidden="true" className="h-3 rounded-md bg-gradient-to-b from-[#cfd5e0] to-[#b9c1cf]" />
            {/* persoon, op de rug gezien */}
            <div aria-hidden="true" className="absolute -bottom-6 left-[3%] w-[22%] max-w-[270px] sm:-bottom-8 sm:left-[7%] sm:w-[34%]">
              <Persoon />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
