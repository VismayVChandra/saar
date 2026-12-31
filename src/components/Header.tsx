import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { LogoLockup } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { useBookmarks } from '../services/bookmarkService';
import { cx } from '../services/text';

const NAV = [
  { to: '/read', label: 'Read' },
  { to: '/guidance', label: 'Guidance' },
  { to: '/discover', label: 'Discover' },
  { to: '/themes', label: 'Themes' },
  { to: '/saved', label: 'Your Journey' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const bookmarkCount = useBookmarks().length;

  // Close the mobile menu whenever the route changes.
  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search, location.hash]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-bg/85 backdrop-blur-md supports-[backdrop-filter]:bg-bg/70">
      <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" className="shrink-0 rounded-lg" aria-label="Sāra — home">
          <LogoLockup />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cx(
                  'relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors',
                  isActive ? 'text-accent' : 'text-ink-soft hover:bg-surface-2 hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    {item.label}
                    {item.to === '/saved' && bookmarkCount > 0 && (
                      <span
                        className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-soft px-1.5 text-[0.68rem] font-semibold text-accent"
                        aria-label={`${bookmarkCount} bookmarked ${bookmarkCount === 1 ? 'verse' : 'verses'}`}
                      >
                        {bookmarkCount}
                      </span>
                    )}
                  </span>
                  {isActive && (
                    <span
                      className="absolute inset-x-4 -bottom-[0.3rem] h-[2px] rounded-full bg-accent"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface/70 text-ink-soft transition hover:border-accent/40 hover:text-accent lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="animate-fade border-t border-line bg-surface px-5 pb-5 pt-3 shadow-[0_24px_40px_-30px_rgba(0,0,0,0.5)] lg:hidden"
        >
          <ul className="flex flex-col">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    cx(
                      'flex items-center justify-between rounded-xl px-3 py-3 text-base font-medium transition-colors',
                      isActive ? 'bg-accent-soft text-accent' : 'text-ink-soft hover:bg-surface-2 hover:text-ink',
                    )
                  }
                >
                  <span>{item.label}</span>
                  {item.to === '/saved' && bookmarkCount > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[0.7rem] font-semibold text-accent-contrast">
                      {bookmarkCount}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
            <li className="mt-1 border-t border-line pt-1">
              <NavLink
                to="/about"
                className={({ isActive }) =>
                  cx(
                    'flex items-center rounded-xl px-3 py-3 text-base font-medium transition-colors',
                    isActive ? 'bg-accent-soft text-accent' : 'text-ink-soft hover:bg-surface-2 hover:text-ink',
                  )
                }
              >
                About &amp; sources
              </NavLink>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
