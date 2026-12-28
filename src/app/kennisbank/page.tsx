import type { Metadata } from "next";
import Link from "next/link";
import { artikelen, type Artikel } from "@/lib/artikelen";

export const metadata: Metadata = {
  title: "Kennisbank",
  alternates: { canonical: "/kennisbank" },
  description: "Uitleg over hoofdmeters elektriciteit, tussenmeters, brutoproductiemeters, MLOEA's, het lezen van je meetdata en de tijdsafhankelijke nettarieven vanaf 2028.",
};

const CATEGORIEEN: { naam: Artikel["categorie"]; tekst: string }[] = [
  { naam: "Meters", tekst: "Welke meter meet wat, en wanneer heb je hem nodig." },
  { naam: "Meetdata", tekst: "Hoe je je kwartierwaarden leest en gebruikt." },
  { naam: "Overstappen", tekst: "Van meetbedrijf wisselen zonder gedoe." },
  { naam: "Netkosten", tekst: "Wat je de netbeheerder betaalt en wat er verandert." },
];

export default function Kennisbank() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-8 pt-14 sm:pt-20">
      <h1 className="max-w-3xl text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.02em] sm:text-[3.2rem]">Kennisbank</h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zacht">
        Achtergrond bij meten op grootverbruikaansluitingen. Wat de verschillende meters doen, hoe je je
        meetdata leest en waar je op let als je overstapt.
      </p>

      <div className="mt-14 space-y-14">
        {CATEGORIEEN.map((c) => {
          const lijst = artikelen.filter((a) => a.categorie === c.naam);
          if (!lijst.length) return null;
          return (
            <section key={c.naam} aria-labelledby={`cat-${c.naam}`} className="grid gap-6 border-t border-lijn pt-8 md:grid-cols-[14rem_1fr] md:gap-10">
              <div>
                <h2 id={`cat-${c.naam}`} className="text-xl font-semibold">{c.naam}</h2>
                <p className="mt-2 text-sm leading-relaxed text-zacht">{c.tekst}</p>
              </div>
              <ul className={`grid gap-4 ${lijst.length > 1 ? "sm:grid-cols-2" : ""}`}>
                {lijst.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={`/kennisbank/${a.slug}`}
                      className="group block h-full rounded-xl border border-lijn bg-vlak p-5 transition-colors hover:border-accent/60 focus-visible:border-accent"
                    >
                      <h3 className="text-lg font-semibold group-hover:text-accent-tekst">{a.titel}</h3>
                      <p className="mt-2 leading-relaxed text-zacht">{a.samenvatting}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
