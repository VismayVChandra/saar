import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Bookmark,
  Compass,
  Quote,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { HeroArt } from '../components/HeroArt';
import { Ornament } from '../components/Ornament';
import { Skeleton } from '../components/States';
import { ThemeCard } from '../components/ThemeCard';
import { ThemeBadge, ThemeIcon } from '../components/ThemeIcon';
import { BookmarkButton } from '../components/BookmarkButton';
import {
  curatedVerseIds,
  findIndexedVerse,
  getSpeakerName,
  getTheme,
  getVerseOverlay,
  localize,
  themes,
  translationCredit,
} from '../services/data';
import { getDailyVerse, msUntilNextLocalMidnight } from '../services/dailyVerse';
import { useVerseIndex } from '../hooks/useData';
import { HOME_TITLE, usePageMeta } from '../hooks/usePageMeta';
import { btn } from '../lib/styles';
import { formatLongDate } from '../services/text';
import type { Theme } from '../types';

const HOME_DESCRIPTION =
  'Wisdom for the questions within. Read all 700 verses of the Bhagavad Gita, find verses for what is on your mind today, discover a verse, and explore twelve themes — no AI, no accounts.';

const EXAMPLE_SITUATIONS = [
  "I'm scared about my future",
  'I work hard but never get the results I expect',
  "I can't concentrate on my studies",
  'I feel jealous of my friends',
  "I feel lost and don't know what to do",
];

function HeroSection() {
  const reflectionCount = curatedVerseIds.length;
  return (
    <section className="relative overflow-hidden" aria-labelledby="hero-heading">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-8 pt-10 sm:px-8 lg:grid-cols-[1.06fr_0.94fr] lg:gap-4 lg:pb-14 lg:pt-14">
        <div className="animate-rise relative z-10">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-xs font-medium text-ink-soft">
            <span lang="sa" className="font-sa text-[0.9rem] leading-none text-accent">
              श्रीमद्भगवद्गीता
            </span>
            <span aria-hidden="true" className="text-gold">
              ·
            </span>
            <span>Bhagavad Gītā</span>
          </p>

          <h1
            id="hero-heading"
            className="mt-6 font-display text-[2.65rem] font-semibold leading-[1.04] tracking-[-0.02em] text-ink sm:text-6xl lg:text-[4.15rem]"
          >
            Wisdom for the{' '}
            <em className="font-light italic tracking-[-0.01em] text-accent">questions within.</em>
          </h1>

          <p className="mt-6 max-w-xl text-[1.06rem] leading-relaxed text-ink-soft sm:text-lg">
            Sāra is a quiet companion to the Bhagavad Gita. Read all 700 verses, find one that meets
            what is on your mind today, and explore the text by theme — without AI, accounts, or noise.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/read" className={btn.primary}>
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Start reading
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/guidance" className={btn.secondary}>
              <Compass className="h-4 w-4" aria-hidden="true" />
              Find guidance
            </Link>
            <Link to="/discover?draw=1" className={btn.ghost}>
              <Shuffle className="h-4 w-4" aria-hidden="true" />
              Random verse
            </Link>
          </div>

          <dl className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm">
            <div className="flex items-baseline gap-2">
              <dt className="font-display text-2xl font-semibold text-ink">700</dt>
              <dd className="text-muted">verses, 18 chapters</dd>
            </div>
            <div className="hidden h-6 w-px bg-line-strong sm:block" aria-hidden="true" />
            <div className="flex items-baseline gap-2">
              <dt className="font-display text-2xl font-semibold text-ink">{reflectionCount}</dt>
              <dd className="text-muted">reflections</dd>
            </div>
            <div className="hidden h-6 w-px bg-line-strong sm:block" aria-hidden="true" />
            <div className="flex items-baseline gap-2">
              <dt className="font-display text-2xl font-semibold text-ink">12</dt>
              <dd className="text-muted">life themes</dd>
            </div>
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-[500px] animate-fade lg:max-w-[560px]">
          <div
            className="absolute inset-x-10 top-1/2 -z-10 h-[70%] -translate-y-1/2 rounded-full bg-gold/10 blur-3xl"
            aria-hidden="true"
          />
          <HeroArt className="h-auto w-full" />
        </div>
      </div>
    </section>
  );
}

