import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  CornerDownLeft,
  Search,
  X,
} from 'lucide-react';
import { BookmarkButton } from '../components/BookmarkButton';
import { Ornament } from '../components/Ornament';
import { CardSkeleton, EmptyState, ErrorState } from '../components/States';
import { ThemeBadge } from '../components/ThemeIcon';
import {
  CHAPTER_VERSE_COUNTS,
  chapterIntros,
  curatedVerseIds,
  findIndexedVerse,
  getSpeakerName,
  getTheme,
  localize,
  themeById,
  translationCredit,
} from '../services/data';
import { searchVerses } from '../services/search';
import { useVerseIndex } from '../hooks/useData';
import { pageTitle, usePageMeta } from '../hooks/usePageMeta';
import { chapterPercent, countRead, useProgress } from '../services/progressService';
import { btn, chip } from '../lib/styles';
import { pad2, plural } from '../services/text';
import type { ChapterIntro, IndexedVerse, Theme, VerseIndex } from '../types';

const SEARCH_SUGGESTIONS = ['2.47', 'karma', 'fear', 'peace', 'kṛṣṇa'];

/** Count curated reflections per chapter from the eagerly loaded curations. */
const CURATED_PER_CHAPTER: Record<number, number> = curatedVerseIds.reduce<Record<number, number>>(
  (acc, id) => {
    const chapter = Number(id.split('.')[0]);
    acc[chapter] = (acc[chapter] ?? 0) + 1;
    return acc;
  },
  {},
);

