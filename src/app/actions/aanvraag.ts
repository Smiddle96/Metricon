"use server";

import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { meldNieuweAanvraag } from "@/lib/melding";
import { METERTYPES as METERTYPES_LIJST } from "@/lib/beheer/constanten";

export type AanvraagStatus = {
  ok: boolean;
  melding: string;
  velden?: Partial<
    Record<"naam" | "bedrijf" | "email" | "metertypes" | "toestemming" | "kvk" | "huidig_tarief", string>
  >;
};

const emailPatroon = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const METERTYPES: readonly string[] = METERTYPES_LIJST;
const VERMOGENSKLASSEN = ["tot_1mw", "1_2mw", "boven_2mw", "onbekend"];

export async function verstuurAanvraag(
  _vorige: AanvraagStatus | null,
  form: FormData,
): Promise<AanvraagStatus> {
  // Honeypot: echte bezoekers vullen dit verborgen veld niet in.
  if (String(form.get("website") ?? "").trim() !== "") {
    return { ok: true, melding: "Bedankt, je offerteaanvraag is ontvangen." };
  }

  const naam = String(form.get("naam") ?? "").trim();
  const bedrijf = String(form.get("bedrijf") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const telefoon = String(form.get("telefoon") ?? "").trim();
  const kvk = String(form.get("kvk") ?? "").replace(/\s/g, "");
  const aansluitingen = String(form.get("aansluitingen") ?? "").trim();
  const metertypes = form
    .getAll("metertypes")
    .map(String)
    .filter((m) => METERTYPES.includes(m));
  const klasseInvoer = String(form.get("vermogensklasse") ?? "");
  const vermogensklasse = VERMOGENSKLASSEN.includes(klasseInvoer) ? klasseInvoer : null;
  const realtime = form.get("realtime") === "ja";
  const ean = String(form.get("ean") ?? "").trim();
  const huidigMeetbedrijf = String(form.get("huidig_meetbedrijf") ?? "").trim();
  const einddatumInvoer = String(form.get("einddatum_contract") ?? "").trim();
  const einddatum = /^\d{4}-\d{2}-\d{2}$/.test(einddatumInvoer) ? einddatumInvoer : null;
  const tariefInvoer = String(form.get("huidig_tarief") ?? "").trim().replace(",", ".");
  const huidigTarief = tariefInvoer === "" ? null : Number(tariefInvoer);
  const bericht = String(form.get("bericht") ?? "").trim();
  const toestemming = form.get("toestemming") === "ja";

  const velden: AanvraagStatus["velden"] = {};
  if (!naam) velden.naam = "Vul je naam in.";
  if (!bedrijf) velden.bedrijf = "Vul de naam van je bedrijf in.";
  if (!emailPatroon.test(email)) velden.email = "Vul een geldig e-mailadres in.";
  if (metertypes.length === 0) velden.metertypes = "Kies minstens één type meter.";
  if (kvk && !/^\d{8}$/.test(kvk)) velden.kvk = "Een KvK-nummer heeft 8 cijfers.";
  if (huidigTarief !== null && (!Number.isFinite(huidigTarief) || huidigTarief < 0 || huidigTarief >= 10000)) {
    velden.huidig_tarief = "Vul een bedrag in, bijvoorbeeld 85,00.";
  }
  if (!toestemming)
    velden.toestemming = "Geef toestemming om contact met je op te nemen.";
  if (Object.keys(velden).length > 0) {
    return { ok: false, melding: "Controleer de gemarkeerde velden.", velden };
  }

  const rij = {
    naam: naam.slice(0, 200),
    bedrijf: bedrijf.slice(0, 200),
    email: email.slice(0, 320),
    telefoon: telefoon.slice(0, 50) || null,
    kvk: kvk || null,
    aansluitingen: aansluitingen || null,
    metertypes: metertypes.join(","),
    vermogensklasse,
    realtime,
    ean: ean.slice(0, 200) || null,
    huidig_meetbedrijf: huidigMeetbedrijf.slice(0, 100) || null,
    einddatum_contract: einddatum,
    huidig_tarief: huidigTarief === null ? null : Math.round(huidigTarief * 100) / 100,
    bericht: bericht.slice(0, 4000) || null,
    bron: "website",
  };

  const supabase = await createClient();
  const { error } = await supabase.from("aanvragen").insert(rij);

  if (error) {
    console.error("Aanvraag opslaan mislukt:", error.message);
    return {
      ok: false,
      melding:
        "Je aanvraag is niet verstuurd door een storing aan onze kant. Probeer het later opnieuw.",
    };
  }

  // Seintje naar Metricon, na het antwoord aan de bezoeker zodat die niet wacht.
  after(() => meldNieuweAanvraag(rij));

  return {
    ok: true,
    melding: "Bedankt, je offerteaanvraag is ontvangen. We nemen zo snel mogelijk contact met je op.",
  };
}
