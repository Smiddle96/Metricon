import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Over ons",
  alternates: { canonical: "/over-ons" },
  description:
    "Waarom Metricon bestaat, hoe we werken en met wie we samenwerken.",
};

const principes = [
  {
    titel: "Data is van de klant",
    tekst:
      "Je meetdata is van jou. Je moet er zonder gedoe bij kunnen, in het formaat dat je wilt, wanneer je wilt.",
  },
  {
    titel: "Uitleg boven cijfers",
    tekst:
      "Een reeks kwartierwaarden zegt weinig. We laten zien wat je verbruik betekent voor je contract, je kosten en je ruimte op het net.",
  },
  {
    titel: "Snel waar het kan, persoonlijk waar het moet",
    tekst:
      "Veel van ons werk is geautomatiseerd. Daardoor krijg je snel antwoord en houden we onze prijzen scherp. Voor advies, uitzonderingen en klachten spreek je een mens.",
  },
];

export default function OverOns() {
  return (
    <>
      <section className="mx-auto w-full max-w-6xl px-5 pt-14 sm:pt-20">
        <h1 className="max-w-3xl text-[2.4rem] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-5xl">
          We vinden dat meetdata je moet helpen beslissen, niet alleen je
          factuur moet onderbouwen.
        </h1>
        <div className="mt-10 grid gap-10 md:grid-cols-2">
          <p className="text-lg leading-relaxed text-zacht">
            Elk bedrijf met een grootverbruikaansluiting heeft een meetbedrijf.
            Toch weten weinig bedrijven wat hun eigen meetdata ze vertelt. De
            data zit in portalen die lastig werken, en wie haar wil analyseren,
            begint met exporteren en puzzelen.
          </p>
          <p className="text-lg leading-relaxed text-zacht">
            Ondertussen wordt die data belangrijker. Met netcongestie, zonnepanelen
            op het dak en batterijen op het terrein wil je weten hoe dicht je
            bij je grens zit en waar ruimte ligt. Metricon is opgericht door
            mensen die al jaren met bedrijven werken aan inkoop, netcongestie,
            flexibiliteit en energyhubs. We bouwen het meetbedrijf dat we zelf
            hadden willen hebben: snel, scherp geprijsd en met data die je
            gewoon kunt gebruiken.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 pt-24">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Waar we voor staan</h2>
        <dl className="mt-10 grid gap-10 border-t border-lijn pt-10 md:grid-cols-3">
          {principes.map((p) => (
            <div key={p.titel}>
              <dt className="text-lg font-semibold">{p.titel}</dt>
              <dd className="mt-2 leading-relaxed text-zacht">{p.tekst}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 pt-24">
        <div className="rounded-xl border border-lijn bg-vlak p-8 text-tekst sm:p-12">
          <h2 className="max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">
            Eén aanspreekpunt voor al je meters
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-tekst/80">
            Meten is vakwerk met wettelijke eisen. Meters worden geplaatst,
            gecertificeerd en onderhouden volgens die eisen, en de gevalideerde
            meetdata gaat naar netbeheerder en leverancier. Voor jou blijft het
            simpel: één contract, één factuur, één aanspreekpunt en één
            dataportaal voor je hoofdmeters elektriciteit, tussenmeters, brutoproductiemeters en MLOEA&apos;s.
          </p>
        </div>
      </section>

      {/* TODO: teamsectie met namen, rollen en foto's zodra die vastliggen */}

      <section className="mx-auto w-full max-w-6xl px-5 pt-24">
        <div className="op-donker flex flex-col items-start justify-between gap-6 rounded-xl bg-diep p-8 md:flex-row md:items-center">
          <p className="max-w-xl text-xl font-medium">
            Benieuwd wat Metricon voor jouw meters kost?
          </p>
          <Link href="/#offerte" className="rounded-md bg-accent px-5 py-3 font-medium text-inkt hover:bg-accent-licht">
            Offerte aanvragen
          </Link>
        </div>
      </section>
    </>
  );
}
