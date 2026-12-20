import type { ReactNode } from "react";

export function PaginaKop({ titel, tekst, rechts }: { titel: string; tekst?: string; rechts?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-lijn pb-6">
      <div>
        <span aria-hidden="true" className="mb-3 block h-1 w-12 rounded-full bg-accent" />
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{titel}</h1>
        {tekst && <p className="mt-2 max-w-2xl text-zacht">{tekst}</p>}
      </div>
      {rechts}
    </div>
  );
}

export function Kaart({ titel, children, rechts }: { titel?: string; children: ReactNode; rechts?: ReactNode }) {
  return (
    <section className="rounded-xl border border-lijn bg-linear-to-b from-vlak-licht/70 to-vlak p-5 sm:p-6">
      {(titel || rechts) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {titel && (
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <span aria-hidden="true" className="h-4 w-1 rounded-full bg-accent" />
              {titel}
            </h2>
          )}
          {rechts}
        </div>
      )}
      {children}
    </section>
  );
}

export const datumNL = (d: string | null) =>
  d ? new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Amsterdam" }).format(new Date(d)) : "–";
