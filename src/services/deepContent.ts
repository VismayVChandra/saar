/**
 * Pure helpers for the deep-explanation layer (Level 3 of reading).
 *
 * Coverage statistics come from the actual dataset: the per-chapter deep
 * explanation files are counted by `npm run coverage`, which writes the small
 * `deep-manifest.json` read here (and the validator fails if it drifts). The
 * explanation text itself is lazy-loaded per chapter via `loaders.ts`, so the
 * initial bundle stays lean and the layer can grow to all 700 verses without
 * slowing the first page load.
 */
import deepManifestRaw from '../data/editorial/deep-manifest.json';
import { CHAPTER_VERSE_COUNTS, DEFAULT_LOCALE, TOTAL_VERSES, curations } from './data';
import type { CoverageStats, DeepExplanation, DeepManifest } from '../types';

export const deepManifest = deepManifestRaw as unknown as DeepManifest;

const manifestLocale = deepManifest.locale ?? DEFAULT_LOCALE;

/** Verse numbers with a deep explanation in a chapter (empty when none yet). */
export function getDeepVerseNumbers(chapter: number, locale: string = DEFAULT_LOCALE): number[] {
  if (locale !== manifestLocale) return [];
  return deepManifest.chapters[String(chapter)] ?? [];
}

/** Whether a verse (e.g. "12.13") has a deep explanation written for it. */
export function hasDeepExplanation(verseId: string, locale: string = DEFAULT_LOCALE): boolean {
  if (locale !== manifestLocale) return false;
  const [chapter, verse] = verseId.split('.').map(Number);
  if (!Number.isInteger(chapter) || !Number.isInteger(verse)) return false;
  return (deepManifest.chapters[String(chapter)] ?? []).includes(verse);
}

const shortReflectionsByChapter: ReadonlyMap<number, number> = (() => {
  const counts = new Map<number, number>();
  for (const id of Object.keys(curations.entries)) {
    const chapter = Number(id.split('.')[0]);
    if (Number.isInteger(chapter)) counts.set(chapter, (counts.get(chapter) ?? 0) + 1);
  }
  return counts;
})();

function percentage(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

/**
 * Content coverage for the three reading levels, computed from the dataset.
 * Nothing here is hard-coded: reflections come from the curations file and
 * full explanations from the manifest generated from the deep files.
 */
export function getCoverageStats(locale: string = DEFAULT_LOCALE): CoverageStats {
  const useManifest = locale === manifestLocale;
  const chapters: CoverageStats['chapters'] = [];
  let detailed = 0;
  let reflections = 0;

  for (let chapter = 1; chapter <= 18; chapter++) {
    const total = CHAPTER_VERSE_COUNTS[chapter] ?? 0;
    const deepCount = useManifest ? Math.min(getDeepVerseNumbers(chapter, locale).length, total) : 0;
    const reflectionCount = shortReflectionsByChapter.get(chapter) ?? 0;
    detailed += deepCount;
    reflections += reflectionCount;
    chapters.push({
      chapter,
      total,
      shortReflections: reflectionCount,
      detailed: deepCount,
      complete: total > 0 && deepCount === total,
    });
  }

  return {
    locale,
    totalVerses: TOTAL_VERSES,
    shortReflections: reflections,
    detailedExplanations: detailed,
    awaitingDetailed: TOTAL_VERSES - detailed,
    detailedPercent: percentage(detailed, TOTAL_VERSES),
    reflectionPercent: percentage(reflections, TOTAL_VERSES),
    chapters,
    completeChapters: chapters.filter((c) => c.complete).map((c) => c.chapter),
  };
}

/** Word count of a deep explanation, used for the reading-time estimate. */
export function countDeepWords(entry: DeepExplanation): number {
  const parts: string[] = [
    entry.context,
    entry.deeperMeaning,
    entry.krishnaTeaching,
    entry.everydayApplication,
    ...entry.reflectionQuestions,
  ];
  for (const word of entry.wordMeanings) {
    parts.push(word.term, word.meaning, word.significance);
  }
  return parts.join(' ').trim().split(/\s+/).filter(Boolean).length;
}

const WORDS_PER_MINUTE = 190;

/** A friendly reading-time estimate in whole minutes (at least 1). */
export function estimateDeepReadingMinutes(entry: DeepExplanation): number {
  return Math.max(1, Math.round(countDeepWords(entry) / WORDS_PER_MINUTE));
}

/** Split authored prose into paragraphs on blank lines. */
export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
