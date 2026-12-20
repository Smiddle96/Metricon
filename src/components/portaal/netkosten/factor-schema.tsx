import { factor, FACTOREN } from "@/lib/netkosten/tdtm";

const KLEUR: Record<number, string> = { 0.1: "#7dd3a8", 0.25: "#4fc3e0", 0.58: "#9fb3c8", 0.82: "#f2b544", 1: "#f27a6e" };
const MAANDEN = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
const fmt = (f: number) => f.toFixed(2).replace(".", ",");

function Schema({ titel, vrij }: { titel: string; vrij: boolean }) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-medium text-tekst">{titel}</h3>
      <div className="-mx-5 overflow-x-auto sm:mx-0">
        <table className="w-full min-w-[760px] border-separate border-spacing-[2px] text-center text-[11px] tabular-nums">
          <caption className="sr-only">Wegingsfactor per maand en uur, {titel.toLowerCase()}</caption>
          <thead>
            <tr>
              <th scope="col" className="w-10 text-left font-normal text-zacht">
                <span className="sr-only">Maand</span>
              </th>
              {Array.from({ length: 24 }, (_, u) => (
                <th key={u} scope="col" className="font-normal text-zacht">
                  {u}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MAANDEN.map((m, mi) => (
              <tr key={m}>
                <th scope="row" className="pr-1 text-left font-normal text-zacht">{m}</th>
                {Array.from({ length: 24 }, (_, u) => {
                  const f = factor(mi + 1, u, vrij);
                  return (
                    <td
                      key={u}
                      className="h-6 rounded-[3px] font-medium text-nacht"
                      style={{ background: KLEUR[f] }}
                      title={`${m}, ${String(u).padStart(2, "0")}:00–${String(u + 1).padStart(2, "0")}:00: factor ${fmt(f)}`}
                    >
                      <span className="hidden xl:inline">{fmt(f).replace("0,", ",")}</span>
                      <span className="sr-only xl:hidden">{fmt(f)}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Schema van de wegingsfactoren uit het ontwerpbesluit van de ACM (bijlage 5). */
export function FactorSchema() {
  return (
    <div className="space-y-6">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-zacht">
        {FACTOREN.map((f) => (
          <li key={f} className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm" style={{ background: KLEUR[f] }} />
            {fmt(f)}
            {f === 0.1 ? " (goedkoopst)" : f === 1 ? " (duurst)" : ""}
          </li>
        ))}
      </ul>
      <Schema titel="Werkdagen" vrij={false} />
      <Schema titel="Weekend en feestdagen" vrij={true} />
      <p className="text-sm text-zacht">
        Uur 0 is 00:00–01:00 Nederlandse tijd. Je kW-max wordt straks de hoogste kwartierpiek × de factor van dat uur; per kWh
        betaal je het hoogste tarief × de factor. Bron: ontwerp-codebesluit tijdsafhankelijke tarieven voor grote aansluitingen,
        ACM, 8 oktober 2026, bijlage 5. Het besluit is nog niet definitief.
      </p>
    </div>
  );
}
