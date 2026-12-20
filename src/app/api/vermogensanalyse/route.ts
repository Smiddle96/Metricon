import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/beheer/toegang";

// Vermogensanalyse (congestieanalyse) voor een selectie aansluitingen.
// ?ids=<uuid,uuid>&jaar=2025&grens=125  of  ?ids=...&jaren=1 voor de jaren met meetdata.
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  const ids = (p.get("ids") ?? "").split(",").filter(Boolean);
  if (!ids.length || ids.length > 200 || !ids.every(isUuid)) return NextResponse.json({ fout: "Ongeldige aanvraag." }, { status: 400 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ fout: "Niet ingelogd." }, { status: 401 });

  if (p.get("jaren") === "1") {
    const { data, error } = await supabase.rpc("meetjaren", { p_aansluitingen: ids });
    if (error) return NextResponse.json({ fout: "Jaren ophalen mislukt." }, { status: 500 });
    return NextResponse.json({ jaren: (data ?? []).map((r: { jaar: number }) => Number(r.jaar)) });
  }

  const jaar = Number(p.get("jaar"));
  const grensRuw = p.get("grens");
  const grens = grensRuw ? Number(grensRuw) : null;
  if (!Number.isInteger(jaar) || jaar < 2000 || jaar > 2100 || (grens != null && (!Number.isFinite(grens) || grens <= 0))) {
    return NextResponse.json({ fout: "Ongeldige aanvraag." }, { status: 400 });
  }
  const richting = p.get("richting") === "teruglevering" ? "teruglevering" : "afname";
  const { data, error } = await supabase.rpc("vermogensanalyse", { p_aansluitingen: ids, p_jaar: jaar, p_grens: grens, p_richting: richting });
  if (error) {
    console.error("Vermogensanalyse mislukt:", error.message);
    return NextResponse.json({ fout: "De analyse kon niet worden gemaakt." }, { status: 500 });
  }
  return NextResponse.json(data);
}
