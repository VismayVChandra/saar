import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Eye,
  ListChecks,
  Target,
} from 'lucide-react';
import { Ornament } from '../components/Ornament';
import { CardSkeleton, EmptyState, ErrorState } from '../components/States';
import { accentStyle, ThemeMedallion } from '../components/ThemeIcon';
import { VerseCard } from '../components/VerseCard';
import { ThemeCard } from '../components/ThemeCard';
import { useTheme } from '../context/ThemeContext';
import { getTheme, getThemeBySlug, getThemeVerseCount, themes } from '../services/data';
import { useVerseIndex } from '../hooks/useData';
import { pageTitle, usePageMeta } from '../hooks/usePageMeta';
import { btn } from '../lib/styles';
import { plural } from '../services/text';
import type { IndexedVerse, Theme } from '../types';
import NotFound from './NotFound';

const INITIAL_VISIBLE = 8;

function sortThemeVerses(verses: readonly IndexedVerse[], themeId: string): IndexedVerse[] {
  return verses
    .filter((verse) => verse.curated && verse.themes.includes(themeId))
    .slice()
    .sort((a, b) => {
      const aPrimary = a.themes[0] === themeId ? 0 : 1;
      const bPrimary = b.themes[0] === themeId ? 0 : 1;
      return aPrimary - bPrimary || a.chapter - b.chapter || a.verse - b.verse;
    });
}

