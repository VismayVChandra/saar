import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  Check,
  Clock,
  Compass,
  MonitorSmartphone,
  Moon,
  RotateCcw,
  Sun,
  Target,
  X,
} from 'lucide-react';
import { BookmarkButton } from '../components/BookmarkButton';
import { Ornament } from '../components/Ornament';
import { EmptyState, Skeleton } from '../components/States';
import { accentStyle, ThemeMedallion } from '../components/ThemeIcon';
import { useTheme } from '../context/ThemeContext';
import {
  CHAPTER_VERSE_COUNTS,
  chapterIntros,
  findIndexedVerse,
  getTheme,
  parseVerseId,
  themes,
} from '../services/data';
import { clearBookmarks, useBookmarks } from '../services/bookmarkService';
import { countRead, chapterPercent, resetProgress, useProgress } from '../services/progressService';
import { resetPreferences } from '../services/preferencesService';
import { useVerseIndex } from '../hooks/useData';
import { pageTitle, usePageMeta } from '../hooks/usePageMeta';
import { btn } from '../lib/styles';
import { cx, formatMediumDate, pad2 } from '../services/text';
import type { IndexedVerse, Theme, ThemePreference } from '../types';

const SAVED_DESCRIPTION =
  'Your journey through the Bhagavad Gita: bookmarked verses, reading progress by chapter, a focus theme and appearance. Everything is stored privately in this browser — no account required.';

const APPEARANCE_OPTIONS: Array<{ value: ThemePreference; label: string; icon: typeof Sun; hint: string }> = [
  { value: 'light', label: 'Light', icon: Sun, hint: 'Warm ivory paper' },
  { value: 'dark', label: 'Dark', icon: Moon, hint: 'Low-light reading' },
  { value: 'system', label: 'System', icon: MonitorSmartphone, hint: 'Follow this device' },
];

/** Small inline confirmation used before destructive actions. */
function ConfirmAction({
  label,
  icon,
  question,
  confirmLabel,
  onConfirm,
}: {
  label: string;
  icon?: ReactNode;
  question: string;
  confirmLabel: string;
  onConfirm: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-danger/40 hover:text-danger"
      >
        {icon}
        {label}
      </button>
    );
  }

  return (
    <span
      role="group"
      aria-label={question}
      className="inline-flex flex-wrap items-center gap-2 rounded-2xl border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-ink-soft"
    >
      <span className="font-medium">{question}</span>
      <button
        type="button"
        onClick={() => {
          onConfirm();
          setConfirming(false);
        }}
        className="rounded-full bg-danger px-3 py-1 text-xs font-semibold text-bg transition hover:opacity-90"
      >
        {confirmLabel}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-full px-2.5 py-1 text-xs font-semibold text-ink-soft transition hover:bg-surface"
      >
        Cancel
      </button>
    </span>
  );
}

function BookmarkRow({ verse }: { verse: IndexedVerse }) {
  const resolvedThemes = verse.themes
    .map((id) => getTheme(id))
    .filter((t): t is Theme => Boolean(t))
    .slice(0, 2);
  return (
    <li className="flex items-start gap-2 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
      <Link
        to={`/read/${verse.chapter}/${verse.verse}`}
        aria-label={`Verse ${verse.id}: ${verse.translation.slice(0, 80)}`}
        className="group flex min-w-0 flex-1 items-start gap-3 rounded-xl sm:gap-4"
      >
        <span className="font-display w-12 shrink-0 pt-0.5 text-lg font-semibold text-accent sm:w-14">
          {verse.id}
        </span>
        <span className="min-w-0 flex-1">
          <span
            lang="sa"
            className="line-clamp-1 block font-sa text-[1.02rem] leading-[1.9] text-ink transition group-hover:text-accent"
          >
            {verse.sanskrit.replace(/\s*\n\s*/g, ' ')}
          </span>
          <span className="mt-1 line-clamp-2 block text-sm leading-relaxed text-ink-soft">
            {verse.translation}
          </span>
          {resolvedThemes.length > 0 && (
            <span className="mt-2 flex flex-wrap gap-1.5">
              {resolvedThemes.map((theme) => (
                <span
                  key={theme.id}
                  className={cx(
                    'rounded-full px-2 py-0.5 text-[0.68rem] font-medium',
                    accentStyle(theme.accent).badge,
                  )}
                >
                  {theme.name}
                </span>
              ))}
            </span>
          )}
        </span>
      </Link>
      <BookmarkButton verseId={verse.id} className="shrink-0" />
    </li>
  );
}

