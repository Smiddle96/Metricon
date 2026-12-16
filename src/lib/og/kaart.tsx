// Gedeelde opmaak voor Open Graph-afbeeldingen (previews op LinkedIn en elders).
// Kleuren volgen de huisstijl: leisteenblauw, amber en cyaan.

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
        background: "#172338",
        color: "#E9EEF5",
        padding: "64px 72px",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 28, height: 28, borderRadius: 6, background: "#F2B544" }} />
        <div style={{ fontSize: 38, fontWeight: 700, letterSpacing: -0.5 }}>Metricon</div>
        {label ? (
          <div style={{ marginLeft: 16, fontSize: 26, color: "#A9B6CA" }}>{label}</div>
        ) : null}
      </div>
      <div style={{ display: "flex", flexDirection: "column", maxWidth: 1000 }}>
        <div style={{ fontSize: kop.length > 40 ? 58 : 70, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1 }}>
          {kop}
        </div>
        <div style={{ marginTop: 22, fontSize: 30, color: "#A9B6CA", lineHeight: 1.3 }}>{onder}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ fontSize: 26, color: "#A9B6CA" }}>metricon.nu</div>
        <svg width={b} height={h} viewBox={`0 0 ${b} ${h}`}>
          <polyline points={punten} fill="none" stroke="#4FC3E0" strokeWidth={5} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
