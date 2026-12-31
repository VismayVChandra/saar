import {
  BookOpen,
  Brain,
  Compass,
  Feather,
  Flame,
  Flower2,
  HeartHandshake,
  Hourglass,
  Scale,
  Shield,
  Target,
  Trophy,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Theme } from '../types';

const ICONS: Record<string, LucideIcon> = {
  shield: Shield,
  flame: Flame,
  target: Target,
  scale: Scale,
  feather: Feather,
  'heart-handshake': HeartHandshake,
  'book-open': BookOpen,
  brain: Brain,
  trophy: Trophy,
  compass: Compass,
  hourglass: Hourglass,
  flower: Flower2,
};

interface AccentStyle {
  /** Soft tinted background + matching text, for icon medallions and badges. */
  badge: string;
  /** Text colour alone. */
  text: string;
  /** Solid background for dots and bars. */
  dot: string;
  /** Soft translucent panel background. */
  wash: string;
}

const ACCENTS: Record<string, AccentStyle> = {
  sky: {
    badge: 'bg-sky-500/10 text-sky-800 dark:bg-sky-400/15 dark:text-sky-200',
    text: 'text-sky-800 dark:text-sky-300',
    dot: 'bg-sky-600 dark:bg-sky-400',
    wash: 'bg-sky-500/[0.06]',
  },
  terracotta: {
    badge: 'bg-orange-500/10 text-orange-800 dark:bg-orange-400/15 dark:text-orange-200',
    text: 'text-orange-800 dark:text-orange-300',
    dot: 'bg-orange-600 dark:bg-orange-400',
    wash: 'bg-orange-500/[0.06]',
  },
  moss: {
    badge: 'bg-emerald-500/10 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200',
    text: 'text-emerald-800 dark:text-emerald-300',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
    wash: 'bg-emerald-500/[0.06]',
  },
  amber: {
    badge: 'bg-amber-500/10 text-amber-800 dark:bg-amber-400/15 dark:text-amber-200',
    text: 'text-amber-800 dark:text-amber-300',
    dot: 'bg-amber-600 dark:bg-amber-400',
    wash: 'bg-amber-500/[0.06]',
  },
  rose: {
    badge: 'bg-rose-500/10 text-rose-800 dark:bg-rose-400/15 dark:text-rose-200',
    text: 'text-rose-800 dark:text-rose-300',
    dot: 'bg-rose-600 dark:bg-rose-400',
    wash: 'bg-rose-500/[0.06]',
  },
  teal: {
    badge: 'bg-teal-500/10 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200',
    text: 'text-teal-800 dark:text-teal-300',
    dot: 'bg-teal-600 dark:bg-teal-400',
    wash: 'bg-teal-500/[0.06]',
  },
  indigo: {
    badge: 'bg-indigo-500/10 text-indigo-800 dark:bg-indigo-400/15 dark:text-indigo-200',
    text: 'text-indigo-800 dark:text-indigo-300',
    dot: 'bg-indigo-600 dark:bg-indigo-400',
    wash: 'bg-indigo-500/[0.06]',
  },
  plum: {
    badge: 'bg-fuchsia-500/10 text-fuchsia-800 dark:bg-fuchsia-400/15 dark:text-fuchsia-200',
    text: 'text-fuchsia-800 dark:text-fuchsia-300',
    dot: 'bg-fuchsia-600 dark:bg-fuchsia-400',
    wash: 'bg-fuchsia-500/[0.06]',
  },
  gold: {
    badge: 'bg-yellow-500/10 text-yellow-800 dark:bg-yellow-400/15 dark:text-yellow-200',
    text: 'text-yellow-800 dark:text-yellow-300',
    dot: 'bg-yellow-600 dark:bg-yellow-400',
    wash: 'bg-yellow-500/[0.06]',
  },
  olive: {
    badge: 'bg-lime-500/10 text-lime-800 dark:bg-lime-400/15 dark:text-lime-200',
    text: 'text-lime-800 dark:text-lime-300',
    dot: 'bg-lime-600 dark:bg-lime-400',
    wash: 'bg-lime-500/[0.06]',
  },
  clay: {
    badge: 'bg-stone-500/10 text-stone-800 dark:bg-stone-400/15 dark:text-stone-200',
    text: 'text-stone-800 dark:text-stone-300',
    dot: 'bg-stone-600 dark:bg-stone-400',
    wash: 'bg-stone-500/[0.06]',
  },
  sage: {
    badge: 'bg-green-500/10 text-green-800 dark:bg-green-400/15 dark:text-green-200',
    text: 'text-green-800 dark:text-green-300',
    dot: 'bg-green-600 dark:bg-green-400',
    wash: 'bg-green-500/[0.06]',
  },
};

const FALLBACK_ACCENT: AccentStyle = {
  badge: 'bg-accent-soft text-accent',
  text: 'text-accent',
  dot: 'bg-accent',
  wash: 'bg-accent-soft/60',
};

export function accentStyle(accent: string | undefined): AccentStyle {
  return (accent && ACCENTS[accent]) || FALLBACK_ACCENT;
}

export function ThemeIcon({
  icon,
  className = 'h-5 w-5',
  strokeWidth = 1.6,
}: {
  icon: string;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = ICONS[icon] ?? BookOpen;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}

/** Round icon medallion for a theme. */
export function ThemeMedallion({
  theme,
  className = 'h-11 w-11',
  iconClassName = 'h-5 w-5',
}: {
  theme: Theme;
  className?: string;
  iconClassName?: string;
}) {
  const accent = accentStyle(theme.accent);
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-2xl ${accent.badge} ${className}`}
      aria-hidden="true"
    >
      <ThemeIcon icon={theme.icon} className={iconClassName} />
    </span>
  );
}

/** Small linked theme pill. */
export function ThemeBadge({ theme, className = '' }: { theme: Theme; className?: string }) {
  const accent = accentStyle(theme.accent);
  return (
    <Link
      to={`/themes/${theme.slug}`}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition hover:brightness-95 dark:hover:brightness-110 ${accent.badge} ${className}`}
    >
      <ThemeIcon icon={theme.icon} className="h-3.5 w-3.5" />
      {theme.name}
    </Link>
  );
}
