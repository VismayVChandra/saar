/**
 * Lazy loaders for the large scripture files.
 *
 * `import.meta.glob` is a Vite feature, so it lives in this module alone. That
 * keeps the pure services (matching, search, daily/random verse) importable in
 * plain Node for tests.
 *
 * - `verse-index.json` becomes its own lazily requested chunk.
 * - Each `chapter-XX.json` becomes its own chunk, fetched the first time the
 *   chapter is opened and cached afterwards.
 * - Each deep-explanation file (`editorial/deep-<locale>/chapter-XX.json`)
 *   becomes its own chunk, fetched only when a verse page needs it. Chapters
 *   without deep explanations yet resolve to `null`.
 */
import { DEFAULT_LOCALE } from './data';
import type { ChapterData, DeepExplanationsFile, VerseIndex } from '../types';

const indexLoaders = import.meta.glob<{ default: VerseIndex }>('../data/verse-index.json');
const chapterLoaders = import.meta.glob<{ default: ChapterData }>('../data/chapters/chapter-*.json');
const deepLoaders = import.meta.glob<{ default: DeepExplanationsFile }>(
  '../data/editorial/deep-*/chapter-*.json',
);

let indexPromise: Promise<VerseIndex> | null = null;

/** Load the flat index of all 700 verses (cached for the session). */
export function loadVerseIndex(): Promise<VerseIndex> {
  if (!indexPromise) {
    const load = Object.values(indexLoaders)[0];
    if (!load) return Promise.reject(new Error('verse-index.json is missing'));
    indexPromise = load().then((mod) => mod.default);
  }
  return indexPromise;
}

const chapterPromises = new Map<number, Promise<ChapterData | null>>();

/** Load one chapter (cached). Resolves to null for an out-of-range chapter. */
export function loadChapter(chapter: number): Promise<ChapterData | null> {
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > 18) return Promise.resolve(null);
  let promise = chapterPromises.get(chapter);
  if (!promise) {
    const key = `../data/chapters/chapter-${String(chapter).padStart(2, '0')}.json`;
    const load = chapterLoaders[key];
    promise = load ? load().then((mod) => mod.default) : Promise.resolve(null);
    chapterPromises.set(chapter, promise);
  }
  return promise;
}

const deepPromises = new Map<string, Promise<DeepExplanationsFile | null>>();

/**
 * Load one chapter's deep explanations for a locale (cached). Resolves to null
 * when that chapter has no deep-explanation file yet (or the locale has none).
 */
export function loadDeepChapter(
  chapter: number,
  locale: string = DEFAULT_LOCALE,
): Promise<DeepExplanationsFile | null> {
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > 18) return Promise.resolve(null);
  const cacheKey = `${locale}:${chapter}`;
  let promise = deepPromises.get(cacheKey);
  if (!promise) {
    const key = `../data/editorial/deep-${locale}/chapter-${String(chapter).padStart(2, '0')}.json`;
    const load = deepLoaders[key];
    promise = load ? load().then((mod) => mod.default) : Promise.resolve(null);
    deepPromises.set(cacheKey, promise);
  }
  return promise;
}
