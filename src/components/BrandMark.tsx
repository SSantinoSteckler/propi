/** Isotipo de Propi: la "p" y el punto del logotipo. Mantener igual a public/favicon.svg. */
export function BrandMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg className={`brand-mark ${className}`} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect className="brand-tile" width="32" height="32" rx="9.5" />
      <path className="brand-letter" pathLength={1} d="M10.5 25.5V13.5a5.5 5.5 0 1 1 5.5 5.5h-1" />
      <circle className="brand-dot" cx="23" cy="24" r="2.4" />
    </svg>
  );
}
