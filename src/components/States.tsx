import type { ReactNode } from 'react';
import { AlertTriangle, BookOpen, RefreshCw } from 'lucide-react';
import { btn } from '../lib/styles';

/** Shimmering placeholder bar that adapts to the current theme. */
export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-surface-2 ${className}`} aria-hidden="true" />;
}

/** Full-page loader shown while a lazy route or data chunk is loading. */
export function PageLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-16 sm:px-8" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-5 h-10 w-2/3 max-w-md" />
      <Skeleton className="mt-3 h-4 w-1/2 max-w-sm" />
      <div className="card mt-10 space-y-4 p-6 sm:p-8">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}

/** Inline loading block for a card-sized region. */
export function CardSkeleton({ lines = 4 }: { lines?: number }) {
  return (
    <div className="card space-y-3 p-6" role="status" aria-label="Loading">
      <Skeleton className="h-3 w-24" />
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={i === lines - 1 ? 'h-4 w-2/3' : 'h-4 w-full'} />
      ))}
    </div>
  );
}

/** Friendly error panel with a retry action. */
export function ErrorState({
  title = 'Something went wrong',
  message = 'That part of the text could not be loaded. Please try again.',
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="card mx-auto max-w-xl p-8 text-center" role="alert">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-2xl font-semibold text-ink">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={`${btn.secondary} mt-6`}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      )}
    </div>
  );
}

/** Generic empty-state panel. */
export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
        {icon ?? <BookOpen className="h-5 w-5" aria-hidden="true" />}
      </span>
      <h3 className="mt-4 text-xl font-semibold text-ink">{title}</h3>
      {children && <div className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">{children}</div>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
