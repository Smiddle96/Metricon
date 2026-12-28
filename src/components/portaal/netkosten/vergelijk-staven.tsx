"use client";

import { useState } from "react";
import { useBreedte } from "../grafieken";

function mooieStap(max: number) {
  const ruw = max / 4;
  const macht = 10 ** Math.floor(Math.log10(ruw || 1));
  const n = ruw / macht;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * macht;
}

export type VergelijkReeks = { naam: string; kleur: string; waarden: (number | null)[] };

/**
 * Gegroepeerde staven: per jaar één staaf per reeks. De procentuele verandering
 * t.o.v. het jaar ervoor staat in de tooltip (tussen de staven zou het onleesbaar worden).
 */
export function VergelijkStaven({
  labels,
  reeksen,
  opmaak,
  asOpmaak,
  eenheid,
  titel,
  hoogte = 260,
}: {
  labels: string[];
  reeksen: VergelijkReeks[];
  opmaak: (v: number) => string;
  asOpmaak: (v: number) => string;
  eenheid: string;
  titel: string;
  hoogte?: number;
}) {
  const [ref, W] = useBreedte();
  const [hover, setHover] = useState<number | null>(null);
  const pad = { l: 48, r: 8, t: 28, b: 26 };
  const iw = W - pad.l - pad.r;
  const ih = hoogte - pad.t - pad.b;
  const n = Math.max(1, labels.length);
  const groep = iw / n;
  const bw = Math.max(3, Math.min(18, (groep * 0.8) / Math.max(1, reeksen.length)));
  const max = Math.max(0, ...reeksen.flatMap((r) => r.waarden.map((v) => v ?? 0)));
  const stap = mooieStap(max || 1);
  const top = Math.max(stap, Math.ceil(max / stap) * stap);
  const y = (v: number) => pad.t + ih - (v / top) * ih;
  const ticks: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += stap) ticks.push(v);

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
            <line x1={pad.l} x2={pad.l + iw} y1={y(v)} y2={y(v)} stroke={v === 0 ? "var(--color-as)" : "var(--color-lijn)"} />
            <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--color-zacht)">{asOpmaak(v)}</text>
          </g>
        ))}
        <text x={4} y={12} textAnchor="start" fontSize="11" fill="var(--color-zacht)">{eenheid}</text>
        {hover !== null && <rect x={pad.l + hover * groep} y={pad.t} width={groep} height={ih} fill="var(--color-tekst)" opacity="0.04" />}
        {labels.map((l, i) => {
          const start = pad.l + i * groep + (groep - bw * reeksen.length) / 2;
          return (
            <g key={l}>
              {reeksen.map((r, j) => {
                const v = r.waarden[i];
                return v == null ? null : (
                  <rect key={r.naam} x={start + j * bw} y={y(v)} width={Math.max(1, bw - 1)} height={Math.max(0, pad.t + ih - y(v))} rx="1.5" fill={r.kleur} />
                );
              })}
              <text x={pad.l + i * groep + groep / 2} y={hoogte - 8} textAnchor="middle" fontSize="11" fill="var(--color-zacht)">{l}</text>
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-1 z-10 min-w-48 rounded-lg border border-lijn bg-vlak/95 px-3 py-2 text-xs shadow-lg backdrop-blur"
          style={{ left: Math.min(W - 230, Math.max(0, pad.l + hover * groep + groep + 8)) }}
        >
          <p className="font-semibold text-tekst">{labels[hover]}</p>
          {reeksen.map((r) => {
            const v = r.waarden[hover];
            const vorig = hover > 0 ? r.waarden[hover - 1] : null;
            if (v == null) return null;
            const p = vorig ? (v / vorig - 1) * 100 : null;
            return (
              <p key={r.naam} className="mt-0.5 flex items-center gap-1.5 text-tekst/90">
                <span className="h-2 w-2 shrink-0 rounded-sm" style={{ background: r.kleur }} />
                {r.naam}: {opmaak(v)}
                {p != null && (
                  <span className={p > 0.05 ? "text-fout" : p < -0.05 ? "text-terug" : "text-zacht"}>
                    {" "}({p >= 0 ? "+" : "−"}{Math.abs(p).toFixed(1).replace(".", ",")}%)
                  </span>
                )}
              </p>
            );
          })}
        </div>
      )}
    </div>
  );
}
