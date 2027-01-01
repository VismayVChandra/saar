import { useEffect, useMemo } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Feather,
  Keyboard,
  Sparkles,
} from 'lucide-react';
import { BookmarkButton } from '../components/BookmarkButton';
import { DeepExplanationSection } from '../components/DeepExplanation';
import { ErrorState, PageLoader } from '../components/States';
import { ThemeBadge } from '../components/ThemeIcon';
import {
  CHAPTER_VERSE_COUNTS,
  chapterIntroById,
  curatedVerseIds,
  getSpeaker,
  getTheme,
  getVerseOverlay,
  localize,
  translationCredit,
  translationSource,
  verseEnglishTranslation,
  verseTranslationSourceId,
} from '../services/data';
import { hasDeepExplanation } from '../services/deepContent';
import { useChapter, useDeepChapter } from '../hooks/useData';
import { DEFAULT_DESCRIPTION, pageTitle, usePageMeta } from '../hooks/usePageMeta';
import { markVerseRead, markVerseUnread, useProgress } from '../services/progressService';
import { btn, proseLink } from '../lib/styles';
import { pad2 } from '../services/text';
import type { Theme } from '../types';

/** Scroll smoothly to a section of the verse page (respecting reduced motion). */
function scrollToSection(id: string): void {
  if (typeof window === 'undefined') return;
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}

