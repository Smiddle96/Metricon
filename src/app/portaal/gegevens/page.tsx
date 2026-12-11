import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { Kaart, PaginaKop } from "@/components/omgeving/kop";
import { GegevensFormulier } from "./formulier";

export const metadata: Metadata = { title: "Mijn gegevens", robots: { index: false } };

async function Inhoud() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: contact } = await supabase
    .from("contactpersonen")
    .select("naam, telefoon, klant_id, klanten(bedrijfsnaam, kvk, btw_nummer, factuur_email, straat, postcode, plaats)")
    .eq("user_id", user?.id ?? "")
    .maybeSingle();

  if (!contact) {
    return (
      <Kaart>
        <p className="text-zacht">Er zijn nog geen bedrijfsgegevens aan je account gekoppeld. Neem contact met ons op.</p>
      </Kaart>
    );
  }
  const k = (Array.isArray(contact.klanten) ? contact.klanten[0] : contact.klanten) as Record<string, string | null> | null;
  const s = (x: string | null | undefined) => x ?? "";

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <Kaart>
        <GegevensFormulier
          g={{
            bedrijfsnaam: s(k?.bedrijfsnaam),
            kvk: s(k?.kvk),
            btw_nummer: s(k?.btw_nummer),
            factuur_email: s(k?.factuur_email),
            straat: s(k?.straat),
            postcode: s(k?.postcode),
            plaats: s(k?.plaats),
            naam: s(contact.naam),
            telefoon: s(contact.telefoon),
            email: user?.email ?? "",
          }}
        />
      </Kaart>
      <div className="space-y-6">
        <Kaart titel="Wachtwoord">
          <p className="text-sm text-zacht">Kies een nieuw wachtwoord van minstens 10 tekens.</p>
          <Link href="/account/nieuw-wachtwoord" className="mt-4 inline-block rounded-md border border-tekst/25 px-4 py-2 text-sm hover:border-tekst">
            Wachtwoord wijzigen
          </Link>
        </Kaart>
        <Kaart titel="Je gegevens">
          <p className="text-sm leading-relaxed text-zacht">
            We gebruiken deze gegevens voor je contract en je facturen. Lees meer in onze{" "}
            <Link href="/privacy" className="underline underline-offset-2">privacyverklaring</Link>.
          </p>
        </Kaart>
      </div>
    </div>
  );
}

export default function Gegevens() {
  return (
    <div className="mx-auto max-w-6xl">
      <PaginaKop titel="Mijn gegevens" tekst="Bekijk en wijzig je bedrijfs- en contactgegevens." />
      <Suspense fallback={<p className="text-zacht">Je gegevens worden geladen…</p>}>
        <Inhoud />
      </Suspense>
    </div>
  );
}
