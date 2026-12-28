"use client";

import type { MaandKosten } from "@/lib/netkosten/rekenen";
import { VerschilStaven } from "./verschil-staven";

const maandLabel = new Intl.DateTimeFormat("nl-NL", { month: "short", year: "2-digit", timeZone: "UTC" });

/** Netkosten per maand: totaal, kW-max en gecontracteerd vermogen, elk een eigen grafiek. */
export function MaandGrafieken({ maanden, compact = false }: { maanden: MaandKosten[]; compact?: boolean }) {
  const labels = maanden.map((m) => maandLabel.format(new Date(m.maand)).replace(" ", " '"));
  const heeftKwMax = maanden.some((m) => m.kwMax > 0);
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium text-tekst">Totale netkosten per maand</h3>
        <VerschilStaven labels={labels} waarden={maanden.map((m) => m.totaal)} titel="Totale netkosten per maand in euro" hoogte={compact ? 230 : 250} />
      </div>
      <div>
        <h3 className="text-sm font-medium text-tekst">kW-max (hoogste piek per maand)</h3>
        {heeftKwMax ? (
          <VerschilStaven labels={labels} waarden={maanden.map((m) => m.kwMax)} kleur="var(--color-data)" titel="Kosten kW-max per maand in euro" hoogte={230} />
        ) : (
          <p className="mt-2 text-sm text-zacht">
            In deze tariefcategorie (laagspanning) rekent de netbeheerder geen kW-max. Je betaalt het gecontracteerd vermogen en per kWh.
          </p>
        )}
      </div>
      <div>
        <h3 className="text-sm font-medium text-tekst">Gecontracteerd vermogen (kW-contract)</h3>
        <VerschilStaven labels={labels} waarden={maanden.map((m) => m.kwContract)} kleur="var(--color-terug)" titel="Kosten gecontracteerd vermogen per maand in euro" hoogte={230} />
      </div>
    </div>
  );
}
