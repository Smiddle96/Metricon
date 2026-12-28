import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { dienstenSchema, faqSchema } from "@/lib/schema";
import { Terrein } from "@/components/terrein/terrein";
import { PaginaKabel } from "@/components/pagina-kabel";
import { PortaalScroll } from "@/components/portaal-scroll";
import { PortaalDemo } from "@/components/portaal-demo";
import { AanvraagForm } from "@/components/aanvraag-form";
import { faqItems } from "@/lib/kennisbank";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const pijlers = [
  {
    titel: "Razendsnelle klantenservice",
    tekst:
      "Veel vragen beantwoorden we direct, ook 's avonds via de chat. Wat maatwerk vraagt, pakt een medewerker meteen op. Geen wachtrij, geen doorverbinden.",
  },
  {
    titel: "Scherpe prijzen",
    tekst:
      "Een vaste prijs per meter, zonder verrassingen achteraf. Het dataportaal zit erbij inbegrepen.",
  },
  {
    titel: "Een dataportaal dat werkt",
    tekst:
      "Al je meters op één plek, per kwartier, met analyses die je iets vertellen. En je data download je in één klik.",
  },
];

const meters = [
  {
    naam: "Hoofdmeters elektriciteit",
    slug: "hoofdmeter-elektriciteit",
    wat: "Meet wat je grootverbruikaansluiting afneemt en teruglevert.",
    waarvoor: "De basis voor de facturen van je netbeheerder en energieleverancier. Bij een aansluiting groter dan 3x80A kies je zelf je meetbedrijf.",
  },
  {
    naam: "Tussenmeters",
    slug: "tussenmeter",
    wat: "Meten een deel van je verbruik achter de hoofdmeter.",
    waarvoor: "Inzicht per gebouw, huurder of installatie, zoals een laadplein of koelinstallatie. Handig om kosten door te belasten.",
  },
  {
    naam: "Brutoproductiemeters",
    slug: "brutoproductiemeter",
    wat: "Meten hoeveel stroom je installatie opwekt, bijvoorbeeld zonnepanelen.",
    waarvoor: "Onder meer nodig voor SDE++ en voor garanties van oorsprong.",
  },
  {
    naam: "MLOEA's",
    slug: "mloea",
    wat: "Meerdere leveranciers op één aansluiting: een eigen meting per allocatiepunt.",
    waarvoor: "Een eigen contract voor bijvoorbeeld je zonne-installatie of laadplein, zonder extra netaansluiting.",
  },
];

const functies = [
  {
    titel: "Realtime waar het kan",
    tekst: "Verbruik, teruglevering en productie per kwartier, dag, maand en jaar. Realtime als je meting dat ondersteunt.",
  },
  {
    titel: "Basislast en zonnestroom",
    tekst: "Wat er 's nachts en in het weekend doorloopt, en hoeveel van je eigen zonnestroom je zelf gebruikt.",
  },
  {
    titel: "Rapport in je mailbox",
    tekst: "Elke maand of elk kwartaal een overzicht per meter, zonder dat je hoeft in te loggen.",
  },
];

const verschillen = [
  {
    nu: "Dagen wachten op antwoord van een klantenservice.",
    metricon: "Direct antwoord, en een medewerker die je vraag meteen oppakt.",
  },
  {
    nu: "Een tarief dat jaren meeloopt zonder dat iemand er nog naar kijkt.",
    metricon: "Een scherpe, vaste prijs per meter.",
  },
  {
    nu: "Een portaal waar je je data maar moeizaam uit krijgt.",
    metricon: "Downloaden in één klik, in het formaat dat je nodig hebt.",
  },
  {
    nu: "Achteraf ontdekken dat je boven je transportvermogen zat.",
    metricon: "Een melding zodra je de drempel nadert die je zelf instelt.",
  },
];

const stappen = [
  {
    titel: "Offerte aanvragen",
    tekst: "Geef door welke meters je nodig hebt. Heb je je EAN-code bij de hand, dan rekenen we direct je prijs uit.",
  },
  {
    titel: "Akkoord en tekenen",
    tekst: "Je krijgt een vaste prijs per meter en tekent digitaal. We kijken samen naar de einddatum van je huidige contract.",
  },
  {
    titel: "Wij regelen de overstap",
    tekst: "We regelen de overstap van je huidige meetbedrijf en plaatsen nieuwe meters waar nodig. Je hoort van ons waar we staan.",
  },
  {
    titel: "Inloggen",
    tekst: "Zodra je data binnenkomt, log je in op het dataportaal. Collega's geef je zelf toegang.",
  },
];

