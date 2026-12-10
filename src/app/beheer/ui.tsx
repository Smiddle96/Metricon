import Link from "next/link";

export const knop =
  "rounded-md bg-accent px-4 py-2 text-sm font-medium text-nacht hover:bg-accent-licht disabled:cursor-not-allowed disabled:opacity-50";
export const knopLicht =
  "rounded-md border border-tekst/30 px-4 py-2 text-sm font-medium hover:border-tekst disabled:cursor-not-allowed disabled:opacity-50";
export const veld =
  "mt-1 w-full rounded-md border border-lijn bg-vlak px-3 py-2 text-sm text-tekst focus:border-tekst focus:outline-none";

export function BeheerNav({ actief }: { actief: "aanvragen" | "prijzen" }) {
  const item = (href: string, label: string, sleutel: string) => (
    <Link
      href={href}
      className={
        actief === sleutel
          ? "border-b-2 border-tekst pb-2 font-medium"
          : "pb-2 text-zacht hover:text-tekst"
      }
    >
      {label}
    </Link>
  );
  return (
    <nav className="mt-6 flex gap-6 border-b border-lijn text-sm">
      {item("/beheer", "Aanvragen", "aanvragen")}
      {item("/beheer/prijzen", "Prijzen", "prijzen")}
    </nav>
  );
}

export function Label({ children, toon }: { children: React.ReactNode; toon?: "let-op" | "goed" | "neutraal" }) {
  const kleur =
    toon === "let-op"
      ? "bg-accent-zacht text-tekst"
      : toon === "goed"
        ? "bg-accent text-nacht"
        : "bg-vlak text-zacht border border-lijn";
  return <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${kleur}`}>{children}</span>;
}

export function Gegeven({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[11rem_1fr] gap-3 border-b border-lijn py-2 text-sm">
      <dt className="text-zacht">{term}</dt>
      <dd>{children ?? <span className="text-zacht">–</span>}</dd>
    </div>
  );
}

export function datumTijd(iso: string) {
  return new Intl.DateTimeFormat("nl-NL", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Amsterdam",
  }).format(new Date(iso));
}

export function datum(iso: string | null) {
  if (!iso) return null;
  return new Intl.DateTimeFormat("nl-NL", { dateStyle: "medium", timeZone: "Europe/Amsterdam" }).format(
    new Date(iso),
  );
}
