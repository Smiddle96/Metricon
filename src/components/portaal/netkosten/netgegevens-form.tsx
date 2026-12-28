"use client";

import { useState, useTransition } from "react";
import { bewaarNetgegevens } from "@/app/portaal/netkosten/actions";
import { GRENZEN, NAMEN } from "@/lib/netkosten/tarieven-data";
import { netvlakkenVan } from "@/lib/netkosten/rekenen";
import {
  ACTIEVE_NETBEHEERDERS,
  NETVLAK_LABEL,
  NETVLAK_VOLGORDE,
  WEEKPIEK_NETVLAKKEN,
  type NetbeheerderCode,
} from "@/lib/netkosten/typen";

const veld =
  "w-full rounded-md border border-lijn bg-nacht px-3 py-2 text-sm text-tekst placeholder:text-zacht/60 focus:border-accent-tekst focus:outline-none";

type Gevonden = { code: NetbeheerderCode | null; naam: string };

export function NetgegevensForm({
  id,
  start,
  onKlaar,
}: {
  id: string;
  start: { postcode: string | null; netbeheerder: NetbeheerderCode | null; netvlak: string | null; gecontracteerdKw: number | null; uitCodeboek: boolean; capaciteitKw?: number | null; terugKw?: number | null };
  onKlaar: () => void;
}) {
  const [postcode, setPostcode] = useState(start.postcode ?? "");
  const [nb, setNb] = useState<string>(start.netbeheerder ?? "");
  const [uitCodeboek, setUitCodeboek] = useState(start.uitCodeboek);
  const [netvlak, setNetvlak] = useState(start.netvlak ?? "");
  const naarTekst = (v?: number | null) => (v == null ? "" : String(v).replace(".", ","));
  const [kw, setKw] = useState(naarTekst(start.gecontracteerdKw));
  const [capaciteit, setCapaciteit] = useState(naarTekst(start.capaciteitKw));
  const [terug, setTerug] = useState(naarTekst(start.terugKw));
  const [melding, setMelding] = useState<string | null>(null);
  const [fout, setFout] = useState<string | null>(null);
  const [zoeken, setZoeken] = useState(false);
  const [bezig, start_] = useTransition();

  const netvlakken = nb ? NETVLAK_VOLGORDE.filter((v) => netvlakkenVan(nb as NetbeheerderCode).includes(v) && !WEEKPIEK_NETVLAKKEN.includes(v)) : [];
  const grens = nb && netvlak ? GRENZEN[nb as NetbeheerderCode]?.grenzen[netvlak as keyof typeof NETVLAK_LABEL] : undefined;

  async function zoek() {
    setFout(null);
    setMelding(null);
    setZoeken(true);
    try {
      const res = await fetch(`/api/netbeheerder?postcode=${encodeURIComponent(postcode)}`);
      const data = (await res.json()) as { fout?: string; netbeheerders?: Gevonden[] };
      if (!res.ok || !data.netbeheerders) return setFout(data.fout ?? "Opzoeken is niet gelukt.");
      const bekend = data.netbeheerders.filter((g) => g.code);
      if (bekend.length === 1) {
        setNb(bekend[0].code!);
        setUitCodeboek(true);
        setMelding(`Netbeheerder volgens het EAN-codeboek: ${bekend[0].naam}.`);
      } else if (bekend.length > 1) {
        setMelding(`Op deze postcode zitten meerdere netbeheerders (${bekend.map((g) => g.naam).join(", ")}). Kies de juiste.`);
      } else {
        setMelding("Geen regionale netbeheerder gevonden bij deze postcode. Kies hem zelf.");
      }
    } catch {
      setFout("Opzoeken is niet gelukt. Kies de netbeheerder zelf.");
    } finally {
      setZoeken(false);
    }
  }

  return (
    <form
      className="grid gap-4 rounded-lg border border-lijn bg-nacht/40 p-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        setFout(null);
        start_(async () => {
          const r = await bewaarNetgegevens(id, { postcode, netbeheerder: nb, netvlak, gecontracteerdKw: kw, uitCodeboek, capaciteitKw: capaciteit, terugKw: terug });
          if (r.fout) return setFout(r.fout);
          onKlaar();
          // Volledig herladen: de berekening hangt aan serverdata die in de routercache kan blijven hangen.
          window.location.reload();
        });
      }}
    >
      <label className="block">
        <span className="mb-1 block text-sm text-zacht">Postcode van de aansluiting</span>
        <div className="flex gap-2">
          <input value={postcode} onChange={(e) => setPostcode(e.target.value)} placeholder="3511AB" maxLength={7} className={veld} autoComplete="postal-code" />
          <button
            type="button"
            onClick={zoek}
            disabled={zoeken || postcode.replace(/\s/g, "").length < 6}
            className="shrink-0 rounded-md border border-tekst/25 px-3 py-2 text-sm hover:border-tekst disabled:opacity-50"
          >
            {zoeken ? "Zoeken…" : "Zoek netbeheerder"}
          </button>
        </div>
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-zacht">Netbeheerder</span>
        <select
          value={nb}
          onChange={(e) => {
            setNb(e.target.value);
            setUitCodeboek(false);
            setNetvlak("");
          }}
          className={veld}
        >
          <option value="">Kies…</option>
          {ACTIEVE_NETBEHEERDERS.map((c) => (
            <option key={c} value={c}>{NAMEN[c]}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-zacht">Tariefcategorie (staat op de factuur van de netbeheerder)</span>
        <select value={netvlak} onChange={(e) => setNetvlak(e.target.value)} className={veld} disabled={!nb}>
          <option value="">Kies…</option>
          {netvlakken.map((v) => (
            <option key={v} value={v}>{NETVLAK_LABEL[v]}</option>
          ))}
        </select>
        {grens && <span className="mt-1 block text-xs text-zacht">{NAMEN[nb as NetbeheerderCode]}: {grens}</span>}
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-zacht">Gecontracteerd transportvermogen (kW)</span>
        <input value={kw} onChange={(e) => setKw(e.target.value)} inputMode="decimal" placeholder="bijv. 125" className={veld} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-zacht">Fysieke aansluitcapaciteit (kW, optioneel)</span>
        <input value={capaciteit} onChange={(e) => setCapaciteit(e.target.value)} inputMode="decimal" placeholder="bijv. 160" className={veld} />
        <span className="mt-1 block text-xs text-zacht">Wat de aansluiting technisch aankan; vaak hoger dan het gecontracteerd vermogen.</span>
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-zacht">Gecontracteerd vermogen teruglevering (kW, optioneel)</span>
        <input value={terug} onChange={(e) => setTerug(e.target.value)} inputMode="decimal" placeholder="bijv. 50" className={veld} />
      </label>
      {(melding || fout) && (
        <p role={fout ? "alert" : "status"} className={`text-sm sm:col-span-2 ${fout ? "text-fout" : "text-zacht"}`}>{fout ?? melding}</p>
      )}
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={bezig} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-inkt hover:bg-accent-licht disabled:opacity-60">
          {bezig ? "Opslaan…" : "Opslaan"}
        </button>
        <button type="button" onClick={onKlaar} className="rounded-md px-4 py-2 text-sm text-zacht hover:text-tekst">Annuleren</button>
      </div>
    </form>
  );
}
