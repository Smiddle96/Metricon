"use client";

import { useEffect, useRef, useState } from "react";

const getal = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });
const getal0 = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });

function mooieStap(max: number) {
  const ruw = max / 4;
  const macht = 10 ** Math.floor(Math.log10(ruw || 1));
  const n = ruw / macht;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * macht;
}

export function useBreedte() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(320);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export type Reeks = {
  naam: string;
  kleur: string;
  waarden: (number | null)[];
  stippel?: boolean;
  /** Extra regel in de tooltip per punt, bijv. tijdstip van de piek */
  extra?: (string | null)[];
};

function Tooltip({ x, W, titel, regels }: { x: number; W: number; titel: string; regels: { kleur: string; tekst: string }[] }) {
  return (
    <div
      className="pointer-events-none absolute top-1 z-10 min-w-40 rounded-lg border border-lijn bg-vlak/95 px-3 py-2 text-xs shadow-lg backdrop-blur"
      style={{ left: Math.min(W - 200, Math.max(0, x + 12)) }}
    >
      <p className="font-semibold text-tekst">{titel}</p>
      {regels.map((r, i) => (
        <p key={i} className="mt-0.5 flex items-center gap-1.5">
          <span className="h-2 w-2 shrink-0 rounded-sm" style={{ background: r.kleur }} />
          <span className="text-tekst/90">{r.tekst}</span>
        </p>
      ))}
    </div>
  );
}

/* ---------------- staafgrafiek (gegroepeerd) ---------------- */
export function StaafGrafiek({
  categorieen,
  reeksen,
  eenheid,
  hoogte = 260,
  markeerMax = false,
}: {
  categorieen: string[];
  reeksen: Reeks[];
  eenheid: string;
  hoogte?: number;
  markeerMax?: boolean;
}) {
  const [ref, W] = useBreedte();
  const [hover, setHover] = useState<number | null>(null);
  const pad = { l: 56, r: 10, t: 26, b: 30 };
  const iw = W - pad.l - pad.r;
  const ih = hoogte - pad.t - pad.b;
  const max = Math.max(1, ...reeksen.flatMap((r) => r.waarden.map((v) => v ?? 0)));
  const stap = mooieStap(max);
  const top = Math.ceil(max / stap) * stap;
  const y = (v: number) => pad.t + ih - (v / top) * ih;
  const n = Math.max(1, categorieen.length);
  const groep = iw / n;
  const bw = Math.min(42, (groep * 0.72) / reeksen.length);
  const ticks: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += stap) ticks.push(v);

  let maxCat = -1;
  if (markeerMax) {
    let m = -Infinity;
    reeksen[0]?.waarden.forEach((v, i) => {
      if (v != null && v > m) {
        m = v;
        maxCat = i;
      }
    });
  }

  return (
    <div ref={ref} className="relative w-full min-w-0 select-none overflow-hidden">
      <svg
        width={W}
        height={hoogte}
        role="img"
        aria-label={`Staafgrafiek in ${eenheid}`}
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
            <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--color-zacht)">{getal0.format(v)}</text>
          </g>
        ))}
        <text x={pad.l - 8} y={12} textAnchor="end" fontSize="11" fill="var(--color-zacht)">{eenheid}</text>
        {hover !== null && <rect x={pad.l + hover * groep} y={pad.t} width={groep} height={ih} fill="var(--color-tekst)" opacity="0.04" />}
        {categorieen.map((c, i) => {
          const start = pad.l + i * groep + (groep - bw * reeksen.length) / 2;
          return (
            <g key={c}>
              {reeksen.map((r, j) => {
                const v = r.waarden[i];
                if (v == null) return null;
                const kleur = markeerMax && j === 0 && i === maxCat ? "var(--color-piek)" : r.kleur;
                return (
                  <rect
                    key={r.naam}
                    x={start + j * bw + 1}
                    y={y(v)}
                    width={Math.max(1, bw - 2)}
                    height={Math.max(0, y(0) - y(v))}
                    rx={Math.min(3, bw / 6)}
                    fill={kleur}
                    fillOpacity={hover === null || hover === i ? 0.95 : 0.5}
                  />
                );
              })}
              <text x={pad.l + i * groep + groep / 2} y={hoogte - 10} textAnchor="middle" fontSize="11" fill="var(--color-zacht)">{c}</text>
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <Tooltip
          x={pad.l + hover * groep + groep / 2}
          W={W}
          titel={categorieen[hover]}
          regels={reeksen.flatMap((r) => {
            const v = r.waarden[hover];
            if (v == null) return [];
            const regels = [{ kleur: r.kleur, tekst: `${r.naam}: ${getal.format(v)} ${eenheid}` }];
            const ex = r.extra?.[hover];
            if (ex) regels.push({ kleur: "transparent", tekst: ex });
            return regels;
          })}
        />
      )}
    </div>
  );
}

