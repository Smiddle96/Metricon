import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/beheer/toegang";
import { laadNetkostenAansluitingen, periodeKosten, telMaandenOp } from "@/lib/netkosten/laden";

// Netkosten per maand over de beschikbare meetdata, voor één aansluiting
// (?aansluiting=<id>) of de hele portefeuille (?portefeuille=1). RLS bepaalt welke
// aansluitingen meetellen.
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  const id = p.get("aansluiting");
  const portefeuille = p.get("portefeuille") === "1";
  if (!portefeuille && !isUuid(id)) return NextResponse.json({ fout: "Ongeldige aanvraag." }, { status: 400 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ fout: "Niet ingelogd." }, { status: 401 });

  const { lijst, migratieNodig, fout } = await laadNetkostenAansluitingen(supabase, portefeuille ? undefined : id!, "periode");
  if (migratieNodig) return NextResponse.json({ fout: "Netkosten zijn nog niet beschikbaar." }, { status: 503 });
  if (fout) return NextResponse.json({ fout: "Netkosten ophalen mislukt." }, { status: 500 });

  const kosten = lijst.map(periodeKosten);
  const meegeteld = lijst.filter((_, i) => kosten[i].some(Boolean));
  return NextResponse.json({
    aantal: lijst.length,
    meegeteld: meegeteld.length,
    ontbrekend: lijst.filter((_, i) => !kosten[i].some(Boolean)).map((a) => a.naam ?? a.ean),
    maanden: telMaandenOp(kosten),
  });
}
