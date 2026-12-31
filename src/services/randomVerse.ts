/**
 * Random verse discovery.
 *
 * Draws come from the curated pool (verses that have a full reflection), and
 * recently drawn verses are remembered in sessionStorage so nothing repeats
 * until the reader has seen every curated verse in this browser session.
 */
import { curatedVerseIds } from './data';
import { createPersistentStore } from './storage';

const RECENT_KEY = 'sara:recent-draws:v1';

function sanitizeIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const allowed = new Set(curatedVerseIds);
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item === 'string' && allowed.has(item) && !seen.has(item)) seen.add(item);
  }
  return [...seen];
}

/** Verse IDs drawn in this browser session, oldest first. */
export const recentDrawsStore = createPersistentStore<string[]>(
  RECENT_KEY,
  [],
  sanitizeIds,
  { area: 'session' },
);

export interface RandomDrawResult {
  id: string;
  /** IDs drawn this session after this draw (most recent last). */
  recent: string[];
  /** True when the history wrapped around because every curated verse had been seen. */
  wrapped: boolean;
  total: number;
}

/**
 * Pure selection helper: choose an ID from `pool` that is not in `recent`.
 * If every ID has been seen, the cycle restarts. `rng` is injectable for tests.
 */
export function chooseRandomVerse(
  pool: readonly string[],
  recent: readonly string[],
  rng: () => number = Math.random,
): { id: string; recent: string[]; wrapped: boolean } {
  if (pool.length === 0) throw new Error('The random verse pool is empty');

  const inPool = new Set(pool);
  const validRecent = recent.filter((id) => inPool.has(id));
  let available = pool.filter((id) => !validRecent.includes(id));
  let wrapped = false;

  if (available.length === 0) {
    // Everything has been seen: begin a fresh cycle, but avoid an immediate repeat
    // when there is more than one verse to choose from.
    wrapped = true;
    const last = validRecent[validRecent.length - 1];
    available = pool.length > 1 && last ? pool.filter((id) => id !== last) : [...pool];
    const roll = Math.min(available.length - 1, Math.floor(rng() * available.length));
    const pick = available[Math.max(0, roll)];
    return { id: pick, recent: [pick], wrapped };
  }

  const roll = Math.min(available.length - 1, Math.max(0, Math.floor(rng() * available.length)));
  const pick = available[roll];
  return { id: pick, recent: [...validRecent, pick], wrapped };
}

/** Draw a verse that has not been shown yet this session and remember it. */
export function drawRandomVerse(rng: () => number = Math.random): RandomDrawResult {
  const result = chooseRandomVerse(curatedVerseIds, recentDrawsStore.get(), rng);
  recentDrawsStore.set(result.recent);
  return {
    id: result.id,
    recent: result.recent,
    wrapped: result.wrapped,
    total: curatedVerseIds.length,
  };
}

/** How many distinct curated verses have been drawn this session. */
export function getSessionDrawCount(): number {
  return recentDrawsStore.get().length;
}

export function resetSessionDraws(): void {
  recentDrawsStore.reset();
}
