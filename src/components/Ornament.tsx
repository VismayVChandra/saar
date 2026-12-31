/** A small diamond-and-line ornament used to separate or introduce sections. */
export function Ornament({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 132 12"
      className={`h-3 w-[132px] text-gold ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M0 6h48M84 6h48" stroke="currentColor" strokeWidth="1" opacity="0.45" />
      <path d="M66 1.2 70.8 6 66 10.8 61.2 6 66 1.2Z" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="53.5" cy="6" r="1.3" fill="currentColor" />
      <circle cx="78.5" cy="6" r="1.3" fill="currentColor" />
    </svg>
  );
}

/** A single small diamond, handy as a bullet or accent. */
export function Diamond({ className = 'h-2 w-2' }: { className?: string }) {
  return (
    <svg viewBox="0 0 10 10" className={className} aria-hidden="true">
      <path d="M5 0.8 9.2 5 5 9.2 0.8 5 5 0.8Z" fill="currentColor" />
    </svg>
  );
}
