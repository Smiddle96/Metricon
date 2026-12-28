"use client";

import Link from "next/link";
import { useMemo } from "react";
import { NAMEN } from "@/lib/netkosten/tarieven-data";
import { tdtmVan, telTdtmOp, type NetkostenAansluiting, type TdtmSom } from "@/lib/netkosten/laden";
import { NETVLAK_LABEL } from "@/lib/netkosten/typen";
import { TdtmBlok } from "./tdtm-blok";
import { VerschilStaven } from "./verschil-staven";

const euro0 = new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const getal1 = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });
const pct = (nu: number, toen: number) => {
  const v = (nu / toen - 1) * 100;
  return `${v >= 0 ? "+" : "−"}${getal1.format(Math.abs(v))}%`;
};

/** Nu tegenover 2028 als twee staven, met de bandbreedte op de staaf van 2028. */
function NuVs2028({ s }: { s: TdtmSom }) {
  const [g, m, o] = s.scenario;
  return (
    <VerschilStaven
      labels={[`Nu (tarieven ${s.basisjaar})`]}
      waarden={[s.nu]}
      schatting={{ label: "2028 (schatting)", midden: m.totaal, laag: Math.min(g.totaal, o.totaal), hoog: Math.max(g.totaal, o.totaal) }}
      titel="Netkosten per jaar nu en in 2028"
      hoogte={220}
    />
  );
}

export function Doorkijk2028({ aansluitingen }: { aansluitingen: NetkostenAansluiting[] }) {
  const uitkomsten = useMemo(() => aansluitingen.map(tdtmVan), [aansluitingen]);
  const metUitkomst = uitkomsten.filter(Boolean);
  const som = metUitkomst.length > 1 ? telTdtmOp(metUitkomst) : null;

  return (
    <div className="space-y-8">
      <p className="max-w-3xl text-zacht">
        Per aansluiting rekenen we het verbruik van de laatste 12 maanden door volgens de nieuwe methode, en zetten we dat naast
        de netkosten met de huidige tarieven.
      </p>

      {som && (
        <section className="rounded-xl border border-lijn bg-linear-to-b from-vlak-licht/70 to-vlak p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><span aria-hidden="true" className="h-4 w-1 rounded-full bg-accent" />Portefeuille</h2>
          <p className="mt-1 text-sm text-zacht">{metUitkomst.length} van {aansluitingen.length} aansluitingen opgeteld.</p>
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border-t-2 border-t-accent/70 bg-nacht/40 p-4">
              <dt className="text-sm text-zacht">Nu (tarieven {som.basisjaar})</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums text-accent-tekst">{euro0.format(som.nu)}</dd>
            </div>
            <div className="rounded-lg border-t-2 border-t-accent/70 bg-nacht/40 p-4">
              <dt className="text-sm text-zacht">2028, middenscenario</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums text-accent-tekst">{euro0.format(som.scenario[1].totaal)}</dd>
              <dd className="text-xs text-zacht">{pct(som.scenario[1].totaal, som.nu)} t.o.v. nu</dd>
            </div>
            <div className="rounded-lg border-t-2 border-t-accent/70 bg-nacht/40 p-4">
              <dt className="text-sm text-zacht">Bandbreedte</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums">
                {euro0.format(som.scenario[0].totaal)} – {euro0.format(som.scenario[2].totaal)}
              </dd>
            </div>
          </dl>
          <div className="mt-4">
            <NuVs2028 s={som} />
          </div>
        </section>
      )}

      {aansluitingen.map((a, i) => {
        const u = uitkomsten[i];
        return (
          <section key={a.id} className="rounded-xl border border-lijn bg-linear-to-b from-vlak-licht/70 to-vlak p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold"><span aria-hidden="true" className="h-4 w-1 rounded-full bg-accent" />{a.naam ?? (a.adres || `EAN ${a.ean}`)}</h2>
            <p className="text-sm text-zacht">
              <span className="font-mono">{a.ean}</span>
              {a.netbeheerder && a.netvlak ? ` · ${NAMEN[a.netbeheerder]} · ${NETVLAK_LABEL[a.netvlak]}` : ""}
              {a.gecontracteerdKw != null ? ` · ${getal1.format(a.gecontracteerdKw)} kW gecontracteerd` : ""}
            </p>
            {!a.netbeheerder || !a.netvlak ? (
              <p className="mt-4 text-sm text-zacht">
                Vul eerst de netgegevens in bij{" "}
                <Link href="/portaal/netkosten/aansluitingen" className="text-accent-tekst hover:underline">Netkosten per aansluiting</Link>.
              </p>
            ) : (
              <div className="mt-5 space-y-6">
                {u && <NuVs2028 s={{ basisjaar: u.basisjaar, nu: u.nu, scenario: u.scenario }} />}
                <TdtmBlok a={a} u={u} />
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
