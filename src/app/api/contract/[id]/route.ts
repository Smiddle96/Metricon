import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/beheer/toegang";

// Getekend contractdocument: korte, ondertekende downloadlink uit de privé-opslag.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return new Response("Ongeldig contract.", { status: 400 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Niet ingelogd.", { status: 401 });

  const { data: c } = await supabase.from("contracten").select("document_pad").eq("id", id).maybeSingle();
  if (!c?.document_pad) return new Response("Geen document gevonden.", { status: 404 });

  const { data, error } = await supabase.storage.from("contracten").createSignedUrl(c.document_pad, 60, { download: true });
  if (error || !data) return new Response("Document kon niet worden opgehaald.", { status: 500 });
  return NextResponse.redirect(data.signedUrl);
}
