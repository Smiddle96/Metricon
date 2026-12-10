import type { Metadata } from "next";
import Link from "next/link";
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
  const { data: beheerder } = await supabase.rpc("is_beheerder");

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-zacht">
        Ingelogd als <span className="font-medium text-tekst">{user.email}</span>
      </p>
      <div className="flex items-center gap-3">
      {beheerder === true && (
        <Link href="/beheer" className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-nacht hover:bg-accent-licht">
          Naar beheer
        </Link>
      )}
      <form action={uitloggen}>
        <button type="submit" className="rounded-md border border-tekst/30 px-4 py-2 text-sm font-medium hover:border-tekst">
          Uitloggen
        </button>
      </form>
      </div>
    </div>
  );
}

export default function Portaal() {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-14">
      <h1 className="text-4xl font-semibold tracking-tight">Je dataportal</h1>
      <div className="mt-6 border-b border-lijn pb-6">
        <Suspense fallback={<p className="text-zacht">Je gegevens worden geladen…</p>}>
          <Welkom />
        </Suspense>
      </div>
      <div className="mt-10 rounded-xl border border-dashed border-lijn bg-vlak p-10">
        <h2 className="text-xl font-semibold">Hier komen je meters</h2>
        <p className="mt-2 max-w-xl leading-relaxed text-zacht">
          Zodra je data binnenkomt, zie je hier per meter je kwartierwaarden,
          je pieken en je downloads.
        </p>
      </div>
    </section>
  );
}