function VerseOfTheDay() {
  const { data: index, loading, error } = useVerseIndex();
  const [daily, setDaily] = useState(() => getDailyVerse());

  // If the page stays open past midnight, roll over to the new day's verse.
  useEffect(() => {
    const timer = window.setTimeout(() => setDaily(getDailyVerse()), msUntilNextLocalMidnight());
    return () => window.clearTimeout(timer);
  }, [daily.dateKey]);

  const verse = useMemo(() => (index ? findIndexedVerse(index, daily.verseId) : null), [index, daily.verseId]);
  const overlay = verse ? getVerseOverlay(verse.id) : null;
  const explanation = localize(overlay?.explanation);
  const verseThemes = (overlay?.themes ?? [])
    .map((id) => getTheme(id))
    .filter((t): t is Theme => Boolean(t));

  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8" aria-labelledby="votd-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="small-caps flex items-center gap-2 text-accent">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Verse of the Day
          </p>
          <h2 id="votd-heading" className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            A verse to carry with you
          </h2>
        </div>
        <p className="text-sm text-muted">
          <time dateTime={daily.dateKey}>{formatLongDate(daily.date)}</time>
        </p>
      </div>

      <div className="paper-panel card relative mt-7 overflow-hidden p-6 sm:p-10">
        <Quote
          className="pointer-events-none absolute right-6 top-5 h-20 w-20 text-gold/15 sm:right-10 sm:top-8 sm:h-28 sm:w-28"
          strokeWidth={1}
          aria-hidden="true"
        />

        {loading && !verse && (
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]" aria-hidden="true">
            <div className="space-y-4">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-11/12" />
              <Skeleton className="h-8 w-4/5" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="space-y-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-11 w-40 rounded-full" />
            </div>
          </div>
        )}

        {error && !verse && (
          <div className="py-6 text-center">
            <p className="font-display text-2xl text-ink">Today&rsquo;s verse could not be loaded.</p>
            <p className="mt-2 text-sm text-muted">Please refresh the page, or open the reader to choose a verse.</p>
            <Link to="/read" className={`${btn.secondary} mt-5`}>
              Open the reader
            </Link>
          </div>
        )}

        {verse && (
          <div className="relative grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            {/* Left: the verse itself */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-contrast">
                  Chapter {verse.chapter} · Verse {verse.verse}
                </span>
                <span className="text-xs text-muted">{getSpeakerName(verse.speaker)}</span>
              </div>

              <p
                lang="sa"
                className="sa-block mt-6 text-[1.35rem] leading-[2.05] text-ink sm:text-[1.6rem] lg:text-[1.7rem]"
              >
                {verse.sanskrit}
              </p>

              <div className="hairline my-6" />
              <p className="whitespace-pre-line text-sm italic leading-relaxed text-muted">
                {verse.transliteration}
              </p>

              {verseThemes.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-1.5">
                  {verseThemes.map((theme) => (
                    <ThemeBadge key={theme.id} theme={theme} />
                  ))}
                </div>
              )}
            </div>

            {/* Right: translation, reflection, actions */}
            <div className="flex min-w-0 flex-col">
              <p className="small-caps text-muted">Translation</p>
              <blockquote className="mt-2 border-l-2 border-gold/50 pl-4">
                <p className="font-display text-[1.15rem] leading-relaxed text-ink sm:text-[1.22rem]">
                  {verse.translation}
                </p>
                <footer className="mt-2 text-[0.7rem] font-medium uppercase tracking-[0.12em] text-muted">
                  {translationCredit(verse.sourceId)} · public domain
                </footer>
              </blockquote>

              {explanation && (
                <div className="mt-6">
                  <p className="small-caps text-accent">Reflection</p>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-soft">{explanation}</p>
                </div>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to={`/read/${verse.chapter}/${verse.verse}`} className={btn.primary}>
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Read in context
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <BookmarkButton verseId={verse.id} withLabel />
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                The Verse of the Day is chosen deterministically from your local date — the same verse for
                everyone on the same day. It changes at midnight.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function ThemesPreview() {
  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8" aria-labelledby="themes-preview-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="small-caps text-accent">Explore by theme</p>
          <h2 id="themes-preview-heading" className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Twelve doorways into one text
          </h2>
          <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-soft">
            Fear, anger, work, attachment, purpose, peace — the Gita speaks to the whole of life. Each theme
            gathers curated verses with a short reflection and a practice for today.
          </p>
        </div>
        <Link to="/themes" className={`${btn.ghost} hidden sm:inline-flex`}>
          View all themes
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {themes.map((theme) => (
          <ThemeCard key={theme.id} theme={theme} />
        ))}
      </div>
      <div className="mt-6 sm:hidden">
        <Link to="/themes" className={btn.secondary}>
          View all themes
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function HowItWorks() {
  const items = [
    {
      icon: Compass,
      title: 'Ask in your own words',
      body: 'Tell Sāra what is on your mind. A transparent keyword-and-theme matcher finds relevant verses and explains why each one appeared. No generative AI, no guesswork.',
    },
    {
      icon: BookOpen,
      title: 'Read every verse, slowly',
      body: 'All 700 verses across 18 chapters, with Devanagari, IAST transliteration, a public-domain English translation, and its source shown on every page.',
    },
    {
      icon: Bookmark,
      title: 'Keep what stays with you',
      body: 'Bookmark verses, track your reading progress, and choose a focus theme. Everything is saved privately in your browser — no account, no server, no tracking.',
    },
  ];

  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8" aria-labelledby="how-heading">
      <div className="max-w-2xl">
        <p className="small-caps text-accent">How Sāra works</p>
        <h2 id="how-heading" className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Quietly different by design
        </h2>
        <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-soft">
          No chatbot, no feed, no engagement tricks. Just the text, a transparent way to find your way into it,
          and tools to help what you read stay with you.
        </p>
      </div>
      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {items.map(({ icon: Icon, title, body }) => (
          <div key={title} className="card p-6 sm:p-7">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
              <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-xl font-semibold text-ink">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{body}</p>
          </div>
        ))}
      </div>
      <p className="mt-5 text-sm text-muted">
        Curious about the details?{' '}
        <Link to="/about#how-guidance-works" className="font-medium text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent">
          Read how guidance matching works
        </Link>
        .
      </p>
    </section>
  );
}

function ClosingInvitation() {
  return (
    <section className="mx-auto max-w-6xl px-5 sm:px-8">
      <div className="paper-panel card relative overflow-hidden px-6 py-10 text-center sm:px-12 sm:py-12">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <ThemeIcon icon="compass" className="h-6 w-6" />
        </span>
        <Ornament className="mx-auto mt-4" />
        <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Not sure where to begin?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-[0.98rem] leading-relaxed text-ink-soft">
          Start with what is on your mind, or begin at the beginning of the Gita&rsquo;s most beloved chapter —
          the yoga of action and steadiness in chapter two.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/guidance" className={btn.primary}>
            <Compass className="h-4 w-4" aria-hidden="true" />
            Find guidance
          </Link>
          <Link to="/read/2" className={btn.secondary}>
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Begin chapter 2
          </Link>
        </div>
        <p className="mx-auto mt-6 max-w-lg text-xs leading-relaxed text-muted">
          Try asking about {EXAMPLE_SITUATIONS.slice(0, 2).map((s) => `“${s.replace("'", '’')}”`).join(' or ')} — or
          simply type your own words.
        </p>
      </div>
    </section>
  );
}

export default function Home() {
  usePageMeta(HOME_TITLE, HOME_DESCRIPTION);
  return (
    <div className="space-y-20 pb-6 sm:space-y-24">
      <HeroSection />
      <VerseOfTheDay />
      <ThemesPreview />
      <HowItWorks />
      <ClosingInvitation />
    </div>
  );
}
