import Link from "next/link";
import { Logo } from "./logo";

const links = [
  { href: "/#platform", label: "Platform" },
  { href: "/#overstappen", label: "Overstappen" },
  { href: "/over-ons", label: "Over ons" },
  { href: "/#vragen", label: "Vragen" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-lijn bg-krijt/90 backdrop-blur supports-[backdrop-filter]:bg-krijt/75 sticky top-0 z-30">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-4">
        <Link href="/" aria-label="Metricon, naar de startpagina">
          <Logo />
        </Link>
        <nav aria-label="Hoofdmenu" className="hidden md:block">
          <ul className="flex items-center gap-7 text-[15px] text-inkt-zacht">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-inkt">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3 text-[15px]">
          <Link
            href="/inloggen"
            className="rounded-md px-3 py-2 text-inkt-zacht hover:text-inkt"
          >
            Inloggen
          </Link>
          <Link
            href="/#aanmelden"
            className="rounded-md bg-inkt px-4 py-2 font-medium text-papier hover:bg-inkt-zacht"
          >
            Aanmelden
          </Link>
        </div>
      </div>
      <nav aria-label="Hoofdmenu mobiel" className="border-t border-lijn md:hidden">
        <ul className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-5 py-2 text-sm text-inkt-zacht">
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
