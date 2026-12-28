"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { meters, type MeterId } from "./meters";

const TerreinScene = dynamic(() => import("./terrein-scene"), {
  ssr: false,
  loading: () => <Laden />,
});

function Laden() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-zacht">
      3D-weergave wordt geladen…
    </div>
  );
}

class Vangnet extends Component<{ children: ReactNode }, { fout: boolean }> {
  state = { fout: false };
  static getDerivedStateFromError() {
    return { fout: true };
  }
  render() {
    if (this.state.fout)
      return (
        <div className="flex h-full items-center justify-center px-6 text-center text-sm text-zacht">
          Je browser kan de 3D-weergave niet tonen. Hieronder lees je wat elke meter doet.
        </div>
      );
    return this.props.children;
  }
}

const knoppen: { label: string; id: MeterId }[] = [
  { label: "Hoofdmeter", id: "hoofdmeter" },
  { label: "Brutoproductiemeter", id: "bpm" },
  { label: "Tussenmeters", id: "tussen-2" },
];

export function Terrein() {
  const [geselecteerd, kies] = useState<MeterId | null>(null);
  const [rustig, setRustig] = useState(false);
  const [aanraak, setAanraak] = useState(false);
  const [zichtbaar, setZichtbaar] = useState(true);
  const [smal, setSmal] = useState(false);
  const vak = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const grof = window.matchMedia("(pointer: coarse)");
    const klein = window.matchMedia("(max-width: 639px)");
    const update = () => {
      setRustig(rm.matches);
      setAanraak(grof.matches);
      setSmal(klein.matches);
    };
    update();
    [rm, grof, klein].forEach((q) => q.addEventListener("change", update));
    return () => [rm, grof, klein].forEach((q) => q.removeEventListener("change", update));
  }, []);

  useEffect(() => {
    if (!vak.current) return;
    const io = new IntersectionObserver(([e]) => setZichtbaar(e.isIntersecting), { threshold: 0.05 });
    io.observe(vak.current);
    return () => io.disconnect();
  }, []);

  const actief = meters.find((m) => m.id === geselecteerd);
  const isTussen = (id: MeterId | null) => id?.startsWith("tussen");

  return (
    <div>
      <div
        ref={vak}
        className="relative h-[330px] overflow-hidden rounded-2xl border border-lijn bg-nacht sm:h-[560px] lg:h-[620px]"
      >
        <Vangnet>
          <TerreinScene
            geselecteerd={geselecteerd}
            kies={kies}
            beweging={!rustig && zichtbaar}
            draaien={!aanraak}
            wolkjes={!smal}
          />
        </Vangnet>
        <p className="pointer-events-none absolute left-4 top-4 rounded-full border border-lijn bg-nacht/80 px-3 py-1.5 text-xs text-zacht backdrop-blur">
          {aanraak ? "Tik op een meter voor uitleg" : "Klik op een meter voor uitleg · sleep om te draaien"}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Kies een meter">
        {knoppen.map((k) => {
          const aan = k.id === "tussen-2" ? isTussen(geselecteerd) : geselecteerd === k.id;
          return (
            <button
              key={k.id}
              type="button"
              aria-pressed={!!aan}
              onClick={() => kies(aan ? null : k.id)}
              className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors ${
                aan ? "border-accent bg-accent-zacht text-tekst" : "border-lijn text-zacht hover:border-zacht hover:text-tekst"
              }`}
            >
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
              {k.label}
            </button>
          );
        })}
      </div>
      {/* Op smalle schermen staat de uitleg onder de scène; schermlezers horen hem altijd */}
      <div aria-live="polite" className={smal ? "" : "sr-only"}>
        {actief && (
          <div className="mt-4 rounded-xl border border-accent/40 bg-vlak p-4">
            <p className="text-xs text-accent-tekst">{actief.plek}</p>
            <p className="mt-0.5 font-semibold">{actief.soort}</p>
            <p className="mt-2 text-sm leading-relaxed text-zacht">{actief.tekst}</p>
          </div>
        )}
      </div>
    </div>
  );
}
