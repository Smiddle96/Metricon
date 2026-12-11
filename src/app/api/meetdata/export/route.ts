import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/beheer/toegang";
import { formaat, isDatum, isResolutie, plusDagen, type Resolutie } from "@/lib/meetdata/periode";
import { haalBereik } from "@/lib/meetdata/ophalen";

// Meetdata van één of meer aansluitingen over een zelfgekozen periode en interval,
// als CSV voor Nederlandse Excel (puntkomma, decimale komma, BOM).
const getal = (n: number) => n.toFixed(3).replace(".", ",");
const MAX_AANSLUITINGEN = 20;
const MAX_REGELS = 600_000;
const PER_DAG: Record<Resolutie, number> = { kwartier: 96, uur: 24, dag: 1, maand: 1 / 28 };

const tz = { timeZone: "Europe/Amsterdam" } as const;
const datumNL = new Intl.DateTimeFormat("nl-NL", { ...tz, day: "2-digit", month: "2-digit", year: "numeric" });
const maandNL = new Intl.DateTimeFormat("nl-NL", { ...tz, month: "2-digit", year: "numeric" });

export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  const ids = (p.get("aansluitingen") ?? "").split(",").filter(Boolean);
  const van = p.get("van");
  const tm = p.get("tm"); // tot en met
  const interval = p.get("interval");

  if (!ids.length || ids.length > MAX_AANSLUITINGEN || !ids.every(isUuid) || !isDatum(van) || !isDatum(tm) || !isResolutie(interval) || tm < van) {
    return new Response("Ongeldige aanvraag. Kies minimaal één aansluiting en een geldige periode.", { status: 400 });
  }
  const tot = plusDagen(tm, 1);
  const dagen = (Date.parse(tot) - Date.parse(van)) / 864e5;
  if (dagen * PER_DAG[interval] * ids.length > MAX_REGELS) {
    return new Response("Deze download is te groot. Kies een kortere periode, een groter interval of minder aansluitingen.", { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Niet ingelogd.", { status: 401 });

  // RLS: alleen aansluitingen waar de gebruiker recht op heeft komen terug.
  const { data: rijen } = await supabase.from("aansluitingen").select("id, ean, naam, kenmerk").in("id", ids);
  const volgorde = ids.map((id) => rijen?.find((r) => r.id === id)).filter((r) => !!r);
  if (!volgorde.length) return new Response("Aansluiting niet gevonden.", { status: 404 });

  const tijd = interval === "kwartier" || interval === "uur";
  const kop = ["EAN", "Naam", "Kenmerk", interval === "maand" ? "Maand" : "Datum"];
  if (tijd) kop.push("Tijd (begin)");
  kop.push("Afname (kWh)", "Teruglevering (kWh)", "Netto (kWh)");
  if (interval !== "kwartier") kop.push("Piek (kW)");
  const regels = [kop.join(";")];
  const tekst = (s: string | null) => (s ?? "").replace(/[;\r\n"]/g, " ");

  try {
    for (const a of volgorde) {
      const punten = await haalBereik(supabase, a.id, van, tot, interval);
      for (const pt of punten) {
        const t = new Date(pt.moment);
        const r = [a.ean, tekst(a.naam), tekst(a.kenmerk), interval === "maand" ? maandNL.format(t) : datumNL.format(t)];
        if (tijd) r.push(formaat.tijd.format(t));
        r.push(getal(pt.afname_kwh), getal(pt.teruglevering_kwh), getal(pt.afname_kwh - pt.teruglevering_kwh));
        if (interval !== "kwartier") r.push(getal(pt.piek_kw));
        regels.push(r.join(";"));
      }
    }
  } catch (e) {
    console.error("Export mislukt:", e);
    return new Response("De meetdata kon niet worden opgehaald.", { status: 500 });
  }

  const wie = volgorde.length === 1 ? volgorde[0].ean : `${volgorde.length}-aansluitingen`;
  const naam = `metricon_${wie}_${van}_tm_${tm}_${interval}.csv`;
  return new Response("﻿" + regels.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${naam}"`,
      "Cache-Control": "no-store",
    },
  });
}
