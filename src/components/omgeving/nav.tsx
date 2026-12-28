"use client";

import Link from "next/link";
import { Fragment } from "react";
import { usePathname } from "next/navigation";

type Sub = { href: string; label: string };
type Item = { href: string; label: string; icoon: React.ReactNode; exact?: boolean; sub?: Sub[] };

const i = (d: string) => (
  <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const items: Item[] = [
  { href: "/portaal", label: "Dashboard", icoon: i("M3 16h14M5 13l3-4 3 2 4-6"), exact: true },
  {
    href: "/portaal/netkosten",
    label: "Netkosten",
    icoon: i("M4 16V9M8 16V6M12 16v-4M16 16V4"),
    sub: [
      { href: "/portaal/netkosten", label: "Nettarieven" },
      { href: "/portaal/netkosten/aansluitingen", label: "Per aansluiting" },
      { href: "/portaal/netkosten/2028", label: "Tijdsafhankelijke tarieven" },
    ],
  },
  { href: "/portaal/congestie", label: "Congestieanalyse", icoon: i("M3 15h14M4 15c2-6 4-9 6-9s4 3 6 9M10 3v2") },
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
          const open = Boolean(it.sub) && (pad === it.href || pad.startsWith(`${it.href}/`));
          return (
            <Fragment key={it.href}>
              <li className="shrink-0">
                <Link
                  href={it.href}
                  aria-current={actief && !open ? "page" : undefined}
                  aria-expanded={it.sub ? open : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                    actief ? "bg-accent/15 text-tekst ring-1 ring-accent/30" : "text-zacht hover:bg-vlak hover:text-tekst"
                  }`}
                >
                  <span className={actief ? "text-accent-tekst" : ""}>{it.icoon}</span>
                  {it.label}
                  {it.sub && (
                    <svg viewBox="0 0 20 20" className={`ml-auto hidden h-3.5 w-3.5 transition-transform lg:block ${open ? "rotate-90" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                      <path d="M8 5l5 5-5 5" />
                    </svg>
                  )}
                </Link>
              </li>
              {open &&
                it.sub!.map((s) => {
                  const subActief = pad === s.href;
                  return (
                    <li key={s.href} className="shrink-0 lg:ml-9">
                      <Link
                        href={s.href}
                        aria-current={subActief ? "page" : undefined}
                        className={`block rounded-md border-l-2 px-3 py-1.5 text-sm transition-colors ${
                          subActief ? "border-accent text-tekst" : "border-lijn text-zacht hover:text-tekst"
                        }`}
                      >
                        {s.label}
                      </Link>
                    </li>
                  );
                })}
            </Fragment>
          );
        })}
      </ul>
    </nav>
  );
}