export default function ThemeDetail() {
  const { slug } = useParams();
  const theme = slug ? getThemeBySlug(slug) : undefined;
  const { data: index, loading, error } = useVerseIndex();
  const { focusTheme, setFocusTheme } = useTheme();
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    setShowAll(false);
  }, [slug]);

  const curatedCount = theme ? getThemeVerseCount(theme.id) : 0;

  // When the slug is unknown, <NotFound /> below owns the page metadata instead.
  usePageMeta(
    theme ? pageTitle(theme.name) : pageTitle('Theme not found'),
    theme
      ? `${theme.name} (${theme.nameIast}) in the Bhagavad Gita: ${theme.tagline} ${curatedCount} curated verses with reflections and practices.`
      : 'This theme could not be found.',
    Boolean(theme),
  );

  const themeVerses = useMemo(() => {
    if (!theme || !index) return [];
    return sortThemeVerses(index.verses, theme.id);
  }, [index, theme]);

  if (!theme) return <NotFound />;

  const accent = accentStyle(theme.accent);
  const isFocus = focusTheme === theme.id;
  const primaryCount = themeVerses.filter((verse) => verse.themes[0] === theme.id).length;
  const supportingCount = themeVerses.length - primaryCount;
  const visibleVerses = showAll ? themeVerses : themeVerses.slice(0, INITIAL_VISIBLE);
  const hiddenCount = themeVerses.length - visibleVerses.length;

  const related: Theme[] = theme.related
    .map((id) => getTheme(id))
    .filter((t): t is Theme => Boolean(t));
  // If fewer than three related themes are configured, top up with other themes in order.
  if (related.length < 3) {
    for (const other of themes) {
      if (related.length >= 3) break;
      if (other.id !== theme.id && !related.some((t) => t.id === other.id)) related.push(other);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link to="/themes" className="inline-flex items-center gap-1.5 transition hover:text-accent">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Themes
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink-soft">{theme.name}</span>
      </nav>

      {/* Theme header */}
      <header className="paper-panel card relative mt-6 overflow-hidden p-6 sm:p-9">
        <div
          className={`pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full ${accent.wash}`}
          aria-hidden="true"
        />
        <div className="relative">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <ThemeMedallion theme={theme} className="h-14 w-14 rounded-2xl sm:h-16 sm:w-16" iconClassName="h-7 w-7" />
              <div className="min-w-0">
                <p className={`small-caps ${accent.text}`}>Theme</p>
                <h1 className="mt-1.5 text-[2rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-[2.6rem]">
                  {theme.name}
                </h1>
                <p className="mt-2 text-sm text-muted">
                  <span lang="sa" className="font-sa text-[1.05rem] text-gold">
                    {theme.nameSa}
                  </span>
                  <span className="mx-2" aria-hidden="true">
                    ·
                  </span>
                  <span className="italic">{theme.nameIast}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFocusTheme(isFocus ? null : theme.id)}
              aria-pressed={isFocus}
              className={
                isFocus
                  ? 'inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-accent/45 bg-accent-soft px-4 py-2.5 text-sm font-semibold text-accent transition hover:border-accent/70'
                  : btn.secondary + ' shrink-0'
              }
            >
              {isFocus ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  Focus theme · on
                </>
              ) : (
                <>
                  <Target className="h-4 w-4" aria-hidden="true" />
                  Set as focus theme
                </>
              )}
            </button>
          </div>

          <p className="font-display mt-6 max-w-2xl text-[1.2rem] leading-snug text-ink sm:text-[1.35rem]">
            {theme.tagline}
          </p>
          <p className="mt-4 max-w-2xl text-[0.98rem] leading-relaxed text-ink-soft">{theme.description}</p>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-gold/25 bg-gold-soft/45 p-4 sm:p-5">
            <Eye className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            <div>
              <p className="small-caps text-gold">A lens for reading</p>
              <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-soft">{theme.lens}</p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-muted">
            {isFocus
              ? 'This is your focus theme. While it is on, guidance results in this theme get a gentle boost.'
              : 'A focus theme gives its verses a gentle boost on the guidance page. It is saved only in this browser.'}
          </p>
        </div>
      </header>

      <Ornament className="mt-8" />

      {/* Verses */}
      <section className="mt-8" aria-labelledby="theme-verses-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="small-caps text-accent">Curated verses</p>
            <h2 id="theme-verses-heading" className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-[1.8rem]">
              {plural(curatedCount, 'verse')} with a reflection
            </h2>
            {!loading && themeVerses.length > 0 && (
              <p className="mt-2 text-sm text-muted">
                {primaryCount === 1
                  ? '1 verse carries this as its primary theme'
                  : `${primaryCount} verses carry this as their primary theme`}
                {supportingCount > 0 &&
                  ` · ${supportingCount} more touch it alongside another theme`}
                .
              </p>
            )}
          </div>
          <span className="rounded-full border border-line bg-surface/70 px-3 py-1 text-[0.68rem] font-semibold text-muted">
            {theme.name}
          </span>
        </div>

        {loading && !index && (
          <div className="mt-6 space-y-5">
            <CardSkeleton lines={6} />
            <CardSkeleton lines={6} />
          </div>
        )}

        {error && !index && (
          <div className="mt-6">
            <ErrorState
              title="The verses for this theme could not be loaded"
              message="The verse index is downloaded once and cached. Please check your connection and try again."
              onRetry={() => window.location.reload()}
            />
          </div>
        )}

        {index && themeVerses.length === 0 && (
          <div className="mt-6">
            <EmptyState
              title="No curated verses in this theme yet"
              action={
                <Link to="/themes" className={btn.secondary}>
                  Browse other themes
                </Link>
              }
            >
              <p>The reader still has every verse of the Gita, even where Sāra has not written a reflection.</p>
            </EmptyState>
          </div>
        )}

        {visibleVerses.length > 0 && (
          <div className="mt-6 space-y-5">
            {visibleVerses.map((verse) => (
              <VerseCard
                key={verse.id}
                verse={verse}
                badge={verse.themes[0] === theme.id ? 'Primary theme' : undefined}
              />
            ))}
          </div>
        )}

        {themeVerses.length > INITIAL_VISIBLE && (
          <div className="mt-6 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAll((value) => !value)}
              className={btn.secondary}
              aria-expanded={showAll}
            >
              <ListChecks className="h-4 w-4" aria-hidden="true" />
              {showAll
                ? 'Show fewer verses'
                : `Show all ${themeVerses.length} verses${hiddenCount > 0 ? ` (+${hiddenCount})` : ''}`}
            </button>
            <p className="text-xs text-muted">
              {showAll ? 'Collapse the list' : `Showing ${visibleVerses.length} of ${themeVerses.length}`}
            </p>
          </div>
        )}
      </section>

      {/* Related themes */}
      {related.length > 0 && (
        <section className="mt-14 border-t border-line pt-9" aria-labelledby="related-themes-heading">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="small-caps text-accent">Keep exploring</p>
              <h2 id="related-themes-heading" className="mt-2 text-2xl font-semibold tracking-tight text-ink">
                Related themes
              </h2>
            </div>
            <Link to="/themes" className={`${btn.ghost} text-sm`}>
              All themes
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.slice(0, 3).map((item) => (
              <ThemeCard key={item.id} theme={item} />
            ))}
          </div>
        </section>
      )}

      {/* Guidance nudge */}
      <section className="mt-10 flex flex-col gap-4 rounded-2xl border border-line bg-surface/60 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <Compass className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-ink-soft">
            <span className="font-semibold text-ink">Does something specific weigh on you?</span> Describe it
            in your own words and Sāra will look across all twelve themes for verses that speak to it.
          </p>
        </div>
        <Link to="/guidance" className={`${btn.primary} shrink-0 self-start sm:self-auto`}>
          Find guidance
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
