"use client";

import { useState } from "react";
import { Dashboard, type PortaalAansluiting } from "./dashboard";
import { Analyse } from "./analyse";

const naam: Record<string, string> = {
  hoofdmeter: "Hoofdmeter",
  tussenmeter: "Tussenmeter",
  brutoproductiemeter: "Brutoproductiemeter",
};

// Eén meterkeuze voor het hele dataportaal.
export function PortaalWeergave({
  aansluitingen,
  startId,
  bron = "/api/meetdata",
}: {
  aansluitingen: PortaalAansluiting[];
  startId?: string;
  bron?: string;
}) {
  const [id, setId] = useState(startId ?? aansluitingen[0]?.id ?? "");
  const gekozen = aansluitingen.find((a) => a.id === id);

  if (!gekozen) {
    return (
      <div className="rounded-xl border border-dashed border-lijn bg-vlak p-10">
        <h2 className="text-xl font-semibold">Nog geen meters gekoppeld</h2>
        <p className="mt-2 max-w-xl leading-relaxed text-zacht">
          Zodra je data binnenkomt, zie je hier per meter je kwartierwaarden, je pieken en je downloads.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div className="max-w-full">
        <label htmlFor="meter" className="text-sm text-zacht">Aansluiting</label>
        <select
          id="meter"
          value={id}
          onChange={(e) => setId(e.target.value)}
          className="mt-1 block w-full max-w-xl truncate rounded-md border border-lijn bg-vlak px-3 py-2.5 text-tekst focus:border-accent focus:outline-none"
        >
          {aansluitingen.map((a) => (
            <option key={a.id} value={a.id}>
              {naam[a.metertype] ?? a.metertype} · {a.adres ?? a.ean} · EAN {a.ean}
            </option>
          ))}
        </select>
      </div>
      <Dashboard key={`d-${id}`} aansluiting={gekozen} bron={bron} />
      <Analyse key={`a-${id}`} aansluiting={gekozen} bron={bron} />
    </div>
  );
}
