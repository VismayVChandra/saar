import { Bookmark, BookmarkCheck } from 'lucide-react';
import { toggleBookmark, useIsBookmarked } from '../services/bookmarkService';
import { btn } from '../lib/styles';
import { cx } from '../services/text';

interface BookmarkButtonProps {
  verseId: string;
  /** Show the text label ("Bookmark" / "Saved") next to the icon. */
  withLabel?: boolean;
  className?: string;
}

/**
 * Toggle a verse bookmark. Subscribes to the bookmark store, so every instance
 * on the page (card, header, verse page) updates together.
 */
export function BookmarkButton({ verseId, withLabel = false, className = '' }: BookmarkButtonProps) {
  const saved = useIsBookmarked(verseId);
  const Icon = saved ? BookmarkCheck : Bookmark;
  const label = saved ? `Remove bookmark from verse ${verseId}` : `Bookmark verse ${verseId}`;

  if (!withLabel) {
    return (
      <button
        type="button"
        onClick={() => toggleBookmark(verseId)}
        aria-pressed={saved}
        aria-label={label}
        title={saved ? 'Saved — click to remove' : 'Save this verse'}
        className={cx(btn.iconSmall, saved && 'border-accent/50 bg-accent-soft text-accent', className)}
      >
        <Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggleBookmark(verseId)}
      aria-pressed={saved}
      aria-label={label}
      className={cx(
        saved
          ? 'inline-flex items-center justify-center gap-2 rounded-full border border-accent/40 bg-accent-soft px-5 py-2.5 text-sm font-semibold text-accent transition duration-200 hover:border-accent/70'
          : btn.secondary,
        className,
      )}
    >
      <Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
      <span>{saved ? 'Saved' : 'Bookmark'}</span>
    </button>
  );
}
