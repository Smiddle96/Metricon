// Gedeelde opmaak voor Open Graph-afbeeldingen (previews op LinkedIn en elders).
// Kleuren volgen de huisstijl: licht vlak, logo-marine, amber en datablauw.

export const OG_SIZE = { width: 1200, height: 630 };

// Een gestileerd dagprofiel als decoratie (geen echte meetdata).
const PROFIEL = [
  18, 17, 17, 16, 17, 19, 26, 41, 58, 66, 70, 72, 69, 71, 73, 70, 64, 52, 40, 33, 28, 24, 21, 19,
];

export function OgKaart({ kop, onder, label }: { kop: string; onder: string; label?: string }) {
  const b = 520, h = 190;
  const punten = PROFIEL.map((v, i) => `${(i / (PROFIEL.length - 1)) * b},${h - (v / 80) * h}`).join(" ");
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#F5F6F9",
        color: "#1A2336",
        padding: "64px 72px",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <svg width={61} height={70} viewBox="0 0 120 138">
          <path d="M60 3 L117 36 L117 102 L60 135 L3 102 L3 36 Z" fill="#1A2336" stroke="#1A2336" strokeWidth={6} strokeLinejoin="round" />
          <rect x={22.4} y={37} width={75.2} height={7.8} fill="#E9B65B" />
          <path d="M28 103 V56.4 H46.8 V79.6 H73.2 V56.4 H92 V103" fill="none" stroke="#FFFFFF" strokeWidth={11.2} />
        </svg>
        <div style={{ fontSize: 46, fontWeight: 700, letterSpacing: -0.5 }}>Metricon</div>
        {label ? (
          <div style={{ marginLeft: 16, fontSize: 26, color: "#55607A" }}>{label}</div>
        ) : null}
      </div>
      <div style={{ display: "flex", flexDirection: "column", maxWidth: 1000 }}>
        <div style={{ fontSize: kop.length > 40 ? 58 : 70, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1 }}>
          {kop}
        </div>
        <div style={{ marginTop: 22, fontSize: 30, color: "#55607A", lineHeight: 1.3 }}>{onder}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ fontSize: 26, color: "#55607A" }}>metricon.nu</div>
        <svg width={b} height={h} viewBox={`0 0 ${b} ${h}`}>
          <polyline points={punten} fill="none" stroke="#0F7DA0" strokeWidth={5} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
