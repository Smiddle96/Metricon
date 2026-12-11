import Link from "next/link";
import { Logo } from "./logo";
import { AccountLink } from "./account-link";

const links = [
  { href: "/#meters", label: "Meters" },
  { href: "/#dataportal", label: "Dataportal" },
  { href: "/kennisbank", label: "Kennisbank" },
  { href: "/over-ons", label: "Over ons" },
  { href: "/#vragen", label: "Vragen" },
];

export function SiteHeader() {
  return (
    <header className="print:hidden border-b border-lijn bg-nacht/90 backdrop-blur supports-[backdrop-filter]:bg-nacht/70 sticky top-0 z-30">
      <div className="site-header-binnen mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4">
        <Link href="/" aria-label="Metricon, naar de startpagina">
          <Logo />
        </Link>
        <nav aria-label="Hoofdmenu" className="hidden md:block">
          <ul className="flex items-center gap-7 text-[15px] text-zacht">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-tekst">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3 text-[15px]">
          <AccountLink />
          <Link
            href="/#offerte"
            className="rounded-md bg-accent px-4 py-2 font-medium text-nacht hover:bg-accent-licht"
          >
            <span className="sm:hidden">Offerte</span>
            <span className="hidden sm:inline">Offerte aanvragen</span>
          </Link>
        </div>
      </div>
      <nav aria-label="Hoofdmenu mobiel" className="border-t border-lijn md:hidden">
        <ul className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-5 py-2 text-sm text-zacht">
          {links.map((l) => (
            <li key={l.href} className="shrink-0">
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
