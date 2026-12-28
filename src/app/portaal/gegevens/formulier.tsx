"use client";

import { useActionState } from "react";
import { bewaarGegevens, type GegevensStatus } from "./actions";

export type Gegevens = {
  bedrijfsnaam: string;
  kvk: string;
  btw_nummer: string;
  factuur_email: string;
  straat: string;
  postcode: string;
  plaats: string;
  naam: string;
  telefoon: string;
  email: string;
};

const veld = "mt-1.5 w-full rounded-md border border-lijn bg-nacht px-3 py-2.5 text-tekst focus:border-accent-tekst focus:outline-none";

function Veld({ naam, label, waarde, type = "text", auto, half }: { naam: keyof Gegevens; label: string; waarde: string; type?: string; auto?: string; half?: boolean }) {
  return (
    <div className={half ? "" : "sm:col-span-2"}>
      <label htmlFor={naam} className="text-sm text-zacht">{label}</label>
      <input id={naam} name={naam} type={type} defaultValue={waarde} autoComplete={auto} className={veld} />
    </div>
  );
}

export function GegevensFormulier({ g }: { g: Gegevens }) {
  const [status, actie, bezig] = useActionState<GegevensStatus, FormData>(bewaarGegevens, null);
  return (
    <form action={actie} className="space-y-8">
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-lg font-semibold">Bedrijf</legend>
        <Veld naam="bedrijfsnaam" label="Bedrijfsnaam" waarde={g.bedrijfsnaam} auto="organization" />
        <Veld naam="kvk" label="KvK-nummer" waarde={g.kvk} half />
        <Veld naam="btw_nummer" label="Btw-nummer" waarde={g.btw_nummer} half />
        <Veld naam="straat" label="Straat en huisnummer" waarde={g.straat} auto="street-address" />
        <Veld naam="postcode" label="Postcode" waarde={g.postcode} auto="postal-code" half />
        <Veld naam="plaats" label="Plaats" waarde={g.plaats} auto="address-level2" half />
        <Veld naam="factuur_email" label="E-mailadres voor facturen" waarde={g.factuur_email} type="email" />
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-lg font-semibold">Contactpersoon</legend>
        <Veld naam="naam" label="Naam" waarde={g.naam} auto="name" half />
        <Veld naam="telefoon" label="Telefoon" waarde={g.telefoon} type="tel" auto="tel" half />
        <div className="sm:col-span-2">
          <p className="text-sm text-zacht">E-mailadres (inlog)</p>
          <p className="mt-1.5 text-tekst">{g.email}</p>
          <p className="mt-1 text-xs text-zacht">Je inlogadres wijzigen? Neem contact met ons op.</p>
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={bezig} className="rounded-md bg-accent px-5 py-2.5 font-medium text-inkt hover:bg-accent-licht disabled:opacity-60">
          {bezig ? "Bezig met opslaan…" : "Gegevens opslaan"}
        </button>
        {status && (
          <p role={status.ok ? "status" : "alert"} className={status.ok ? "text-terug" : "text-fout"}>
            {status.melding}
          </p>
        )}
      </div>
    </form>
  );
}
