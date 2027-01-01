import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  HeartHandshake,
  Scale,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { SafetyCard } from '../components/SafetyCard';
import { CardSkeleton, ErrorState } from '../components/States';
import { ThemeBadge, ThemeMedallion } from '../components/ThemeIcon';
import { VerseCard } from '../components/VerseCard';
import { curatedVerseIds, getTheme, themes } from '../services/data';
import { detectCrisis, findGuidance } from '../services/verseMatching';
import { useVerseIndex } from '../hooks/useData';
import { pageTitle, usePageMeta } from '../hooks/usePageMeta';
import { useTheme } from '../context/ThemeContext';
import { btn, chip, proseLink } from '../lib/styles';
import { cx } from '../services/text';
import type { Theme } from '../types';

const EXAMPLE_SITUATIONS = [
  "I'm scared about my future",
  "I get angry too quickly",
  "I can't concentrate on my studies",
  'I work hard but never get the results I expect',
  "I can't let go of someone I loved",
  "I feel lost and don't know what to do",
];

const GUIDANCE_DESCRIPTION =
  'What is on your mind today? Describe a situation in your own words and Sāra will suggest Bhagavad Gita verses for it — deterministically, with no AI, and with a plain explanation of why each verse was chosen.';

const MAX_QUERY_LENGTH = 400;

