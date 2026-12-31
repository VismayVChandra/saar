import { useEffect } from 'react';

export const HOME_TITLE = 'Sāra — Bhagavad Gita Companion';
export const DEFAULT_DESCRIPTION =
  'Sāra is a quiet, ad-free companion to the Bhagavad Gita: read all 700 verses, find verses for what weighs on your mind today, discover a verse, and explore by theme. No AI, no accounts.';

/** Title for a sub-page, e.g. pageTitle('Read') → "Read · Sāra". */
export function pageTitle(section: string): string {
  return `${section} · Sāra`;
}

function setMeta(attribute: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Keep the document title, description and social metadata in sync with the
 * current page. Search engines that execute JavaScript (and link unfurlers for
 * crawlers that render) pick these up.
 */
export function usePageMeta(
  title: string,
  description: string = DEFAULT_DESCRIPTION,
  enabled = true,
): void {
  useEffect(() => {
    if (!enabled) return;
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    try {
      const url = new URL(window.location.pathname + window.location.search, window.location.origin);
      const absolute = url.toString();
      canonical.href = absolute;
      // Crawlers and link unfurlers that execute JavaScript get absolute social URLs,
      // wherever the app is deployed (domain root or a GitHub Pages sub-path).
      setMeta('property', 'og:url', absolute);
      const image = new URL('og-image.png', document.baseURI).toString();
      setMeta('property', 'og:image', image);
      setMeta('name', 'twitter:image', image);
    } catch {
      // ignore
    }
  }, [title, description, enabled]);
}
