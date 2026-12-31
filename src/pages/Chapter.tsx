import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Sparkles } from 'lucide-react';
import { BookmarkButton } from '../components/BookmarkButton';
import { Ornament } from '../components/Ornament';
import { EmptyState, ErrorState, PageLoader } from '../components/States';
import {
  CHAPTER_VERSE_COUNTS,
  chapterIntroById,
  curations,
  getSpeakerName,
  localize,
  translationCredit,
  verseEnglishTranslation,
} from '../services/data';
import { useChapter } from '../hooks/useData';
import { DEFAULT_DESCRIPTION, pageTitle, usePageMeta } from '../hooks/usePageMeta';
import { chapterPercent, countRead, useProgress } from '../services/progressService';
import { btn } from '../lib/styles';
import { cx, pad2, plural } from '../services/text';
import type { RawVerse } from '../types';

function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  return `${cut.slice(0, Math.max(0, cut.lastIndexOf(' ')))}…`;
}

function VerseRow({
  verse,
  chapterId,
  read,
  curated,
}: {
  verse: RawVerse;
  chapterId: number;
  read: boolean;
  curated: boolean;
}) {
  const translation = verseEnglishTranslation(verse);
  const inlineSanskrit = verse.sanskrit.replace(/\s*\n\s*/g, ' ');
  return (
    <li>
      <div className="card group relative flex items-start gap-2 p-4 transition duration-300 hover:border-line-strong hover:shadow-[var(--shadow-lift)] sm:gap-4 sm:p-5">
        <Link
          to={`/read/${chapterId}/${verse.verse}`}
          aria-label={`Verse ${verse.id}: ${truncate(translation, 90)}`}
          className="flex min-w-0 flex-1 items-start gap-3 rounded-xl sm:gap-5"
        >
          <span className="flex w-9 shrink-0 flex-col items-center pt-0.5 sm:w-11">
            <span
              className={cx(
                'font-display text-xl font-semibold leading-none sm:text-2xl',
                read ? 'text-gold' : 'text-accent',
              )}
            >
              {pad2(verse.verse)}
            </span>
            {read && (
              <span className="mt-1.5 inline-flex items-center gap-0.5 text-[0.62rem] font-semibold uppercase tracking-wider text-muted">
                <Check className="h-3 w-3 text-gold" aria-hidden="true" />
                <span className="sr-only">Read</span>
              </span>
            )}
          </span>

          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.66rem] font-semibold uppercase tracking-[0.13em] text-muted">
              <span>{getSpeakerName(verse.speaker)}</span>
              {curated && (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 tracking-[0.1em] text-accent">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Reflection
                </span>
              )}
            </span>
            <span
              lang="sa"
              className="mt-2 line-clamp-2 block font-sa text-[1.05rem] leading-[1.95] text-ink transition-colors group-hover:text-accent sm:text-[1.12rem]"
            >
              {inlineSanskrit}
            </span>
            <span className="mt-1.5 line-clamp-2 block text-sm leading-relaxed text-ink-soft">{translation}</span>
          </span>

          <ChevronRight
            className="mt-1 hidden h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent sm:block"
            aria-hidden="true"
          />
        </Link>

        <div className="shrink-0">
          <BookmarkButton verseId={verse.id} />
        </div>
      </div>
    </li>
  );
}

