import { ArtikelBlokWeergave } from "@/components/kennisbank/artikel-blok";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ARTIKEL_AUTEUR, artikel, artikelen } from "@/lib/artikelen";
import { JsonLd } from "@/components/json-ld";
import { artikelSchema, faqSchema } from "@/lib/schema";

export function generateStaticParams() {
  return artikelen.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = artikel((await params).slug);
  if (!a) return {};
  return {
    title: a.titel,
    description: a.samenvatting,
    alternates: { canonical: `/kennisbank/${a.slug}` },
    openGraph: { type: "article", title: a.titel, description: a.samenvatting },
  };
}

export default async function ArtikelPagina({ params }: { params: Promise<{ slug: string }> }) {
  const a = artikel((await params).slug);
  if (!a) notFound();
  const verder = a.gerelateerd.map(artikel).filter((x) => !!x);

  return (
    <article className="mx-auto w-full max-w-6xl px-5 pb-8 pt-10 sm:pt-14">
      <JsonLd data={artikelSchema(a)} />
      {a.faq && a.faq.length > 0 && <JsonLd data={faqSchema(a.faq)} />}
      <nav aria-label="Kruimelpad" className="text-sm text-zacht">
        <Link href="/kennisbank" className="hover:text-tekst">Kennisbank</Link>
        <span aria-hidden="true" className="px-2">/</span>
        <span>{a.categorie}</span>
      </nav>

      <div className="mt-6 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 [&_dl]:max-w-[68ch] [&_h1]:max-w-[68ch] [&_h2]:max-w-[68ch] [&_p]:max-w-[68ch] [&_ul]:max-w-[68ch]">
          <h1 className="text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-[3rem]">{a.titel}</h1>
          <p className="mt-6 text-xl leading-relaxed text-tekst/90">{a.intro}</p>
          <p className="mt-4 text-sm text-zacht">
            Bijgewerkt op{" "}
            <time dateTime={a.bijgewerkt}>
              {new Intl.DateTimeFormat("nl-NL", { dateStyle: "long", timeZone: "Europe/Amsterdam" }).format(new Date(a.bijgewerkt))}
            </time>{" "}
            · {ARTIKEL_AUTEUR}
          </p>

          {a.secties.map((s) => (
            <section key={s.kop} className="mt-10">
              <h2 className="text-2xl font-semibold tracking-tight">{s.kop}</h2>
              {s.alineas.map((t, i) => (
                <p key={i} className="mt-4 text-[1.0625rem] leading-[1.7] text-zacht">{t}</p>
              ))}
              {s.lijst && (
                <ul className="mt-4 space-y-2">
                  {s.lijst.map((t) => (
                    <li key={t} className="flex gap-3 text-[1.0625rem] leading-[1.6] text-zacht">
                      <span aria-hidden="true" className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      {t}
                    </li>
                  ))}
                </ul>
              )}
              {s.blok && <ArtikelBlokWeergave blok={s.blok} />}
            </section>
          ))}

          {a.faq && a.faq.length > 0 && (
            <section className="mt-12">
              <h2 className="text-2xl font-semibold tracking-tight">Veelgestelde vragen</h2>
              <dl className="mt-4 divide-y divide-lijn border-y border-lijn">
                {a.faq.map((f) => (
                  <div key={f.vraag} className="py-5">
                    <dt className="text-lg font-medium">{f.vraag}</dt>
                    <dd className="mt-2 text-[1.0625rem] leading-[1.7] text-zacht">{f.antwoord}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {a.bronnen && a.bronnen.length > 0 && (
            <section className="mt-10">
              <h2 className="text-sm font-semibold text-zacht">Bronnen</h2>
              <ul className="mt-2 space-y-1 text-sm">
                {a.bronnen.map((b) => (
                  <li key={b.url}>
                    <a href={b.url} className="text-zacht underline underline-offset-2 hover:text-tekst" rel="noopener" target="_blank">
                      {b.titel}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-14 rounded-xl border border-lijn bg-vlak p-6">
            <p className="text-lg font-semibold">Vraag over jouw situatie?</p>
            <p className="mt-2 leading-relaxed text-zacht">
              Vraag een offerte aan of stel je vraag aan de assistent rechtsonder. We kijken met je mee welke meting je nodig hebt.
            </p>
            <Link href="/#offerte" className="mt-4 inline-block rounded-md bg-accent px-4 py-2 font-medium text-inkt hover:bg-accent-licht">
              Offerte aanvragen
            </Link>
          </div>
        </div>

        {verder.length > 0 && (
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-sm font-semibold text-zacht">Lees verder</h2>
            <ul className="mt-3 divide-y divide-lijn border-y border-lijn">
              {verder.map((v) => (
                <li key={v.slug}>
                  <Link href={`/kennisbank/${v.slug}`} className="group block py-4">
                    <span className="font-medium group-hover:text-accent-tekst">{v.titel}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-zacht">{v.samenvatting}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </article>
  );
}
