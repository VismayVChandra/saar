/**
 * Deterministic situation → verse matching engine.
 *
 * There is no AI, no network call and no randomness here. The algorithm is:
 *
 *  1. Normalise the user's words (lowercase, strip apostrophes/punctuation).
 *  2. Score each of the 12 themes against curated keyword/phrase lists. Longer
 *     phrases weigh more than single words; repeated words add a little; common
 *     English inflections match through a small stemmer.
 *  3. Score every curated verse: its primary theme counts fully, supporting
 *     themes count less (1, 0.6, 0.4, 0.28, 0.2 …). A very small bonus is added
 *     when the query's own words appear in the verse translation.
 *  4. Sort deterministically and explain the match from the terms that fired.
 *
 * The functions are pure: themes and the verse index are passed in, which keeps
 * the engine testable outside the browser.
 */
import type {
  GuidanceResponse,
  GuidanceResult,
  IndexedVerse,
  Theme,
  ThemeMatch,
  VerseIndex,
} from '../types';
import { countPhrase, normalizeForMatching, stemWord } from './text';

/** Weight of a verse's themes by position: primary, secondary, tertiary … */
export const VERSE_THEME_WEIGHTS = [1, 0.6, 0.4, 0.28, 0.2, 0.15];

/** Weight applied to a single-word keyword matched only through its stem. */
const STEM_MATCH_FACTOR = 0.55;

/** How much a preferred ("focus") theme nudges the ranking when other themes fit. */
const FOCUS_BOOST = 1.35;

/** Fallback share for a focus theme when the query itself matched nothing. */
const FOCUS_FALLBACK_SHARE = 0.45;

const MAX_RESULTS = 6;

/** Common English words ignored by the small lexical bonus. */
const STOPWORDS = new Set([
  'about', 'after', 'again', 'against', 'almost', 'along', 'already', 'also', 'although', 'always',
  'among', 'another', 'anything', 'around', 'because', 'become', 'been', 'before', 'being', 'below',
  'between', 'both', 'cannot', 'could', 'didnt', 'does', 'doesnt', 'doing', 'done', 'dont', 'down',
  'during', 'each', 'either', 'else', 'even', 'ever', 'every', 'everything', 'feel', 'feeling',
  'feelings', 'feels', 'felt', 'from', 'further', 'going', 'gonna', 'have', 'having', 'here',
  'herself', 'himself', 'into', 'itself', 'just', 'know', 'like', 'little', 'many', 'maybe', 'more',
  'most', 'much', 'myself', 'never', 'nothing', 'often', 'only', 'other', 'others', 'ourselves',
  'over', 'perhaps', 'quite', 'rather', 'really', 'right', 'said', 'same', 'should', 'since',
  'some', 'something', 'sometimes', 'still', 'such', 'than', 'that', 'their', 'theirs', 'them',
  'themselves', 'then', 'there', 'these', 'they', 'thing', 'things', 'think', 'thinking', 'this',
  'those', 'though', 'through', 'today', 'under', 'until', 'very', 'want', 'wanna', 'wanted',
  'wanting', 'wants', 'well', 'were', 'what', 'whatever', 'when', 'where', 'whether', 'which',
  'while', 'with', 'within', 'without', 'would', 'your', 'yours', 'yourself', 'yourselves',
]);

/**
 * Phrases that suggest the reader may be in crisis. Matching these returns a
 * safety card with helplines instead of verses. Kept deliberately simple and
 * conservative; false negatives are covered by the always-visible disclaimer.
 */
const CRISIS_PATTERNS: RegExp[] = [
  /\bsuicid(?:e|al|ally)\b/,
  /\b(?:kill|killing|killed|hurt|hurting|harm|harming|cut|cutting|poison|poisoning)\s+(?:myself|my own self)\b/,
  /\b(?:end|ending|ended)\s+(?:my|my own)\s?life\b/,
  /(?<!dont )(?<!do not )(?<!never )(?<!not )\bwant to die\b/,
  /\bwanna die\b/,
  /\b(?:dont|do not|no longer)\s+want to (?:live|be alive|exist)\b/,
  /\bbetter off dead\b/,
  /\bself[\s-]?harm(?:ing|ed|s)?\b/,
  /\bend it all\b/,
  /\bno reason to live\b/,
  /\bnothing to live for\b/,
  /\bunalive myself\b/,
  /\bnot worth living\b/,
  /\bkill myself\b/,
];