export default function Home() {
  return (
    <>
      <JsonLd data={dienstenSchema(meters)} />
      <JsonLd data={faqSchema(faqItems)} />
      {/* Hero */}
      <PaginaKabel />
      <div id="start" className="hero-achtergrond scroll-mt-24">
      <section className="mx-auto w-full max-w-6xl px-5 pt-14 sm:pt-20">
        <div className="grid gap-8 md:grid-cols-[1.25fr_1fr] md:items-end">
          <h1 className="text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.02em] sm:text-[3.6rem]">
            Het meetbedrijf dat snel antwoordt en je data gewoon laat downloaden.
          </h1>
          <div className="max-w-md">
            <p className="text-lg leading-relaxed text-zacht">
              Metricon verzorgt hoofdmeters elektriciteit, tussenmeters, brutoproductiemeters en MLOEA&apos;s
              voor grootverbruik. Tegen een scherpe prijs, met een dataportaal
              waarin je je meetdata ziet en in één klik downloadt.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="#offerte" className="rounded-md bg-accent px-5 py-3 font-medium text-inkt hover:bg-accent-licht">
                Offerte aanvragen
              </Link>
              <Link href="/inloggen" className="rounded-md border border-tekst/30 px-5 py-3 font-medium hover:border-tekst">
                Inloggen
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-4 sm:mt-0">
          <Terrein />
        </div>
      </section>
      </div>

      {/* Pijlers */}
      <section id="speerpunten" className="mx-auto w-full max-w-6xl px-5 pt-24">
        <h2 className="sr-only">Waar Metricon voor staat</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {pijlers.map((p) => (
            <div key={p.titel} className="op-donker rounded-xl bg-diep p-6 sm:p-7">
              <span aria-hidden="true" className="mb-5 block h-1 w-10 rounded-full bg-accent" />
              <h3 className="text-2xl font-semibold tracking-tight">{p.titel}</h3>
              <p className="mt-3 leading-relaxed text-zacht">{p.tekst}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Meters */}
      <section id="meters" className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 pt-24">
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Welke meters we verzorgen</h2>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-zacht">
          Eén meetbedrijf voor al je meters. Plaatsen, beheren, uitlezen en de
          data in je dataportaal.
        </p>
        <div className="mt-10 overflow-hidden rounded-xl border border-lijn bg-vlak">
          {meters.map((m, i) => (
            <div
              key={m.naam}
              className={`grid gap-3 p-6 sm:p-8 md:grid-cols-[14rem_1fr_1fr] md:gap-10 ${i > 0 ? "border-t border-lijn" : ""}`}
            >
              <h3 className="text-xl font-semibold">{m.naam}</h3>
              <p className="leading-relaxed">{m.wat}</p>
              <p className="leading-relaxed text-zacht">
                {m.waarvoor}{" "}
                <Link href={`/kennisbank/${m.slug}`} className="whitespace-nowrap text-accent-tekst hover:underline">
                  Lees meer<span className="sr-only"> over {m.naam}</span>
                </Link>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Dataportaal */}
      <div className="pt-16">
        <PortaalScroll />
      </div>
      <PortaalDemo />
      <section className="mx-auto w-full max-w-6xl px-5 pt-20">
        <h2 className="text-xl font-semibold tracking-tight">Verder in het dataportaal</h2>
        <dl className="mt-6 grid gap-x-12 gap-y-8 border-t border-lijn pt-8 sm:grid-cols-3">
          {functies.map((f) => (
            <div key={f.titel}>
              <dt className="font-semibold">{f.titel}</dt>
              <dd className="mt-2 leading-relaxed text-zacht">{f.tekst}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Verschil */}
      <section id="verschil" className="scroll-mt-16 mt-24 op-donker zeshoek-patroon bg-diep py-20 text-tekst">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Wat er anders is bij Metricon
          </h2>
          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="border-b border-tekst/25 text-sm text-tekst/70">
                  <th scope="col" className="w-1/2 py-3 pr-6 font-medium">Wat je vaak gewend bent</th>
                  <th scope="col" className="w-1/2 py-3 font-medium text-accent-tekst">Bij Metricon</th>
                </tr>
              </thead>
              <tbody>
                {verschillen.map((r) => (
                  <tr key={r.nu} className="border-b border-tekst/15 align-top">
                    <td className="py-5 pr-6 text-tekst/70">{r.nu}</td>
                    <td className="py-5 text-lg">{r.metricon}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Overstappen */}
      <section id="overstappen" className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 pt-24">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Zo stap je over</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-4">
          {stappen.map((s, i) => (
            <li key={s.titel} className="border-t border-lijn pt-5">
              <span className="text-sm font-semibold text-zacht">Stap {i + 1}</span>
              <h3 className="mt-1 text-lg font-semibold">{s.titel}</h3>
              <p className="mt-2 leading-relaxed text-zacht">{s.tekst}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ */}
      <section id="vragen" className="mx-auto w-full max-w-3xl scroll-mt-24 px-5 pt-24">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Veelgestelde vragen</h2>
        <div className="mt-8 divide-y divide-lijn border-y border-lijn">
          {faqItems.map((item) => (
            <details key={item.id} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium">
                {item.vraag}
                <span aria-hidden="true" className="text-2xl leading-none text-accent-tekst transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 leading-relaxed text-zacht">{item.antwoord}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-zacht">
          Staat je vraag er niet bij? Stel hem aan de assistent rechtsonder, of
          zet hem in het formulier hieronder.
        </p>
      </section>

      {/* Offerte */}
      <section id="offerte" className="mx-auto w-full max-w-6xl scroll-mt-24 px-5 pt-24">
        <div className="grid gap-12 md:grid-cols-[1fr_1.5fr]">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Offerte aanvragen</h2>
            <p className="mt-4 leading-relaxed text-zacht">
              Vertel welke meters je nodig hebt. Je krijgt een vaste prijs per
              meter, zonder verplichtingen.
            </p>
          </div>
          <AanvraagForm />
        </div>
      </section>
    </>
  );
}
