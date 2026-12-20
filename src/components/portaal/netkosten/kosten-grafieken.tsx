"use client";

import type { Netkostenreeksen, TdtmSom } from "@/lib/netkosten/laden";
import { VerschilStaven } from "./verschil-staven";

/** Totale netkosten, kW-max en gecontracteerd vermogen per tariefjaar. */
export function KostenGrafieken({
  jaren,
  r,
  compact = false,
  tdtm,
}: {
  jaren: number[];
  r: Netkostenreeksen;
  compact?: boolean;
  /** Schatting 2028 met tijdsafhankelijke tarieven, als extra gearceerde staaf. */
  tdtm?: TdtmSom | null;
}) {
  const s = tdtm?.scenario;
  const schatting =
    s && s.length === 3 ? { label: "2028*", midden: s[1].totaal, laag: Math.min(s[0].totaal, s[2].totaal), hoog: Math.max(s[0].totaal, s[2].totaal) } : undefined;
  const labels = jaren.map(String);
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-medium text-tekst">Totale netkosten per jaar</h3>
        <VerschilStaven labels={labels} waarden={r.totaal} schatting={schatting} titel="Totale netkosten per tariefjaar in euro" hoogte={compact ? 230 : 260} />
        {schatting && (
          <p className="mt-1 text-xs text-zacht">
            * 2028: schatting met tijdsafhankelijke transporttarieven, op basis van de tarieven {tdtm!.basisjaar} en je eigen
            verbruiksprofiel. De lijn geeft de bandbreedte volgens de inschatting van de ACM.
          </p>
        )}
      </div>
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-medium text-tekst">kW-max (hoogste piek per maand)</h3>
          {r.heeftKwMax ? (
            <VerschilStaven labels={labels} waarden={r.kwMax} kleur="#4fc3e0" titel="Kosten kW-max per tariefjaar in euro" hoogte={230} />
          ) : (
            <p className="mt-2 text-sm text-zacht">
              In deze tariefcategorie (laagspanning) rekent de netbeheerder geen kW-max. Je betaalt het gecontracteerd vermogen en
              per kWh.
            </p>
          )}
        </div>
        <div>
          <h3 className="text-sm font-medium text-tekst">Gecontracteerd vermogen (kW-contract)</h3>
          <VerschilStaven labels={labels} waarden={r.kwContract} kleur="#7dd3a8" titel="Kosten gecontracteerd vermogen per tariefjaar in euro" hoogte={230} />
        </div>
      </div>
    </div>
  );
}
