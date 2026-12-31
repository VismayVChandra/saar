/**
 * Deterministic verse search.
 *
 * Supports:
 *  - verse references: "2.47", "2:47", "2-47", "chapter 2 verse 47", "2 47"
 *  - chapter lookups: "chapter 2", "2" (matches the chapter card)
 *  - free text: English translation, IAST transliteration (diacritic-insensitive,
 *    so "krsna" finds "kṛṣṇa") and Devanagari.
 */
import { CHAPTER_VERSE_COUNTS } from './data';
import type { ChapterIntro, IndexedVerse, SearchResults, VerseIndex } from '../types';

const EMPTY: SearchResults = { reference: null, verses: [], chapters: [], badReference: false };

const MAX_RESULTS = 40;

/** Lowercase, strip Latin diacritics, keep letters/digits from any script, single spaces. */
export function normalizeForSearch(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

/** If the query is written like a verse reference, return its numbers (not yet validated). */
export function parseReferenceSyntax(query: string): { chapter: number; verse: number } | null {
  const q = query.trim().toLowerCase().replace(/\s+/g, ' ');
  const patterns = [
    /^(?:chapter\s+|ch\.?\s*)?(\d{1,2})\s*[.:/-]\s*(\d{1,3})$/,
    /^(?:chapter\s+|ch\.?\s*)(\d{1,2})\s*,?\s*(?:verse|v\.?)\s*(\d{1,3})$/,
    /^(\d{1,2})\s+(\d{1,3})$/,
  ];
  for (const pattern of patterns) {
    const m = pattern.exec(q);
    if (m) return { chapter: Number(m[1]), verse: Number(m[2]) };
  }
  return null;
}

function requestedChapterNumber(query: string): number | null {
  const q = query.trim().toLowerCase();
  const numeric = /^(\d{1,2})$/.exec(q);
  if (numeric) return Number(numeric[1]);
  const chapter = /^(?:chapter|ch\.?)\s+(\d{1,2})$/.exec(q);
  if (chapter) return Number(chapter[1]);
  return null;
}

/**
 * Search the verse index. Pure and deterministic.
 */
export function searchVerses(index: VerseIndex, query: string, chapters: readonly ChapterIntro[]): SearchResults {
  const trimmed = query.trim();
  if (!trimmed) return EMPTY;

  const referenceSyntax = parseReferenceSyntax(trimmed);
  let reference: IndexedVerse | null = null;
  let badReference = false;

  if (referenceSyntax) {
    const max = CHAPTER_VERSE_COUNTS[referenceSyntax.chapter];
    if (max && referenceSyntax.verse >= 1 && referenceSyntax.verse <= max) {
      reference =
        index.verses.find(
          (v) => v.chapter === referenceSyntax.chapter && v.verse === referenceSyntax.verse,
        ) ?? null;
    }
    if (!reference) badReference = true;
  }

  // Chapter lookups: "2", "chapter 2", or a title / slug / transliteration fragment.
  const chapterNumber = requestedChapterNumber(trimmed);
  const chapterMatches: ChapterIntro[] = [];
  if (chapterNumber !== null) {
    const intro = chapters.find((c) => c.id === chapterNumber);
    if (intro) chapterMatches.push(intro);
    if (chapterMatches.length > 0) {
      return { reference: null, verses: [], chapters: chapterMatches, badReference: false };
    }
  }

  const foldedQuery = normalizeForSearch(trimmed);
  if (!referenceSyntax && foldedQuery) {
    for (const chapter of chapters) {
      const hay = normalizeForSearch(`${chapter.title.en} ${chapter.title.iast} ${chapter.slug.replace(/-/g, ' ')}`);
      if (hay.includes(foldedQuery)) chapterMatches.push(chapter);
    }
  }

  if (reference) {
    return { reference, verses: [], chapters: chapterMatches, badReference: false };
  }

  const tokens = foldedQuery.split(' ').filter(Boolean);
  if (tokens.length === 0) {
    return { reference: null, verses: [], chapters: chapterMatches, badReference };
  }

  const phrase = tokens.join(' ');
  const scored: Array<{ verse: IndexedVerse; score: number }> = [];
  const commonChapter = new Set<string>();

  for (const verse of index.verses) {
    const translation = normalizeForSearch(verse.translation);
    const transliteration = normalizeForSearch(verse.transliteration);
    const sanskrit = verse.sanskrit.toLowerCase();
    const id = `${verse.chapter}.${verse.verse}`;

    let score = 0;
    let allMatch = true;
    for (const token of tokens) {
      let tokenScore = 0;
      if (id === token) tokenScore += 8;
      if (translation.includes(token)) tokenScore += 3;
      if (transliteration.includes(token)) tokenScore += 2.5;
      if (sanskrit.includes(token)) tokenScore += 2;
      if (tokenScore === 0) {
        allMatch = false;
        break;
      }
      score += tokenScore;
    }
    if (!allMatch) continue;

    if (tokens.length > 1 && translation.includes(phrase)) score += 3;
    if (verse.curated) score += 1.5;

    scored.push({ verse, score });
    if (commonChapter.size < 20) commonChapter.add(String(verse.chapter));
  }

  scored.sort(
    (a, b) =>
      b.score - a.score || a.verse.chapter - b.verse.chapter || a.verse.verse - b.verse.verse,
  );

  return {
    reference: null,
    verses: scored.slice(0, MAX_RESULTS).map((s) => s.verse),
    chapters: chapterMatches,
    badReference,
  };
}

/** Human-friendly summary of what the search covered, for empty states. */
export function exampleSearchTerms(): string[] {
  return ['2.47', 'karma', 'fear', 'kṛṣṇa', 'शान्ति'];
}
