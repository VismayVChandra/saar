import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ChevronUp,
  Clock,
  Compass,
  Feather,
  GraduationCap,
  HeartHandshake,
  Languages,
  Lightbulb,
} from 'lucide-react';
import {
  countDeepWords,
  estimateDeepReadingMinutes,
  getCoverageStats,
  splitParagraphs,
} from '../services/deepContent';
import { setDeepExpanded, useDeepExpanded } from '../services/deepReaderState';
import { btn, proseLink } from '../lib/styles';
import type { DeepExplanation } from '../types';

interface DeepExplanationSectionProps {
  verseId: string;
  /** The deep explanation for this verse, or null when none has been written. */
  entry: DeepExplanation | null;
  /** True while the chapter's deep-explanation chunk is still being fetched. */
  loading: boolean;
}

function Paragraphs({ text }: { text: string }) {
  return (
    <div className="space-y-4 text-[1rem] leading-[1.85] text-ink-soft sm:pl-11">
      {splitParagraphs(text).map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}

function DeepSection({
  number,
  icon: Icon,
  title,
  children,
}: {
  number: string;
  icon: typeof BookOpen;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-line py-7 first:border-t-0 first:pt-8 sm:py-8 sm:first:pt-9">
      <div className="flex items-center gap-2.5 sm:gap-3">
        <span
          className="font-display hidden w-6 shrink-0 text-sm font-semibold tabular-nums text-gold sm:inline-block"
          aria-hidden="true"
        >
          {number}
        </span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
          <Icon className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
        </span>
        <h3 className="font-display text-[1.3rem] font-semibold leading-snug text-ink sm:text-[1.42rem]">
          <span className="sr-only">Section {number}: </span>
          {title}
        </h3>
      </div>
      <div className="mt-4 sm:mt-5">{children}</div>
    </section>
  );
}

/** Collapse the panel and bring the top of the section back into view. */
function collapseAndReturn(): void {
  setDeepExpanded(false);
  if (typeof window === 'undefined') return;
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  window.requestAnimationFrame(() => {
    document
      .getElementById('deep-understanding')
      ?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  });
}

/**
 * Level 3 of the verse page: an expandable full study explanation.
 *
 *  - With a deep explanation: a clearly visible "Read full explanation" card
 *    that opens into six structured sections (context, word-by-word meaning,
 *    deeper philosophy, Krishna's teaching, modern application, reflection
 *    questions). Expanded/collapsed state is shared in memory so turning to the
 *    next verse with ← / → keeps the panel open, while a fresh visit starts
 *    collapsed with the quick meaning as the default.
 *  - Without one: an honest, clearly labelled note — never empty sections or
 *    filler.
 */
export function DeepExplanationSection({ verseId, entry, loading }: DeepExplanationSectionProps) {
  const expanded = useDeepExpanded();
  const open = expanded && Boolean(entry);

  if (loading && !entry) {
    return (
      <section
        id="deep-understanding"
        className="card mt-5 scroll-mt-24 p-6 sm:p-8"
        aria-labelledby="deep-heading"
        aria-busy="true"
      >
        <p className="small-caps text-accent">Level 3 · Deep understanding</p>
        <h2 id="deep-heading" className="mt-1.5 text-xl font-semibold text-ink sm:text-2xl">
          Study this verse in depth
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted" role="status">
          Checking whether a full explanation has been written for this verse…
        </p>
      </section>
    );
  }

  if (!entry) {
    const coverage = getCoverageStats();
    return (
      <section
        id="deep-understanding"
        className="card mt-5 scroll-mt-24 p-6 sm:p-8"
        aria-labelledby="deep-heading"
      >
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surface-2 text-muted">
            <GraduationCap className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="small-caps text-accent">Level 3 · Deep understanding</p>
            <h2 id="deep-heading" className="mt-1.5 text-xl font-semibold text-ink">
              Full explanation not yet available
            </h2>
            <p className="mt-2 text-sm leading-[1.8] text-ink-soft">
              A full study explanation has not been written for this verse yet. Sāra is adding them one
              chapter at a time and would rather leave the space honest than fill it with generic words.
              The quick meaning above — and the short reflection, where one exists — stands complete on its
              own.
            </p>
            <p className="mt-3 text-sm text-muted">
              <span className="font-semibold text-ink-soft">
                {coverage.detailedExplanations} of {coverage.totalVerses}
              </span>{' '}
              verses have a full explanation so far.
            </p>
            <p className="mt-3">
              <Link to="/about#coverage" className={`${proseLink} text-sm`}>
                See coverage by chapter
              </Link>
            </p>
          </div>
        </div>
      </section>
    );
  }

  const minutes = estimateDeepReadingMinutes(entry);
  const wordCount = countDeepWords(entry);

  if (!open) {
    return (
      <section
        id="deep-understanding"
        className="card mt-5 scroll-mt-24 overflow-hidden"
        aria-labelledby="deep-heading"
      >
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-soft text-gold">
              <GraduationCap className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="small-caps text-accent">Level 3 · Deep understanding</p>
              <h2 id="deep-heading" className="mt-1.5 text-xl font-semibold text-ink sm:text-2xl">
                Study this verse in depth
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
                Context, word-by-word meaning, the philosophy behind the verse and questions to sit with —
                for when you have more than a minute.
              </p>
              <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  About {minutes} min read
                </span>
                <span aria-hidden="true">·</span>
                <span>{entry.reflectionQuestions.length} reflection questions</span>
                <span aria-hidden="true">·</span>
                <span>Sāra editorial</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDeepExpanded(true)}
            aria-expanded={false}
            aria-controls="deep-explanation-panel"
            className={`${btn.primary} w-full shrink-0 sm:w-auto`}
          >
            Read full explanation
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      id="deep-understanding"
      className="card mt-5 scroll-mt-24 animate-fade overflow-hidden"
      aria-labelledby="deep-heading"
    >
      <header className="border-b border-line bg-gold-soft/30 px-6 py-6 sm:px-8 sm:py-7">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
          <div className="min-w-0">
            <p className="small-caps text-accent">Level 3 · Deep understanding</p>
            <h2
              id="deep-heading"
              className="mt-1.5 text-2xl font-semibold tracking-tight text-ink sm:text-[1.75rem]"
            >
              Full explanation
            </h2>
            <p className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs font-medium text-muted">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/70 px-2.5 py-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                About {minutes} min read
              </span>
              <span>Bhagavad Gita {verseId}</span>
              <span aria-hidden="true">·</span>
              <span>{wordCount} words</span>
            </p>
          </div>
          <button type="button" onClick={collapseAndReturn} className={`${btn.secondary} shrink-0`}>
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
            Collapse
          </button>
        </div>
        <p className="mt-4 max-w-2xl text-xs leading-relaxed text-muted">
          <span className="font-semibold text-ink-soft">Sāra editorial · not scripture.</span> Original study
          writing for Sāra — one contemporary reading, not a traditional commentary.
        </p>
      </header>

      <div id="deep-explanation-panel" className="px-6 sm:px-8">
        <DeepSection number="01" icon={BookOpen} title="Context of the verse">
          <Paragraphs text={entry.context} />
        </DeepSection>

        <DeepSection number="02" icon={Languages} title="Word by word">
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface-2/40">
            {entry.wordMeanings.map((word) => (
              <li
                key={word.term}
                className="grid gap-1.5 p-4 sm:grid-cols-[10.5rem_1fr] sm:gap-5 sm:p-5"
              >
                <div className="min-w-0">
                  <p lang="sa" className="font-sa text-[1.2rem] leading-[1.6] text-ink">
                    {word.term}
                  </p>
                  <p className="mt-0.5 text-sm italic text-accent">{word.transliteration}</p>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{word.meaning}</p>
                  <p className="mt-1 text-sm leading-[1.75] text-ink-soft">{word.significance}</p>
                </div>
              </li>
            ))}
          </ul>
        </DeepSection>

        <DeepSection number="03" icon={Compass} title="Deeper philosophical meaning">
          <Paragraphs text={entry.deeperMeaning} />
        </DeepSection>

        <DeepSection number="04" icon={Lightbulb} title="What Krishna is teaching">
          <Paragraphs text={entry.krishnaTeaching} />
        </DeepSection>

        <DeepSection number="05" icon={HeartHandshake} title="Application in modern life">
          <Paragraphs text={entry.everydayApplication} />
        </DeepSection>

        <DeepSection number="06" icon={Feather} title="A moment to reflect">
          <p className="text-sm leading-relaxed text-muted sm:pl-11">
            Sit with one of these questions, or write a few lines on it — there are no right answers to
            perform, only your own honest seeing.
          </p>
          <ol className="mt-4 grid gap-3 sm:pl-11">
            {entry.reflectionQuestions.map((question, index) => (
              <li
                key={index}
                className="flex gap-3.5 rounded-2xl border border-gold/25 bg-gold-soft/40 p-4 text-[0.98rem] leading-[1.75] text-ink-soft sm:p-5"
              >
                <span
                  className="font-display mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface text-xs font-semibold text-accent"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span>{question}</span>
              </li>
            ))}
          </ol>
        </DeepSection>
      </div>

      <footer className="flex flex-col gap-3 border-t border-line bg-surface-2/40 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-8">
        <p className="text-xs leading-relaxed text-muted">
          Where traditions read a verse differently, this explanation says so rather than deciding for you.
        </p>
        <button type="button" onClick={collapseAndReturn} className={`${btn.secondary} shrink-0`}>
          <ChevronUp className="h-4 w-4" aria-hidden="true" />
          Collapse explanation
        </button>
      </footer>
    </section>
  );
}
