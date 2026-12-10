// Gedeelde stijlen voor de inlogformulieren.
export const invoerClass =
  "mt-1.5 w-full rounded-md border border-lijn bg-vlak px-3 py-2.5 text-tekst focus:border-tekst focus:outline-none";
export const knopClass =
  "w-full rounded-md bg-accent px-5 py-3 font-medium text-nacht hover:bg-accent-licht disabled:opacity-60";

export function AuthKader({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-5xl gap-12 px-5 pt-14 sm:pt-20 md:grid-cols-2 md:items-start">
      <div className="hidden md:block">
        <p className="text-sm font-medium text-zacht">Dataportal</p>
        <p className="mt-3 text-3xl font-semibold leading-tight tracking-tight">
          Al je meters, je analyses en je downloads op één plek.
        </p>
        <p className="mt-4 leading-relaxed text-zacht">
          Accounts maken we aan bij de start van je meetcontract. Collega&apos;s
          toegang geven kan daarna vanuit het portaal.
        </p>
      </div>
      <div className="rounded-xl border border-lijn bg-vlak p-7 sm:p-9">
        <h1 className="text-2xl font-semibold tracking-tight">{titel}</h1>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
