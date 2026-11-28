"use client";

import { useActionState } from "react";
import { nieuwWachtwoord, type FormStatus } from "@/app/inloggen/actions";
import { AuthKader, invoerClass, knopClass } from "@/components/auth-velden";

export default function NieuwWachtwoord() {
  const [status, actie, bezig] = useActionState<FormStatus, FormData>(nieuwWachtwoord, null);
  return (
    <AuthKader titel="Nieuw wachtwoord instellen">
      <form action={actie} className="space-y-5">
        <div>
          <label htmlFor="wachtwoord" className="text-sm font-medium">Nieuw wachtwoord</label>
          <input id="wachtwoord" name="wachtwoord" type="password" autoComplete="new-password" minLength={10} required className={invoerClass} aria-describedby="ww-eis" />
          <p id="ww-eis" className="mt-1 text-sm text-leisteen">Minstens 10 tekens.</p>
        </div>
        <div>
          <label htmlFor="herhaal" className="text-sm font-medium">Herhaal wachtwoord</label>
          <input id="herhaal" name="herhaal" type="password" autoComplete="new-password" required className={invoerClass} />
        </div>
        {status?.melding && <p role="alert" className="text-sm text-fout">{status.melding}</p>}
        <button type="submit" disabled={bezig} className={knopClass}>
          {bezig ? "Bezig met opslaan…" : "Wachtwoord opslaan"}
        </button>
      </form>
    </AuthKader>
  );
}
