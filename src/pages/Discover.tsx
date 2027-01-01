import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Quote,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { BookmarkButton } from '../components/BookmarkButton';
import { CardSkeleton, ErrorState } from '../components/States';
import { ThemeBadge } from '../components/ThemeIcon';
import {
  findIndexedVerse,
  getSpeakerName,
  getTheme,
  getVerseOverlay,
  localize,
  translationCredit,
} from '../services/data';
import {
  drawRandomVerse,
  getSessionDrawCount,
  resetSessionDraws,
  type RandomDrawResult,
} from '../services/randomVerse';
import { useVerseIndex } from '../hooks/useData';
import { pageTitle, usePageMeta } from '../hooks/usePageMeta';
import { btn, proseLink } from '../lib/styles';
import { plural } from '../services/text';
import type { Theme } from '../types';

const DISCOVER_DESCRIPTION =
  'Draw a random verse from the Bhagavad Gita — a passage with an original reflection. Sāra avoids repeating verses within a session, so each draw is something new.';

export default function Discover() {
  usePageMeta(pageTitle('Discover a verse'), DISCOVER_DESCRIPTION);

  const { data: index, loading, error } = useVerseIndex();
  const [searchParams, setSearchParams] = useSearchParams();
  const [draw, setDraw] = useState<RandomDrawResult | null>(null);
  const started = useRef(false);

  // Draw once on arrival (the ref keeps React StrictMode's double effect from drawing twice).
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    setDraw(drawRandomVerse());
  }, []);

  // Tidy the optional ?draw=1 marker used by the home page's "Random verse" button.
  useEffect(() => {
    if (!searchParams.has('draw')) return;
    const next = new URLSearchParams(searchParams);
    next.delete('draw');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const drawAnother = () => {
    setDraw(drawRandomVerse());
  };

  const restartCycle = () => {
    resetSessionDraws();
    setDraw(drawRandomVerse());
  };

  const verse = draw && index ? findIndexedVerse(index, draw.id) : null;
  const overlay = verse ? getVerseOverlay(verse.id) : null;
  const explanation = overlay ? localize(overlay.explanation) : '';
  const application = overlay ? localize(overlay.application) : '';
  const verseThemes = (overlay?.themes ?? [])
    .map((id) => getTheme(id))
    .filter((t): t is Theme => Boolean(t));

  const explored = draw ? draw.recent.length : 0;
  const total = draw?.total ?? getSessionDrawCount();
  const percent = total > 0 ? Math.round((explored / total) * 100) : 0;
  const recentNewestFirst = draw ? [...draw.recent].reverse() : [];

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="max-w-2xl">
        <p className="small-caps text-accent">Discover</p>
        <h1 className="mt-3 text-[2.15rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl">
          A verse for this moment
        </h1>
        <p className="mt-4 text-[1.03rem] leading-relaxed text-ink-soft">
          Not sure where to open the Gita? Let it open somewhere for you. Each draw is a random passage from
          the {index?.curatedCount ?? 256} verses with a full reflection — and Sāra keeps track of what you
          have already seen this session, so nothing repeats until you have met them all.
        </p>
      </header>

      {draw?.wrapped && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-gold/30 bg-gold-soft/50 p-4 text-sm leading-relaxed text-ink-soft">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
          <p>
            <span className="font-semibold text-ink">You have now seen every curated verse this session.</span>{' '}
            The cycle has started again — a familiar verse may return.
          </p>
        </div>
      )}

      {/* The draw */}
      <div className="mt-7">
        {(!draw || (loading && !verse) || (draw && !verse && !error && !index)) && (
          <div className="space-y-4">
            <CardSkeleton lines={6} />
            <CardSkeleton lines={4} />
          </div>
        )}

        {error && !verse && (
          <ErrorState
            title="The verse could not be loaded"
            message="The verse index is downloaded once and cached. Please check your connection and try again."
            onRetry={() => window.location.reload()}
          />
        )}

        {draw && !error && (verse || index) && !verse && (
          <ErrorState
            title="The verse could not be found"
            message="Something unexpected happened while opening this verse. Please draw another."
            onRetry={drawAnother}
          />
        )}

        {verse && draw && (
          <>
            <article
              key={`${verse.id}-${draw.recent.length}`}
              className="paper-panel card animate-rise relative overflow-hidden p-6 sm:p-10"
              aria-labelledby="discover-verse-heading"
            >
              <Quote
                className="pointer-events-none absolute right-6 top-5 h-20 w-20 text-gold/15 sm:right-9 sm:top-8 sm:h-28 sm:w-28"
                strokeWidth={1}
                aria-hidden="true"
              />
              <div className="relative">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-contrast">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Verse {verse.id}
                  </span>
                  <span className="text-xs text-muted">{getSpeakerName(verse.speaker)}</span>
                </div>

                <h2 id="discover-verse-heading" className="sr-only">
                  Bhagavad Gita {verse.id}
                </h2>

                <p
                  lang="sa"
                  className="sa-block mt-5 text-[1.4rem] leading-[2.05] text-ink sm:text-[1.7rem]"
                >
                  {verse.sanskrit}
                </p>

                <div className="hairline my-6" />
                <p className="whitespace-pre-line text-sm italic leading-[1.9] text-muted">
                  {verse.transliteration}
                </p>

                {/* Translation */}
                <section className="mt-7" aria-labelledby="discover-translation-heading">
                  <h3 id="discover-translation-heading" className="small-caps text-accent">
                    Translation
                  </h3>
                  <blockquote className="mt-2.5 border-l-2 border-gold/60 pl-4 sm:pl-5">
                    <p className="font-display text-[1.18rem] leading-[1.65] text-ink sm:text-[1.3rem]">
                      {verse.translation}
                    </p>
                    <footer className="mt-2 text-[0.7rem] font-medium uppercase tracking-[0.12em] text-muted">
                      {translationCredit(verse.sourceId)} · public domain
                    </footer>
                  </blockquote>
                </section>

                {/* Reflection */}
                {explanation && (
                  <section className="mt-7" aria-labelledby="discover-reflection-heading">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 id="discover-reflection-heading" className="small-caps text-accent">
                        Modern reflection
                      </h3>
                      <span className="text-[0.66rem] font-medium uppercase tracking-[0.12em] text-muted">
                        Sāra editorial · not scripture
                      </span>
                    </div>
                    <p className="mt-2.5 text-[0.98rem] leading-[1.8] text-ink-soft">{explanation}</p>
                  </section>
                )}

                {application && (
                  <div className="mt-6 rounded-2xl border border-gold/25 bg-gold-soft/50 p-4 sm:p-5">
                    <p className="small-caps text-gold">Living it today</p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{application}</p>
                  </div>
                )}

                {verseThemes.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-1.5">
                    {verseThemes.map((theme) => (
                      <ThemeBadge key={theme.id} theme={theme} />
                    ))}
                  </div>
                )}

                <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-6">
                  <Link to={`/read/${verse.chapter}/${verse.verse}`} className={btn.primary}>
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    Read in context
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <button type="button" onClick={drawAnother} className={btn.secondary}>
                    <Shuffle className="h-4 w-4" aria-hidden="true" />
                    Draw another
                  </button>
                  <BookmarkButton verseId={verse.id} withLabel />
                </div>
              </div>
            </article>

            {/* Session trail */}
            <section className="card mt-5 p-5 sm:p-6" aria-label="This session's draws">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="small-caps text-muted">This session</p>
                  <p className="mt-1 text-sm text-ink-soft">
                    You have explored{' '}
                    <span className="font-semibold text-ink">
                      {explored} of {total}
                    </span>{' '}
                    curated verses.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={restartCycle}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-accent/40 hover:text-accent"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Start the cycle again
                </button>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-700"
                  style={{ width: `${percent}%` }}
                />
              </div>
              {recentNewestFirst.length > 1 && (
                <div className="mt-4">
                  <p className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-muted">
                    Drawn so far · newest first
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {recentNewestFirst.slice(0, 14).map((id, i) => (
                      <Link
                        key={id}
                        to={`/read/${id.replace('.', '/')}`}
                        className={
                          i === 0
                            ? 'rounded-full bg-accent-soft px-2.5 py-1 font-display text-xs font-semibold text-accent'
                            : 'rounded-full border border-line px-2.5 py-1 font-display text-xs font-semibold text-ink-soft transition hover:border-accent/40 hover:text-accent'
                        }
                        aria-label={`Verse ${id}${i === 0 ? ' (current)' : ''}`}
                      >
                        {id}
                      </Link>
                    ))}
                    {recentNewestFirst.length > 14 && (
                      <span className="px-2 py-1 text-xs text-muted">
                        +{recentNewestFirst.length - 14} more
                      </span>
                    )}
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {/* Other ways in */}
      <section className="mt-10 border-t border-line pt-8" aria-label="Other ways to explore">
        <p className="small-caps text-muted">Prefer to choose for yourself?</p>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link to="/read" className={`${proseLink} inline-flex items-center gap-1.5`}>
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Browse all 18 chapters
          </Link>
          <Link to="/guidance" className={`${proseLink} inline-flex items-center gap-1.5`}>
            <Compass className="h-4 w-4" aria-hidden="true" />
            Find a verse for what is on your mind
          </Link>
          <Link to="/themes" className={proseLink}>
            Explore {plural(12, 'theme')}
          </Link>
        </div>
      </section>
    </div>
  );
}
