/**
 * Small, dependency-free text helpers shared by the matching engine, search,
 * daily verse selection and formatting. Everything here is deterministic.
 */

/** Remove diacritics and lowercase, keeping Devanagari intact. */
function foldDiacritics(input: string): string {
  return input.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/**
 * Normalise free text for keyword matching.
 *
 * Apostrophes are dropped (so "don't" → "dont", "I'm" → "im", matching the way
 * keywords are written), punctuation becomes spaces, and only lowercase Latin
 * letters, digits and single spaces remain.
 */
export function normalizeForMatching(input: string): string {
  return foldDiacritics(input)
    .replace(/['’‘`´]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Fold text for search: lowercase, strip diacritics (so "kṛṣṇa" and "krsna"
 * both become "krsna"), and collapse whitespace. Devanagari is preserved.
 */
export function foldForSearch(input: string): string {
  return foldDiacritics(input).replace(/\s+/g, ' ').trim();
}

/**
 * A light, predictable stemmer. It is intentionally simple: it only needs to
 * connect common inflections of the same word ("fail", "failed", "failing";
 * "study", "studies", "studying"). Keyword lists still carry the phrases that
 * matter most.
 */
export function stemWord(word: string): string {
  let s = word;
  if (s.length <= 3) return s;

  if (s.endsWith('ies') && s.length > 4) s = `${s.slice(0, -3)}y`;
  else if (s.endsWith('ied') && s.length > 4) s = `${s.slice(0, -3)}y`;
  else if (s.endsWith('ing') && s.length > 5) {
    s = s.slice(0, -3);
    if (s.length > 3 && /([b-df-hj-np-tv-z])\1$/.test(s)) s = s.slice(0, -1);
  } else if (s.endsWith('ed') && s.length > 4) s = s.slice(0, -2);
  else if (s.endsWith('es') && s.length > 4) s = s.slice(0, -2);
  else if (s.endsWith('s') && !s.endsWith('ss') && s.length > 3) s = s.slice(0, -1);
  else if (s.endsWith('ly') && s.length > 5) s = s.slice(0, -2);

  if (s.endsWith('e') && s.length > 4) s = s.slice(0, -1);
  return s;
}

/** Count whole-word/phrase occurrences in a space-padded, normalised string. */
export function countPhrase(padded: string, phrase: string): number {
  if (!phrase) return 0;
  const needle = ` ${phrase} `;
  let count = 0;
  let from = 0;
  while (from <= padded.length - needle.length) {
    const idx = padded.indexOf(needle, from);
    if (idx === -1) break;
    count += 1;
    from = idx + needle.length - 1;
  }
  return count;
}

/** FNV-1a 32-bit hash — stable across platforms and runs. */
export function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Local calendar date as YYYY-MM-DD (not UTC, so the verse changes at local midnight). */
export function localDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** "Wednesday, December 30, 2026" */
export function formatLongDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/** "December 30, 2026" */
export function formatMediumDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/** Break a verse into its individual lines for typography. */
export function verseLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/** Turn "2.47" into "Chapter 2, Verse 47". */
export function formatVerseRef(id: string): string {
  const [chapter, verse] = id.split('.');
  return `Chapter ${chapter}, Verse ${verse}`;
}

/** Two-digit chapter number, e.g. 2 → "02". */
export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** Pluralise a simple noun. */
export function plural(count: number, singular: string, pluralForm?: string): string {
  return `${count} ${count === 1 ? singular : (pluralForm ?? `${singular}s`)}`;
}

/** Join classes, dropping falsy values. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
