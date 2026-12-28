"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { bewaarAansluiting } from "./actions";

const veld =
  "w-full rounded-md border border-lijn bg-nacht px-2.5 py-1.5 text-sm text-tekst placeholder:text-zacht/60 focus:border-accent-tekst focus:outline-none";

// Eigen naam en kenmerk van een aansluiting, direct in het register aan te passen.
export function NaamCel({ id, naam, kenmerk }: { id: string; naam: string | null; kenmerk: string | null }) {
  const router = useRouter();
  const [bewerken, setBewerken] = useState(false);
  const [n, setN] = useState(naam ?? "");
  const [k, setK] = useState(kenmerk ?? "");
  const [fout, setFout] = useState<string | null>(null);
  const [bezig, start] = useTransition();

  if (!bewerken) {
    return (
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {naam ? <p className="font-medium text-tekst">{naam}</p> : <p className="text-zacht">Geen naam</p>}
          {kenmerk && <p className="text-xs text-zacht">Kenmerk: {kenmerk}</p>}
        </div>
        <button
          type="button"
          onClick={() => setBewerken(true)}
          aria-label={`Naam en kenmerk wijzigen${naam ? ` van ${naam}` : ""}`}
          className="shrink-0 rounded-md px-2 py-1 text-xs text-accent-tekst hover:bg-vlak-licht"
        >
          Wijzigen
        </button>
      </div>
    );
  }

  return (
    <form
      className="w-56 space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        setFout(null);
        start(async () => {
          const r = await bewaarAansluiting(id, n, k);
          if (r.fout) return setFout(r.fout);
          setBewerken(false);
          router.refresh();
        });
      }}
    >
      <label className="block">
        <span className="sr-only">Naam</span>
        <input autoFocus value={n} onChange={(e) => setN(e.target.value)} maxLength={80} placeholder="Naam, bijv. Hal 2" className={veld} />
      </label>
      <label className="block">
        <span className="sr-only">Kenmerk</span>
        <input value={k} onChange={(e) => setK(e.target.value)} maxLength={80} placeholder="Kenmerk, bijv. kostenplaats" className={veld} />
      </label>
      {fout && <p role="alert" className="text-xs text-fout">{fout}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={bezig} className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-inkt hover:bg-accent-licht disabled:opacity-60">
          {bezig ? "Opslaan…" : "Opslaan"}
        </button>
        <button
          type="button"
          onClick={() => {
            setN(naam ?? "");
            setK(kenmerk ?? "");
            setFout(null);
            setBewerken(false);
          }}
          className="rounded-md px-3 py-1.5 text-xs text-zacht hover:text-tekst"
        >
          Annuleren
        </button>
      </div>
    </form>
  );
}