/** True if the text contains self-harm language that calls for a safety response. */
export function detectCrisis(input: string): boolean {
  const normalized = normalizeForMatching(input);
  if (!normalized) return false;
  const padded = ` ${normalized} `;
  return CRISIS_PATTERNS.some((pattern) => pattern.test(padded));
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/** Turn a stored (lowercase, apostrophe-free) keyword into readable text for quotes. */
export function prettyKeyword(term: string): string {
  let text = term.trim();
  text = text
    .replace(/\bdont\b/g, "don't")
    .replace(/\bcant\b/g, "can't")
    .replace(/\bwont\b/g, "won't")
    .replace(/\bdoesnt\b/g, "doesn't")
    .replace(/\bdidnt\b/g, "didn't")
    .replace(/\bisnt\b/g, "isn't")
    .replace(/\bim\b/g, "I'm")
    .replace(/\bi\b/g, 'I');
  return text;
}

// ---------------------------------------------------------------------------
// Step 1–2: score themes against the query
// ---------------------------------------------------------------------------

/**
 * Score each theme by counting whole-word/phrase keyword hits in the query.
 * Returns only themes with a positive score, strongest first.
 */
export function scoreThemes(query: string, themes: readonly Theme[]): ThemeMatch[] {
  const normalized = normalizeForMatching(query);
  if (!normalized) return [];

  const padded = ` ${normalized} `;
  const tokens = normalized.split(' ').filter(Boolean);
  const stemSet = new Set(tokens.filter((t) => t.length >= 4).map(stemWord));

  const matches: ThemeMatch[] = [];

  for (const theme of themes) {
    // Pass 1 — exact whole-word/phrase hits. These are the terms we quote back
    // to the reader as "you mentioned …".
    const exactHits: Array<{ term: string; contribution: number }> = [];
    const exactStems = new Set<string>();
    const stemCandidates: Array<{ term: string; weight: number }> = [];

    for (const [rawTerm, weight] of theme.keywords) {
      const term = rawTerm.toLowerCase().trim();
      if (!term) continue;
      const hits = countPhrase(padded, term);
      if (hits > 0) {
        // First hit counts fully; repeated mentions add a little, up to two extra hits.
        exactHits.push({ term: rawTerm, contribution: weight * (1 + 0.25 * Math.min(hits - 1, 2)) });
        if (!term.includes(' ')) exactStems.add(stemWord(term));
      } else if (!term.includes(' ') && term.length >= 4) {
        stemCandidates.push({ term: rawTerm, weight });
      }
    }

    let score = 0;
    const matched = new Map<string, number>();
    for (const hit of exactHits) {
      score += hit.contribution;
      matched.set(hit.term, (matched.get(hit.term) ?? 0) + hit.contribution);
    }

    // Pass 2 — inflections ("failing" for "fail"). These add to the score but are
    // not quoted back, and a stem already matched exactly is never counted twice.
    for (const candidate of stemCandidates) {
      const stem = stemWord(candidate.term.toLowerCase().trim());
      if (stem.length < 3 || exactStems.has(stem)) continue;
      if (stemSet.has(stem)) score += candidate.weight * STEM_MATCH_FACTOR;
    }

    if (score > 0 && Number.isFinite(score)) {
      const sorted = [...matched.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      // For display, drop a term when it is already contained in a matched phrase
      // ("jealous" inside "jealous of my friends") so the explanation reads cleanly.
      const matchedKeywords = sorted
        .filter(
          ([term]) =>
            !sorted.some(([other]) => other !== term && ` ${other.toLowerCase()} `.includes(` ${term.toLowerCase()} `)),
        )
        .map(([term]) => term);
      matches.push({ theme, score: round(score), matchedKeywords });
    }
  }

  matches.sort((a, b) => b.score - a.score || a.theme.id.localeCompare(b.theme.id));
  return matches;
}

// ---------------------------------------------------------------------------
// Step 3: rank curated verses
// ---------------------------------------------------------------------------

function queryContentStems(query: string): Set<string> {
  const tokens = normalizeForMatching(query).split(' ').filter(Boolean);
  const stems = new Set<string>();
  for (const token of tokens) {
    if (token.length < 4) continue;
    if (STOPWORDS.has(token)) continue;
    const stem = stemWord(token);
    if (stem.length >= 3) stems.add(stem);
  }
  return stems;
}

function buildRelevance(
  verseThemes: Theme[],
  matchedThemes: ThemeMatch[],
  keywords: string[],
  focusUsedAlone: boolean,
  focusTheme: Theme | null,
): string {
  const names = matchedThemes.slice(0, 2).map((m) => m.theme.name);
  const nameList =
    names.length >= 2 ? `${names[0]} and ${names[1]}` : (names[0] ?? verseThemes[0]?.name ?? 'your focus theme');

  if (keywords.length > 0) {
    const quoted = keywords.slice(0, 3).map((k) => `\u201C${prettyKeyword(k)}\u201D`);
    const phraseList =
      quoted.length === 1
        ? quoted[0]
        : `${quoted.slice(0, -1).join(', ')} and ${quoted[quoted.length - 1]}`;
    const verb = quoted.length === 1 ? 'points' : 'point';
    return `You mentioned ${phraseList}, which ${verb} to ${nameList}. This verse carries ${
      names.length >= 2 ? 'both themes' : 'that theme'
    } in the Gita.`;
  }

  if (focusUsedAlone && focusTheme) {
    return `No specific theme stood out in your words, so this verse is drawn from ${focusTheme.name} — the theme you chose to focus on.`;
  }

  return `This verse sits at the heart of ${nameList}, which your words touch.`;
}

function emptyResponse(query: string): GuidanceResponse {
  return {
    query,
    crisis: false,
    matched: false,
    results: [],
    themeMatches: [],
    matchedKeywords: [],
  };
}

export interface GuidanceOptions {
  /** A theme ID to gently favour (from the reader's saved preferences). */
  focusTheme?: string | null;
  /** Maximum number of verses to return (default 6). */
  limit?: number;
}

/**
 * Find verses for a life situation expressed in the reader's own words.
 * Deterministic: the same query (and focus theme) always returns the same verses.
 */
export function findGuidance(
  query: string,
  index: VerseIndex,
  themes: readonly Theme[],
  options: GuidanceOptions = {},
): GuidanceResponse {
  const trimmed = query.trim();
  if (!trimmed) return emptyResponse(query);

  if (detectCrisis(trimmed)) {
    return {
      query,
      crisis: true,
      matched: false,
      results: [],
      themeMatches: [],
      matchedKeywords: [],
    };
  }

  const themeMap = new Map(themes.map((t) => [t.id, t]));
  const focusTheme = options.focusTheme ? (themeMap.get(options.focusTheme) ?? null) : null;
  const themeMatches = scoreThemes(trimmed, themes);
  let focusUsedAlone = false;

  if (focusTheme) {
    const existing = themeMatches.find((m) => m.theme.id === focusTheme.id);
    if (existing) {
      existing.score = round(existing.score * FOCUS_BOOST + 0.01);
    } else if (themeMatches.length === 0) {
      themeMatches.push({ theme: focusTheme, score: 1, matchedKeywords: [] });
      focusUsedAlone = true;
    } else {
      themeMatches.push({
        theme: focusTheme,
        score: round(themeMatches[0].score * FOCUS_FALLBACK_SHARE),
        matchedKeywords: [],
      });
    }
    themeMatches.sort((a, b) => b.score - a.score || a.theme.id.localeCompare(b.theme.id));
  }

  if (themeMatches.length === 0) return emptyResponse(query);

  const topThemeScore = themeMatches[0].score;
  if (!(topThemeScore > 0)) return emptyResponse(query);

  const normalizedThemeScore = new Map(themeMatches.map((m) => [m.theme.id, m.score / topThemeScore]));
  const themeMatchById = new Map(themeMatches.map((m) => [m.theme.id, m]));
  const contentStems = queryContentStems(trimmed);

  const scored: Array<{ verse: IndexedVerse; score: number }> = [];

  for (const verse of index.verses) {
    if (!verse.curated || verse.themes.length === 0) continue;

    let score = 0;
    verse.themes.forEach((themeId, position) => {
      const themeScore = normalizedThemeScore.get(themeId);
      if (themeScore === undefined) return;
      score += themeScore * (VERSE_THEME_WEIGHTS[position] ?? 0.12);
    });
    if (score <= 0) continue;

    // Tiny lexical bonus when the reader's meaningful words occur in the translation.
    if (contentStems.size > 0) {
      const translationStems = new Set(
        normalizeForMatching(verse.translation)
          .split(' ')
          .filter((t) => t.length >= 4)
          .map(stemWord),
      );
      let lexicalHits = 0;
      for (const stem of contentStems) if (translationStems.has(stem)) lexicalHits += 1;
      score += Math.min(0.12, lexicalHits * 0.03);
    }

    // Deterministic micro tie-break: earlier scripture comes first on exact ties.
    score += 1 / (1000 + verse.chapter * 100 + verse.verse);
    scored.push({ verse, score });
  }

  scored.sort(
    (a, b) =>
      b.score - a.score ||
      a.verse.chapter - b.verse.chapter ||
      a.verse.verse - b.verse.verse,
  );

  const limit = Math.max(0, options.limit ?? MAX_RESULTS);
  const results: GuidanceResult[] = scored.slice(0, limit).map((entry, i) => {
    const verseThemes = entry.verse.themes
      .map((id) => themeMap.get(id))
      .filter((t): t is Theme => Boolean(t));
    const matchedThemes = entry.verse.themes
      .map((id) => themeMatchById.get(id))
      .filter((m): m is ThemeMatch => Boolean(m));

    const keywords: string[] = [];
    for (const match of matchedThemes) {
      for (const keyword of match.matchedKeywords) {
        if (!keywords.includes(keyword)) keywords.push(keyword);
      }
    }
    const topKeywords = keywords.slice(0, 5);

    return {
      rank: i + 1,
      verse: entry.verse,
      score: round(entry.score),
      themes: verseThemes,
      matchedThemes,
      matchedKeywords: topKeywords,
      relevance: buildRelevance(verseThemes, matchedThemes, topKeywords, focusUsedAlone, focusTheme),
    };
  });

  const allKeywords: string[] = [];
  for (const match of themeMatches) {
    for (const keyword of match.matchedKeywords) {
      if (!allKeywords.includes(keyword)) allKeywords.push(keyword);
    }
  }

  return {
    query,
    crisis: false,
    matched: results.length > 0,
    results,
    themeMatches,
    matchedKeywords: allKeywords,
  };
}
