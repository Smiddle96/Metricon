import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/beheer/toegang";
import { grenzen, INTERVALLEN, isDatum, isPeriode, RESOLUTIE } from "@/lib/meetdata/periode";
import { haalReeks } from "@/lib/meetdata/ophalen";

// Meetreeks voor het dataportaal. Alleen voor ingelogde gebruikers; de
// database bepaalt (RLS) welke aansluitingen iemand mag zien.
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  const aansluiting = p.get("aansluiting");
  const periode = p.get("periode");
  const datum = p.get("datum");
  if (!isUuid(aansluiting) || !isPeriode(periode) || !isDatum(datum)) {
    return NextResponse.json({ fout: "Ongeldige aanvraag." }, { status: 400 });
  }
  const gevraagd = p.get("interval");
  const resolutie = INTERVALLEN[periode].find((r) => r === gevraagd) ?? RESOLUTIE[periode];

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ fout: "Niet ingelogd." }, { status: 401 });

  try {
    const punten = await haalReeks(supabase, aansluiting, periode, datum, resolutie);
    return NextResponse.json({ periode, datum, ...grenzen(periode, datum), resolutie, punten });
  } catch (e) {
    console.error("Meetreeks ophalen mislukt:", e);
    return NextResponse.json({ fout: "De meetdata kon niet worden opgehaald." }, { status: 500 });
  }
}
