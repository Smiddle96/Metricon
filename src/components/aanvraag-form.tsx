"use client";

import Link from "next/link";
import { useActionState } from "react";
import { verstuurAanvraag, type AanvraagStatus } from "@/app/actions/aanvraag";

const veldClass =
  "mt-1.5 w-full rounded-md border border-lijn bg-papier px-3 py-2.5 text-inkt placeholder:text-leisteen/70 focus:border-inkt focus:outline-none aria-[invalid=true]:border-fout";

function Fout({ id, tekst }: { id: string; tekst?: string }) {
  if (!tekst) return null;
  return (
    <p id={id} className="mt-1 text-sm text-fout">
      {tekst}
    </p>
  );
}

export function AanvraagForm() {
  const [status, actie, bezig] = useActionState<AanvraagStatus | null, FormData>(
    verstuurAanvraag,
    null,
  );

  if (status?.ok) {
    return (
      <div role="status" className="rounded-lg border border-curve/40 bg-papier p-6">
        <p className="text-lg font-medium">{status.melding}</p>
      </div>
    );
  }

  const v = status?.velden ?? {};

  return (
    <form action={actie} noValidate className="grid gap-5 sm:grid-cols-2">
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <label htmlFor="naam" className="text-sm font-medium">Naam</label>
        <input id="naam" name="naam" autoComplete="name" required className={veldClass}
          aria-invalid={!!v.naam} aria-describedby={v.naam ? "naam-fout" : undefined} />
        <Fout id="naam-fout" tekst={v.naam} />
      </div>
      <div>
        <label htmlFor="bedrijf" className="text-sm font-medium">Bedrijf</label>
        <input id="bedrijf" name="bedrijf" autoComplete="organization" required className={veldClass}
          aria-invalid={!!v.bedrijf} aria-describedby={v.bedrijf ? "bedrijf-fout" : undefined} />
        <Fout id="bedrijf-fout" tekst={v.bedrijf} />
      </div>
      <div>
        <label htmlFor="email" className="text-sm font-medium">Zakelijk e-mailadres</label>
        <input id="email" name="email" type="email" autoComplete="email" required className={veldClass}
          aria-invalid={!!v.email} aria-describedby={v.email ? "email-fout" : undefined} />
        <Fout id="email-fout" tekst={v.email} />
      </div>
      <div>
        <label htmlFor="telefoon" className="text-sm font-medium">
          Telefoon <span className="font-normal text-leisteen">(optioneel)</span>
        </label>
        <input id="telefoon" name="telefoon" type="tel" autoComplete="tel" className={veldClass} />
      </div>
      <fieldset className="sm:col-span-2" aria-describedby={v.metertypes ? "metertypes-fout" : undefined}>
        <legend className="text-sm font-medium">Welke meters heb je nodig?</legend>
        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
          {[
            ["hoofdmeter", "Hoofdmeter"],
            ["tussenmeter", "Tussenmeter"],
            ["brutoproductiemeter", "Brutoproductiemeter"],
          ].map(([waarde, label]) => (
            <label key={waarde} className="flex items-center gap-2">
              <input type="checkbox" name="metertypes" value={waarde} className="h-4 w-4 accent-inkt" />
              {label}
            </label>
          ))}
        </div>
        <Fout id="metertypes-fout" tekst={v.metertypes} />
      </fieldset>
      <div>
        <label htmlFor="aansluitingen" className="text-sm font-medium">Aantal meters</label>
        <select id="aansluitingen" name="aansluitingen" defaultValue="" className={veldClass}>
          <option value="">Kies een aantal</option>
          <option value="1">1</option>
          <option value="2-5">2 tot 5</option>
          <option value="6-20">6 tot 20</option>
          <option value="20+">Meer dan 20</option>
          <option value="onbekend">Weet ik niet</option>
        </select>
      </div>
      <div>
        <label htmlFor="ean" className="text-sm font-medium">
          EAN-code(s) <span className="font-normal text-leisteen">(optioneel)</span>
        </label>
        <input id="ean" name="ean" inputMode="numeric" className={veldClass} placeholder="18 cijfers, begint met 87" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="bericht" className="text-sm font-medium">
          Vraag of toelichting <span className="font-normal text-leisteen">(optioneel)</span>
        </label>
        <textarea id="bericht" name="bericht" rows={4} className={veldClass}
          placeholder="Bijvoorbeeld: bij wie zit je nu en wanneer loopt je contract af?" />
      </div>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-sm leading-relaxed">
          <input type="checkbox" name="toestemming" value="ja"
            className="mt-1 h-4 w-4 accent-inkt"
            aria-invalid={!!v.toestemming} aria-describedby={v.toestemming ? "toestemming-fout" : undefined} />
          <span>
            Metricon mag contact met me opnemen over mijn aanvraag. Lees hoe we
            met je gegevens omgaan in de{" "}
            <Link href="/privacy" className="underline underline-offset-2">privacyverklaring</Link>.
          </span>
        </label>
        <Fout id="toestemming-fout" tekst={v.toestemming} />
      </div>

      <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={bezig}
          className="rounded-md bg-inkt px-5 py-3 font-medium text-papier hover:bg-inkt-zacht disabled:opacity-60">
          {bezig ? "Bezig met versturen…" : "Offerte aanvragen"}
        </button>
        {status && !status.ok && (
          <p role="alert" className="text-sm text-fout">{status.melding}</p>
        )}
      </div>
    </form>
  );
}
