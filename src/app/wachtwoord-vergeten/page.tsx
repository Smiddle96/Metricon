"use client";

import Link from "next/link";
import { useActionState } from "react";
import { wachtwoordVergeten, type FormStatus } from "@/app/inloggen/actions";
import { AuthKader, invoerClass, knopClass } from "@/components/auth-velden";

export default function WachtwoordVergeten() {
  const [status, actie, bezig] = useActionState<FormStatus, FormData>(wachtwoordVergeten, null);
  return (
    <AuthKader titel="Wachtwoord vergeten">
      {status?.ok ? (
        <p role="status" className="leading-relaxed">{status.melding}</p>
      ) : (
        <form action={actie} className="space-y-5">
          <p className="text-sm leading-relaxed text-inkt-zacht">
            Vul je e-mailadres in. Je krijgt een link om een nieuw wachtwoord in te stellen.
          </p>
          <div>
            <label htmlFor="email" className="text-sm font-medium">E-mailadres</label>
            <input id="email" name="email" type="email" autoComplete="email" required className={invoerClass} />
          </div>
          {status?.melding && <p role="alert" className="text-sm text-fout">{status.melding}</p>}
          <button type="submit" disabled={bezig} className={knopClass}>
            {bezig ? "Bezig met versturen…" : "Link versturen"}
          </button>
        </form>
      )}
      <p className="mt-6 text-sm">
        <Link href="/inloggen" className="text-curve underline underline-offset-2">Terug naar inloggen</Link>
      </p>
    </AuthKader>
  );
}
