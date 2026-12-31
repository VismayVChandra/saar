import { Link } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';
import { Ornament } from '../components/Ornament';
import { ThemeCard } from '../components/ThemeCard';
import { useTheme } from '../context/ThemeContext';
import { getTheme, themes } from '../services/data';
import { pageTitle, usePageMeta } from '../hooks/usePageMeta';
import { btn } from '../lib/styles';

const THEMES_DESCRIPTION =
  'Explore the Bhagavad Gita by theme: fear and anxiety, anger, discipline, karma and duty, attachment, relationships, knowledge, self-control, success and failure, purpose, patience, and inner peace. Each theme gathers curated verses with reflections.';

export default function Themes() {
  usePageMeta(pageTitle('Themes'), THEMES_DESCRIPTION);
  const { focusTheme } = useTheme();
  const focus = focusTheme ? getTheme(focusTheme) : undefined;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="max-w-3xl">
        <p className="small-caps text-accent">Themes</p>
        <h1 className="mt-3 text-[2.15rem] font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl">
          Twelve doorways into one text
        </h1>
        <p className="mt-4 text-[1.03rem] leading-relaxed text-ink-soft sm:text-[1.08rem]">
          The Gita does not speak in abstractions. It speaks to fear before a battle, to anger that clouds
          judgement, to the weariness of working without reward, and to the quiet that remains when we stop
          clinging. Choose the doorway that matches where you are standing today.
        </p>
        <Ornament className="mt-7" />
      </header>

      {focus && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/70 px-4 py-3 text-sm">
          <p className="text-ink-soft">
            <span className="font-semibold text-ink">Your focus theme is {focus.name}.</span> It receives a
            gentle boost on the guidance page.
          </p>
          <Link
            to="/saved#focus-theme"
            className="text-xs font-semibold text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent"
          >
            Change focus theme
          </Link>
        </div>
      )}

      <section className="mt-8" aria-label="All themes">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((theme) => (
            <ThemeCard key={theme.id} theme={theme} />
          ))}
        </div>
      </section>

      <section className="paper-panel card mt-10 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent">
            <Compass className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl font-semibold text-ink sm:text-2xl">Not sure which theme fits?</h2>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink-soft">
              Describe what is on your mind in your own words and Sāra will suggest verses and name the
              themes your words point to — no AI, just a transparent matcher.
            </p>
          </div>
        </div>
        <Link to="/guidance" className={`${btn.primary} shrink-0 self-start sm:self-auto`}>
          Find guidance
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
