/** Isotipo de Cato: la "c" y el punto del logotipo. Mantener igual a public/favicon.svg. */
export function BrandMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg className={`brand-mark ${className}`} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect className="brand-tile" width="32" height="32" rx="9.5" />
      <path className="brand-letter" pathLength={1} d="M19 11.2a6.8 6.8 0 1 0 0 9.6" />
      <circle className="brand-dot" cx="24.2" cy="23" r="2.4" />
    </svg>
  );
}
