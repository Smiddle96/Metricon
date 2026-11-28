import Link from "next/link";
import { LoadChart } from "@/components/load-chart";
import { AanvraagForm } from "@/components/aanvraag-form";
import { faqItems } from "@/lib/kennisbank";

const functies = [
  {
    titel: "Elk kwartier in beeld",
    tekst: "Verbruik en teruglevering per kwartier, dag, maand en jaar. Realtime als je meting dat ondersteunt.",
  },
  {
    titel: "Downloaden in één klik",
    tekst: "CSV of Excel over elke periode die je kiest, ook voor meerdere aansluitingen tegelijk.",
  },
  {
    titel: "Pieken tegenover je grens",
    tekst: "Zie hoe dicht je bij je gecontracteerd transportvermogen komt, en of je contract nog past.",
  },
  {
    titel: "Basislast en zonnestroom",
    tekst: "Wat er 's nachts en in het weekend doorloopt, en hoeveel van je eigen zonnestroom je zelf gebruikt.",
  },
  {
    titel: "Melding voordat het misgaat",
    tekst: "Stel een drempel in, bijvoorbeeld 90% van je transportvermogen, en krijg bericht als je die nadert.",
  },
  {
    titel: "Rapport in je mailbox",
    tekst: "Elke maand of elk kwartaal een overzicht per aansluiting, zonder dat je hoeft in te loggen.",
  },
];

const verschillen = [
  {
    nu: "Een portaal waar je je data maar moeizaam uit krijgt.",
    metricon: "Exporteren in één klik, in het formaat dat je nodig hebt.",
  },
  {
    nu: "Rijen kwartierwaarden zonder uitleg.",
    metricon: "Analyses die laten zien wat je verbruik betekent voor je contract en je kosten.",
  },
  {
    nu: "Achteraf ontdekken dat je boven je transportvermogen zat.",
    metricon: "Een melding zodra je de drempel nadert die je zelf instelt.",
  },
  {
    nu: "Wachten tot een medewerker tijd heeft voor je vraag.",
    metricon: "Direct antwoord via de chat, en een mens als het ingewikkeld wordt.",
  },
];

