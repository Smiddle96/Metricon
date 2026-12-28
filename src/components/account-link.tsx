"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function useIngelogd() {
  const [ingelogd, setIngelogd] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => setIngelogd(!!data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, sessie) => setIngelogd(!!sessie));
    return () => data.subscription.unsubscribe();
  }, []);

  return ingelogd;
}

// Toont "Inloggen" of, als je al bent ingelogd, "Mijn omgeving".
export function AccountLink() {
  const ingelogd = useIngelogd();

  return ingelogd ? (
    <Link href="/portaal" className="flex items-center gap-2 rounded-md px-3 py-2 text-tekst hover:text-accent-tekst">
      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-terug" />
      Mijn omgeving
    </Link>
  ) : (
    <Link href="/inloggen" className="rounded-md px-3 py-2 text-zacht hover:text-tekst">
      Inloggen
    </Link>
  );
}
