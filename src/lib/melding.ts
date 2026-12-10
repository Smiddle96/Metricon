// Seintje per mail bij een nieuwe offerteaanvraag, via Resend (resend.com).
// Werkt alleen als RESEND_API_KEY, MELDING_AAN en MELDING_VAN zijn ingesteld;
// anders wordt alleen gelogd. Een mislukte mail mag de aanvraag nooit blokkeren.

type Aanvraag = {
  naam: string;
  bedrijf: string;
  email: string;
  telefoon: string | null;
  metertypes: string;
  aansluitingen: string | null;
  vermogensklasse: string | null;
  bericht: string | null;
};

export async function meldNieuweAanvraag(a: Aanvraag) {
  const sleutel = process.env.RESEND_API_KEY;
  const aan = process.env.MELDING_AAN;
  const van = process.env.MELDING_VAN;
  if (!sleutel || !aan || !van) {
    console.info("Nieuwe aanvraag ontvangen; geen mail verstuurd (Resend niet ingesteld).");
    return;
  }

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.metricon.nu";
  // Platte tekst: geen HTML, dus geen risico dat invoer van bezoekers als opmaak wordt uitgevoerd.
  const tekst = [
    `Nieuwe offerteaanvraag van ${a.bedrijf}`,
    "",
    `Contactpersoon: ${a.naam}`,
    `E-mail: ${a.email}`,
    `Telefoon: ${a.telefoon ?? "-"}`,
    `Meters: ${a.metertypes.split(",").join(", ")}`,
    `Aantal: ${a.aansluitingen ?? "-"}`,
    `Vermogensklasse: ${a.vermogensklasse ?? "-"}`,
    "",
    a.bericht ? `Toelichting:\n${a.bericht}` : "Geen toelichting.",
    "",
    `Bekijk en behandel in het beheer: ${site}/beheer`,
  ].join("\n");

  try {
    const antwoord = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${sleutel}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: van,
        to: aan.split(",").map((s) => s.trim()),
        subject: `Nieuwe offerteaanvraag: ${a.bedrijf.slice(0, 80)}`,
        text: tekst,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!antwoord.ok) {
      console.error("Melding versturen mislukt:", antwoord.status, await antwoord.text());
    }
  } catch (fout) {
    console.error("Melding versturen mislukt:", fout);
  }
}
