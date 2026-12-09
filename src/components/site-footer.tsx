import Link from "next/link";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-inkt text-krijt">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-krijt/75">
            Meetbedrijf voor hoofdmeters, tussenmeters en brutoproductiemeters,
            met een dataportal waarin je je meetdata in één klik downloadt.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Metricon</h2>
          <ul className="mt-3 space-y-2 text-sm text-krijt/75">
            <li><Link href="/#meters" className="hover:text-krijt">Meters</Link></li>
            <li><Link href="/#dataportal" className="hover:text-krijt">Dataportal</Link></li>
            <li><Link href="/over-ons" className="hover:text-krijt">Over ons</Link></li>
            <li><Link href="/#offerte" className="hover:text-krijt">Offerte aanvragen</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Klanten</h2>
          <ul className="mt-3 space-y-2 text-sm text-krijt/75">
            <li><Link href="/inloggen" className="hover:text-krijt">Inloggen</Link></li>
            <li><Link href="/privacy" className="hover:text-krijt">Privacyverklaring</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-krijt/15">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-krijt/60">
          © 2026 Metricon
        </p>
      </div>
    </footer>
  );
}