const stappen = [
  {
    titel: "Aanvragen",
    tekst: "Je geeft je aansluitgegevens door: de EAN-code en de aansluitwaarde. Weet je die niet, dan zoeken we ze samen op.",
  },
  {
    titel: "Offerte en tekenen",
    tekst: "Je krijgt een vaste prijs per aansluiting per jaar en tekent digitaal. We kijken samen naar de einddatum van je huidige contract.",
  },
  {
    titel: "Overstap",
    tekst: "De overstap wordt voor je geregeld. De meter wordt geplaatst of overgenomen door de meetverantwoordelijke; wij houden je op de hoogte.",
  },
  {
    titel: "Inloggen",
    tekst: "Zodra de meting loopt, log je in en zie je je data. Je kunt collega's toegang geven.",
  },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 pt-14 sm:pt-20">
        <div className="grid gap-8 md:grid-cols-[1.25fr_1fr] md:items-end">
          <h1 className="text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.02em] sm:text-6xl">
            Je meetdata, per kwartier, eindelijk bruikbaar.
          </h1>
          <div className="max-w-md">
            <p className="text-lg leading-relaxed text-inkt-zacht">
              Metricon regelt de meting van je grootverbruikaansluiting en geeft
              je een platform waarin je je verbruik ziet, begrijpt en in één
              klik downloadt.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="#aanmelden" className="rounded-md bg-inkt px-5 py-3 font-medium text-papier hover:bg-inkt-zacht">
                Aanmelden voor de pilot
              </Link>
              <Link href="#platform" className="rounded-md border border-inkt/30 px-5 py-3 font-medium hover:border-inkt">
                Bekijk het platform
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-12 rounded-xl border border-lijn bg-papier px-3 pb-4 pt-5 sm:px-6">
          <LoadChart />
        </div>
      </section>

      {/* Platform */}
      <section id="platform" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-24">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Wat je in het platform doet</h2>
          <p className="mt-4 text-lg leading-relaxed text-inkt-zacht">
            De meting is wettelijk geregeld en bij elk meetbedrijf gelijk. Het
            verschil zit in wat je met de data kunt.
          </p>
        </div>
        <dl className="mt-12 grid gap-x-12 gap-y-10 border-t border-lijn pt-10 sm:grid-cols-2 lg:grid-cols-3">
          {functies.map((f) => (
            <div key={f.titel}>
              <dt className="text-lg font-semibold">{f.titel}</dt>
              <dd className="mt-2 leading-relaxed text-inkt-zacht">{f.tekst}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-10 max-w-2xl text-sm text-leisteen">
          Het platform is in ontwikkeling. Deelnemers aan de pilot bepalen mee
          welke functies er als eerste komen.
        </p>
      </section>

      {/* Verschil */}
      <section className="mt-24 bg-inkt py-20 text-krijt">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Wat er anders is bij Metricon
          </h2>
          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="border-b border-krijt/25 text-sm text-krijt/70">
                  <th scope="col" className="w-1/2 py-3 pr-6 font-medium">Wat je vaak gewend bent</th>
                  <th scope="col" className="w-1/2 py-3 font-medium text-signaal">Bij Metricon</th>
                </tr>
              </thead>
              <tbody>
                {verschillen.map((r) => (
                  <tr key={r.nu} className="border-b border-krijt/15 align-top">
                    <td className="py-5 pr-6 text-krijt/70">{r.nu}</td>
                    <td className="py-5 text-lg">{r.metricon}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Rolverdeling */}
      <section className="mx-auto max-w-6xl px-5 pt-24">
        <div className="grid gap-12 md:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Wie doet wat</h2>
            <p className="mt-4 leading-relaxed text-inkt-zacht">
              Wij zijn je aanspreekpunt en je contractpartij. De meter en de
              officiële meetdata komen van een erkend meetverantwoordelijke
              waarmee we samenwerken. Zo is de meting wettelijk goed geregeld en
              krijg jij een platform dat bij je past.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2">
            <div className="border-t-2 border-inkt pt-4">
              <h3 className="font-semibold">Metricon</h3>
              <ul className="mt-3 space-y-2 text-inkt-zacht">
                <li>Contract en advies</li>
                <li>Facturatie</li>
                <li>Platform, analyses en meldingen</li>
                <li>Vragen en storingsmeldingen</li>
              </ul>
            </div>
            <div className="border-t-2 border-lijn pt-4">
              <h3 className="font-semibold">Erkend meetverantwoordelijke</h3>
              <ul className="mt-3 space-y-2 text-inkt-zacht">
                <li>Plaatsen en certificeren van de meter</li>
                <li>Onderhoud en storingen aan de meter</li>
                <li>Verzamelen en valideren van meetdata</li>
                <li>Doorsturen naar netbeheerder en leverancier</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Overstappen */}
      <section id="overstappen" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-24">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Zo stap je over</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-4">
          {stappen.map((s, i) => (
            <li key={s.titel} className="relative border-t border-lijn pt-5">
              <span className="text-sm font-semibold text-curve">Stap {i + 1}</span>
              <h3 className="mt-1 text-lg font-semibold">{s.titel}</h3>
              <p className="mt-2 leading-relaxed text-inkt-zacht">{s.tekst}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Voor wie */}
      <section className="mx-auto max-w-6xl px-5 pt-24">
        <div className="rounded-xl border border-lijn bg-papier p-8 sm:p-10">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Voor bedrijven met een grootverbruikaansluiting</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-inkt-zacht">
            Metricon is er voor aansluitingen groter dan 3x80A: productie,
            logistiek, retail, vastgoed en bedrijventerreinen. Met meerdere
            aansluitingen zie je alles op één plek. Een groepsweergave voor
            energyhubs en bedrijventerreinen staat op de planning.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="vragen" className="mx-auto max-w-3xl scroll-mt-24 px-5 pt-24">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Veelgestelde vragen</h2>
        <div className="mt-8 divide-y divide-lijn border-y border-lijn">
          {faqItems.map((item) => (
            <details key={item.id} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium">
                {item.vraag}
                <span aria-hidden="true" className="text-2xl leading-none text-curve transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 leading-relaxed text-inkt-zacht">{item.antwoord}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-inkt-zacht">
          Staat je vraag er niet bij? Stel hem aan de assistent rechtsonder, of
          laat hem achter in het formulier hieronder.
        </p>
      </section>

      {/* Aanmelden */}
      <section id="aanmelden" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-24">
        <div className="grid gap-12 md:grid-cols-[1fr_1.5fr]">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Aanmelden voor de pilot</h2>
            <p className="mt-4 leading-relaxed text-inkt-zacht">
              We starten met een kleine groep bedrijven. Je krijgt als eerste
              toegang tot het platform en praat mee over wat we bouwen. Aanmelden
              verplicht je tot niets.
            </p>
          </div>
          <AanvraagForm />
        </div>
      </section>
    </>
  );
}
