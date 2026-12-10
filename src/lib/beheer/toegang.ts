import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Alleen ingelogde gebruikers in de tabel `beheerders` komen erdoor.
// Wordt in elke beheerpagina én in elke server action aangeroepen: server
// actions zijn ook zonder de pagina direct aan te roepen.
export async function vereisBeheerder() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/inloggen");

  const { data, error } = await supabase.rpc("is_beheerder");
  if (error || data !== true) notFound();

  return { supabase, user };
}

export async function isBeheerder() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("is_beheerder");
  return data === true;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isUuid(waarde: unknown): waarde is string {
  return typeof waarde === "string" && UUID.test(waarde);
}
