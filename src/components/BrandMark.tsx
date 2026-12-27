/** Logotipo de Cato: letras dibujadas sobre un mismo círculo; la "a" y la "t" comparten trazo. */
const C = "M18.5 9.03A12.5 12.5 0 1 0 18.5 30.97V24.5A7.5 7.5 0 1 1 18.5 15.5Z";

export function Wordmark() {
  return (
    <svg className="wordmark" viewBox="0 1 89.5 31.5" fill="currentColor" aria-hidden="true">
      <path d={C} />
      <path d="M24 20a10 10 0 1 0 20 0a10 10 0 1 0-20 0M44 7.5V32.5M55 1V24.5a5.5 5.5 0 0 0 5.5 5.5H62.5M44 10H62.5M67 20a10 10 0 1 0 20 0a10 10 0 1 0-20 0" fill="none" stroke="currentColor" strokeWidth="5" />
    </svg>
  );
}

/** Isotipo: la "c" del logotipo. Mantener igual a public/favicon.svg. */
export function BrandMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg className={`brand-mark ${className}`} width={size} height={size} viewBox="0 7.5 25 25" fill="currentColor" aria-hidden="true">
      <path d={C} />
    </svg>
  );
}
