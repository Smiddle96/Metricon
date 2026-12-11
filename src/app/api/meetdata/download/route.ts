import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/beheer/toegang";
import { formaat, grenzen, isDatum, isPeriode } from "@/lib/meetdata/periode";
import { haalReeks } from "@/lib/meetdata/ophalen";

// Kwartierwaarden als CSV, ingericht voor Nederlandse Excel:
// puntkomma als scheidingsteken, komma als decimaalteken, BOM voor UTF-8.
const getal = (n: number) => n.toFixed(3).replace(".", ",");

export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  const aansluiting = p.get("aansluiting");
  const periode = p.get("periode");
  const datum = p.get("datum");
  if (!isUuid(aansluiting) || !isPeriode(periode) || !isDatum(datum)) {
    return new Response("Ongeldige aanvraag.", { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Niet ingelogd.", { status: 401 });

  const { data: rij } = await supabase.from("aansluitingen").select("ean").eq("id", aansluiting).maybeSingle();
  if (!rij) return new Response("Aansluiting niet gevonden.", { status: 404 });

  let punten;
  try {
    punten = await haalReeks(supabase, aansluiting, periode, datum, "kwartier");
  } catch (e) {
    console.error("Download mislukt:", e);
    return new Response("De meetdata kon niet worden opgehaald.", { status: 500 });
  }

  const datumNL = new Intl.DateTimeFormat("nl-NL", {
    timeZone: "Europe/Amsterdam",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const regels = ["Datum;Tijd;Afname (kWh);Teruglevering (kWh);Netto (kWh)"];
  for (const pt of punten) {
    const t = new Date(pt.moment);
    regels.push(
      [
        datumNL.format(t),
        formaat.tijd.format(t),
        getal(pt.afname_kwh),
        getal(pt.teruglevering_kwh),
        getal(pt.afname_kwh - pt.teruglevering_kwh),
      ].join(";"),
    );
  }

  const { van, tot } = grenzen(periode, datum);
  const naam = `metricon_${rij.ean}_${van}_tot_${tot}.csv`;
  return new Response("﻿" + regels.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${naam}"`,
      "Cache-Control": "no-store",
    },
  });
}
