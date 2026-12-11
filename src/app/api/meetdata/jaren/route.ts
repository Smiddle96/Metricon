import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/beheer/toegang";

// Totalen per kalenderjaar over alle beschikbare meetdata.
export async function GET(request: Request) {
  const aansluiting = new URL(request.url).searchParams.get("aansluiting");
  if (!isUuid(aansluiting)) return NextResponse.json({ fout: "Ongeldige aanvraag." }, { status: 400 });
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ fout: "Niet ingelogd." }, { status: 401 });

  const { data, error } = await supabase.rpc("meetreeks", {
    p_aansluiting: aansluiting,
    p_van: "2000-01-01T00:00:00+01:00",
    p_tot: "2100-01-01T00:00:00+01:00",
    p_resolutie: "jaar",
  });
  if (error) {
    console.error("Jaartotalen mislukt:", error.message);
    return NextResponse.json({ fout: "De jaartotalen konden niet worden opgehaald." }, { status: 500 });
  }
  const jaren = ((data ?? []) as { moment: string; afname_kwh: number; teruglevering_kwh: number; piek_kw: number }[]).map((r) => ({
    jaar: Number(
      new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam", year: "numeric" }).format(new Date(r.moment)),
    ),
    afname_kwh: Number(r.afname_kwh),
    teruglevering_kwh: Number(r.teruglevering_kwh),
    piek_kw: Number(r.piek_kw),
  }));
  return NextResponse.json({ jaren });
}
