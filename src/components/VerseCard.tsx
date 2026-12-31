import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import type { IndexedVerse, Theme } from '../types';
import { getSpeakerName, getTheme, getVerseOverlay, localize, translationCredit } from '../services/data';
import { themeById } from '../services/data';
import { btn } from '../lib/styles';
import { BookmarkButton } from './BookmarkButton';
import { ThemeBadge } from './ThemeIcon';

interface VerseCardProps {
  verse: IndexedVerse;
  /** Rank shown as a medallion (guidance results). */
  rank?: number;
  /** Deterministic "why this verse" sentence (guidance results). */
  relevance?: string;
  /** Show the modern reflection. */
  showExplanation?: boolean;
  /** Clamp the reflection to a few lines (used in long theme lists). */
  clampExplanation?: boolean;
  /** Label shown before the reference, e.g. "Primary theme". */
  badge?: string;
  className?: string;
}

/**
 * The workhorse verse card used by guidance results and theme pages:
 * reference, speaker, Sanskrit, translation with its source, reflection,
 * theme badges, bookmark action and a link to the full verse.
 */
export function VerseCard({
  verse,
  rank,
  relevance,
  showExplanation = true,
  clampExplanation = false,
  badge,
  className = '',
}: VerseCardProps) {
  const overlay = getVerseOverlay(verse.id);
  const explanation = localize(overlay?.explanation);
  const verseThemes = verse.themes.map((id) => getTheme(id)).filter((t): t is Theme => Boolean(t));
  const verseHref = `/read/${verse.chapter}/${verse.verse}`;

  return (
    <article className={`card card-lift relative flex flex-col overflow-hidden p-6 sm:p-8 ${className}`}>
      {/* Header row */}
      <div className="flex flex-wrap items-center gap-2.5">
        {typeof rank === 'number' && (
          <span
            className="font-display inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-contrast"
            aria-label={`Result ${rank}`}
          >
            {rank}
          </span>
        )}
        <span className="small-caps text-accent">Verse {verse.id}</span>
        {badge && (
          <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ink-soft">
            {badge}
          </span>
        )}
        <span className="text-xs text-muted">· {getSpeakerName(verse.speaker)}</span>
      </div>

      {/* Sanskrit */}
      <p
        lang="sa"
        className="sa-block mt-4 line-clamp-3 text-[1.2rem] leading-[2] text-ink sm:text-[1.35rem]"
      >
        {verse.sanskrit}
      </p>

      {/* Translation */}
      <blockquote className="mt-5 border-l-2 border-gold/50 pl-4">
        <p className="text-[0.97rem] leading-relaxed text-ink-soft">{verse.translation}</p>
        <footer className="mt-2 text-[0.7rem] font-medium uppercase tracking-[0.12em] text-muted">
          Translation · {translationCredit(verse.sourceId)}
        </footer>
      </blockquote>

      {/* Why relevant */}
      {relevance && (
        <div className="mt-5 rounded-2xl border border-accent/20 bg-accent-soft/60 p-4">
          <p className="small-caps text-accent">Why this verse</p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{relevance}</p>
        </div>
      )}

      {/* Reflection */}
      {showExplanation && explanation && (
        <div className="mt-5">
          <p className="small-caps text-muted">Reflection</p>
          <p className={`mt-1.5 text-[0.95rem] leading-relaxed text-ink-soft ${clampExplanation ? 'line-clamp-4' : ''}`}>
            {explanation}
          </p>
        </div>
      )}

      {/* Themes */}
      {verseThemes.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-1.5">
          {verseThemes.map((theme) => (
            <ThemeBadge key={theme.id} theme={theme} />
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <Link to={verseHref} className={btn.primary}>
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Read verse
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <BookmarkButton verseId={verse.id} withLabel />
      </div>
    </article>
  );
}

/** Small non-interactive reference chip used in lists and summaries. */
export function VerseRef({ id }: { id: string }) {
  const [chapter, verse] = id.split('.');
  return (
    <span className="font-display text-sm font-semibold text-ink">
      {chapter}
      <span className="mx-0.5 text-gold">.</span>
      {verse}
    </span>
  );
}

/** Resolve a list of theme IDs to known Theme objects, preserving order. */
export function resolveThemes(ids: readonly string[]): Theme[] {
  return ids.map((id) => themeById.get(id)).filter((t): t is Theme => Boolean(t));
}
