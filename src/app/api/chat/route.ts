import { NextResponse } from "next/server";
import { zoekAntwoord } from "@/lib/kennisbank";

// Eerste versie: antwoorden uit de vaste kennisbank (src/lib/kennisbank.ts).
// Later kan hier een taalmodel komen dat alleen uit die kennisbank antwoordt.
// Chatberichten worden niet opgeslagen.

const TERUGVAL =
  "Daar heb ik geen betrouwbaar antwoord op. Laat je vraag achter via het aanmeldformulier onderaan de startpagina, dan reageert een medewerker.";

export async function POST(request: Request) {
  let vraag = "";
  try {
    const body = await request.json();
    vraag = String(body?.vraag ?? "").slice(0, 500);
  } catch {
    return NextResponse.json({ antwoord: "Ik kon je bericht niet lezen. Probeer het opnieuw." }, { status: 400 });
  }
  if (!vraag.trim()) {
    return NextResponse.json({ antwoord: "Typ eerst een vraag." }, { status: 400 });
  }

  const item = zoekAntwoord(vraag);
  return NextResponse.json({
    antwoord: item ? item.antwoord : TERUGVAL,
    gevonden: Boolean(item),
  });
}
