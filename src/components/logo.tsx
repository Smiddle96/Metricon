// Beeldmerk: zeshoek met de M als kwartiercurve en de streep als vermogensgrens.
// De kleuren komen uit globals.css en wisselen vanzelf binnen `op-donker`.
export function Beeldmerk({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 138" className={className} aria-hidden="true">
      <path
        d="M60 3 L117 36 L117 102 L60 135 L3 102 L3 36 Z"
        fill="var(--logo-vlak)"
        stroke="var(--logo-vlak)"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <rect x="22.4" y="37" width="75.2" height="7.8" fill="var(--logo-streep)" />
      <path
        d="M28 103 V56.4 H46.8 V79.6 H73.2 V56.4 H92 V103"
        fill="none"
        stroke="var(--logo-teken)"
        strokeWidth="11.2"
      />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Beeldmerk className="h-9 w-auto" />
      <span className="text-[1.45rem] font-semibold leading-none tracking-tight">Metricon</span>
    </span>
  );
}
