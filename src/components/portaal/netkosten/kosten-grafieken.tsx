"use client";

import type { Netkostenreeksen } from "@/lib/netkosten/laden";
import { VerschilStaven } from "./verschil-staven";

/** Totale netkosten, kW-max en gecontracteerd vermogen per tariefjaar. */
export function KostenGrafieken({ jaren, r, compact = false }: { jaren: number[]; r: Netkostenreeksen; compact?: boolean }) {
  const labels = jaren.map(String);
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium text-tekst">Totale netkosten per jaar</h3>
        <VerschilStaven labels={labels} waarden={r.totaal} titel="Totale netkosten per tariefjaar in euro" hoogte={compact ? 220 : 250} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-medium text-tekst">kW-max (hoogste piek per maand)</h3>
          {r.heeftKwMax ? (
            <VerschilStaven labels={labels} waarden={r.kwMax} kleur="#4fc3e0" titel="Kosten kW-max per tariefjaar in euro" hoogte={210} />
          ) : (
            <p className="mt-2 text-sm text-zacht">
              In deze tariefcategorie (laagspanning) rekent de netbeheerder geen kW-max. Je betaalt het gecontracteerd vermogen en
              per kWh.
            </p>
          )}
        </div>
        <div>
          <h3 className="text-sm font-medium text-tekst">Gecontracteerd vermogen (kW-contract)</h3>
          <VerschilStaven labels={labels} waarden={r.kwContract} kleur="#7dd3a8" titel="Kosten gecontracteerd vermogen per tariefjaar in euro" hoogte={210} />
        </div>
      </div>
    </div>
  );
}
