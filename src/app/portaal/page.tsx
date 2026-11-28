import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { uitloggen } from "@/app/inloggen/actions";

export const metadata: Metadata = { title: "Portaal", robots: { index: false } };

async function Welkom() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/inloggen");

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-inkt-zacht">
        Ingelogd als <span className="font-medium text-inkt">{user.email}</span>
      </p>
      <form action={uitloggen}>
        <button type="submit" className="rounded-md border border-inkt/30 px-4 py-2 text-sm font-medium hover:border-inkt">
          Uitloggen
        </button>
      </form>
    </div>
  );
}

export default function Portaal() {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-14">
      <h1 className="text-4xl font-semibold tracking-tight">Je portaal</h1>
      <div className="mt-6 border-b border-lijn pb-6">
        <Suspense fallback={<p className="text-leisteen">Je gegevens worden geladen…</p>}>
          <Welkom />
        </Suspense>
      </div>
      <div className="mt-10 rounded-xl border border-dashed border-lijn bg-papier p-10">
        <h2 className="text-xl font-semibold">Hier komen je aansluitingen</h2>
        <p className="mt-2 max-w-xl leading-relaxed text-inkt-zacht">
          Zodra je meting loopt, zie je hier per aansluiting je verbruik per
          kwartier, je pieken en je downloads.
        </p>
      </div>
    </section>
  );
}
