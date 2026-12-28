"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { hoofdmenu, type MenuItem, type SubItem } from "@/lib/menu";
import { useIngelogd } from "./account-link";

const Pijl = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 12 12" aria-hidden="true" className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2.5 4.5 6 8l3.5-3.5" />
  </svg>
);

/** Sluit het open menu bij Escape en bij een klik erbuiten. */
function useMenu() {
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const toets = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (ref.current?.contains(document.activeElement))
        ref.current.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus();
      setOpen(null);
    };
    const klik = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", toets);
    document.addEventListener("pointerdown", klik);
    return () => {
      document.removeEventListener("keydown", toets);
      document.removeEventListener("pointerdown", klik);
    };
  }, [open]);
  return { open, setOpen, ref };
}

function SubLijst({ sub, sluit, pad }: { sub: SubItem[]; sluit: () => void; pad: string }) {
  return (
    <ul className="space-y-0.5">
      {sub.map((s) => {
        const hier = pad === s.href;
        return (
          <li key={s.href}>
            <Link
              href={s.href}
              onClick={sluit}
              aria-current={hier ? "page" : undefined}
              className={`block rounded-lg border-l-2 px-3 py-2 hover:bg-vlak-licht ${hier ? "border-accent" : "border-transparent"}`}
            >
              <span className="block text-[15px] font-medium text-tekst">{s.label}</span>
              <span className="block text-sm text-zacht">{s.uitleg}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

const isActief = (item: MenuItem, pad: string) =>
  item.label === "Dataportaal" ? pad.startsWith("/portaal") : !item.href.includes("#") && pad.startsWith(item.href);

/** Bovenbalk op brede schermen: opent bij hover, of met de pijlknop (toetsenbord en aanraken). */
function HoofdMenuBalk({ pad }: { pad: string }) {
  const { open, setOpen, ref } = useMenu();
  const items = hoofdmenu(useIngelogd());
  const wacht = useRef<ReturnType<typeof setTimeout>>(undefined);

  return (
    <nav ref={ref} aria-label="Hoofdmenu" className="hidden lg:block">
      <ul className="flex items-center gap-1 text-[15px] text-zacht">
        {items.map((m) => {
          const uit = open === m.label;
          const kleur = uit || isActief(m, pad) ? "text-tekst" : "hover:text-tekst";
          if (!m.sub)
            return (
              <li key={m.label}>
                <Link href={m.href} className={`block px-3 py-2 ${kleur}`}>{m.label}</Link>
              </li>
            );
          return (
            <li
              key={m.label}
              className="relative"
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                clearTimeout(wacht.current);
                setOpen(m.label);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType !== "mouse") return;
                clearTimeout(wacht.current);
                wacht.current = setTimeout(() => setOpen((o) => (o === m.label ? null : o)), 160);
              }}
              onBlur={(e) => {
                if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen((o) => (o === m.label ? null : o));
              }}
            >
              <span className={`flex items-center ${kleur}`}>
                <Link href={m.href} onClick={() => setOpen(null)} className="py-2 pl-3 pr-1">{m.label}</Link>
                <button
                  type="button"
                  aria-expanded={uit}
                  aria-label={`Submenu ${m.label}`}
                  onClick={(e) => {
                    // Met de muis staat het menu al open door hover; dan openlaten
                    const muis = (e.nativeEvent as PointerEvent).pointerType === "mouse";
                    setOpen(uit && !muis ? null : m.label);
                  }}
                  className="rounded py-3 pl-1 pr-2"
                >
                  <Pijl open={uit} />
                </button>
              </span>
              {/* altijd in de HTML, zodat zoekmachines de links ook zien */}
              <div className={`absolute left-0 top-full w-80 pt-3 ${uit ? "" : "hidden"}`}>
                <div className="rounded-xl border border-lijn bg-vlak p-2 shadow-[0_20px_50px_-12px_rgba(10,15,28,0.6)]">
                  <SubLijst sub={m.sub} sluit={() => setOpen(null)} pad={pad} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Tweede rij op smalle schermen: tik op een onderdeel en de subpagina's klappen eronder uit. */
function MobielMenuBalk({ pad }: { pad: string }) {
  const { open, setOpen, ref } = useMenu();
  const items = hoofdmenu(useIngelogd());
  const actief = items.find((m) => m.label === open);

  return (
    <nav ref={ref} aria-label="Hoofdmenu mobiel" className="relative border-t border-lijn lg:hidden">
      <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2 text-sm text-zacht">
        {items.map((m) => {
          const uit = open === m.label;
          const stijl = `flex items-center gap-1 px-3 py-2.5 ${uit || isActief(m, pad) ? "text-tekst" : ""}`;
          return (
            <li key={m.label} className="shrink-0">
              {m.sub ? (
                <button type="button" aria-expanded={uit} onClick={() => setOpen(uit ? null : m.label)} className={stijl}>
                  {m.label}
                  <Pijl open={uit} />
                </button>
              ) : (
                <Link href={m.href} onClick={() => setOpen(null)} className={stijl}>{m.label}</Link>
              )}
            </li>
          );
        })}
      </ul>
      {actief?.sub && (
        <div className="absolute inset-x-0 top-full max-h-[70vh] overflow-y-auto border-y border-lijn bg-vlak p-3 shadow-[0_20px_40px_-12px_rgba(10,15,28,0.6)]">
          <SubLijst sub={actief.sub} sluit={() => setOpen(null)} pad={pad} />
        </div>
      )}
    </nav>
  );
}

// De huidige pagina is bij vooraf gerenderde routes met parameters nog onbekend;
// tot die er is tonen we hetzelfde menu zonder markering.
function HoofdMenuMetPad() {
  return <HoofdMenuBalk pad={usePathname()} />;
}
function MobielMenuMetPad() {
  return <MobielMenuBalk pad={usePathname()} />;
}

export const HoofdMenu = () => (
  <Suspense fallback={<HoofdMenuBalk pad="" />}>
    <HoofdMenuMetPad />
  </Suspense>
);
export const MobielMenu = () => (
  <Suspense fallback={<MobielMenuBalk pad="" />}>
    <MobielMenuMetPad />
  </Suspense>
);
