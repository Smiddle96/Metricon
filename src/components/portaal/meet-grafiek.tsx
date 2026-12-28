"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Punt } from "@/lib/meetdata/ophalen";
import { formaat, type Periode, type Resolutie } from "@/lib/meetdata/periode";

type Props = { punten: Punt[]; periode: Periode; resolutie: Resolutie };

const H = 320;
const pad = { l: 52, r: 14, t: 30, b: 34 };
const getal = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });
const dagNr = new Intl.DateTimeFormat("nl-NL", { timeZone: "Europe/Amsterdam", day: "numeric" });

function mooieStap(max: number) {
  const ruw = max / 4;
  const macht = 10 ** Math.floor(Math.log10(ruw || 1));
  const n = ruw / macht;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * macht;
}

export function MeetGrafiek({ punten, periode, resolutie }: Props) {
  const vak = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(280);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    if (!vak.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(vak.current);
    return () => ro.disconnect();
  }, []);

  const kwartier = resolutie === "kwartier";
  // Kwartier en uur als lijn in kW (gemiddeld vermogen); dag en maand als staven in kWh.
  const lijn = resolutie === "kwartier" || resolutie === "uur";
  const factor = resolutie === "kwartier" ? 4 : 1;
  const op = useMemo(() => punten.map((p) => p.afname_kwh * (lijn ? factor : 1)), [punten, lijn, factor]);
  const neer = useMemo(() => punten.map((p) => p.teruglevering_kwh * (lijn ? factor : 1)), [punten, lijn, factor]);
  const eenheid = lijn ? "kW" : "kWh";

  const maxOp = Math.max(1, ...op);
  const maxNeer = Math.max(0, ...neer);
  const stap = mooieStap(Math.max(maxOp, maxNeer));
  const top = Math.ceil(maxOp / stap) * stap;
  // Onder de nullijn alleen zoveel ruimte als de teruglevering nodig heeft.
  const bodem = maxNeer > 0 ? Math.max(maxNeer * 1.15, (top + maxNeer) * 0.04) : 0;

  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const y = (v: number) => pad.t + ((top - v) / (top + bodem)) * ih;
  const n = Math.max(1, punten.length);
  const bw = iw / n;
  const x = (i: number) => pad.l + i * bw;

  const ticks: number[] = [];
  for (let v = -Math.floor(bodem / stap) * stap; v <= top + 1e-9; v += stap) ticks.push(Math.round(v * 1000) / 1000);

  // labels op de x-as, op basis van het tijdstip (werkt voor elk interval)
  const labels: { i: number; tekst: string }[] = [];
  punten.forEach((p, i) => {
    const t = new Date(p.moment);
    const [uur, min] = formaat.tijd.format(t).split(":").map(Number);
    const dag = Number(dagNr.format(t));
    const middernacht = uur === 0 && min === 0;
    if (periode === "dag" && min === 0 && uur % 3 === 0) labels.push({ i, tekst: formaat.tijd.format(t) });
    if (periode === "week" && middernacht) labels.push({ i, tekst: formaat.dagKort.format(t) });
    if (periode === "maand" && middernacht && (dag === 1 || dag % 5 === 0) && dag < 31)
      labels.push({ i, tekst: formaat.dagMaand.format(t) });
    if (periode === "jaar" && middernacht && dag === 1) labels.push({ i, tekst: formaat.maand.format(t) });
  });

  const piekI = op.indexOf(Math.max(...op));

  let lijnOp = "";
  let lijnNeer = "";
  if (lijn) {
    op.forEach((v, i) => (lijnOp += `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)} L${(x(i) + bw).toFixed(1)} ${y(v).toFixed(1)} `));
    neer.forEach((v, i) => (lijnNeer += `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(-v).toFixed(1)} L${(x(i) + bw).toFixed(1)} ${y(-v).toFixed(1)} `));
  }

  const h = hover !== null ? punten[hover] : null;
  const hoverLabel = h
    ? lijn
      ? `${(periode === "dag" ? "" : formaat.dagMaand.format(new Date(h.moment)) + " ")}${formaat.tijd.format(new Date(h.moment))}${
          resolutie === "uur" ? "–" + formaat.tijd.format(new Date(Date.parse(h.moment) + 3.6e6)) : ""
        }`
      : resolutie === "maand"
        ? formaat.maandJaar.format(new Date(h.moment))
        : formaat.datum.format(new Date(h.moment))
    : "";

  return (
    <div ref={vak} className="relative w-full min-w-0 select-none overflow-hidden">
      <svg
        width={W}
        height={H}
        role="img"
        aria-label={`Grafiek van ${lijn ? "het vermogen per " + resolutie : "de energie per " + resolutie}`}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const i = Math.floor((e.clientX - r.left - pad.l) / bw);
          setHover(i >= 0 && i < punten.length ? i : null);
        }}
      >
        <defs>
          <linearGradient id="afname-vlak" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-data)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--color-data)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={pad.l + iw} y1={y(v)} y2={y(v)} stroke={v === 0 ? "var(--color-as)" : "var(--color-lijn)"} />
            <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--color-zacht)">
              {getal.format(Math.abs(v))}
            </text>
          </g>
        ))}
        <text x={pad.l - 8} y={12} textAnchor="end" fontSize="11" fill="var(--color-zacht)">{eenheid}</text>

        {lijn ? (
          <>
            <path d={`${lijnOp} L${pad.l + iw} ${y(0)} L${pad.l} ${y(0)} Z`} fill="url(#afname-vlak)" />
            <path d={lijnOp} fill="none" stroke="var(--color-data)" strokeWidth="1.5" strokeLinejoin="round" />
            {maxNeer > 0 && (
              <>
                <path d={`${lijnNeer} L${pad.l + iw} ${y(0)} L${pad.l} ${y(0)} Z`} fill="var(--color-terug)" fillOpacity="0.25" />
                <path d={lijnNeer} fill="none" stroke="var(--color-terug)" strokeWidth="1.2" />
              </>
            )}
          </>
        ) : (
          punten.map((_, i) => (
            <g key={i}>
              <rect
                x={x(i) + bw * 0.18}
                y={y(op[i])}
                width={Math.max(1, bw * 0.64)}
                height={Math.max(0, y(0) - y(op[i]))}
                rx={Math.min(3, bw * 0.1)}
                fill="var(--color-data)"
                fillOpacity={hover === null || hover === i ? 0.9 : 0.45}
              />
              {neer[i] > 0 && (
                <rect
                  x={x(i) + bw * 0.18}
                  y={y(0)}
                  width={Math.max(1, bw * 0.64)}
                  height={Math.max(0, y(-neer[i]) - y(0))}
                  fill="var(--color-terug)"
                  fillOpacity={hover === null || hover === i ? 0.9 : 0.45}
                />
              )}
            </g>
          ))
        )}

        {kwartier && punten.length > 0 && (
          <g>
            <circle cx={x(piekI) + bw / 2} cy={y(op[piekI])} r="5" fill="var(--color-piek)" />
            <circle cx={x(piekI) + bw / 2} cy={y(op[piekI])} r="10" fill="none" stroke="var(--color-piek)" strokeOpacity="0.6" />
          </g>
        )}

        {labels.map((l) => (
          <text key={l.i} x={x(l.i) + (lijn ? 0 : bw / 2)} y={H - 12} textAnchor="middle" fontSize="11" fill="var(--color-zacht)">
            {l.tekst}
          </text>
        ))}

        {hover !== null && (
          <line x1={x(hover) + bw / 2} x2={x(hover) + bw / 2} y1={pad.t} y2={pad.t + ih} stroke="var(--color-tekst)" strokeOpacity="0.35" />
        )}
      </svg>

      {h && (
        <div
          className="pointer-events-none absolute top-2 z-10 rounded-lg border border-lijn bg-vlak/95 px-3 py-2 text-xs shadow-lg backdrop-blur"
          style={{ left: Math.min(W - 190, Math.max(0, x(hover!) + bw / 2 + 10)) }}
        >
          <p className="font-semibold text-tekst">{hoverLabel}</p>
          <p className="mt-1 text-data">
            {resolutie === "uur" ? "Gem. afname" : "Afname"} {getal.format(op[hover!])} {eenheid}
          </p>
          {neer[hover!] > 0 && (
            <p className="text-terug">
              Teruglevering {getal.format(neer[hover!])} {eenheid}
            </p>
          )}
          {!kwartier && (
            <p className="text-accent-tekst">
              Piek {getal.format(h.piek_kw)} kW
            </p>
          )}
        </div>
      )}
    </div>
  );
}
