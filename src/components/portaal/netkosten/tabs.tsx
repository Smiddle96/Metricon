"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/portaal/netkosten", label: "Nettarieven per netbeheerder" },
  { href: "/portaal/netkosten/aansluitingen", label: "Netkosten per aansluiting" },
  { href: "/portaal/netkosten/2028", label: "Doorkijk 2028" },
];

export function NetkostenTabs() {
  const pad = usePathname() ?? "";
  return (
    <nav aria-label="Netkosten" className="-mt-4 mb-8 flex gap-1 overflow-x-auto border-b border-lijn">
      {TABS.map((t) => {
        const actief = pad === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={actief ? "page" : undefined}
            className={`shrink-0 border-b-2 px-4 py-2.5 text-sm transition-colors ${
              actief ? "border-accent text-tekst" : "border-transparent text-zacht hover:text-tekst"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
