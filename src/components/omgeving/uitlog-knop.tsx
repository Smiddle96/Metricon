"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Uitloggen in de browser, zodat de bovenbalk direct weer "Inloggen" toont; daarna naar de startpagina.
export function UitlogKnop() {
  const router = useRouter();
  const [bezig, setBezig] = useState(false);

  async function uitloggen() {
    setBezig(true);
    await createClient().auth.signOut();
    router.replace("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={uitloggen}
      disabled={bezig}
      className="rounded-md border border-tekst/25 px-3 py-1.5 text-sm hover:border-tekst disabled:opacity-60"
    >
      {bezig ? "Uitloggen…" : "Uitloggen"}
    </button>
  );
}