/** A tiny dot showing whether a reading level is available for this verse. */
function LevelDot({ available }: { available: boolean }) {
  return available ? (
    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
  ) : (
    <span className="h-1.5 w-1.5 rounded-full border border-line-strong" aria-hidden="true" />
  );
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export default function Verse() {
  const params = useParams();
  const navigate = useNavigate();

  const chapterNum = /^\d{1,2}$/.test(params.chapter ?? '') ? Number(params.chapter) : 0;
  const verseNum = /^\d{1,3}$/.test(params.verse ?? '') ? Number(params.verse) : 0;
  const chapterTotal = CHAPTER_VERSE_COUNTS[chapterNum] ?? 0;
  const valid =
    chapterNum >= 1 && chapterNum <= 18 && verseNum >= 1 && verseNum <= chapterTotal;

  const { data: chapter, loading, error } = useChapter(valid ? chapterNum : 0);
  // The deep-explanation layer is a separate lazy chunk; chapters without one resolve to null.
  const deep = useDeepChapter(valid ? chapterNum : 0);
  const progress = useProgress();
  const intro = chapterIntroById.get(chapterNum);

  const verse = useMemo(
    () => (valid && chapter ? (chapter.verses.find((v) => v.verse === verseNum) ?? null) : null),
    [chapter, valid, verseNum],
  );

  const overlay = verse ? getVerseOverlay(verse.id) : null;
  const translation = verse ? verseEnglishTranslation(verse) : '';
  const deepEntry = verse && deep.data ? (deep.data.entries[verse.id] ?? null) : null;
  const deepKnown = verse ? hasDeepExplanation(verse.id) : false;
  const deepLoading = deepKnown && !deep.data && deep.loading;
  const isRead = verse ? progress.read.includes(verse.id) : false;

  // Previous / next verse, flowing across chapter boundaries.
  const prev =
    chapterNum >= 1 && verseNum >= 1
      ? verseNum > 1
        ? { chapter: chapterNum, verse: verseNum - 1 }
        : chapterNum > 1
          ? { chapter: chapterNum - 1, verse: CHAPTER_VERSE_COUNTS[chapterNum - 1] }
          : null
      : null;
  const next =
    chapterNum >= 1 && verseNum >= 1
      ? verseNum < chapterTotal
        ? { chapter: chapterNum, verse: verseNum + 1 }
        : chapterNum < 18
          ? { chapter: chapterNum + 1, verse: 1 }
          : null
      : null;
  const prevHref = prev ? `/read/${prev.chapter}/${prev.verse}` : '';
  const nextHref = next ? `/read/${next.chapter}/${next.verse}` : '';

  usePageMeta(
    verse
      ? pageTitle(`Verse ${verse.id} — ${intro?.title.en ?? `Chapter ${chapterNum}`}`)
      : intro
        ? pageTitle(`Chapter ${chapterNum}: ${intro.title.en}`)
        : pageTitle('Read the Bhagavad Gita'),
    verse ? `${translation}` : DEFAULT_DESCRIPTION,
  );

  // Remember this verse as read (StrictMode-safe: the store ignores a no-op write).
  useEffect(() => {
    if (verse) markVerseRead(verse.id);
  }, [verse]);

  // ← / → move between verses, the way one turns a page.
  useEffect(() => {
    if (!prevHref && !nextHref) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (isTypingTarget(event.target)) return;
      if (event.key === 'ArrowLeft' && prevHref) {
        navigate(prevHref);
      } else if (event.key === 'ArrowRight' && nextHref) {
        navigate(nextHref);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate, prevHref, nextHref]);

  if (!valid) return <Navigate to="/read" replace />;
  if (loading && !chapter) return <PageLoader label="Opening the verse…" />;

  if (error && !chapter) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <ErrorState
          title="This verse could not be loaded"
          message="Please check your connection and try again."
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  if (!verse) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 text-center sm:px-8">
        <h1 className="text-3xl font-semibold text-ink">Verse not found</h1>
        <p className="mt-3 text-ink-soft">
          Chapter {chapterNum} has {chapterTotal} verses, so {chapterNum}.{verseNum} is not part of the text.
        </p>
        <Link to="/read" className={`${btn.primary} mt-6`}>
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Back to the reader
        </Link>
      </div>
    );
  }

  const speaker = getSpeaker(verse.speaker);
  const sourceId = verseTranslationSourceId(verse);
  const source = translationSource(sourceId);
  const overlayThemes = overlay
    ? overlay.themes.map((id) => getTheme(id)).filter((t): t is Theme => Boolean(t))
    : [];
  const explanation = overlay ? localize(overlay.explanation) : '';
  const application = overlay ? localize(overlay.application) : '';
  const chapterTitle = chapter?.title.en ?? intro?.title.en ?? `Chapter ${chapterNum}`;

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link to="/read" className="transition hover:text-accent">
          The Reader
        </Link>
        <span aria-hidden="true">/</span>
        <Link to={`/read/${chapterNum}`} className="transition hover:text-accent">
          Chapter {chapterNum}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink-soft">Verse {verseNum}</span>
      </nav>

      {/* Top bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="small-caps flex items-center gap-2 text-accent">
          <span>Verse {pad2(verse.verse)}</span>
          <span aria-hidden="true" className="h-px w-5 bg-gold/60" />
          <span className="normal-case tracking-normal text-muted">{chapterTitle}</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {overlay && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Reflection included
            </span>
          )}
          <BookmarkButton verseId={verse.id} withLabel />
        </div>
      </div>

      {/* Reading levels: a quick map of what is available for this verse */}
      <nav aria-label="Reading levels" className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => scrollToSection('quick-meaning')}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-accent/40 hover:text-accent"
        >
          <span className="text-gold" aria-hidden="true">
            1
          </span>
          Quick meaning
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('short-reflection')}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-accent/40 hover:text-accent"
        >
          <span className="text-gold" aria-hidden="true">
            2
          </span>
          Short reflection
          <LevelDot available={Boolean(overlay)} />
          <span className="sr-only">{overlay ? '— available for this verse' : '— not yet written for this verse'}</span>
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('deep-understanding')}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-accent/40 hover:text-accent"
        >
          <span className="text-gold" aria-hidden="true">
            3
          </span>
          Deep understanding
          <LevelDot available={deepKnown} />
          <span className="sr-only">{deepKnown ? '— available for this verse' : '— not yet written for this verse'}</span>
        </button>
      </nav>

      {/* The verse — Level 1: quick meaning */}
      <article
        id="quick-meaning"
        className="paper-panel card mt-4 scroll-mt-24 overflow-hidden p-6 sm:p-10"
        aria-labelledby="verse-heading"
      >
        <h1 id="verse-heading" className="sr-only">
          Bhagavad Gita {verse.id}
        </h1>

        <p className="small-caps text-accent">Level 1 · Quick meaning</p>

        {speaker && (
          <div className="mt-4 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="small-caps text-muted">{speaker.en}</span>
            <span className="text-xs italic text-muted" lang="sa">
              {speaker.sa}
            </span>
            <span className="text-xs text-muted/80">· {speaker.iast}</span>
          </div>
        )}

        <p
          lang="sa"
          className="sa-block mt-5 text-[1.55rem] leading-[2.05] text-ink sm:text-[1.95rem]"
        >
          {verse.sanskrit}
        </p>

        <div className="hairline my-7" />

        <p className="whitespace-pre-line text-sm italic leading-[1.9] text-muted sm:text-[0.95rem]">
          {verse.transliteration}
        </p>

        {/* Translation */}
        <section className="mt-8" aria-labelledby="translation-heading">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="translation-heading" className="small-caps text-accent">
              Translation
            </h2>
            <span className="rounded-full border border-line bg-surface/70 px-2.5 py-1 text-[0.68rem] font-medium text-muted">
              Public domain
            </span>
          </div>
          <blockquote className="mt-3 border-l-2 border-gold/60 pl-4 sm:pl-5">
            <p className="font-display text-[1.2rem] leading-[1.65] text-ink sm:text-[1.35rem]">
              {translation}
            </p>
            <footer className="mt-3 text-xs leading-relaxed text-muted">
              <span className="font-semibold text-ink-soft">
                {source ? `${source.translator}, ${source.work} (${source.year})` : translationCredit(sourceId)}
              </span>
              <br />
              {sourceId === 'purohit'
                ? 'A devotional rendering in the public domain — not a literal word-for-word gloss, and not a modern paraphrase.'
                : 'A 19th-century public-domain rendering from the Sacred Books of the East — not a literal word-for-word gloss.'}
            </footer>
          </blockquote>
        </section>
      </article>

      {/* Level 2 — short reflection (editorial) or an honest placeholder */}
      {overlay ? (
        <section
          id="short-reflection"
          className="card mt-5 scroll-mt-24 p-6 sm:p-8"
          aria-labelledby="reflection-heading"
        >
          <p className="small-caps text-accent">Level 2 · Short reflection</p>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <h2
              id="reflection-heading"
              className="font-display text-xl font-semibold uppercase tracking-[0.08em] text-accent sm:text-[1.35rem]"
            >
              Modern reflection
            </h2>
            <span className="text-[0.68rem] font-medium uppercase tracking-[0.12em] text-muted">
              Sāra editorial · not scripture
            </span>
          </div>
          <p className="mt-4 text-[1.02rem] leading-[1.8] text-ink-soft">{explanation}</p>

          <div className="mt-7 rounded-2xl border border-gold/25 bg-gold-soft/50 p-5 sm:p-6">
            <p className="small-caps flex items-center gap-2 text-gold">
              <Feather className="h-3.5 w-3.5" aria-hidden="true" />
              Living it today
            </p>
            <p className="mt-2.5 text-[0.98rem] leading-[1.8] text-ink-soft">{application}</p>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              A practical suggestion from Sāra&rsquo;s editors — an invitation to try something, not a command
              from the text.
            </p>
          </div>

          {overlayThemes.length > 0 && (
            <div className="mt-7 border-t border-line pt-5">
              <p className="small-caps text-muted">Themes in this verse</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {overlayThemes.map((theme) => (
                  <ThemeBadge key={theme.id} theme={theme} />
                ))}
              </div>
            </div>
          )}
        </section>
      ) : (
        <section
          id="short-reflection"
          className="card mt-5 scroll-mt-24 p-6 sm:p-8"
          aria-labelledby="no-reflection-heading"
        >
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surface-2 text-muted">
              <BookOpen className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="small-caps text-accent">Level 2 · Short reflection</p>
              <h2 id="no-reflection-heading" className="mt-1.5 text-xl font-semibold text-ink">
                No reflection for this verse yet
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Sāra includes original modern reflections for {curatedVerseIds.length} of the 700 verses. This verse is shown in
                full with the Sanskrit, its transliteration and a public-domain translation, but its editors
                have not written a reflection or practice for it — and they would rather leave the space
                empty than pad it with filler.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                <Link to="/themes" className={proseLink}>
                  Browse verses with reflections by theme
                </Link>
                <Link to={`/read/${chapterNum}`} className={proseLink}>
                  Chapter {chapterNum} overview
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Level 3 — expandable full explanation, or an honest note when none exists yet */}
      <DeepExplanationSection verseId={verse.id} entry={deepEntry} loading={deepLoading} />

      {/* Reading status */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 px-1">
        <p className="inline-flex items-center gap-2 text-sm text-ink-soft">
          {isRead ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
              Saved to your reading progress
            </>
          ) : (
            <>
              <Circle className="h-4 w-4 text-muted" aria-hidden="true" />
              Not marked as read yet
            </>
          )}
        </p>
        {isRead && (
          <button
            type="button"
            onClick={() => markVerseUnread(verse.id)}
            className="text-xs font-medium text-muted underline decoration-line-strong underline-offset-4 transition hover:text-accent"
          >
            Mark as unread
          </button>
        )}
      </div>

      {/* Previous / next */}
      <nav aria-label="Verses" className="mt-8 grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
        {prev ? (
          <Link
            to={prevHref}
            className="card card-lift group flex items-center gap-4 p-4"
            aria-label={`Previous verse: ${prev.chapter}.${prev.verse}`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-ink-soft transition group-hover:border-accent/50 group-hover:text-accent">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="small-caps block text-muted">Previous verse</span>
              <span className="font-display mt-0.5 block text-xl font-semibold text-ink group-hover:text-accent">
                {prev.chapter}.{prev.verse}
              </span>
            </span>
          </Link>
        ) : (
          <span className="hidden sm:block" aria-hidden="true" />
        )}
        {next && (
          <Link
            to={nextHref}
            className="card card-lift group flex items-center justify-end gap-4 p-4 text-right"
            aria-label={`Next verse: ${next.chapter}.${next.verse}`}
          >
            <span className="min-w-0">
              <span className="small-caps block text-muted">Next verse</span>
              <span className="font-display mt-0.5 block text-xl font-semibold text-ink group-hover:text-accent">
                {next.chapter}.{next.verse}
              </span>
            </span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-ink-soft transition group-hover:border-accent/50 group-hover:text-accent">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        )}
      </nav>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link
          to={`/read/${chapterNum}`}
          className="inline-flex items-center gap-2 font-medium text-ink-soft transition hover:text-accent"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Back to chapter {chapterNum}: {chapterTitle}
        </Link>
        <span className="hidden items-center gap-1.5 text-xs text-muted sm:inline-flex">
          <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
          Use ← and → to turn between verses
        </span>
      </div>

    </div>
  );
}
