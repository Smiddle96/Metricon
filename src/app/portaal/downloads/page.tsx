import type { Metadata } from "next";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { laadAansluitingen } from "@/lib/meetdata/aansluitingen";
import { PaginaKop } from "@/components/omgeving/kop";
import { DownloadFormulier } from "@/components/portaal/download-formulier";

export const metadata: Metadata = { title: "Downloads", robots: { index: false } };

async function Formulier() {
  const supabase = await createClient();
  const aansluitingen = await laadAansluitingen(supabase);
  if (!aansluitingen.length) {
    return <p className="text-zacht">Er zijn nog geen aansluitingen aan je account gekoppeld.</p>;
  }
  return <DownloadFormulier aansluitingen={aansluitingen} />;
}

export default function Downloads() {
  return (
    <div className="mx-auto max-w-5xl">
      <PaginaKop
        titel="Downloads"
        tekst="Kies aansluitingen, periode en interval. Je krijgt één CSV-bestand dat je direct opent in Excel."
      />
      <Suspense fallback={<p className="text-zacht">Je aansluitingen worden geladen…</p>}>
        <Formulier />
      </Suspense>
    </div>
  );
}