export default function Saved() {
  usePageMeta(pageTitle('Your Journey'), SAVED_DESCRIPTION);

  const { data: index, loading: indexLoading, error: indexError } = useVerseIndex();
  const bookmarks = useBookmarks();
  const progress = useProgress();
  const { theme, setTheme, resolvedTheme, focusTheme, setFocusTheme } = useTheme();

  const validRead = useMemo(() => progress.read.filter((id) => parseVerseId(id)), [progress.read]);
  const validBookmarks = useMemo(() => bookmarks.filter((id) => parseVerseId(id)), [bookmarks]);

  const readCount = validRead.length;
  const percent = Math.min(100, Math.round((readCount / 700) * 100));
  const chaptersBegun = chapterIntros.filter(
    (chapter) => countRead(validRead, chapter.id) > 0,
  ).length;

  const lastRead = progress.lastRead && parseVerseId(progress.lastRead.id) ? progress.lastRead : null;
  const lastReadVerse = lastRead && index ? findIndexedVerse(index, lastRead.id) : null;
  const focus = focusTheme ? getTheme(focusTheme) : undefined;

  const bookmarkVerses = useMemo(() => {
    if (!index) return [];
    return [...validBookmarks]
      .reverse()
      .map((id) => findIndexedVerse(index, id))
      .filter((verse): verse is IndexedVerse => Boolean(verse));
  }, [index, validBookmarks]);

  const hasAnyData = readCount > 0 || validBookmarks.length > 0 || Boolean(focusTheme);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      {/* Header */}
      <header className="max-w-3xl">
        <p className="small-caps text-accent">Your Journey</p>
        <h1 className="mt-3 text-[2.15rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl">
          Your journey through the Gita
        </h1>
        <p className="mt-4 text-[1.03rem] leading-relaxed text-ink-soft">
          Bookmarked verses, reading progress, a focus theme and how Sāra looks — kept privately in this
          browser. No account, no cloud, no tracking.
        </p>
        <Ornament className="mt-7" />
      </header>

      {/* At a glance */}
      <section className="card mt-8 p-5 sm:p-7" aria-label="At a glance">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-4">
          <div>
            <dt className="small-caps text-muted">Verses read</dt>
            <dd className="font-display mt-1.5 text-[2.1rem] font-semibold leading-none text-ink">
              {readCount}
              <span className="ml-1 font-sans text-sm font-normal text-muted">/ 700</span>
            </dd>
          </div>
          <div>
            <dt className="small-caps text-muted">Bookmarks</dt>
            <dd className="font-display mt-1.5 text-[2.1rem] font-semibold leading-none text-ink">
              {validBookmarks.length}
            </dd>
          </div>
          <div>
            <dt className="small-caps text-muted">Chapters begun</dt>
            <dd className="font-display mt-1.5 text-[2.1rem] font-semibold leading-none text-ink">
              {chaptersBegun}
              <span className="ml-1 font-sans text-sm font-normal text-muted">/ 18</span>
            </dd>
          </div>
          <div>
            <dt className="small-caps text-muted">Focus theme</dt>
            <dd className="mt-2 font-display text-lg font-semibold leading-tight text-ink">
              {focus ? focus.name : <span className="font-sans text-base font-normal text-muted">None yet</span>}
            </dd>
          </div>
        </dl>
        <div className="mt-6">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Overall progress</span>
            <span className="text-ink-soft">
              {percent}% of the 700 verses
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-700"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Continue reading */}
      {lastRead && (
        <section className="mt-5" aria-label="Continue reading">
          <div className="paper-panel card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex min-w-0 items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                <Clock className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="small-caps text-accent">Continue reading</p>
                <h2 className="font-display mt-1 text-xl font-semibold text-ink sm:text-2xl">
                  Chapter {lastRead.id.split('.')[0]} · Verse {lastRead.id.split('.')[1]}
                </h2>
                {lastReadVerse && (
                  <p className="mt-1 line-clamp-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                    {lastReadVerse.translation}
                  </p>
                )}
                {lastRead.at > 0 && (
                  <p className="mt-1.5 text-xs text-muted">
                    Last opened {formatMediumDate(new Date(lastRead.at))}
                  </p>
                )}
              </div>
            </div>
            <Link
              to={`/read/${lastRead.id.replace('.', '/')}`}
              className={`${btn.primary} shrink-0 self-start sm:self-auto`}
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Continue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      {/* Bookmarks */}
      <section id="bookmarks" className="mt-10 scroll-mt-24" aria-labelledby="bookmarks-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="small-caps text-accent">Saved for later</p>
            <h2 id="bookmarks-heading" className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Bookmarks
              {validBookmarks.length > 0 && (
                <span className="ml-2 align-middle font-sans text-sm font-medium text-muted">
                  {validBookmarks.length}
                </span>
              )}
            </h2>
          </div>
          {validBookmarks.length > 0 && (
            <ConfirmAction
              label="Clear all bookmarks"
              question={`Remove all ${validBookmarks.length} bookmarks?`}
              confirmLabel="Clear"
              onConfirm={clearBookmarks}
            />
          )}
        </div>

        <div className="mt-5">
          {validBookmarks.length === 0 && (
            <EmptyState
              icon={<Bookmark className="h-5 w-5" aria-hidden="true" />}
              title="No bookmarks yet"
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Link to="/read" className={btn.primary}>
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    Open the reader
                  </Link>
                  <Link to="/guidance" className={btn.secondary}>
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    Find guidance
                  </Link>
                </div>
              }
            >
              <p>
                Tap the bookmark icon on any verse — in the reader, in guidance results, or on a theme page —
                and it will wait for you here.
              </p>
            </EmptyState>
          )}

          {validBookmarks.length > 0 && indexLoading && !index && (
            <div className="card space-y-3 p-5" role="status" aria-label="Loading bookmarks">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          )}

          {validBookmarks.length > 0 && !index && indexError && (
            <ul className="card divide-y divide-line overflow-hidden">
              {[...validBookmarks].reverse().map((id) => (
                <li key={id} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
                  <Link to={`/read/${id.replace('.', '/')}`} className="font-display text-lg font-semibold text-accent hover:underline">
                    Verse {id}
                  </Link>
                  <BookmarkButton verseId={id} />
                </li>
              ))}
            </ul>
          )}

          {validBookmarks.length > 0 && index && (
            <ul className="card divide-y divide-line overflow-hidden">
              {bookmarkVerses.map((verse) => (
                <BookmarkRow key={verse.id} verse={verse} />
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Reading progress by chapter */}
      <section id="progress" className="mt-12 scroll-mt-24" aria-labelledby="progress-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="small-caps text-accent">Where you have been</p>
            <h2 id="progress-heading" className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Reading progress
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
              A verse is marked as read when you open its page. Tap a chapter to continue from there.
            </p>
          </div>
          {readCount > 0 && (
            <ConfirmAction
              icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
              label="Reset progress"
              question="Reset all reading progress in this browser?"
              confirmLabel="Reset"
              onConfirm={resetProgress}
            />
          )}
        </div>

        <div className="card mt-5 p-5 sm:p-6">
          <ul className="grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
            {chapterIntros.map((chapter) => {
              const total = CHAPTER_VERSE_COUNTS[chapter.id] ?? 0;
              const chapterRead = countRead(validRead, chapter.id);
              const pct = chapterPercent(validRead, chapter.id);
              const complete = pct === 100;
              return (
                <li key={chapter.id} className="min-w-0">
                  <Link
                    to={`/read/${chapter.id}`}
                    className="group block min-w-0 rounded-xl px-2 py-1.5 transition hover:bg-surface-2/70"
                    aria-label={`Chapter ${chapter.id}: ${chapter.title.en} — ${chapterRead} of ${total} verses read`}
                  >
                    <div className="flex min-w-0 items-baseline justify-between gap-3">
                      <span className="flex min-w-0 items-baseline gap-2.5">
                        <span
                          className={cx(
                            'font-display w-6 shrink-0 text-sm font-semibold',
                            chapterRead > 0 ? 'text-accent' : 'text-muted',
                          )}
                        >
                          {pad2(chapter.id)}
                        </span>
                        <span className="min-w-0 truncate text-sm font-medium text-ink-soft transition group-hover:text-accent">
                          {chapter.title.en}
                        </span>
                      </span>
                      <span
                        className={cx(
                          'shrink-0 text-[0.7rem] tabular-nums',
                          complete ? 'font-semibold text-accent' : 'text-muted',
                        )}
                      >
                        {complete ? (
                          <span className="inline-flex items-center gap-1">
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Done
                          </span>
                        ) : (
                          `${chapterRead} / ${total}`
                        )}
                      </span>
                    </div>
                    <div className="mt-1.5 ml-[2.125rem] h-1 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                      <div
                        className="h-full rounded-full bg-accent transition-[width] duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Focus theme + appearance */}
      <div className="mt-12 grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        <section id="focus-theme" className="card scroll-mt-24 p-5 sm:p-6" aria-labelledby="focus-theme-heading">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Target className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <div>
              <h2 id="focus-theme-heading" className="text-xl font-semibold text-ink">
                Focus theme
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                Choose one theme to gently favour in guidance results. It never hides other verses — it only
                gives its own a small nudge.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setFocusTheme(null)}
              aria-pressed={!focusTheme}
              className={cx(
                'flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition',
                !focusTheme
                  ? 'border-accent/50 bg-accent-soft text-accent'
                  : 'border-line bg-surface/60 text-ink-soft hover:border-accent/40 hover:text-accent',
              )}
            >
              <span
                className={cx(
                  'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                  !focusTheme ? 'bg-accent text-accent-contrast' : 'bg-surface-2 text-muted',
                )}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">No focus theme</span>
              {!focusTheme && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
            </button>

            {themes.map((item) => {
              const selected = focusTheme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFocusTheme(selected ? null : item.id)}
                  aria-pressed={selected}
                  className={cx(
                    'flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition',
                    selected
                      ? 'border-accent/50 bg-accent-soft text-accent'
                      : 'border-line bg-surface/60 text-ink-soft hover:border-accent/40 hover:text-accent',
                  )}
                >
                  <ThemeMedallion theme={item} className="h-8 w-8 rounded-lg" iconClassName="h-4 w-4" />
                  <span className="min-w-0 flex-1 truncate">{item.name}</span>
                  {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          {focus && (
            <p className="mt-4 text-xs leading-relaxed text-muted">
              Currently focusing on{' '}
              <Link to={`/themes/${focus.slug}`} className="font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent">
                {focus.name}
              </Link>
              .{' '}
              <Link to="/guidance" className="font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent">
                Try it on the guidance page
              </Link>
              .
            </p>
          )}
        </section>

        <div className="space-y-5">
          <section id="appearance" className="card scroll-mt-24 p-5 sm:p-6" aria-labelledby="appearance-heading">
            <h2 id="appearance-heading" className="text-xl font-semibold text-ink">
              Appearance
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Currently showing the <span className="font-medium text-ink">{resolvedTheme}</span> palette.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2" role="group" aria-label="Colour theme">
              {APPEARANCE_OPTIONS.map(({ value, label, icon: Icon }) => {
                const selected = theme === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTheme(value)}
                    aria-pressed={selected}
                    className={cx(
                      'flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-semibold transition',
                      selected
                        ? 'border-accent/50 bg-accent-soft text-accent'
                        : 'border-line bg-surface/60 text-ink-soft hover:border-accent/40 hover:text-accent',
                    )}
                  >
                    <Icon className="h-[1.1rem] w-[1.1rem]" strokeWidth={1.7} aria-hidden="true" />
                    {label}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Light is warm ivory paper, dark is a low-glare evening palette, and System follows your
              device. The button in the header cycles through the same three options.
            </p>
          </section>

          <section className="card p-5 sm:p-6" aria-labelledby="data-heading">
            <h2 id="data-heading" className="text-xl font-semibold text-ink">
              Your data
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              Bookmarks, progress, focus theme and appearance live only in this browser&rsquo;s local
              storage. Nothing is sent to a server.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {hasAnyData && (
                <ConfirmAction
                  label="Clear all saved data"
                  question="Clear bookmarks, progress and preferences?"
                  confirmLabel="Clear everything"
                  onConfirm={() => {
                    clearBookmarks();
                    resetProgress();
                    resetPreferences();
                  }}
                />
              )}
              <Link to="/about#privacy" className="text-xs font-semibold text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent">
                How your data is handled
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
