// Dagprofiel van 96 kwartierwaarden met de grens van het gecontracteerd
// transportvermogen. Fictieve voorbeelddata, deterministisch berekend.

const GECONTRACTEERD = 400; // kW
const DREMPEL = 0.9 * GECONTRACTEERD; // meldingsdrempel 90%
const MAX_Y = 440;

function profiel(): number[] {
  const waarden: number[] = [];
  for (let k = 0; k < 96; k++) {
    const uur = k / 4;
    // basislast 's nachts
    let kw = 118 + 6 * Math.sin(k * 1.7);
    // opstart productie 06:30–08:00
    if (uur >= 6.5) kw += Math.min(1, (uur - 6.5) / 1.5) * 170;
    // afbouw 17:00–19:00
    if (uur >= 17) kw -= Math.min(1, (uur - 17) / 2) * 170;
    // zon drukt het net-verbruik midden op de dag
    if (uur > 9 && uur < 16) kw -= 55 * Math.sin(((uur - 9) / 7) * Math.PI);
    // variatie per kwartier
    kw += 14 * Math.sin(k * 2.3) + 9 * Math.cos(k * 0.9);
    waarden.push(Math.round(kw));
  }
  // twee machines tegelijk aan: piek rond 08:15–08:45
  waarden[33] += 40;
  waarden[34] += 69;
  waarden[35] += 45;
  return waarden;
}

export function LoadChart() {
  const data = profiel();
  const W = 960;
  const H = 360;
  const pad = { l: 56, r: 34, t: 20, b: 40 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const x = (k: number) => pad.l + (k / 95) * iw;
  const y = (kw: number) => pad.t + ih - (kw / MAX_Y) * ih;

  // trapvorm: elk kwartier is een vlakke waarde
  let d = `M ${x(0)} ${y(data[0])}`;
  data.forEach((kw, k) => {
    const x1 = pad.l + (k / 96) * iw;
    const x2 = pad.l + ((k + 1) / 96) * iw;
    d += ` L ${x1.toFixed(1)} ${y(kw).toFixed(1)} L ${x2.toFixed(1)} ${y(kw).toFixed(1)}`;
  });
  const vlak = `${d} L ${pad.l + iw} ${pad.t + ih} L ${pad.l} ${pad.t + ih} Z`;

  const piekIndex = data.indexOf(Math.max(...data));
  const piek = data[piekIndex];
  const piekX = pad.l + ((piekIndex + 0.5) / 96) * iw;
  const piekTijd = `${String(Math.floor(piekIndex / 4)).padStart(2, "0")}:${String((piekIndex % 4) * 15).padStart(2, "0")}`;
  const basislast = Math.min(...data);

  const uren = [0, 3, 6, 9, 12, 15, 18, 21, 24];
  const kwLijnen = [0, 100, 200, 300, 400];

  return (
    <figure className="w-full">
      <div className="-mx-1 overflow-x-auto px-1">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full min-w-[640px]"
        role="img"
        aria-labelledby="grafiek-titel grafiek-uitleg"
      >
        <title id="grafiek-titel">Voorbeeld van een dagprofiel in kwartierwaarden</title>
        <desc id="grafiek-uitleg">
          {`Verbruik per kwartier over 24 uur. Basislast ongeveer ${basislast} kW. Piek van ${piek} kW om ${piekTijd}, boven de meldingsdrempel van ${DREMPEL} kW (90% van ${GECONTRACTEERD} kW gecontracteerd transportvermogen).`}
        </desc>

        {kwLijnen.map((kw) => (
          <g key={kw}>
            <line x1={pad.l} x2={pad.l + iw} y1={y(kw)} y2={y(kw)} stroke="#e2d5d0" strokeWidth="1" />
            <text x={pad.l - 10} y={y(kw) + 4} textAnchor="end" fontSize="13" fill="#735451">
              {kw}
            </text>
          </g>
        ))}
        <text x={pad.l - 10} y={pad.t - 6} textAnchor="end" fontSize="12" fill="#735451">kW</text>
        {uren.map((u) => (
          <text key={u} x={pad.l + (u / 24) * iw} y={H - 14} textAnchor="middle" fontSize="13" fill="#735451">
            {`${String(u).padStart(2, "0")}:00`}
          </text>
        ))}

        <path d={vlak} fill="#a6877c" fillOpacity="0.18" className="na-curve" />
        <path
          d={d}
          fill="none"
          stroke="#735451"
          strokeWidth="2.25"
          strokeLinejoin="round"
          className="curve-teken"
          style={{ ["--lengte" as string]: 5200 }}
        />

        {/* gecontracteerd transportvermogen */}
        <line x1={pad.l} x2={pad.l + iw} y1={y(GECONTRACTEERD)} y2={y(GECONTRACTEERD)} stroke="#400101" strokeWidth="1.5" />
        <text x={pad.l + iw} y={y(GECONTRACTEERD) - 8} textAnchor="end" fontSize="13" fill="#400101" fontWeight="600">
          {`Gecontracteerd ${GECONTRACTEERD} kW`}
        </text>
        {/* meldingsdrempel */}
        <line x1={pad.l} x2={pad.l + iw} y1={y(DREMPEL)} y2={y(DREMPEL)} stroke="#a6877c" strokeWidth="1.5" strokeDasharray="6 5" />
        <text x={pad.l + iw} y={y(DREMPEL) + 18} textAnchor="end" fontSize="13" fill="#735451">
          {`Melding bij 90% (${DREMPEL} kW)`}
        </text>

        {/* piek */}
        <g className="na-curve">
          <circle cx={piekX} cy={y(piek)} r="7" fill="#400101" />
          <circle cx={piekX} cy={y(piek)} r="13" fill="none" stroke="#a6877c" strokeWidth="1.5" />
          <line x1={piekX} x2={piekX + 40} y1={y(piek)} y2={y(piek) - 2} stroke="#400101" strokeWidth="1" />
          <text x={piekX + 46} y={y(piek) + 2} fontSize="14" fill="#400101" fontWeight="600">
            {`${piek} kW om ${piekTijd}`}
          </text>
          <text x={piekX + 46} y={y(piek) + 20} fontSize="13" fill="#735451">
            Melding verstuurd
          </text>
        </g>
      </svg>
      </div>
      <figcaption className="mt-2 text-sm text-leisteen">
        Voorbeelddag met fictieve data: verbruik per kwartier, afgezet tegen het
        gecontracteerd transportvermogen.
      </figcaption>
    </figure>
  );
}
