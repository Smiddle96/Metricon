import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { vereisBeheerder } from "@/lib/beheer/toegang";
import {
  AANVRAAG_STATUS_LABEL,
  VERMOGENSKLASSE_LABEL,
  labelVan,
  AANVRAAG_STATUSSEN,
  VERMOGENSKLASSEN,
} from "@/lib/beheer/constanten";
import { BeheerNav, Label, datumTijd } from "./ui";

export const metadata: Metadata = { title: "Beheer", robots: { index: false } };

async function Aanvragen() {
  const { supabase } = await vereisBeheerder();
  const { data, error } = await supabase
    .from("aanvragen")
    .select("id, aangemaakt_op, bedrijf, naam, metertypes, aansluitingen, vermogensklasse, status")
    .order("aangemaakt_op", { ascending: false })
    .limit(200);

  if (error) return <p className="mt-6 text-fout">Aanvragen ophalen mislukt: {error.message}</p>;
  if (!data?.length) return <p className="mt-6 text-zacht">Nog geen aanvragen.</p>;

  const open = data.filter((a) => a.status === "nieuw").length;

  return (
    <>
      <p className="mt-6 text-sm text-zacht">
        {data.length} aanvragen, waarvan {open} nieuw.
      </p>
      <div className="mt-4 overflow-x-auto rounded-lg border border-lijn bg-vlak">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-lijn text-zacht">
            <tr>
              <th className="px-4 py-3 font-medium">Ontvangen</th>
              <th className="px-4 py-3 font-medium">Bedrijf</th>
              <th className="px-4 py-3 font-medium">Meters</th>
              <th className="px-4 py-3 font-medium">Aantal</th>
              <th className="px-4 py-3 font-medium">Vermogen</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.map((a) => (
              <tr key={a.id} className="border-b border-lijn last:border-0 hover:bg-nacht">
                <td className="whitespace-nowrap px-4 py-3">{datumTijd(a.aangemaakt_op)}</td>
                <td className="px-4 py-3">
                  <Link href={`/beheer/aanvragen/${a.id}`} className="font-medium underline-offset-2 hover:underline">
                    {a.bedrijf}
                  </Link>
                  <div className="text-zacht">{a.naam}</div>
                </td>
                <td className="px-4 py-3">{a.metertypes?.split(",").join(", ") || "–"}</td>
                <td className="px-4 py-3">{a.aansluitingen ?? "–"}</td>
                <td className="px-4 py-3">
                  {labelVan(VERMOGENSKLASSEN, VERMOGENSKLASSE_LABEL, a.vermogensklasse) ?? "–"}
                </td>
                <td className="px-4 py-3">
                  <Label toon={a.status === "nieuw" ? "let-op" : "neutraal"}>
                    {labelVan(AANVRAAG_STATUSSEN, AANVRAAG_STATUS_LABEL, a.status) ?? a.status}
                  </Label>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function Beheer() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-14">
      <h1 className="text-4xl font-semibold tracking-tight">Beheer</h1>
      <BeheerNav actief="aanvragen" />
      <Suspense fallback={<p className="mt-6 text-zacht">Aanvragen worden geladen…</p>}>
        <Aanvragen />
      </Suspense>
    </section>
  );
}
