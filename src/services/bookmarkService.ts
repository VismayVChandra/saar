/**
 * Bookmarks — stored only in this browser's localStorage.
 * Key: `sara:bookmarks:v1` → array of verse IDs, e.g. ["2.47", "12.13"].
 */
import { useSyncExternalStore } from 'react';
import { createPersistentStore } from './storage';

const STORAGE_KEY = 'sara:bookmarks:v1';
const VERSE_ID_PATTERN = /^\d{1,2}\.\d{1,3}$/;

function sanitizeBookmarks(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item === 'string' && VERSE_ID_PATTERN.test(item)) seen.add(item);
  }
  return [...seen];
}

export const bookmarkStore = createPersistentStore<string[]>(STORAGE_KEY, [], sanitizeBookmarks);

export function addBookmark(verseId: string): void {
  bookmarkStore.set((previous) => (previous.includes(verseId) ? previous : [...previous, verseId]));
}

export function removeBookmark(verseId: string): void {
  bookmarkStore.set((previous) => {
    if (!previous.includes(verseId)) return previous;
    return previous.filter((id) => id !== verseId);
  });
}

export function toggleBookmark(verseId: string): void {
  bookmarkStore.set((previous) =>
    previous.includes(verseId) ? previous.filter((id) => id !== verseId) : [...previous, verseId],
  );
}

export function clearBookmarks(): void {
  bookmarkStore.reset();
}

/** Reactive list of bookmarked verse IDs. */
export function useBookmarks(): string[] {
  return useSyncExternalStore(bookmarkStore.subscribe, bookmarkStore.get, bookmarkStore.get);
}

export function useIsBookmarked(verseId: string): boolean {
  return useBookmarks().includes(verseId);
}