/* ---------------- lijngrafiek (vaste x-reeks) ---------------- */
export function LijnGrafiek({
  reeksen,
  eenheid,
  labels,
  scheidingen = [],
  titelVoor,
  hoogte = 300,
  opmaak,
  minTop = 1,
}: {
  reeksen: Reeks[];
  eenheid: string;
  labels: { i: number; tekst: string }[];
  scheidingen?: number[];
  titelVoor: (i: number) => string;
  hoogte?: number;
  /** Opmaak van getallen op de as en in de tooltip (standaard hele getallen). */
  opmaak?: (v: number) => string;
  /** Kleinste bovengrens van de y-as; lager voor kleine waarden zoals tarieven per kWh. */
  minTop?: number;
}) {
  const [ref, W] = useBreedte();
  const [hover, setHover] = useState<number | null>(null);
  const pad = { l: 52, r: 10, t: 26, b: 30 };
  const iw = W - pad.l - pad.r;
  const ih = hoogte - pad.t - pad.b;
  const n = Math.max(2, ...reeksen.map((r) => r.waarden.length));
  const max = Math.max(minTop, ...reeksen.flatMap((r) => r.waarden.map((v) => v ?? 0)));
  const stap = mooieStap(max);
  const top = Math.ceil(max / stap) * stap;
  const x = (i: number) => pad.l + (i / (n - 1)) * iw;
  const y = (v: number) => pad.t + ih - (v / top) * ih;
  const ticks: number[] = [];
  for (let v = 0; v <= top + 1e-9; v += stap) ticks.push(v);

  const pad_ = (w: (number | null)[]) => {
    let d = "";
    let open = false;
    w.forEach((v, i) => {
      if (v == null) {
        open = false;
        return;
      }
      d += `${open ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)} `;
      open = true;
    });
    return d;
  };

  return (
    <div ref={ref} className="relative w-full min-w-0 select-none overflow-hidden">
      <svg
        width={W}
        height={hoogte}
        role="img"
        aria-label={`Lijngrafiek in ${eenheid}`}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const i = Math.round(((e.clientX - r.left - pad.l) / iw) * (n - 1));
          setHover(i >= 0 && i < n ? i : null);
        }}
      >
        {ticks.map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={pad.l + iw} y1={y(v)} y2={y(v)} stroke={v === 0 ? "var(--color-as)" : "var(--color-lijn)"} />
            <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--color-zacht)">{opmaak ? opmaak(v) : getal0.format(v)}</text>
          </g>
        ))}
        <text x={pad.l - 8} y={12} textAnchor="end" fontSize="11" fill="var(--color-zacht)">{eenheid}</text>
        {scheidingen.map((i) => (
          <line key={i} x1={x(i)} x2={x(i)} y1={pad.t} y2={pad.t + ih} stroke="var(--color-lijn)" strokeDasharray="3 4" />
        ))}
        {reeksen.map((r) => (
          <path
            key={r.naam}
            d={pad_(r.waarden)}
            fill="none"
            stroke={r.kleur}
            strokeWidth={r.stippel ? 1.5 : 1.8}
            strokeDasharray={r.stippel ? "5 4" : undefined}
            strokeLinejoin="round"
          />
        ))}
        {labels.map((l) => (
          <text key={l.i} x={x(l.i)} y={hoogte - 10} textAnchor="middle" fontSize="11" fill="var(--color-zacht)">{l.tekst}</text>
        ))}
        {hover !== null && (
          <>
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={pad.t + ih} stroke="var(--color-tekst)" strokeOpacity="0.35" />
            {reeksen.map((r) => {
              const v = r.waarden[hover];
              return v == null ? null : <circle key={r.naam} cx={x(hover)} cy={y(v)} r="3.5" fill={r.kleur} />;
            })}
          </>
        )}
      </svg>
      {hover !== null && (
        <Tooltip
          x={x(hover)}
          W={W}
          titel={titelVoor(hover)}
          regels={reeksen.flatMap((r) => {
            const v = r.waarden[hover];
            return v == null ? [] : [{ kleur: r.kleur, tekst: `${r.naam}: ${opmaak ? opmaak(v) : getal.format(v)} ${eenheid}` }];
          })}
        />
      )}
    </div>
  );
}

type LegendaItem = { naam: string; kleur: string; stippel?: boolean; uit?: boolean; onClick?: () => void };

/** Legenda; met onClick per item worden het knoppen om een reeks aan of uit te zetten. */
export function Legenda({ items }: { items: LegendaItem[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zacht">
      {items.map((i) => {
        const teken = (
          <span
            className="inline-block w-4 shrink-0"
            style={{
              background: i.stippel ? `repeating-linear-gradient(90deg, ${i.kleur} 0 4px, transparent 4px 7px)` : i.kleur,
              height: i.stippel ? 2 : 8,
              borderRadius: 2,
            }}
          />
        );
        if (!i.onClick) {
          return (
            <span key={i.naam} className="flex items-center gap-1.5">
              {teken}
              {i.naam}
            </span>
          );
        }
        return (
          <button
            key={i.naam}
            type="button"
            aria-pressed={!i.uit}
            onClick={i.onClick}
            title={i.uit ? "Tonen in de grafiek" : "Verbergen in de grafiek"}
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors ${
              i.uit ? "border-lijn text-zacht/60 line-through decoration-zacht/50 hover:text-zacht" : "border-tekst/25 text-tekst hover:border-tekst/50"
            }`}
          >
            <span className={i.uit ? "opacity-35" : ""}>{teken}</span>
            {i.naam}
          </button>
        );
      })}
    </div>
  );
}
