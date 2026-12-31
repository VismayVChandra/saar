/**
 * Reading progress — stored only in this browser's localStorage.
 * Key: `sara:progress:v1` → { read: string[], lastRead: { id, at } | null }.
 */
import { useSyncExternalStore } from 'react';
import { CHAPTER_VERSE_COUNTS, TOTAL_VERSES } from './data';
import { createPersistentStore } from './storage';
import type { ReadingProgress } from '../types';

const STORAGE_KEY = 'sara:progress:v1';
const VERSE_ID_PATTERN = /^\d{1,2}\.\d{1,3}$/;

const EMPTY_PROGRESS: ReadingProgress = { read: [], lastRead: null };

function sanitizeProgress(raw: unknown): ReadingProgress {
  if (!raw || typeof raw !== 'object') return EMPTY_PROGRESS;
  const data = raw as { read?: unknown; lastRead?: unknown };
  const read: string[] = [];
  if (Array.isArray(data.read)) {
    const seen = new Set<string>();
    for (const item of data.read) {
      if (typeof item === 'string' && VERSE_ID_PATTERN.test(item) && !seen.has(item)) {
        seen.add(item);
        read.push(item);
      }
    }
  }
  let lastRead: ReadingProgress['lastRead'] = null;
  if (data.lastRead && typeof data.lastRead === 'object') {
    const lr = data.lastRead as { id?: unknown; at?: unknown };
    if (typeof lr.id === 'string' && VERSE_ID_PATTERN.test(lr.id)) {
      lastRead = { id: lr.id, at: typeof lr.at === 'number' && Number.isFinite(lr.at) ? lr.at : 0 };
    }
  }
  return { read, lastRead };
}

export const progressStore = createPersistentStore<ReadingProgress>(
  STORAGE_KEY,
  EMPTY_PROGRESS,
  sanitizeProgress,
);

/** Mark a verse as read and remember it as the most recent reading position. */
export function markVerseRead(verseId: string): void {
  progressStore.set((previous) => {
    const alreadyRead = previous.read.includes(verseId);
    if (alreadyRead && previous.lastRead?.id === verseId) return previous;
    return {
      read: alreadyRead ? previous.read : [...previous.read, verseId],
      lastRead: { id: verseId, at: Date.now() },
    };
  });
}

/** Undo "read" for a single verse (used by the reset controls). */
export function markVerseUnread(verseId: string): void {
  progressStore.set((previous) => {
    if (!previous.read.includes(verseId) && previous.lastRead?.id !== verseId) return previous;
    return {
      read: previous.read.filter((id) => id !== verseId),
      lastRead: previous.lastRead?.id === verseId ? null : previous.lastRead,
    };
  });
}

export function resetProgress(): void {
  progressStore.reset();
}

export function useProgress(): ReadingProgress {
  return useSyncExternalStore(progressStore.subscribe, progressStore.get, progressStore.get);
}

/** Number of read verses, optionally limited to one chapter. */
export function countRead(read: readonly string[], chapter?: number): number {
  if (chapter === undefined) return read.length;
  const prefix = `${chapter}.`;
  return read.reduce((total, id) => (id.startsWith(prefix) ? total + 1 : total), 0);
}

/** Reading percentage across all 700 verses. */
export function overallPercent(read: readonly string[]): number {
  return Math.min(100, Math.round((countRead(read) / TOTAL_VERSES) * 100));
}

/** Reading percentage within one chapter. */
export function chapterPercent(read: readonly string[], chapter: number): number {
  const total = CHAPTER_VERSE_COUNTS[chapter] ?? 0;
  if (!total) return 0;
  return Math.min(100, Math.round((countRead(read, chapter) / total) * 100));
}
