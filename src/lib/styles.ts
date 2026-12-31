/** Shared class-name recipes so buttons, chips and labels stay consistent. */
export const btn = {
  primary:
    'inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast shadow-[0_12px_26px_-16px_var(--accent)] transition duration-200 hover:bg-accent-strong active:translate-y-px disabled:opacity-50',
  secondary:
    'inline-flex items-center justify-center gap-2 rounded-full border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition duration-200 hover:border-accent/50 hover:text-accent active:translate-y-px',
  ghost:
    'inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-ink-soft transition duration-200 hover:bg-surface-2 hover:text-ink',
  subtle:
    'inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-xs font-semibold text-ink-soft transition duration-200 hover:border-accent/40 hover:text-accent',
  icon: 'inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface/80 text-ink-soft transition duration-200 hover:border-accent/40 hover:text-accent',
  iconSmall:
    'inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface/80 text-ink-soft transition duration-200 hover:border-accent/40 hover:text-accent',
  danger:
    'inline-flex items-center justify-center gap-2 rounded-full border border-danger/30 bg-danger-soft px-4 py-2 text-sm font-semibold text-danger transition hover:border-danger/60',
};

export const chip =
  'inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/70 px-3 py-1.5 text-xs font-medium text-ink-soft transition duration-200 hover:border-accent/40 hover:text-accent';

export const card = 'card';

export const cardLift = 'card card-lift';

export const kicker = 'small-caps text-accent';

export const proseLink =
  'font-medium text-accent underline decoration-accent/30 underline-offset-4 transition hover:decoration-accent';

export const codeInline =
  'rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[0.85em] text-ink';
