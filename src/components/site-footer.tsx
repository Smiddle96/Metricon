import Link from "next/link";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-lijn bg-diep text-tekst">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-tekst/75">
            Meetbedrijf voor hoofdmeters elektriciteit, tussenmeters, brutoproductiemeters en MLOEA&apos;s,
            met een dataportal waarin je je meetdata in één klik downloadt.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Metricon</h2>
          <ul className="mt-3 space-y-2 text-sm text-tekst/75">
            <li><Link href="/#meters" className="hover:text-tekst">Meters</Link></li>
            <li><Link href="/#dataportal" className="hover:text-tekst">Dataportal</Link></li>
            <li><Link href="/kennisbank" className="hover:text-tekst">Kennisbank</Link></li>
            <li><Link href="/over-ons" className="hover:text-tekst">Over ons</Link></li>
            <li><Link href="/#offerte" className="hover:text-tekst">Offerte aanvragen</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Klanten</h2>
          <ul className="mt-3 space-y-2 text-sm text-tekst/75">
            <li><Link href="/inloggen" className="hover:text-tekst">Inloggen</Link></li>
            <li><Link href="/privacy" className="hover:text-tekst">Privacyverklaring</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-tekst/15">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-tekst/60">
          © 2026 Metricon
        </p>
      </div>
    </footer>
  );
}
