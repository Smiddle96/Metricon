"use client";

export function AfdrukKnop() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-nacht hover:bg-accent-licht print:hidden"
    >
      Afdrukken of opslaan als PDF
    </button>
  );
}
