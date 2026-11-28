"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type FormStatus = { ok?: boolean; melding: string } | null;

export async function inloggen(_v: FormStatus, form: FormData): Promise<FormStatus> {
  const email = String(form.get("email") ?? "").trim();
  const wachtwoord = String(form.get("wachtwoord") ?? "");
  if (!email || !wachtwoord) {
    return { melding: "Vul je e-mailadres en wachtwoord in." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password: wachtwoord });
  if (error) {
    return { melding: "Het e-mailadres of wachtwoord klopt niet." };
  }
  redirect("/portaal");
}

export async function wachtwoordVergeten(_v: FormStatus, form: FormData): Promise<FormStatus> {
  const email = String(form.get("email") ?? "").trim();
  if (!email) return { melding: "Vul je e-mailadres in." };

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  const origin = `${proto}://${host}`;

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/account/nieuw-wachtwoord`,
  });
  // Altijd dezelfde melding, zodat niet te achterhalen is welke adressen bestaan.
  return {
    ok: true,
    melding: "Als dit e-mailadres bij ons bekend is, ontvang je binnen enkele minuten een link om een nieuw wachtwoord in te stellen.",
  };
}

export async function nieuwWachtwoord(_v: FormStatus, form: FormData): Promise<FormStatus> {
  const wachtwoord = String(form.get("wachtwoord") ?? "");
  const herhaal = String(form.get("herhaal") ?? "");
  if (wachtwoord.length < 10) return { melding: "Kies een wachtwoord van minstens 10 tekens." };
  if (wachtwoord !== herhaal) return { melding: "De wachtwoorden zijn niet gelijk." };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: wachtwoord });
  if (error) {
    return { melding: "Je wachtwoord is niet gewijzigd. Vraag een nieuwe link aan en probeer het opnieuw." };
  }
  redirect("/portaal");
}

export async function uitloggen() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/inloggen");
}
