// Dagprofiel van 96 kwartierwaarden met de grens van het gecontracteerd
// transportvermogen. Fictieve voorbeelddata, deterministisch berekend.

export const GECONTRACTEERD = 400; // kW
export const DREMPEL = 0.9 * GECONTRACTEERD; // meldingsdrempel 90%
const MAX_Y = 440;

export function profiel(): number[] {
  const waarden: number[] = [];
  for (let k = 0; k < 96; k++) {
    const uur = k / 4;
    let kw = 118 + 6 * Math.sin(k * 1.7); // basislast
    if (uur >= 6.5) kw += Math.min(1, (uur - 6.5) / 1.5) * 170; // opstart
    if (uur >= 17) kw -= Math.min(1, (uur - 17) / 2) * 170; // afbouw
    if (uur > 9 && uur < 16) kw -= 55 * Math.sin(((uur - 9) / 7) * Math.PI); // zon
    kw += 14 * Math.sin(k * 2.3) + 9 * Math.cos(k * 0.9);
    waarden.push(Math.round(kw));
  }
  waarden[33] += 40;
  waarden[34] += 69;
  waarden[35] += 45;
  return waarden;
}

export function tijd(k: number) {
  return `${String(Math.floor(k / 4)).padStart(2, "0")}:${String((k % 4) * 15).padStart(2, "0")}`;
}

/** Grafiek zoals in het dataportaal: cyaan = meetdata, amber = melding. */
export function PortaalGrafiek({ melding = false }: { melding?: boolean }) {
  const data = profiel();
  const W = 720;
  const H = 260;
  const pad = { l: 40, r: 12, t: 14, b: 28 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const y = (kw: number) => pad.t + ih - (kw / MAX_Y) * ih;
  const xk = (k: number) => pad.l + (k / 96) * iw;

  let d = `M ${xk(0)} ${y(data[0])}`;
  data.forEach((kw, k) => {
    d += ` L ${xk(k).toFixed(1)} ${y(kw).toFixed(1)} L ${xk(k + 1).toFixed(1)} ${y(kw).toFixed(1)}`;
  });
  const vlak = `${d} L ${pad.l + iw} ${pad.t + ih} L ${pad.l} ${pad.t + ih} Z`;
  const piekK = data.indexOf(Math.max(...data));
  const piek = data[piekK];
  const px = xk(piekK + 0.5);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Verbruik per kwartier over een dag. Piek ${piek} kW om ${tijd(piekK)}, boven de meldingsdrempel van ${DREMPEL} kW.`}>
      <defs>
        <linearGradient id="vlak-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-data)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--color-data)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 100, 200, 300, 400].map((kw) => (
        <g key={kw}>
          <line x1={pad.l} x2={pad.l + iw} y1={y(kw)} y2={y(kw)} stroke="var(--color-lijn)" />
          <text x={pad.l - 8} y={y(kw) + 4} textAnchor="end" fontSize="11" fill="var(--color-zacht)">{kw}</text>
        </g>
      ))}
      {[0, 6, 12, 18, 24].map((u) => (
        <text key={u} x={pad.l + (u / 24) * iw} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--color-zacht)">
          {`${String(u).padStart(2, "0")}:00`}
        </text>
      ))}
      <path d={vlak} fill="url(#vlak-grad)" />
      <path d={d} fill="none" stroke="var(--color-data)" strokeWidth="1.8" strokeLinejoin="round" />
      <line x1={pad.l} x2={pad.l + iw} y1={y(GECONTRACTEERD)} y2={y(GECONTRACTEERD)} stroke="var(--color-tekst)" strokeOpacity="0.6" />
      <text x={pad.l + iw} y={y(GECONTRACTEERD) - 6} textAnchor="end" fontSize="11" fill="var(--color-zacht)">{`Gecontracteerd ${GECONTRACTEERD} kW`}</text>
      <line x1={pad.l} x2={pad.l + iw} y1={y(DREMPEL)} y2={y(DREMPEL)} stroke="var(--color-piek)" strokeDasharray="5 4" strokeOpacity={melding ? 1 : 0.45} />
      <g style={{ opacity: melding ? 1 : 0, transition: "opacity 400ms" }}>
        <circle cx={px} cy={y(piek)} r="11" fill="none" stroke="var(--color-piek)" strokeWidth="1.5" />
        <circle cx={px} cy={y(piek)} r="5" fill="var(--color-piek)" />
      </g>
    </svg>
  );
}