export default function Chapter() {
  const params = useParams();
  const parsed = /^\d{1,2}$/.test(params.chapter ?? '') ? Number(params.chapter) : 0;
  const valid = parsed >= 1 && parsed <= 18;
  const { data: chapter, loading, error } = useChapter(valid ? parsed : 0);
  const progress = useProgress();
  const intro = valid ? chapterIntroById.get(parsed) : undefined;

  usePageMeta(
    intro
      ? pageTitle(`Chapter ${intro.id}: ${intro.title.en}`)
      : pageTitle('Read the Bhagavad Gita'),
    intro
      ? `Chapter ${intro.id} of the Bhagavad Gita, ${intro.title.en} (${CHAPTER_VERSE_COUNTS[intro.id]} verses). ${truncate(localize(intro.summary), 150)}`
      : DEFAULT_DESCRIPTION,
  );

  if (!valid) return <Navigate to="/read" replace />;

  if (loading && !chapter) return <PageLoader label="Loading chapter…" />;

  if (error && !chapter) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <ErrorState
          title="This chapter could not be loaded"
          message="Please check your connection and try again."
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  if (!chapter) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <EmptyState title="Chapter not found" action={<Link to="/read" className={btn.primary}>Back to the reader</Link>}>
          <p>That chapter does not exist. The Gita has eighteen chapters.</p>
        </EmptyState>
      </div>
    );
  }

  const total = CHAPTER_VERSE_COUNTS[chapter.id] ?? chapter.verses.length;
  const readCount = countRead(progress.read, chapter.id);
  const percent = chapterPercent(progress.read, chapter.id);
  const curatedCount = chapter.verses.filter((v) => Boolean(curations.entries[v.id])).length;
  const resume = chapter.verses.find((v) => !progress.read.includes(v.id)) ?? chapter.verses[0];
  const previous = chapter.id > 1 ? chapterIntroById.get(chapter.id - 1) : undefined;
  const next = chapter.id < 18 ? chapterIntroById.get(chapter.id + 1) : undefined;

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link to="/read" className="inline-flex items-center gap-1.5 transition hover:text-accent">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          The Reader
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink-soft">Chapter {chapter.id}</span>
      </nav>

      {/* Chapter header */}
      <header className="mt-7">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <p className="small-caps flex items-center gap-2 text-accent">
              <span className="font-display text-sm tracking-normal">Chapter {pad2(chapter.id)}</span>
              <span aria-hidden="true" className="h-px w-6 bg-gold/60" />
              <span>{plural(total, 'verse')}</span>
            </p>
            <h1 className="mt-3 text-[2.1rem] font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
              {chapter.title.en}
            </h1>
            <p className="mt-2.5 text-sm text-muted">
              <span lang="sa" className="font-sa text-[1.05rem] text-gold">
                {chapter.title.sa}
              </span>
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span className="italic">{chapter.title.iast}</span>
            </p>
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-line bg-surface/70 p-4 sm:w-56">
            <div className="flex items-center justify-between text-xs font-medium text-muted">
              <span>Chapter progress</span>
              <span className="text-ink-soft">
                {readCount} / {total}
              </span>
            </div>
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-700"
                style={{ width: `${percent}%` }}
              />
            </div>
            <Link
              to={`/read/${chapter.id}/${resume.verse}`}
              className={`${btn.primary} mt-4 w-full px-4 py-2 text-xs`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {readCount === 0 ? 'Begin chapter' : readCount >= total ? 'Read again' : 'Continue chapter'}
            </Link>
          </div>
        </div>

        <p className="mt-6 max-w-3xl text-[1.03rem] leading-relaxed text-ink-soft">
          {localize(chapter.summary)}
        </p>
        <p className="mt-3 text-xs text-muted">
          {curatedCount > 0
            ? `${curatedCount} of ${total} verses in this chapter include an original reflection and practice.`
            : 'Verses in this chapter carry the Sanskrit, transliteration and a public-domain translation.'}
        </p>
        <Ornament className="mt-8" />
      </header>

      {/* Chapter 13's opening question is outside the 700-verse count */}
      {chapter.openingQuestion && (
        <section className="paper-panel card mt-8 p-6 sm:p-7" aria-labelledby="opening-question-heading">
          <p className="small-caps text-gold">Before the chapter · outside the 700 verses</p>
          <h2 id="opening-question-heading" className="mt-2 text-2xl font-semibold text-ink">
            Arjuna&rsquo;s opening question
          </h2>
          <p lang="sa" className="sa-block mt-4 text-[1.2rem] leading-[2.05] text-ink">
            {chapter.openingQuestion.sa}
          </p>
          <p className="mt-3 whitespace-pre-line text-sm italic leading-relaxed text-muted">
            {chapter.openingQuestion.iast}
          </p>
          <blockquote className="mt-4 border-l-2 border-gold/50 pl-4">
            <p className="font-display text-[1.05rem] leading-relaxed text-ink-soft">
              {chapter.openingQuestion.translation}
            </p>
            <footer className="mt-2 text-[0.68rem] font-medium uppercase tracking-[0.12em] text-muted">
              Translation · {translationCredit(chapter.openingQuestion.sourceId)}
            </footer>
          </blockquote>
          {chapter.openingQuestion.note && (
            <p className="mt-4 text-xs leading-relaxed text-muted">{chapter.openingQuestion.note}</p>
          )}
        </section>
      )}

      {/* Verses */}
      <section className="mt-9" aria-labelledby="verses-heading">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="small-caps text-accent">Verses</p>
            <h2 id="verses-heading" className="mt-1.5 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {chapter.title.en}
            </h2>
          </div>
          <p className="text-xs text-muted">Tap a verse to read it in full</p>
        </div>

        <ol className="mt-5 space-y-3">
          {chapter.verses.map((verse) => (
            <VerseRow
              key={verse.id}
              verse={verse}
              chapterId={chapter.id}
              read={progress.read.includes(verse.id)}
              curated={Boolean(curations.entries[verse.id])}
            />
          ))}
        </ol>
      </section>

      {/* Chapter navigation */}
      <nav aria-label="Chapters" className="mt-14 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
        {previous ? (
          <Link to={`/read/${previous.id}`} className="card card-lift group flex items-center gap-4 p-4 sm:p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-ink-soft transition group-hover:border-accent/50 group-hover:text-accent">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="small-caps block text-muted">Previous · Chapter {previous.id}</span>
              <span className="mt-1 block truncate font-display text-lg font-semibold text-ink group-hover:text-accent">
                {previous.title.en}
              </span>
            </span>
          </Link>
        ) : (
          <span aria-hidden="true" className="hidden sm:block" />
        )}
        {next && (
          <Link
            to={`/read/${next.id}`}
            className="card card-lift group flex items-center justify-end gap-4 p-4 text-right sm:p-5"
          >
            <span className="min-w-0">
              <span className="small-caps block text-muted">Next · Chapter {next.id}</span>
              <span className="mt-1 block truncate font-display text-lg font-semibold text-ink group-hover:text-accent">
                {next.title.en}
              </span>
            </span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-ink-soft transition group-hover:border-accent/50 group-hover:text-accent">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        )}
      </nav>
    </div>
  );
}
