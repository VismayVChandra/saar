/**
 * Dataset access layer.
 *
 * Small editorial files (themes, chapter metadata, curations, sources) are
 * bundled with the app. The three large files — `verse-index.json` and the 18
 * chapter files — are loaded through dynamic imports so Vite splits them into
 * separate chunks and the home page is not blocked by unread verses.
 *
 * Components never import JSON directly; they use these helpers so the data
 * shape can evolve (e.g. more locales) without touching the UI.
 */
import themesRaw from '../data/themes.json';
import curationsRaw from '../data/editorial/curations-en.json';
import chapterIntrosRaw from '../data/editorial/chapter-intros.json';
import sourcesRaw from '../data/sources.json';
import speakersRaw from '../data/speakers.json';
import type {
  ChapterIntro,
  CurationEntry,
  CurationsFile,
  IndexedVerse,
  LocalizedText,
  OpeningQuestion,
  RawVerse,
  SourcesFile,
  Speaker,
  SpeakerMap,
  Theme,
  VerseIndex,
  VerseOverlay,
} from '../types';

// ---------------------------------------------------------------------------
// Editorial data (eager, small)
// Large scripture files are loaded through `services/loaders.ts`.
// ---------------------------------------------------------------------------

export const themes = themesRaw as unknown as Theme[];
export const themeById: ReadonlyMap<string, Theme> = new Map(themes.map((t) => [t.id, t]));
export const themeBySlug: ReadonlyMap<string, Theme> = new Map(themes.map((t) => [t.slug, t]));

/** Curations are stored per locale; English is the first locale. */
export const curationsByLocale: Record<string, CurationsFile> = {
  en: curationsRaw as unknown as CurationsFile,
};
export const curations = curationsByLocale.en;

export const chapterIntros = (chapterIntrosRaw as unknown as ChapterIntro[])
  .slice()
  .sort((a, b) => a.id - b.id);
export const chapterIntroById: ReadonlyMap<number, ChapterIntro> = new Map(
  chapterIntros.map((c) => [c.id, c]),
);

export const sources = sourcesRaw as unknown as SourcesFile;
export const speakers = speakersRaw as unknown as SpeakerMap;

/** Canonical verse counts of the traditional 700-verse recension. */
export const CHAPTER_VERSE_COUNTS: Readonly<Record<number, number>> = {
  1: 47,
  2: 72,
  3: 43,
  4: 42,
  5: 29,
  6: 47,
  7: 30,
  8: 28,
  9: 34,
  10: 42,
  11: 55,
  12: 20,
  13: 34,
  14: 27,
  15: 20,
  16: 24,
  17: 28,
  18: 78,
};

export const TOTAL_VERSES = 700;
export const DEFAULT_LOCALE = 'en';

export function getTheme(id: string): Theme | undefined {
  return themeById.get(id);
}

export function getThemeBySlug(slug: string): Theme | undefined {
  return themeBySlug.get(slug);
}

export function getSpeaker(speakerId: string): Speaker | undefined {
  return speakers[speakerId];
}

export function getSpeakerName(speakerId: string): string {
  return speakers[speakerId]?.en ?? speakerId;
}

/** Pick the best available locale from a localized map, falling back to English. */
export function localize(text: LocalizedText | undefined | null, locale: string = DEFAULT_LOCALE): string {
  if (!text) return '';
  return text[locale] ?? text[DEFAULT_LOCALE] ?? Object.values(text)[0] ?? '';
}

/** Editorial overlay (themes, explanation, application) for a verse, if curated. */
export function getVerseOverlay(verseId: string, locale: string = DEFAULT_LOCALE): VerseOverlay | null {
  const file = curationsByLocale[locale] ?? curationsByLocale[DEFAULT_LOCALE];
  const entry: CurationEntry | undefined = file?.entries[verseId];
  if (!entry) return null;
  return {
    themes: entry.themes,
    explanation: { [file.locale]: entry.explanation },
    application: { [file.locale]: entry.application },
  };
}

/** All curated verse IDs, sorted in scripture order (2.13 → 2.14 → …). */
export const curatedVerseIds: string[] = Object.keys(curations.entries).sort((a, b) => {
  const [ac, av] = a.split('.').map(Number);
  const [bc, bv] = b.split('.').map(Number);
  return ac - bc || av - bv;
});

/** How many curated verses carry each theme (any position). */
export const themeCuratedCounts: ReadonlyMap<string, number> = (() => {
  const counts = new Map<string, number>();
  for (const id of curatedVerseIds) {
    const entry = curations.entries[id];
    if (!entry) continue;
    for (const themeId of entry.themes) counts.set(themeId, (counts.get(themeId) ?? 0) + 1);
  }
  return counts;
})();

/** Number of curated reflections tagged with a theme. */
export function getThemeVerseCount(themeId: string): number {
  return themeCuratedCounts.get(themeId) ?? 0;
}

/** Verses whose translation comes from Telang's 1882 edition. */
export const TELANG_FALLBACK_IDS: readonly string[] = ['4.33', '6.38', '8.1', '10.15', '12.3', '12.18', '18.45'];

/** Human label for a translation source, e.g. "Shri Purohit Swami (1935)". */
export function translationCredit(sourceId: string): string {
  const src = sources.translations[sourceId];
  if (!src) return sourceId;
  return `${src.translator} (${src.year})`;
}

export function translationSource(sourceId: string) {
  return sources.translations[sourceId];
}

// ---------------------------------------------------------------------------
// Helpers used with the lazily loaded index (see services/loaders.ts)
// ---------------------------------------------------------------------------

/** Convenience lookup on a loaded index. */
export function findIndexedVerse(index: VerseIndex | null | undefined, id: string): IndexedVerse | null {
  if (!index) return null;
  return index.verses.find((v) => v.id === id) ?? null;
}

/** Parse "2.47" (or "2:47") into a chapter and verse number, if it is a valid reference. */
export function parseVerseId(id: string): { chapter: number; verse: number } | null {
  const m = /^(\d{1,2})\.(\d{1,3})$/.exec(id.trim());
  if (!m) return null;
  const chapter = Number(m[1]);
  const verse = Number(m[2]);
  const max = CHAPTER_VERSE_COUNTS[chapter];
  if (!max || verse < 1 || verse > max) return null;
  return { chapter, verse };
}

/** The raw Sanskrit/transliteration blocks of a chapter. */
export function isOpeningQuestion(value: unknown): value is OpeningQuestion {
  return Boolean(value && typeof value === 'object' && 'sa' in value && 'translation' in value);
}

/** Type guard for a verse that has the required English translation. */
export function verseEnglishTranslation(verse: RawVerse): string {
  return verse.translations.en?.text ?? '';
}

export function verseTranslationSourceId(verse: RawVerse): string {
  return verse.translations.en?.sourceId ?? 'purohit';
}
