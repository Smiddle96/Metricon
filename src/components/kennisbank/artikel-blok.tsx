import type { ArtikelBlok } from "@/lib/artikelen";
import { NAMEN, TARIEVEN } from "@/lib/netkosten/tarieven-data";
import { TARIEFJAREN } from "@/lib/netkosten/rekenen";
import { COMPONENT_LABEL, NETVLAK_LABEL, type NetbeheerderCode } from "@/lib/netkosten/typen";
import { FactorSchema } from "@/components/portaal/netkosten/factor-schema";
import { Tariefontwikkeling } from "@/components/portaal/netkosten/tariefontwikkeling";

const VOLGORDE: NetbeheerderCode[] = ["liander", "enexis", "stedin", "westland", "coteq", "rendo"];

function TarievenTabel({ netvlak, component }: { netvlak: "MS" | "MSLS" | "LS"; component: "kwMax" | "kwContract" | "kwhNormaal" }) {
  const dec = component === "kwhNormaal" ? 4 : 2;
  const f = new Intl.NumberFormat("nl-NL", { minimumFractionDigits: dec === 4 ? 4 : 2, maximumFractionDigits: dec });
  const eenheid = COMPONENT_LABEL[component].eenheid;
  return (
    <div className="-mx-5 mt-6 overflow-x-auto rounded-xl border border-lijn bg-vlak sm:mx-0">
      <table className="w-full min-w-[720px] text-right text-sm tabular-nums">
        <caption className="px-4 pt-3 text-left text-sm text-zacht">
          {COMPONENT_LABEL[component].naam} in {eenheid}, {NETVLAK_LABEL[netvlak]}, maximale tarieven volgens de ACM, exclusief btw
        </caption>
        <thead className="border-b border-lijn text-zacht">
          <tr>
            <th scope="col" className="px-4 py-2 text-left font-medium">Netbeheerder</th>
            {TARIEFJAREN.map((j) => (
              <th key={j} scope="col" className="px-2 py-2 font-medium">{j}</th>
            ))}
            <th scope="col" className="px-3 py-2 font-medium">2020–2027</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-lijn">
          {VOLGORDE.map((nb) => {
            const w = TARIEFJAREN.map((j) => TARIEVEN[nb]?.[j]?.[netvlak]?.[component] ?? null);
            const eerste = w.find((v) => v != null && v > 0);
            const laatste = [...w].reverse().find((v) => v != null);
            const verschil = eerste && laatste != null ? (laatste / eerste - 1) * 100 : null;
            return (
              <tr key={nb}>
                <th scope="row" className="px-4 py-2 text-left font-normal">{NAMEN[nb]}</th>
                {w.map((v, i) => (
                  <td key={i} className={`px-2 py-2 ${i === w.length - 1 ? "font-semibold text-accent-tekst" : ""}`}>{v == null ? "–" : f.format(v)}</td>
                ))}
                <td className="px-3 py-2">{verschil == null ? "–" : `${verschil >= 0 ? "+" : ""}${Math.round(verschil)}%`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function ArtikelBlokWeergave({ blok }: { blok: ArtikelBlok }) {
  if (blok.type === "tarieventabel") return <TarievenTabel netvlak={blok.netvlak} component={blok.component} />;
  return (
    <div className="mt-6 rounded-xl border border-lijn bg-vlak p-5 sm:p-6">
      {blok.type === "factorschema" ? <FactorSchema /> : <Tariefontwikkeling />}
    </div>
  );
}
