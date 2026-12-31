/** Sāra's mark: a small diya (lamp) with a flame inside a gold ring. */
export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="var(--surface)" stroke="var(--gold)" strokeWidth="1.5" />
      <circle cx="24" cy="24" r="18.5" stroke="var(--gold)" strokeWidth="0.6" opacity="0.45" />
      {/* flame */}
      <path
        d="M24 9.6c4.1 5.2 6.6 8.9 6.6 12.9a6.6 6.6 0 0 1-13.2 0c0-4 2.5-7.7 6.6-12.9Z"
        fill="var(--accent)"
      />
      <path
        d="M24 16.6c1.8 2.3 2.8 3.9 2.8 5.7a2.8 2.8 0 0 1-5.6 0c0-1.8 1-3.4 2.8-5.7Z"
        fill="var(--gold-soft)"
      />
      {/* lamp rim and bowl */}
      <path d="M12.6 32.6h22.8" stroke="var(--gold)" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M15.4 32.6c.5 4.6 3.9 7.2 8.6 7.2s8.1-2.6 8.6-7.2"
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M24 39.8v3.1" stroke="var(--gold)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Compact mark used for the favicon-style assets and the footer. */
export function LogoLockup({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className={compact ? 'h-8 w-8' : 'h-10 w-10'} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.55rem] font-semibold tracking-tight text-ink">Sāra</span>
        {!compact && (
          <span className="font-sa mt-0.5 text-[0.72rem] tracking-[0.14em] text-gold">सार · Bhagavad Gita</span>
        )}
      </span>
    </span>
  );
}