function ChapterCard({ chapter, read }: { chapter: ChapterIntro; read: readonly string[] }) {
  const total = CHAPTER_VERSE_COUNTS[chapter.id] ?? 0;
  const readCount = countRead(read, chapter.id);
  const percent = chapterPercent(read, chapter.id);
  const curated = CURATED_PER_CHAPTER[chapter.id] ?? 0;

  return (
    <Link
      to={`/read/${chapter.id}`}
      className="card card-lift group flex h-full flex-col p-5 sm:p-6"
      aria-label={`Chapter ${chapter.id}: ${chapter.title.en}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-display text-3xl font-semibold leading-none text-gold">
          {pad2(chapter.id)}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[0.68rem] font-semibold text-muted">
          <BookOpen className="h-3 w-3" aria-hidden="true" />
          {curated} {curated === 1 ? 'reflection' : 'reflections'}
        </span>
      </div>

      <h3 className="mt-4 text-xl font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
        {chapter.title.en}
      </h3>
      <p className="mt-1 text-xs text-muted">
        <span lang="sa" className="font-sa text-[0.85rem] text-gold">
          {chapter.title.sa}
        </span>
        <span className="mx-1.5" aria-hidden="true">
          ·
        </span>
        <span className="italic">{chapter.title.iast}</span>
      </p>
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-soft">
        {localize(chapter.summary)}
      </p>

      <div className="mt-5">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>
            {readCount > 0 ? `${readCount} of ${total} read` : `${total} verses`}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-accent opacity-0 transition group-hover:opacity-100">
            Open <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
          <div
            className="h-full origin-left rounded-full bg-accent transition-[width] duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </Link>
  );
}

function SearchVerseRow({ verse }: { verse: IndexedVerse }) {
  const themes = verse.themes.map((id) => getTheme(id)).filter((t): t is Theme => Boolean(t));
  return (
    <div className="flex items-start gap-3 px-4 py-4 transition hover:bg-surface-2/60 sm:gap-4 sm:px-6">
      <Link
        to={`/read/${verse.chapter}/${verse.verse}`}
        className="group flex min-w-0 flex-1 items-start gap-3 sm:gap-4"
      >
        <span className="font-display w-12 shrink-0 pt-0.5 text-lg font-semibold text-accent sm:w-14">
          {verse.id}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">
            <span>{getSpeakerName(verse.speaker)}</span>
            {verse.curated && (
              <span className="rounded-full bg-accent-soft px-2 py-0.5 text-accent">Reflection</span>
            )}
            {themes.slice(0, 2).map((theme) => (
              <span key={theme.id} className="font-medium normal-case tracking-normal text-muted">
                · {theme.name}
              </span>
            ))}
          </span>
          <span
            lang="sa"
            className="sa-block mt-1.5 line-clamp-1 text-[1.02rem] leading-[1.9] text-ink group-hover:text-accent"
          >
            {verse.sanskrit.replace(/\s*\n\s*/g, '  ')}
          </span>
          <span className="mt-1 line-clamp-2 block text-sm leading-relaxed text-ink-soft">
            {verse.translation}
          </span>
        </span>
        <ChevronRight
          className="mt-1 h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent"
          aria-hidden="true"
        />
      </Link>
      <div className="hidden shrink-0 pt-0.5 sm:block">
        <BookmarkButton verseId={verse.id} />
      </div>
    </div>
  );
}

function ReferenceCard({ verse }: { verse: IndexedVerse }) {
  const themes = verse.themes.map((id) => getTheme(id)).filter((t): t is Theme => Boolean(t));
  return (
    <div className="card overflow-hidden p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="small-caps text-accent">Direct match</span>
        <span className="text-xs text-muted">· {getSpeakerName(verse.speaker)}</span>
      </div>
      <h3 className="mt-3 font-display text-2xl font-semibold text-ink">
        Chapter {verse.chapter}, Verse {verse.verse}
      </h3>
      <p lang="sa" className="sa-block mt-3 line-clamp-3 text-[1.2rem] leading-[2] text-ink">
        {verse.sanskrit}
      </p>
      <blockquote className="mt-4 border-l-2 border-gold/50 pl-4 text-sm leading-relaxed text-ink-soft">
        {verse.translation}
        <footer className="mt-1.5 text-[0.68rem] font-medium uppercase tracking-[0.12em] text-muted">
          Translation · {translationCredit(verse.sourceId)}
        </footer>
      </blockquote>
      {themes.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {themes.map((theme) => (
            <ThemeBadge key={theme.id} theme={theme} />
          ))}
        </div>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Link to={`/read/${verse.chapter}/${verse.verse}`} className={btn.primary}>
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Open verse {verse.id}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <BookmarkButton verseId={verse.id} withLabel />
      </div>
    </div>
  );
}

function SearchResults({
  index,
  query,
  loading,
}: {
  index: VerseIndex | null;
  query: string;
  loading: boolean;
}) {
  const results = useMemo(() => {
    if (!index || !query.trim()) return null;
    return searchVerses(index, query, chapterIntros);
  }, [index, query]);

  if (!query.trim()) return null;

  if (loading && !index) {
    return (
      <div className="mt-6 space-y-3">
        <CardSkeleton lines={3} />
        <CardSkeleton lines={3} />
      </div>
    );
  }
  if (!results || !index) return null;

  const hasAnything =
    Boolean(results.reference) || results.chapters.length > 0 || results.verses.length > 0;
  const totalVerses = results.verses.length;
  const hasQueryThemes = (() => {
    const q = query.trim().toLowerCase();
    return [...themeById.values()].filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.nameIast.toLowerCase().includes(q) ||
        t.nameSa.includes(query.trim()),
    );
  })();

  return (
    <section className="mt-6 animate-fade" aria-label="Search results" aria-live="polite">
      {!hasAnything && (
        <EmptyState
          icon={<Search className="h-5 w-5" aria-hidden="true" />}
          title={
            results.badReference
              ? `“${query.trim()}” isn’t a verse in the text`
              : `Nothing matched “${query.trim()}”`
          }
        >
          <p>
            {results.badReference ? (
              <>
                References look like <span className="font-medium text-accent">2.47</span> — chapter 2, verse
                47. The Gita has 18 chapters and 700 verses. Try{' '}
                <span className="font-medium text-accent">2.47</span>, or search by a word.
              </>
            ) : (
              <>
                Try a verse reference like <span className="font-medium text-accent">2.47</span>, a single word
                like <span className="font-medium text-accent">karma</span>, or a theme name. You can also
                describe what is on your mind on the guidance page.
              </>
            )}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {hasQueryThemes.map((theme) => (
              <Link key={theme.id} to={`/themes/${theme.slug}`} className={chip}>
                Theme: {theme.name}
              </Link>
            ))}
            <Link to="/guidance" className={chip}>
              Find guidance for a situation
            </Link>
          </div>
        </EmptyState>
      )}

      {results.reference && (
        <div className="mb-6">
          <ReferenceCard verse={results.reference} />
        </div>
      )}

      {results.chapters.length > 0 && (
        <div className={results.reference || results.verses.length ? 'mb-6' : ''}>
          <p className="small-caps mb-3 text-muted">
            {results.chapters.length === 1 ? 'Chapter' : 'Chapters'}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {results.chapters.map((chapter) => (
              <Link
                key={chapter.id}
                to={`/read/${chapter.id}`}
                className="card card-lift group flex items-center justify-between gap-4 p-4 sm:p-5"
              >
                <div className="min-w-0">
                  <p className="small-caps text-gold">Chapter {pad2(chapter.id)}</p>
                  <p className="mt-1 font-display text-lg font-semibold leading-snug text-ink group-hover:text-accent">
                    {chapter.title.en}
                  </p>
                  <p className="mt-0.5 text-xs italic text-muted">{chapter.title.iast}</p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted group-hover:text-accent" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {totalVerses > 0 && (
        <div>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <p className="small-caps text-muted">
              {results.reference
                ? results.verses.length > 0
                  ? 'Other matching verses'
                  : ''
                : `${plural(totalVerses, 'verse')} found`}
            </p>
            {results.verses.length === 40 && (
              <p className="text-xs text-muted">Showing the first 40 matches — add another word to narrow them.</p>
            )}
          </div>
          {results.verses.length > 0 && (
            <div className="card divide-y divide-line overflow-hidden">
              {results.verses.map((verse) => (
                <SearchVerseRow key={verse.id} verse={verse} />
              ))}
            </div>
          )}
        </div>
      )}

    </section>
  );
}

function ContinueReading({ index }: { index: VerseIndex | null }) {
  const progress = useProgress();
  const lastRead = progress.lastRead;
  const verse = lastRead && index ? findIndexedVerse(index, lastRead.id) : null;
  if (!lastRead) return null;

  return (
    <section className="mb-10" aria-label="Continue reading">
      <div className="card paper-panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <Clock className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="small-caps text-accent">Continue reading</p>
            <h2 className="mt-1 font-display text-xl font-semibold text-ink sm:text-2xl">
              Chapter {lastRead.id.split('.')[0]} · Verse {lastRead.id.split('.')[1]}
            </h2>
            {verse && (
              <p className="mt-1 line-clamp-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                {verse.translation}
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
  );
}

export default function Reader() {
  usePageMeta(
    pageTitle('Read the Bhagavad Gita'),
    `Read all 700 verses of the Bhagavad Gita across 18 chapters: Sanskrit in Devanagari, IAST transliteration, a public-domain English translation, and modern reflections on ${curatedVerseIds.length} verses. Search by verse number, Sanskrit, or English.`,
  );

  const { data: index, loading, error } = useVerseIndex();
  const progress = useProgress();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const inputRef = useRef<HTMLInputElement>(null);

  // The field is driven by local state so fast typing is never lost while the
  // router updates the URL (?q=…) in the background. The URL stays the source of
  // truth for shared links and back/forward navigation.
  const [query, setQuery] = useState(urlQuery);
  const lastUrlQuery = useRef(urlQuery);

  // Adopt URL changes that did not come from typing (back/forward, a pasted link,
  // or the header's "Read" link clearing the search).
  useEffect(() => {
    if (urlQuery === lastUrlQuery.current) return;
    lastUrlQuery.current = urlQuery;
    setQuery(urlQuery);
  }, [urlQuery]);

  // Mirror the search text into the URL shortly after typing pauses.
  useEffect(() => {
    if (query === lastUrlQuery.current) return undefined;
    const timer = window.setTimeout(() => {
      lastUrlQuery.current = query;
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          if (query.trim()) next.set('q', query);
          else next.delete('q');
          return next;
        },
        { replace: true },
      );
    }, 200);
    return () => window.clearTimeout(timer);
  }, [query, setSearchParams]);

  const totalRead = progress.read.length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      {/* Page header */}
      <header className="max-w-3xl">
        <p className="small-caps text-accent">The Reader</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          The Bhagavad Gita
        </h1>
        <p className="mt-4 max-w-2xl text-[1.02rem] leading-relaxed text-ink-soft">
          Eighteen chapters, seven hundred verses, one conversation on a battlefield. Read the original
          Sanskrit with its transliteration, a public-domain English translation, and reflections that bring
          each verse into ordinary life.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          <span>18 chapters</span>
          <span aria-hidden="true">·</span>
          <span>700 verses</span>
          <span aria-hidden="true">·</span>
          <span>{curatedVerseIds.length} reflections</span>
          {totalRead > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-accent">
                {totalRead} {totalRead === 1 ? 'verse' : 'verses'} read
              </span>
            </>
          )}
        </div>
        <Ornament className="mt-7" />
      </header>

      {/* Search */}
      <div className="mt-8">
        <label htmlFor="reader-search" className="sr-only">
          Search verses by number, Sanskrit, or English word
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            ref={(el) => {
              inputRef.current = el;
            }}
            id="reader-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by verse number (2.47), Sanskrit, or an English word…"
            autoComplete="off"
            spellCheck={false}
            className="h-14 w-full rounded-2xl border border-line bg-surface pr-28 text-base text-ink shadow-[var(--shadow-card)] outline-none transition placeholder:text-muted/80 focus:border-accent/60 sm:text-[1.02rem]"
            style={{ paddingLeft: '3.25rem' }}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="absolute right-3 top-1/2 inline-flex -translate-y-1/2 items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1.5 text-xs font-semibold text-ink-soft transition hover:text-accent"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          )}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
          <span>Try:</span>
          {SEARCH_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setQuery(suggestion)}
              className={chip}
            >
              {suggestion}
            </button>
          ))}
          <span className="ml-auto hidden items-center gap-1.5 sm:inline-flex">
            <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Type to search instantly
          </span>
        </div>
      </div>

      {/* Search results or chapter listing */}
      {query.trim() ? (
        <div className="mt-2">
          {error && !index ? (
            <div className="mt-8">
              <ErrorState message="The verse index could not be loaded. Please refresh the page." />
            </div>
          ) : (
            <SearchResults index={index} query={query} loading={loading} />
          )}
        </div>
      ) : (
        <>
          <ContinueReading index={index} />

          <section className="mt-10" aria-labelledby="chapters-heading">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="small-caps text-accent">Chapters</p>
                <h2 id="chapters-heading" className="mt-2 text-3xl font-semibold tracking-tight text-ink">
                  Choose a chapter
                </h2>
              </div>
              {!loading && index && (
                <p className="text-sm text-muted">
                  {progress.read.length} of {index.total} verses read
                </p>
              )}
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {chapterIntros.map((chapter) => (
                <ChapterCard key={chapter.id} chapter={chapter} read={progress.read} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