function NoMatch({ onFocusInput }: { onFocusInput: () => void }) {
  return (
    <div className="card mt-2 p-6 sm:p-8">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
        <Search className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-2xl font-semibold tracking-tight text-ink sm:text-[1.7rem]">
        I couldn&rsquo;t find a clear match in those words
      </h2>
      <p className="mt-3 max-w-2xl text-[0.97rem] leading-relaxed text-ink-soft">
        Sāra doesn&rsquo;t use AI to guess. It compares your words with a fixed, hand-written list of
        situations, feelings and themes, so an unusual phrase can slip past it. Try describing what you feel
        or what is happening more plainly — or begin from one of the twelve themes instead.
      </p>

      <div className="mt-6">
        <p className="small-caps text-muted">Start from a theme</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {themes.map((theme) => (
            <ThemeBadge key={theme.id} theme={theme} className="px-3 py-1.5 text-[0.8rem]" />
          ))}
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <button type="button" onClick={onFocusInput} className={btn.secondary}>
          Reword what you shared
        </button>
        <Link to="/read" className={btn.ghost}>
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Browse the reader
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    {
      icon: Scale,
      title: 'Your words meet twelve themes',
      body: 'Each theme has a hand-written list of words and phrases — fear, exam, jealous, debt, purpose and more. Your sentence is scored against those lists. No AI, no guesswork.',
    },
    {
      icon: BookOpen,
      title: 'Verses are ranked and explained',
      body: 'Curated verses that carry the strongest matching themes rise to the top. Every result names the words that matched and the themes they point to.',
    },
    {
      icon: HeartHandshake,
      title: 'You decide what stays',
      body: 'Verses and reflections are offered for thought — not a diagnosis, a prescription or professional advice. Take what helps and leave the rest.',
    },
  ];

  return (
    <section className="mt-12" aria-labelledby="guidance-how-heading">
      <div className="max-w-2xl">
        <p className="small-caps text-accent">What happens next</p>
        <h2 id="guidance-how-heading" className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Transparent by design
        </h2>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {steps.map(({ icon: Icon, title, body }) => (
          <div key={title} className="card p-5 sm:p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Icon className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-lg font-semibold leading-snug text-ink">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{body}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">
        Curious about the exact ranking?{' '}
        <Link to="/about#how-guidance-works" className={proseLink}>
          Read how guidance matching works
        </Link>
        .
      </p>
    </section>
  );
}

export default function Guidance() {
  usePageMeta(pageTitle('Guidance'), GUIDANCE_DESCRIPTION);

  const { data: index, loading, error } = useVerseIndex();
  const { focusTheme, setFocusTheme } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  const submitted = (searchParams.get('q') ?? '').trim();
  const [input, setInput] = useState(submitted);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Keep the textarea in sync when the query changes from outside (example chips, back/forward).
  useEffect(() => {
    setInput(submitted);
  }, [submitted]);

  const focusThemeObj = focusTheme ? getTheme(focusTheme) : undefined;

  const response = useMemo(() => {
    if (!submitted || !index) return null;
    return findGuidance(submitted, index, themes, { focusTheme });
  }, [submitted, index, focusTheme]);

  const crisis = submitted ? detectCrisis(submitted) : false;

  const runQuery = (raw: string) => {
    const trimmed = raw.trim().slice(0, MAX_QUERY_LENGTH);
    if (!trimmed) return;
    const next = new URLSearchParams(searchParams);
    next.set('q', trimmed);
    setSearchParams(next);
    // On narrow screens the results sit below the form; bring them into view once rendered.
    window.setTimeout(() => {
      const node = resultsRef.current;
      if (node && typeof node.scrollIntoView === 'function') {
        const rect = node.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.66 || rect.bottom < 120) {
          node.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }, 120);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runQuery(input);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      runQuery(input);
    }
  };

  const clearQuery = () => {
    setInput('');
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    setSearchParams(next);
  };

  const focusInput = () => {
    textareaRef.current?.focus();
    textareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const topThemeMatches = response?.themeMatches.slice(0, 4) ?? [];
  const matchedThemes = topThemeMatches
    .map((match) => match.theme)
    .filter((theme): theme is Theme => Boolean(theme));

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      {/* Heading */}
      <header className="max-w-3xl">
        <p className="small-caps text-accent">Guidance</p>
        <h1 className="mt-3 text-[2.15rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl">
          What is on your mind today?
        </h1>
        <p className="mt-4 text-[1.03rem] leading-relaxed text-ink-soft sm:text-[1.08rem]">
          Describe what you are facing — a fear, a decision, a relationship, a day that went wrong — in your
          own words. Sāra will look for verses in the Bhagavad Gita that speak to it, and show you exactly
          why each one was chosen.
        </p>
      </header>

      {/* Focus theme notice */}
      {focusThemeObj && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/70 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <ThemeMedallion theme={focusThemeObj} className="h-9 w-9 rounded-xl" iconClassName="h-4 w-4" />
            <p className="text-sm leading-snug text-ink-soft">
              <span className="font-semibold text-ink">Focus theme: {focusThemeObj.name}.</span> Verses in
              this theme get a gentle boost while it is on.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 text-xs">
            <Link
              to="/saved#focus-theme"
              className="font-semibold text-accent underline decoration-accent/30 underline-offset-4 transition hover:decoration-accent"
            >
              Change
            </Link>
            <span className="text-muted" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={() => setFocusTheme(null)}
              className="font-semibold text-muted transition hover:text-accent"
            >
              Turn off
            </button>
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="card mt-6 p-5 sm:p-6" role="search" aria-label="Find verses for your situation">
        <label htmlFor="guidance-input" className="small-caps text-muted">
          In your own words
        </label>
        <textarea
          id="guidance-input"
          ref={textareaRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={3}
          maxLength={MAX_QUERY_LENGTH}
          placeholder="For example: I'm scared about my future and I can't stop worrying…"
          className="mt-3 w-full resize-y rounded-2xl border border-line bg-bg/60 px-4 py-3.5 text-base leading-relaxed text-ink shadow-[inset_0_1px_2px_rgba(60,40,15,0.04)] outline-none transition placeholder:text-muted/75 focus:border-accent/60 focus:bg-surface sm:text-[1.05rem]"
          aria-describedby="guidance-input-hint"
        />
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p id="guidance-input-hint" className="max-w-md text-xs leading-relaxed text-muted">
            Matching happens entirely in your browser — no account, no AI, no network request. Press Ctrl
            (or ⌘) + Enter to search.
          </p>
          <div className="flex shrink-0 items-center gap-2">
            {(input.trim() !== '' || submitted !== '') && (
              <button type="button" onClick={clearQuery} className={cx(btn.ghost, 'px-3.5')}>
                <X className="h-4 w-4" aria-hidden="true" />
                Clear
              </button>
            )}
            <button type="submit" disabled={!input.trim()} className={btn.primary}>
              <Compass className="h-4 w-4" aria-hidden="true" />
              Find verses
            </button>
          </div>
        </div>
      </form>

      {/* Example situations */}
      <div className="mt-5">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted">
          Or try one of these
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {EXAMPLE_SITUATIONS.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => runQuery(example)}
              className={cx(chip, 'py-2 text-left text-[0.78rem]')}
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      {/* Results area */}
      <div ref={resultsRef} className="scroll-mt-24">
        {!submitted && <HowItWorks />}

        {submitted && crisis && (
          <div className="mt-10 space-y-4">
            <SafetyCard />
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/60 px-5 py-4 text-sm">
              <p className="text-ink-soft">
                If you are safe right now and were looking for something else, you can start over.
              </p>
              <button type="button" onClick={clearQuery} className={btn.secondary}>
                Start over with different words
              </button>
            </div>
          </div>
        )}

        {submitted && !crisis && (
          <section className="mt-10" aria-label="Guidance results" aria-live="polite">
            {loading && !index && (
              <div className="space-y-4">
                <CardSkeleton lines={4} />
                <CardSkeleton lines={4} />
              </div>
            )}

            {error && !index && (
              <ErrorState
                title="The verse index could not be loaded"
                message="Guidance needs the verse index, which is downloaded once and cached. Please check your connection and try again."
                onRetry={() => window.location.reload()}
              />
            )}

            {response && !response.matched && <NoMatch onFocusInput={focusInput} />}

            {response && response.matched && (
              <>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="max-w-2xl">
                    <p className="small-caps text-accent">Verses for what you shared</p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-[1.8rem]">
                      {response.results.length === 1
                        ? 'One verse that may speak to this'
                        : `${response.results.length} verses that may speak to this`}
                    </h2>
                  </div>
                  <button type="button" onClick={focusInput} className={cx(btn.ghost, 'px-3 text-xs')}>
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Ask something else
                  </button>
                </div>

                <div className="mt-4 rounded-2xl border border-line bg-surface/60 p-4 sm:p-5">
                  <p className="text-sm leading-relaxed text-ink-soft">
                    You wrote{' '}
                    <span className="font-medium text-ink">&ldquo;{submitted}&rdquo;</span>. Sāra matched
                    these themes in your words:
                  </p>
                  {matchedThemes.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {matchedThemes.map((theme) => (
                        <ThemeBadge key={theme.id} theme={theme} />
                      ))}
                    </div>
                  )}
                  {response.matchedKeywords.length > 0 && (
                    <p className="mt-3 text-xs leading-relaxed text-muted">
                      Words and phrases that matched:{' '}
                      {response.matchedKeywords
                        .slice(0, 8)
                        .map((keyword) => `“${keyword}”`)
                        .join(', ')}
                      . Each verse below lists the themes it actually carries.
                    </p>
                  )}
                </div>

                <div className="mt-6 space-y-5">
                  {response.results.map((result) => (
                    <VerseCard
                      key={result.verse.id}
                      verse={result.verse}
                      rank={result.rank}
                      relevance={result.relevance}
                      badge={result.rank === 1 ? 'Closest match' : undefined}
                    />
                  ))}
                </div>

                <div className="mt-6 rounded-2xl border border-line bg-surface/60 p-5 text-sm leading-relaxed text-ink-soft">
                  <p>
                    <span className="font-semibold text-ink">How these were chosen.</span> Sāra compares your
                    words with hand-written theme keyword lists and ranks a fixed set of {curatedVerseIds.length}{' '}
                    curated verses.
                    It is deterministic — the same words always give the same verses. No AI model is
                    involved.{' '}
                    <Link to="/about#how-guidance-works" className={proseLink}>
                      How matching works
                    </Link>
                  </p>
                  <p className="mt-3">
                    <span className="font-semibold text-ink">A gentle note.</span> These verses are offered
                    for reflection, not as medical, psychological, legal or financial advice. If you are
                    struggling with your mental health, please talk to a qualified professional. In India you
                    can call Tele-MANAS on{' '}
                    <a href="tel:14416" className={proseLink}>
                      14416
                    </a>
                    ; elsewhere,{' '}
                    <a
                      href="https://findahelpline.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={proseLink}
                    >
                      findahelpline.com
                    </a>{' '}
                    lists free, confidential helplines.
                  </p>
                </div>
              </>
            )}
          </section>
        )}
      </div>

      {/* Standing support note — shown on the landing view and below non-crisis results */}
      {!crisis && (
        <p className="mt-10 flex items-start gap-2.5 rounded-2xl border border-line bg-surface/50 p-4 text-xs leading-relaxed text-muted">
          <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
          <span>
            Sāra is a reading companion, not a counsellor or emergency service. If you are thinking about
            harming yourself, please reach out now — in India call Tele-MANAS on{' '}
            <a href="tel:14416" className="font-medium text-ink-soft underline decoration-line-strong underline-offset-2 hover:text-accent">
              14416
            </a>{' '}
            or KIRAN on{' '}
            <a href="tel:18005990019" className="font-medium text-ink-soft underline decoration-line-strong underline-offset-2 hover:text-accent">
              1800-599-0019
            </a>
            ; elsewhere visit{' '}
            <a
              href="https://findahelpline.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink-soft underline decoration-line-strong underline-offset-2 hover:text-accent"
            >
              findahelpline.com
            </a>
            .
          </span>
        </p>
      )}
    </div>
  );
}
