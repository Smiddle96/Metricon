import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacyverklaring",
  robots: { index: false },
};

// CONCEPT: laat deze tekst toetsen voordat de site echt live gaat.
// Vul bedrijfsgegevens (rechtsvorm, KvK, adres, contactadres) aan.
export default function Privacy() {
  return (
    <article className="mx-auto max-w-2xl px-5 pt-14 leading-relaxed text-zacht sm:pt-20">
      <h1 className="text-4xl font-semibold tracking-tight text-tekst">Privacyverklaring</h1>
      <p className="mt-4 rounded-md bg-accent-zacht px-4 py-3 text-sm text-tekst">
        Dit is een conceptversie. De definitieve verklaring volgt voor de start
        van onze dienstverlening.
      </p>

      <h2 className="mt-10 text-xl font-semibold text-tekst">Welke gegevens we verwerken</h2>
      <p className="mt-3">
        Als je via onze website een offerte aanvraagt, verwerken we je naam,
        bedrijfsnaam, e-mailadres, telefoonnummer (als je dat invult), de meters
        die je nodig hebt, je EAN-code (als je die invult) en je toelichting.
      </p>

      <h2 className="mt-8 text-xl font-semibold text-tekst">Waarvoor</h2>
      <p className="mt-3">
        We gebruiken deze gegevens alleen om contact met je op te nemen over je
        aanvraag en om je een offerte te kunnen sturen.
      </p>

      <h2 className="mt-8 text-xl font-semibold text-tekst">Chatassistent</h2>
      <p className="mt-3">
        De chatassistent op onze website geeft geautomatiseerde antwoorden. We
        slaan je chatberichten niet op.
      </p>

      <h2 className="mt-8 text-xl font-semibold text-tekst">Bewaartermijn en je rechten</h2>
      <p className="mt-3">
        We bewaren je gegevens niet langer dan nodig. Je kunt ons altijd vragen
        je gegevens in te zien, te corrigeren of te verwijderen.
      </p>
    </article>
  );
}
