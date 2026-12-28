"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { MaandKosten } from "@/lib/netkosten/rekenen";
import { MaandGrafieken } from "./kosten-grafieken";

type Antwoord = { aantal: number; meegeteld: number; ontbrekend: string[]; maanden: MaandKosten[] };

const knop = (actief: boolean) =>
  `rounded-md px-3 py-1.5 text-sm transition-colors ${actief ? "bg-accent text-inkt" : "bg-vlak-licht text-zacht hover:text-tekst"}`;

/** Netkosten in het dataportaal: voor de gekozen aansluiting of de hele portefeuille. */
export function NetkostenBlok({ aansluitingId, aantal }: { aansluitingId: string; aantal: number }) {
  const [portefeuille, setPortefeuille] = useState(false);
  const sleutel = portefeuille ? "portefeuille=1" : `aansluiting=${aansluitingId}`;
  const [data, setData] = useState<{ sleutel: string; a?: Antwoord; fout?: string } | null>(null);

  useEffect(() => {
    let weg = false;
    fetch(`/api/netkosten?${sleutel}`)
      .then(async (r) => {
        const j = await r.json();
        if (!weg) setData(r.ok ? { sleutel, a: j } : { sleutel, fout: j.fout ?? "Netkosten ophalen mislukt." });
      })
      .catch(() => !weg && setData({ sleutel, fout: "Netkosten ophalen mislukt." }));
    return () => {
      weg = true;
    };
  }, [sleutel]);

  const huidig = data?.sleutel === sleutel ? data : null;

  return (
    <section className="rounded-xl border border-lijn bg-linear-to-b from-vlak-licht/70 to-vlak p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold"><span aria-hidden="true" className="h-4 w-1 rounded-full bg-accent" />Netkosten</h2>
          <p className="text-sm text-zacht">Wat je de netbeheerder per maand betaalt voor transport, berekend uit je meetdata.</p>
        </div>
        {aantal > 1 && (
          <div className="flex gap-2" role="group" aria-label="Netkosten voor">
            <button type="button" aria-pressed={!portefeuille} onClick={() => setPortefeuille(false)} className={knop(!portefeuille)}>
              Deze aansluiting
            </button>
            <button type="button" aria-pressed={portefeuille} onClick={() => setPortefeuille(true)} className={knop(portefeuille)}>
              Hele portefeuille
            </button>
          </div>
        )}
      </div>

      {!huidig ? (
        <p className="text-zacht">Netkosten worden berekend…</p>
      ) : huidig.fout ? (
        <p className="text-zacht">{huidig.fout}</p>
      ) : !huidig.a?.maanden.length ? (
        <p className="text-zacht">
          Vul de netbeheerder en tariefcategorie in om je netkosten te zien.{" "}
          <Link href="/portaal/netkosten/aansluitingen" className="text-accent-tekst hover:underline">Naar netkosten</Link>
        </p>
      ) : (
        <>
          <MaandGrafieken maanden={huidig.a.maanden} compact />
          <p className="mt-4 text-sm text-zacht">
            {portefeuille && huidig.a.ontbrekend.length > 0 && (
              <>
                {huidig.a.meegeteld} van {huidig.a.aantal} aansluitingen meegeteld; nog geen netgegevens voor{" "}
                {huidig.a.ontbrekend.join(", ")}.{" "}
              </>
            )}
            Opbouw per maand en de tijdsafhankelijke tarieven vanaf 2028 vind je bij{" "}
            <Link href="/portaal/netkosten/aansluitingen" className="text-accent-tekst hover:underline">Netkosten</Link>.
          </p>
        </>
      )}
    </section>
  );
}
