import type { Metadata } from "next";
import { Suspense } from "react";
import { vereisBeheerder } from "@/lib/beheer/toegang";
import { METERTYPE_LABEL, VERMOGENSKLASSE_LABEL, labelVan, METERTYPES, VERMOGENSKLASSEN } from "@/lib/beheer/constanten";
import { euro } from "@/lib/beheer/prijsregels";
import { BeheerNav, Label, datum } from "../ui";

export const metadata: Metadata = { title: "Prijzen", robots: { index: false } };

async function Prijzen() {
  const { supabase } = await vereisBeheerder();
  const { data, error } = await supabase
    .from("prijzen")
    .select("*")
    .order("metertype")
    .order("vermogensklasse")
    .order("geldig_vanaf", { ascending: false });
  if (error) return <p className="mt-6 text-fout">Prijzen ophalen mislukt: {error.message}</p>;

  return (
    <>
      <p className="mt-6 max-w-3xl text-sm text-zacht">
        Verkoopprijs per meter per maand, excl. btw. Wijzigen kan voorlopig in de Supabase Table Editor
        (tabel <code>prijzen</code>). Een offerte met een voorlopige prijs kan niet worden goedgekeurd.
      </p>
      <div className="mt-4 overflow-x-auto rounded-lg border border-lijn bg-vlak">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-lijn text-zacht">
            <tr>
              <th className="px-4 py-3 font-medium">Meter</th>
              <th className="px-4 py-3 font-medium">Vermogen</th>
              <th className="px-4 py-3 font-medium">Meetwijze</th>
              <th className="px-4 py-3 font-medium">Looptijd</th>
              <th className="px-4 py-3 text-right font-medium">Maandprijs</th>
              <th className="px-4 py-3 text-right font-medium">Realtime</th>
              <th className="px-4 py-3 font-medium">Geldig</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((p) => (
              <tr key={p.id} className="border-b border-lijn last:border-0">
                <td className="px-4 py-3">{labelVan(METERTYPES, METERTYPE_LABEL, p.metertype) ?? p.metertype}</td>
                <td className="px-4 py-3">{labelVan(VERMOGENSKLASSEN, VERMOGENSKLASSE_LABEL, p.vermogensklasse) ?? p.vermogensklasse}</td>
                <td className="px-4 py-3">{p.meetwijze}</td>
                <td className="px-4 py-3">{p.looptijd_jaren} jaar</td>
                <td className="px-4 py-3 text-right">{euro(Number(p.maandprijs))}</td>
                <td className="px-4 py-3 text-right">{p.realtime_toeslag === null ? "–" : euro(Number(p.realtime_toeslag))}</td>
                <td className="px-4 py-3">vanaf {datum(p.geldig_vanaf)}{p.geldig_tot ? ` t/m ${datum(p.geldig_tot)}` : ""}</td>
                <td className="px-4 py-3">
                  <Label toon={p.voorlopig ? "let-op" : "goed"}>{p.voorlopig ? "Voorlopig" : "Definitief"}</Label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function PrijzenPagina() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-14">
      <h1 className="text-4xl font-semibold tracking-tight">Beheer</h1>
      <BeheerNav actief="prijzen" />
      <Suspense fallback={<p className="mt-6 text-zacht">Prijzen worden geladen…</p>}>
        <Prijzen />
      </Suspense>
    </section>
  );
}
