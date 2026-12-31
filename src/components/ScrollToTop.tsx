import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Reset scroll on route changes (the browser keeps it otherwise), or jump to the
 * anchored section when the URL carries a hash such as /about#sources.
 *
 * Pages are lazy-loaded, so on a cross-page hash link the target element may not
 * exist yet when the location changes. We poll briefly for it instead of giving up
 * on the first tick.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return undefined;
    }

    const id = decodeURIComponent(hash.slice(1));
    let attempts = 0;
    let timer = 0;
    let cancelled = false;

    const tryScroll = () => {
      if (cancelled) return;
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      attempts += 1;
      if (attempts < 40) {
        // The lazy page is still loading; check again shortly.
        timer = window.setTimeout(tryScroll, 50);
      } else {
        window.scrollTo(0, 0);
      }
    };

    timer = window.setTimeout(tryScroll, 60);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [pathname, hash]);

  return null;
}
