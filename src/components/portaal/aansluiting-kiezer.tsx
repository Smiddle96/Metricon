"use client";

export type KiesbareAansluiting = { id: string; label: string };

/** Kies één, meerdere of alle aansluitingen (hele portefeuille). */
export function AansluitingKiezer({
  aansluitingen,
  gekozen,
  onChange,
}: {
  aansluitingen: KiesbareAansluiting[];
  gekozen: string[];
  onChange: (ids: string[]) => void;
}) {
  const alles = gekozen.length === aansluitingen.length;
  const knop = (actief: boolean) =>
    `rounded-full border px-3 py-1 text-sm transition-colors ${
      actief ? "border-accent bg-accent/15 text-tekst" : "border-lijn text-zacht hover:text-tekst"
    }`;
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Aansluitingen">
      <button type="button" aria-pressed={alles} onClick={() => onChange(aansluitingen.map((a) => a.id))} className={knop(alles)}>
        Hele portefeuille ({aansluitingen.length})
      </button>
      {aansluitingen.length > 1 &&
        aansluitingen.map((a) => {
          const aan = gekozen.includes(a.id) && !alles;
          return (
            <button
              key={a.id}
              type="button"
              aria-pressed={aan}
              onClick={() => {
                if (alles) return onChange([a.id]);
                const nieuw = gekozen.includes(a.id) ? gekozen.filter((x) => x !== a.id) : [...gekozen, a.id];
                onChange(nieuw.length ? nieuw : [a.id]);
              }}
              className={knop(aan)}
            >
              {a.label}
            </button>
          );
        })}
    </div>
  );
}

/** Jaarkeuze; jaren zonder meetdata zijn zichtbaar maar niet te kiezen. */
export function JaarKiezer({ jaren, metData, jaar, onChange }: { jaren: number[]; metData: number[]; jaar: number; onChange: (j: number) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-zacht">
      Jaar
      <select
        value={jaar}
        onChange={(e) => onChange(Number(e.target.value))}
        className="rounded-md border border-lijn bg-nacht px-3 py-1.5 text-tekst focus:border-accent-tekst focus:outline-none"
      >
        {jaren.map((j) => (
          <option key={j} value={j} disabled={!metData.includes(j)}>
            {j}
            {metData.includes(j) ? "" : " (geen meetdata)"}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Alle jaren vanaf 2020 tot en met nu, plus jaren met data daarbuiten. */
export function jarenLijst(metData: number[]): number[] {
  const nu = new Date().getFullYear();
  const s = new Set<number>(metData);
  for (let j = 2020; j <= nu; j++) s.add(j);
  return [...s].sort((a, b) => b - a);
}
