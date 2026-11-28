// Woordmerk: de naam met een kleine kwartiercurve als teken.
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg
        viewBox="0 0 28 20"
        className="h-5 w-7"
        aria-hidden="true"
        fill="none"
      >
        <path
          d="M1 15 L5 15 L5 11 L9 11 L9 13 L13 13 L13 5 L17 5 L17 9 L21 9 L21 12 L27 12"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <line x1="1" y1="3" x2="27" y2="3" stroke="#e8a200" strokeWidth="1.6" />
      </svg>
      <span className="text-xl font-semibold tracking-tight">Metricon</span>
    </span>
  );
}
