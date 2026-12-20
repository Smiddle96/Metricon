import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/beheer/toegang";
import { kostenPerJaar, laadNetkostenAansluitingen, reeksenVan, tdtmVan, telOp, telTdtmOp } from "@/lib/netkosten/laden";
import { TARIEFJAREN } from "@/lib/netkosten/rekenen";

// Netkosten per tariefjaar voor één aansluiting (?aansluiting=<id>) of de hele
// portefeuille (?portefeuille=1). RLS bepaalt welke aansluitingen meetellen.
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

  const { lijst, migratieNodig, fout } = await laadNetkostenAansluitingen(supabase, portefeuille ? undefined : id!);
  if (migratieNodig) return NextResponse.json({ fout: "Netkosten zijn nog niet beschikbaar." }, { status: 503 });
  if (fout) return NextResponse.json({ fout: "Netkosten ophalen mislukt." }, { status: 500 });

  const metUitkomst = lijst.map((a) => ({ a, r: reeksenVan(kostenPerJaar(a)) })).filter((x) => x.r.totaal.some((v) => v != null));
  return NextResponse.json({
    jaren: TARIEFJAREN,
    aantal: lijst.length,
    meegeteld: metUitkomst.length,
    ontbrekend: lijst.filter((a) => !metUitkomst.some((x) => x.a.id === a.id)).map((a) => a.naam ?? a.ean),
    reeksen: metUitkomst.length ? telOp(metUitkomst.map((x) => x.r)) : null,
    tdtm: metUitkomst.length ? telTdtmOp(metUitkomst.map((x) => tdtmVan(x.a))) : null,
  });
}
