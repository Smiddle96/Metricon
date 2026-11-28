import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Verwerkt de link uit e-mails van Supabase (bijv. wachtwoord herstellen).
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/portaal";
  // Alleen interne paden toestaan, om open redirects te voorkomen.
  const doel = next.startsWith("/") && !next.startsWith("//") ? next : "/portaal";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${doel}`);
    }
  }
  return NextResponse.redirect(`${origin}/inloggen?fout=link`);
}
