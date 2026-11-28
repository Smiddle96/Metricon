"use client";

import Link from "next/link";
import { useActionState } from "react";
import { inloggen, type FormStatus } from "./actions";
import { invoerClass, knopClass } from "@/components/auth-velden";

export function InlogForm() {
  const [status, actie, bezig] = useActionState<FormStatus, FormData>(inloggen, null);
  return (
    <form action={actie} className="space-y-5">
      <div>
        <label htmlFor="email" className="text-sm font-medium">E-mailadres</label>
        <input id="email" name="email" type="email" autoComplete="email" required className={invoerClass} />
      </div>
      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="wachtwoord" className="text-sm font-medium">Wachtwoord</label>
          <Link href="/wachtwoord-vergeten" className="text-sm text-curve underline-offset-2 hover:underline">
            Wachtwoord vergeten?
          </Link>
        </div>
        <input id="wachtwoord" name="wachtwoord" type="password" autoComplete="current-password" required className={invoerClass} />
      </div>
      {status?.melding && (
        <p role="alert" className="text-sm text-fout">{status.melding}</p>
      )}
      <button type="submit" disabled={bezig} className={knopClass}>
        {bezig ? "Bezig met inloggen…" : "Inloggen"}
      </button>
    </form>
  );
}
