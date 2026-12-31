import { Link } from 'react-router-dom';
import { LogoMark } from './Logo';
import { TELANG_FALLBACK_IDS } from '../services/data';

const explore = [
  { to: '/read', label: 'Read the Gita' },
  { to: '/guidance', label: 'Find guidance' },
  { to: '/discover', label: 'Discover a verse' },
  { to: '/themes', label: 'Explore themes' },
  { to: '/saved', label: 'Your journey' },
];

const about = [
  { to: '/about', label: 'About Sāra' },
  { to: '/about#how-guidance-works', label: 'How guidance works' },
  { to: '/about#sources', label: 'Sources & attribution' },
  { to: '/about#privacy', label: 'Privacy' },
  { to: '/about#disclaimer', label: 'Disclaimer & support' },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-24 border-t border-line bg-surface/55">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3 rounded-lg" aria-label="Sāra — home">
              <LogoMark className="h-10 w-10" />
              <span className="font-display text-2xl font-semibold tracking-tight text-ink">Sāra</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">
              <span className="font-sa text-gold">सार</span> means <em>essence</em>. Sāra is a quiet, ad-free
              companion to the Bhagavad Gita — all 700 verses, reflections for everyday life, and help finding
              the verse that meets the moment.
            </p>
            <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed text-muted">
              <span>No AI generation.</span>
              <span aria-hidden="true">·</span>
              <span>No accounts.</span>
              <span aria-hidden="true">·</span>
              <span>No tracking.</span>
            </p>
          </div>

          <nav className="md:col-span-3" aria-label="Explore">
            <h2 className="small-caps text-muted">Explore</h2>
            <ul className="mt-4 space-y-2.5">
              {explore.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-sm text-ink-soft transition hover:text-accent">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="md:col-span-4" aria-label="About">
            <h2 className="small-caps text-muted">About</h2>
            <ul className="mt-4 space-y-2.5">
              {about.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-sm text-ink-soft transition hover:text-accent">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 rounded-2xl border border-line bg-surface/70 p-5 text-xs leading-relaxed text-muted">
          <p>
            <span className="font-semibold text-ink-soft">Sources.</span> Sanskrit (Devanagari) and IAST
            transliteration come from the open-source{' '}
            <a
              href="https://github.com/vedicscriptures/bhagavad-gita"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-line-strong underline-offset-2 hover:text-accent"
            >
              Vedic Scriptures dataset
            </a>
            . English translation is Shri Purohit Swami, <em>The Geeta</em> (1935), public domain, except for
            verses {TELANG_FALLBACK_IDS.slice(0, -1).join(', ')} and {TELANG_FALLBACK_IDS[TELANG_FALLBACK_IDS.length - 1]},
            which use K. T. Telang&rsquo;s translation (1882), also public domain. Translations are devotional
            renderings, not word-for-word glosses. Explanations and &ldquo;Living it today&rdquo; reflections are
            original editorial writing — modern interpretations, not scripture.
          </p>
          <p className="mt-3">
            <span className="font-semibold text-ink-soft">A note.</span> Sāra offers scripture and reflection for
            thought. It is not medical, psychological, legal or financial advice. If you are in crisis or thinking
            of harming yourself, please reach out now — in India call Tele-MANAS on{' '}
            <a href="tel:14416" className="underline decoration-line-strong underline-offset-2 hover:text-accent">
              14416
            </a>{' '}
            or KIRAN on{' '}
            <a href="tel:18005990019" className="underline decoration-line-strong underline-offset-2 hover:text-accent">
              1800-599-0019
            </a>
            ; elsewhere, visit{' '}
            <a
              href="https://findahelpline.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-line-strong underline-offset-2 hover:text-accent"
            >
              findahelpline.com
            </a>
            .
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Sāra · Bhagavad Gita Companion</p>
          <p>Bookmarks, progress and preferences stay in this browser.</p>
        </div>
      </div>
    </footer>
  );
}
