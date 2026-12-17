"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string; icoon: React.ReactNode; exact?: boolean };

const i = (d: string) => (
  <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const items: Item[] = [
  { href: "/portaal", label: "Dataportaal", icoon: i("M3 16h14M5 13l3-4 3 2 4-6"), exact: true },
  { href: "/portaal/netkosten", label: "Netkosten", icoon: i("M4 16V9M8 16V6M12 16v-4M16 16V4") },
  { href: "/portaal/downloads", label: "Downloads", icoon: i("M10 3v10M6 9l4 4 4-4M4 16h12") },
  { href: "/portaal/aansluitingen", label: "Aansluitingen & contracten", icoon: i("M4 4h12v12H4zM4 8h12M8 8v8") },
  { href: "/portaal/gegevens", label: "Mijn gegevens", icoon: i("M10 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 17c1-3 3.5-4.5 6-4.5s5 1.5 6 4.5") },
];

export function OmgevingNav({ beheerder }: { beheerder: boolean }) {
  const pad = usePathname() ?? "";
  return <NavLijst beheerder={beheerder} pad={pad} />;
}

/** Zonder actieve markering, voor tijdens het laden. */
export function OmgevingNavStatisch() {
  return <NavLijst beheerder={false} pad="" />;
}

function NavLijst({ beheerder, pad }: { beheerder: boolean; pad: string }) {
  const lijst: Item[] = beheerder
    ? [...items, { href: "/beheer", label: "Beheer", icoon: i("M10 3l6 3v4c0 4-3 6.5-6 7-3-.5-6-3-6-7V6z") }]
    : items;

  return (
    <nav aria-label="Mijn omgeving" className="px-3">
      <ul className="flex gap-1 overflow-x-auto pb-3 lg:flex-col lg:overflow-visible lg:pb-0">
        {lijst.map((it) => {
          const actief = it.exact
            ? pad === it.href
            : pad === it.href ||
              pad.startsWith(`${it.href}/`) ||
              (it.href === "/portaal/aansluitingen" && pad.startsWith("/portaal/contracten"));
          return (
            <li key={it.href} className="shrink-0">
              <Link
                href={it.href}
                aria-current={actief ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                  actief ? "bg-vlak-licht text-tekst" : "text-zacht hover:bg-vlak hover:text-tekst"
                }`}
              >
                <span className={actief ? "text-accent" : ""}>{it.icoon}</span>
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
