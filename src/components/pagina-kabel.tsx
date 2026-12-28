"use client";

import { useEffect, useRef, useState } from "react";
import { Beeldmerk } from "./logo";

// Inhoudsopgave links op de startpagina: een kabel met per sectie een meter.
// De stroom loopt mee met het scrollen; bij hover of toetsenbordfocus klapt de lijst uit.
// Volgorde en id's moeten gelijk zijn aan de secties in src/app/page.tsx.
const onderdelen = [
  { id: "start", label: "Start" },
  { id: "speerpunten", label: "Waar we voor staan" },
  { id: "meters", label: "Welke meters" },
  { id: "dataportal", label: "Het dataportal" },
  { id: "demo", label: "Probeer het zelf" },
  { id: "verschil", label: "Wat er anders is" },
  { id: "overstappen", label: "Zo stap je over" },
  { id: "vragen", label: "Veelgestelde vragen" },
  { id: "offerte", label: "Offerte aanvragen" },
];

const RIJ = 40; // hoogte per onderdeel in px
const LAATSTE = onderdelen.length - 1;

export function PaginaKabel() {
  const [actief, setActief] = useState(0);
  const stroom = useRef<HTMLSpanElement>(null);
  const bliksem = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    const meet = () => {
      frame = 0;
      const y = window.scrollY;
      const einde = document.documentElement.scrollHeight - window.innerHeight;
      // Leeslijn: loopt van de bovenrand naar 40% van het scherm
      const lijn = Math.min(y, window.innerHeight * 0.4);
      const toppen = onderdelen.map((o) => document.getElementById(o.id)?.getBoundingClientRect().top ?? Infinity);
      let i = 0;
      toppen.forEach((t, k) => {
        if (t <= lijn + 1) i = k;
      });
      let deel = 0;
      if (y >= einde - 4 && einde > 0) i = LAATSTE;
      else if (i < LAATSTE) deel = Math.min(1, Math.max(0, (lijn - toppen[i]) / (toppen[i + 1] - toppen[i])));
      if (y <= 0) deel = 0;
      const px = (i + deel) * RIJ;
      if (stroom.current) stroom.current.style.transform = `scaleY(${px / (LAATSTE * RIJ)})`;
      if (bliksem.current) bliksem.current.style.transform = `translateY(${px}px)`;
      setActief(i);
    };
    const plan = () => {
      if (!frame) frame = requestAnimationFrame(meet);
    };
    plan();
    window.addEventListener("scroll", plan, { passive: true });
    window.addEventListener("resize", plan);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", plan);
      window.removeEventListener("resize", plan);
    };
  }, []);

  return (
    <nav
      aria-label="Op deze pagina"
      className="pagina-kabel group fixed left-4 top-[calc(50%+36px)] z-20 w-12 -translate-y-1/2 overflow-hidden rounded-2xl border border-lijn bg-vlak/95 py-2 shadow-[0_10px_30px_-14px_rgba(26,35,54,0.35)] transition-[width] duration-300 ease-out hover:w-56 has-[:focus-visible]:w-56 print:hidden"
    >
      <div className="relative">
        {/* kabel met de stroom tot waar je bent */}
        <span aria-hidden="true" className="absolute left-[22px] w-0.5 rounded-full bg-lijn" style={{ top: RIJ / 2, height: LAATSTE * RIJ }}>
          <span ref={stroom} className="absolute inset-0 origin-top rounded-full bg-accent" style={{ transform: "scaleY(0)" }} />
        </span>
        <ol className="relative">
          {onderdelen.map((o, i) => {
            const hier = i === actief;
            const geweest = i <= actief;
            return (
              <li key={o.id}>
                <a
                  href={`#${o.id}`}
                  aria-current={hier ? "location" : undefined}
                  className={`flex w-56 items-center text-sm outline-offset-[-3px] transition-colors ${
                    hier ? "font-semibold text-tekst" : "text-zacht hover:text-tekst"
                  }`}
                  style={{ height: RIJ }}
                >
                  <span aria-hidden="true" className="grid w-[46px] shrink-0 place-items-center">
                    {i === LAATSTE ? (
                      <span className={`rounded-md bg-vlak p-0.5 transition-transform ${hier ? "scale-115" : ""}`}>
                        <Beeldmerk className="h-7 w-auto" />
                      </span>
                    ) : (
                      <Metertje groot={i === 0} aan={geweest} hier={hier} />
                    )}
                  </span>
                  <span className="whitespace-nowrap pl-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100">
                    {o.label}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
        {/* bliksemschicht op de kop van de stroom */}
        <span ref={bliksem} aria-hidden="true" className={`pointer-events-none absolute left-[33px] top-0 grid w-3 place-items-center transition-opacity ${actief === LAATSTE ? "opacity-0" : ""}`} style={{ height: RIJ }}>
          <svg viewBox="-0.6 -1.1 1.2 2.2" className="h-3.5 w-auto">
            <path d="M0.12 -1 L-0.52 0.12 L-0.08 0.12 L-0.2 1 L0.52 -0.2 L0.06 -0.2 L0.42 -1 Z" fill="var(--color-data)" />
          </svg>
        </span>
      </div>
    </nav>
  );
}

function Metertje({ groot, aan, hier }: { groot: boolean; aan: boolean; hier: boolean }) {
  return (
    <svg
      viewBox="0 0 18 24"
      className={`w-auto transition-transform duration-300 ${groot ? "h-7" : "h-[22px]"} ${hier ? "scale-115" : ""}`}
    >
      <rect x="1" y="1" width="16" height="22" rx="3" fill={aan ? "var(--color-inkt)" : "var(--color-as)"} stroke="var(--color-vlak)" strokeWidth="2" />
      <rect x="4.5" y="5" width="9" height="5.5" rx="1" fill={aan ? "var(--color-accent)" : "var(--color-vlak-licht)"} />
      <circle cx="9" cy="16" r="1.8" fill={hier ? "var(--color-accent)" : "var(--color-vlak-licht)"} opacity={hier ? 1 : 0.6} />
    </svg>
  );
}
