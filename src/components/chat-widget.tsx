"use client";

import { useEffect, useRef, useState } from "react";

type Bericht = { van: "bezoeker" | "assistent"; tekst: string };

const suggesties = [
  "Welke meters verzorgen jullie?",
  "Wat kost het?",
  "Hoe download ik mijn meetdata?",
];

const welkom: Bericht = {
  van: "assistent",
  tekst: "Hallo, ik beantwoord vragen over Metricon. Waar kan ik je mee helpen?",
};

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [berichten, setBerichten] = useState<Bericht[]>([welkom]);
  const [invoer, setInvoer] = useState("");
  const [bezig, setBezig] = useState(false);
  const lijstRef = useRef<HTMLOListElement>(null);
  const invoerRef = useRef<HTMLInputElement>(null);
  const knopRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    lijstRef.current?.lastElementChild?.scrollIntoView({ block: "end" });
  }, [berichten, open]);

  useEffect(() => {
    if (open) invoerRef.current?.focus();
  }, [open]);

  async function stel(vraag: string) {
    const v = vraag.trim();
    if (!v || bezig) return;
    setBerichten((b) => [...b, { van: "bezoeker", tekst: v }]);
    setInvoer("");
    setBezig(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vraag: v }),
      });
      const data = await res.json();
      setBerichten((b) => [...b, { van: "assistent", tekst: String(data.antwoord) }]);
    } catch {
      setBerichten((b) => [
        ...b,
        { van: "assistent", tekst: "Er ging iets mis bij het ophalen van een antwoord. Probeer het opnieuw." },
      ]);
    } finally {
      setBezig(false);
    }
  }

  function sluit() {
    setOpen(false);
    knopRef.current?.focus();
  }

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section
          role="dialog"
          aria-label="Chat met de Metricon-assistent"
          onKeyDown={(e) => e.key === "Escape" && sluit()}
          className="flex h-[min(560px,calc(100vh-7rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-lijn bg-papier shadow-[0_12px_40px_-12px_rgba(64,1,1,0.3)]"
        >
          <header className="flex items-start justify-between gap-3 border-b border-lijn px-4 py-3">
            <div>
              <h2 className="font-semibold">Metricon-assistent</h2>
              <p className="text-xs leading-snug text-leisteen">
                Geautomatiseerde assistent, geen medewerker. Antwoorden komen uit
                onze vaste informatie.
              </p>
            </div>
            <button
              type="button"
              onClick={sluit}
              aria-label="Chat sluiten"
              className="rounded p-1 text-xl leading-none text-leisteen hover:text-inkt"
            >
              ×
            </button>
          </header>

          <ol ref={lijstRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {berichten.map((b, i) => (
              <li key={i} className={b.van === "bezoeker" ? "flex justify-end" : "flex"}>
                <p
                  className={
                    b.van === "bezoeker"
                      ? "max-w-[85%] rounded-lg rounded-br-sm bg-inkt px-3 py-2 text-sm text-papier"
                      : "max-w-[85%] rounded-lg rounded-bl-sm bg-krijt px-3 py-2 text-sm leading-relaxed"
                  }
                >
                  <span className="sr-only">{b.van === "bezoeker" ? "Jij: " : "Assistent: "}</span>
                  {b.tekst}
                </p>
              </li>
            ))}
            {bezig && (
              <li className="text-sm text-leisteen">Assistent zoekt een antwoord…</li>
            )}
          </ol>

          {berichten.length === 1 && (
            <div className="flex flex-wrap gap-2 px-4 pb-3">
              {suggesties.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => stel(s)}
                  className="rounded-full border border-lijn px-3 py-1 text-sm hover:border-inkt"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              stel(invoer);
            }}
            className="flex gap-2 border-t border-lijn p-3"
          >
            <label htmlFor="chat-invoer" className="sr-only">Je vraag</label>
            <input
              id="chat-invoer"
              ref={invoerRef}
              value={invoer}
              onChange={(e) => setInvoer(e.target.value)}
              maxLength={500}
              placeholder="Stel je vraag"
              className="flex-1 rounded-md border border-lijn bg-papier px-3 py-2 text-sm focus:border-inkt focus:outline-none"
            />
            <button
              type="submit"
              disabled={bezig || !invoer.trim()}
              className="rounded-md bg-inkt px-3 py-2 text-sm font-medium text-papier disabled:opacity-50"
            >
              Versturen
            </button>
          </form>
        </section>
      )}

      <button
        ref={knopRef}
        type="button"
        onClick={() => (open ? sluit() : setOpen(true))}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full bg-inkt px-4 py-3 text-sm font-medium text-papier ring-1 ring-krijt/40 shadow-[0_8px_24px_-8px_rgba(64,1,1,0.45)] hover:bg-inkt-zacht"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true" fill="none">
          <path d="M3 4h14v9H8l-4 3v-3H3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
        {open ? "Chat sluiten" : "Stel een vraag"}
      </button>
    </div>
  );
}
