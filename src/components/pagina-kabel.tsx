"use client";

import { useEffect, useRef, useState } from "react";
import { Beeldmerk } from "./logo";

// Inhoudsopgave links op de startpagina: een kabel met per sectie een meter.
// De stroom loopt mee met het scrollen; bij hover of toetsenbordfocus klapt de lijst uit.
// Volgorde en id's moeten gelijk zijn aan de secties in src/app/page.tsx.
// `x` is de plek van de meter in de strook; een verschil met de vorige geeft een bocht in de kabel.
const onderdelen = [
  { id: "start", label: "Start", x: 22 },
  { id: "speerpunten", label: "Waar we voor staan", x: 22 },
  { id: "meters", label: "Welke meters", x: 42 },
  { id: "dataportaal", label: "Het dataportaal", x: 20 },
  { id: "demo", label: "Probeer het zelf", x: 20 },
  { id: "verschil", label: "Wat er anders is", x: 42 },
  { id: "overstappen", label: "Zo stap je over", x: 42 },
  { id: "vragen", label: "Veelgestelde vragen", x: 18 },
  { id: "offerte", label: "Offerte aanvragen", x: 31 },
];

const LAATSTE = onderdelen.length - 1;
const STROOK = 62; // breedte ingeklapt

/** Vloeiende kabel langs alle meters; loopt altijd omlaag, zodat elke hoogte één punt op de kabel heeft. */
function kabelPad(rij: number) {
  return onderdelen
    .map((o, i) => {
      const y = (i + 0.5) * rij;
      if (i === 0) return `M${o.x} ${y}`;
      const vorige = onderdelen[i - 1];
      const k = rij * 0.62;
      return `C${vorige.x} ${y - rij + k} ${o.x} ${y - k} ${o.x} ${y}`;
    })
    .join(" ");
}

export function PaginaKabel() {
  const [actief, setActief] = useState(0);
  const [rij, setRij] = useState<number | null>(null); // hoogte per onderdeel, volgt de schermhoogte
  const stroom = useRef<SVGPathElement>(null);
  const bliksem = useRef<SVGGElement>(null);

  useEffect(() => {
    let frame = 0;
    const meet = () => {
      frame = 0;
      // Bovenbalk 72 px, plus lucht boven en onder
      const r = Math.min(84, Math.max(44, Math.floor((window.innerHeight - 72 - 64) / onderdelen.length)));
      setRij(r);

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
      else if (i < LAATSTE && y > 0) deel = Math.min(1, Math.max(0, (lijn - toppen[i]) / (toppen[i + 1] - toppen[i])));
      setActief(i);

      const pad = stroom.current;
      if (!pad) return;
      // Zoek het punt op de kabel dat bij deze hoogte hoort
      const doel = (i + deel + 0.5) * r;
      const totaal = pad.getTotalLength();
      let van = 0;
      let tot = totaal;
      for (let n = 0; n < 14; n++) {
        const midden = (van + tot) / 2;
        if (pad.getPointAtLength(midden).y < doel) van = midden;
        else tot = midden;
      }
      const punt = pad.getPointAtLength(tot);
      pad.style.strokeDasharray = `${i === 0 && deel === 0 ? 0 : tot} 9999`;
      bliksem.current?.setAttribute("transform", `translate(${punt.x} ${punt.y})`);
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
  }, [rij]);

  const r = rij ?? 64;
  const pad = kabelPad(r);

  return (
    <nav
      aria-label="Op deze pagina"
      className={`pagina-kabel group fixed left-2.5 top-[calc(50%+36px)] z-20 w-[62px] -translate-y-1/2 overflow-hidden rounded-[28px] border border-lijn bg-vlak py-1 shadow-[0_10px_30px_-14px_rgba(26,35,54,0.35)] transition-[width,opacity] duration-300 ease-out hover:w-60 has-[:focus-visible]:w-60 print:hidden ${rij === null ? "opacity-0" : ""}`}
    >
      <div className="relative">
        <svg aria-hidden="true" width={STROOK} height={onderdelen.length * r} className="absolute left-0 top-0" fill="none" strokeLinecap="round">
          <path d={pad} stroke="var(--color-lijn)" strokeWidth="3" />
          <path ref={stroom} d={pad} stroke="var(--color-accent)" strokeWidth="3" strokeLinecap="butt" strokeDasharray="0 9999" />
          {/* bliksemschicht op de kop van de stroom; verdwijnt achter elke meter */}
          <g ref={bliksem}>
            <path
              d="M0.12 -1 L-0.52 0.12 L-0.08 0.12 L-0.2 1 L0.52 -0.2 L0.06 -0.2 L0.42 -1 Z"
              transform="scale(10)"
              fill="var(--color-data)"
              stroke="var(--color-vlak)"
              strokeWidth="0.45"
              strokeLinejoin="round"
              paintOrder="stroke"
            />
          </g>
        </svg>
        <ol className="relative">
          {onderdelen.map((o, i) => {
            const hier = i === actief;
            return (
              <li key={o.id}>
                <a
                  href={`#${o.id}`}
                  aria-current={hier ? "location" : undefined}
                  className={`relative flex w-60 items-center text-sm outline-offset-[-3px] transition-colors ${
                    hier ? "font-semibold text-tekst" : "text-zacht hover:text-tekst"
                  }`}
                  style={{ height: r, paddingLeft: STROOK + 6 }}
                >
                  <span aria-hidden="true" className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: o.x }}>
                    {i === LAATSTE ? (
                      <span className={`block transition-transform duration-300 ${hier ? "scale-115" : ""}`}>
                        <Beeldmerk className="h-9 w-auto" />
                      </span>
                    ) : (
                      <Metertje groot={i === 0} aan={i <= actief} hier={hier} />
                    )}
                  </span>
                  <span className="whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-has-[:focus-visible]:opacity-100">
                    {o.label}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

function Metertje({ groot, aan, hier }: { groot: boolean; aan: boolean; hier: boolean }) {
  return (
    <svg
      viewBox="0 0 18 24"
      className={`block w-auto transition-transform duration-300 ${groot ? "h-8" : "h-[26px]"} ${hier ? "scale-115" : ""}`}
    >
      <rect x="1" y="1" width="16" height="22" rx="3" fill={aan ? "var(--color-inkt)" : "var(--color-as)"} stroke="var(--color-vlak)" strokeWidth="2" />
      <rect x="4.5" y="5" width="9" height="5.5" rx="1" fill={aan ? "var(--color-accent)" : "var(--color-vlak-licht)"} />
      <circle cx="9" cy="16" r="1.8" fill={hier ? "var(--color-accent)" : "var(--color-vlak-licht)"} opacity={hier ? 1 : 0.6} />
    </svg>
  );
}
