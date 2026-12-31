/**
 * Verse of the Day — deterministic for the reader's local calendar date.
 *
 * The date key (YYYY-MM-DD in local time) is hashed and mapped onto the pool of
 * curated verses. Everyone on the same local date sees the same verse, and the
 * verse only changes at local midnight. No network or storage is involved.
 */
import { curatedVerseIds } from './data';
import { hashString, localDateKey } from './text';

/** Salt lets us change the sequence in a future release without touching the hash. */
const DAILY_SALT = 'sara-daily-v1';

/** Return the curated verse ID for a given local date. */
export function pickDailyVerseId(date: Date = new Date(), pool: readonly string[] = curatedVerseIds): string {
  if (pool.length === 0) throw new Error('The daily verse pool is empty');
  const key = `${DAILY_SALT}:${localDateKey(date)}`;
  return pool[hashString(key) % pool.length];
}

export interface DailyVerse {
  verseId: string;
  dateKey: string;
  date: Date;
}

/** Today's verse (or the verse for the supplied date). */
export function getDailyVerse(date: Date = new Date()): DailyVerse {
  return {
    verseId: pickDailyVerseId(date),
    dateKey: localDateKey(date),
    date,
  };
}

/** Milliseconds until the next local midnight — used to refresh the daily verse if the app stays open. */
export function msUntilNextLocalMidnight(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 50);
  return Math.max(1000, next.getTime() - now.getTime());
}
