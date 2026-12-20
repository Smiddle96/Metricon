"use client";

import { useState } from "react";
import { useBreedte } from "../grafieken";

const euro0 = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const kort = new Intl.NumberFormat("nl-NL", { notation: "compact", maximumFractionDigits: 1 });

function mooieStap(max: number) {
  const ruw = max / 4;
  const macht = 10 ** Math.floor(Math.log10(ruw || 1));
  const n = ruw / macht;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * macht;
}

/**
 * Staafgrafiek met één reeks per jaar en tussen elke twee staven de procentuele
 * verandering. Stijging in rood, daling in groen (het gaat om kosten).
 */
export function VerschilStaven({
  labels,
  waarden,
  kleur = "#f2b544",
  hoogte = 240,
  opmaak = (v: number) => euro0.format(v),
  asOpmaak = (v: number) => kort.format(v),
  eenheid = "€",
  titel,
}: {
  labels: string[];
  waarden: (number | null)[];
  kleur?: string;
  hoogte?: number;
  opmaak?: (v: number) => string;
  asOpmaak?: (v: number) => string;
  eenheid?: string;
  titel: string;
}) {
  const [ref, W] = useBreedte();
  const [hover, setHover] = useState<number | null>(null);
  const pad = { l: 48, r: 8, t: 40, b: 26 };
  const iw = W - pad.l - pad.r;
  const ih = hoogte - pad.t - pad.b;
  const n = Math.max(1, labels.length);
  const groep = iw / n;
  const bw = Math.min(46, groep * 0.56);
  const max = Math.max(0, ...waarden.map((v) => v ?? 0));
  const stap = mooieStap(max || 1);
  const top = Math.max(stap, Math.ceil(max / stap) * stap);
  const y = (v: number) => pad.t + ih - (v / top) * ih;
  const ticks: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += stap) ticks.push(v);
  const midden = (i: number) => pad.l + i * groep + groep / 2;
  const toonWaarde = groep >= 62;

  return (
    <div ref={ref} className="relative w-full min-w-0 select-none overflow-hidden">
      <svg
        width={W}
        height={hoogte}
        role="img"
        aria-label={titel}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const i = Math.floor((e.clientX - r.left - pad.l) / groep);
          setHover(i >= 0 && i < n ? i : null);
        }}
      >
        {ticks.map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={pad.l + iw} y1={y(v)} y2={y(v)} stroke={v === 0 ? "#5a6b86" : "#2e4062"} />
            <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#a9b6ca">{asOpmaak(v)}</text>
          </g>
        ))}
        <text x={pad.l - 8} y={12} textAnchor="end" fontSize="11" fill="#a9b6ca">{eenheid}</text>
        {waarden.map((v, i) =>
          v == null ? null : (
            <g key={labels[i]}>
              <rect
                x={midden(i) - bw / 2}
                y={y(v)}
                width={bw}
                height={Math.max(0, pad.t + ih - y(v))}
                rx="3"
                fill={kleur}
                opacity={hover === null || hover === i ? 1 : 0.55}
              />
              {toonWaarde && (
                <text x={midden(i)} y={y(v) - 5} textAnchor="middle" fontSize="10.5" fill="#e9eef5">{kort.format(v)}</text>
              )}
            </g>
          ),
        )}
        {waarden.map((v, i) => {
          const vorig = i > 0 ? waarden[i - 1] : null;
          if (v == null || vorig == null || vorig === 0) return null;
          const p = (v / vorig - 1) * 100;
          const tekst = `${p > 0 ? "+" : p < 0 ? "−" : ""}${Math.abs(p) >= 10 ? Math.round(Math.abs(p)) : Math.abs(p).toFixed(1).replace(".", ",")}%`;
          const x = pad.l + i * groep;
          const yy = Math.min(y(v), y(vorig)) - (toonWaarde ? 24 : 10);
          const kl = p > 0.05 ? "#f27a6e" : p < -0.05 ? "#7dd3a8" : "#a9b6ca";
          const breed = tekst.length * 6.2 + 10;
          return (
            <g key={`p-${labels[i]}`}>
              <rect x={x - breed / 2} y={Math.max(2, yy - 11)} width={breed} height={16} rx="8" fill="#172338" stroke={kl} strokeOpacity="0.6" />
              <text x={x} y={Math.max(2, yy - 11) + 11.5} textAnchor="middle" fontSize="10.5" fontWeight="600" fill={kl}>{tekst}</text>
            </g>
          );
        })}
        {labels.map((l, i) => (
          <text key={l} x={midden(i)} y={hoogte - 8} textAnchor="middle" fontSize="11" fill="#a9b6ca">{l}</text>
        ))}
      </svg>
      {hover !== null && waarden[hover] != null && (
        <div
          className="pointer-events-none absolute top-1 z-10 rounded-lg border border-lijn bg-vlak/95 px-3 py-2 text-xs shadow-lg backdrop-blur"
          style={{ left: Math.min(W - 170, Math.max(0, midden(hover) + 14)) }}
        >
          <p className="font-semibold text-tekst">{labels[hover]}</p>
          <p className="text-tekst/90">{opmaak(waarden[hover]!)}</p>
          {hover > 0 && waarden[hover - 1] ? (
            <p className="text-zacht">t.o.v. {labels[hover - 1]}: {opmaak(waarden[hover]! - waarden[hover - 1]!)}</p>
          ) : null}
        </div>
      )}
    </div>
  );
}
