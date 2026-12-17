import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isPostcode, netbeheerdersBijPostcode, normaliseerPostcode } from "@/lib/netkosten/netbeheerder";

// Netbeheerder bij een postcode (EAN-codeboek). Alleen voor ingelogde gebruikers,
// zodat dit geen open doorgeefluik wordt.
export async function GET(request: Request) {
  const postcode = normaliseerPostcode(new URL(request.url).searchParams.get("postcode") ?? "");
  if (!isPostcode(postcode)) return NextResponse.json({ fout: "Vul een geldige postcode in, bijv. 3511AB." }, { status: 400 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ fout: "Niet ingelogd." }, { status: 401 });

  try {
    const netbeheerders = await netbeheerdersBijPostcode(postcode);
    return NextResponse.json({ postcode, netbeheerders });
  } catch (e) {
    console.error("Netbeheerder opzoeken mislukt:", e);
    return NextResponse.json({ fout: "Het EAN-codeboek is nu niet bereikbaar. Kies de netbeheerder zelf." }, { status: 502 });
  }
}
