"use server";

import { createClient } from "@/lib/supabase/server";

export type AanvraagStatus = {
  ok: boolean;
  melding: string;
  velden?: Partial<Record<"naam" | "bedrijf" | "email" | "metertypes" | "toestemming", string>>;
};

const emailPatroon = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const METERTYPES = ["hoofdmeter", "tussenmeter", "brutoproductiemeter"];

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
  const aansluitingen = String(form.get("aansluitingen") ?? "").trim();
  const metertypes = form
    .getAll("metertypes")
    .map(String)
    .filter((m) => METERTYPES.includes(m));
  const ean = String(form.get("ean") ?? "").trim();
  const bericht = String(form.get("bericht") ?? "").trim();
  const toestemming = form.get("toestemming") === "ja";

  const velden: AanvraagStatus["velden"] = {};
  if (!naam) velden.naam = "Vul je naam in.";
  if (!bedrijf) velden.bedrijf = "Vul de naam van je bedrijf in.";
  if (!emailPatroon.test(email)) velden.email = "Vul een geldig e-mailadres in.";
  if (metertypes.length === 0) velden.metertypes = "Kies minstens één type meter.";
  if (!toestemming)
    velden.toestemming = "Geef toestemming om contact met je op te nemen.";
  if (Object.keys(velden).length > 0) {
    return { ok: false, melding: "Controleer de gemarkeerde velden.", velden };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("aanvragen").insert({
    naam: naam.slice(0, 200),
    bedrijf: bedrijf.slice(0, 200),
    email: email.slice(0, 320),
    telefoon: telefoon.slice(0, 50) || null,
    aansluitingen: aansluitingen || null,
    metertypes: metertypes.join(","),
    ean: ean.slice(0, 200) || null,
    bericht: bericht.slice(0, 4000) || null,
    bron: "website",
  });

  if (error) {
    console.error("Aanvraag opslaan mislukt:", error.message);
    return {
      ok: false,
      melding:
        "Je aanvraag is niet verstuurd door een storing aan onze kant. Probeer het later opnieuw.",
    };
  }

  return {
    ok: true,
    melding: "Bedankt, je offerteaanvraag is ontvangen. We nemen zo snel mogelijk contact met je op.",
  };
}
