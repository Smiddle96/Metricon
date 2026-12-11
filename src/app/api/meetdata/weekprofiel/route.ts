import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/beheer/toegang";
import { isDatum, middernachtNL } from "@/lib/meetdata/periode";

// Gemiddeld weekprofiel (7 x 96 kwartieren) over een periode [van, tot).
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  const aansluiting = p.get("aansluiting");
  const van = p.get("van");
  const tot = p.get("tot");
  if (!isUuid(aansluiting) || !isDatum(van) || !isDatum(tot) || van >= tot) {
    return NextResponse.json({ fout: "Ongeldige aanvraag." }, { status: 400 });
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ fout: "Niet ingelogd." }, { status: 401 });

  const { data, error } = await supabase
    .rpc("weekprofiel", { p_aansluiting: aansluiting, p_van: middernachtNL(van), p_tot: middernachtNL(tot) })
    .range(0, 999);
  if (error) {
    console.error("Weekprofiel mislukt:", error.message);
    return NextResponse.json({ fout: "Het weekprofiel kon niet worden opgehaald." }, { status: 500 });
  }
  // Vaste reeks van 672 punten (maandag 00:00 t/m zondag 23:45); ontbrekend = null.
  const afname: (number | null)[] = Array(672).fill(null);
  const terug: (number | null)[] = Array(672).fill(null);
  for (const r of (data ?? []) as { weekdag: number; kwartier: number; afname_kw: number; teruglevering_kw: number }[]) {
    const i = (r.weekdag - 1) * 96 + r.kwartier;
    if (i >= 0 && i < 672) {
      afname[i] = Number(r.afname_kw);
      terug[i] = Number(r.teruglevering_kw);
    }
  }
  return NextResponse.json({ afname, terug });
}
