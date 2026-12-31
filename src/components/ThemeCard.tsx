import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Theme } from '../types';
import { getThemeVerseCount } from '../services/data';
import { accentStyle, ThemeMedallion } from './ThemeIcon';

/** Theme tile used on the home page and the themes index. */
export function ThemeCard({ theme }: { theme: Theme }) {
  const accent = accentStyle(theme.accent);
  const count = getThemeVerseCount(theme.id);
  return (
    <Link
      to={`/themes/${theme.slug}`}
      className="card card-lift group flex h-full flex-col p-5 focus-visible:outline-2 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <ThemeMedallion theme={theme} />
        <span className="rounded-full border border-line px-2.5 py-1 text-[0.68rem] font-semibold tracking-wide text-muted">
          {count} {count === 1 ? 'verse' : 'verses'}
        </span>
      </div>
      <h3 className="mt-4 text-[1.35rem] font-semibold leading-tight text-ink transition-colors group-hover:text-accent">
        {theme.name}
      </h3>
      <p className="mt-1 text-xs text-muted">
        <span className="font-sa text-[0.85rem] text-gold">{theme.nameSa}</span>
        <span className="mx-1.5" aria-hidden="true">
          ·
        </span>
        <span className="italic">{theme.nameIast}</span>
      </p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{theme.tagline}</p>
      <span className={`mt-5 inline-flex items-center gap-1.5 text-sm font-semibold ${accent.text}`}>
        Explore theme
        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}
