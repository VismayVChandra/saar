import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Compass, Home } from 'lucide-react';
import { Ornament } from '../components/Ornament';
import { pageTitle, usePageMeta } from '../hooks/usePageMeta';
import { btn } from '../lib/styles';

export default function NotFound() {
  usePageMeta(
    pageTitle('Page not found'),
    'The page you were looking for could not be found. Return to Sāra to read the Bhagavad Gita, find guidance, or explore its themes.',
  );

  // Ask search engines not to index a missing page.
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => {
      meta.remove();
    };
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-5 py-20 text-center sm:px-8">
      <p className="font-display text-[5.5rem] font-semibold leading-none text-gold/70 sm:text-[7rem]" aria-hidden="true">
        404
      </p>
      <Ornament className="mx-auto mt-3" />
      <h1 className="mt-5 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        This path isn&rsquo;t in the text
      </h1>
      <p className="mx-auto mt-3 max-w-md text-[0.98rem] leading-relaxed text-ink-soft">
        The page you were looking for may have moved, or the address may have a small typo. Nothing is lost
        — the whole Gita is still here.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className={btn.primary}>
          <Home className="h-4 w-4" aria-hidden="true" />
          Return home
        </Link>
        <Link to="/read" className={btn.secondary}>
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Read the Gita
        </Link>
        <Link to="/guidance" className={btn.ghost}>
          <Compass className="h-4 w-4" aria-hidden="true" />
          Find guidance
        </Link>
      </div>
    </div>
  );
}
