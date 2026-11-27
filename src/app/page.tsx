export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6">
        <span className="text-xl font-semibold tracking-tight">
          Metricon<span className="text-emerald-400">.</span>
        </span>
        <button
          type="button"
          disabled
          title="Inloggen komt binnenkort"
          className="cursor-not-allowed rounded-md border border-slate-700 px-4 py-2 text-sm text-slate-400"
        >
          Inloggen
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-24">
        <p className="mb-4 text-sm font-medium uppercase tracking-widest text-emerald-400">
          Binnenkort online
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight sm:text-6xl">
          {/* TODO: vervang door de echte kernboodschap van Metricon */}
          Hier komt de kernboodschap van Metricon.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-slate-400">
          {/* TODO: korte uitleg wat Metricon doet en voor wie */}
          Korte uitleg wat Metricon doet en voor wie. Deze tekst is een
          tijdelijke placeholder.
        </p>
      </main>

      <footer className="mx-auto w-full max-w-5xl px-6 py-8 text-sm text-slate-500">
        © 2026 Metricon
      </footer>
    </div>
  );
}
