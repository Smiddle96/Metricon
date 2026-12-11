import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { uitloggen } from "@/app/inloggen/actions";
import { Dashboard, type PortaalAansluiting } from "@/components/portaal/dashboard";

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

const datumNL = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }); // JJJJ-MM-DD

async function Meters() {
  const supabase = await createClient();
  const { data: rijen } = await supabase
    .from("aansluitingen")
    .select("id, ean, metertype, adres")
    .order("aangemaakt_op");

  const aansluitingen: PortaalAansluiting[] = await Promise.all(
    (rijen ?? []).map(async (a) => {
      const { data: laatste } = await supabase
        .from("meetwaarden")
        .select("tijdstip")
        .eq("aansluiting_id", a.id)
        .order("tijdstip", { ascending: false })
        .limit(1)
        .maybeSingle();
      return {
        ...a,
        laatsteDatum: laatste ? datumNL.format(new Date(laatste.tijdstip)) : null,
      };
    }),
  );

  return <Dashboard aansluitingen={aansluitingen} />;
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
      <div className="mt-8">
        <Suspense fallback={<p className="text-zacht">Je meters worden geladen…</p>}>
          <Meters />
        </Suspense>
      </div>
    </section>
  );
}
