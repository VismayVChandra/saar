/**
 * Whether the Level 3 "full explanation" panel is expanded.
 *
 * Kept in memory on purpose: expanding a verse's explanation and then turning
 * to the next verse with ← / → keeps the panel open (where the next verse has an
 * explanation), while a fresh visit or page reload starts collapsed so the
 * quick meaning is always the default. Nothing is written to storage.
 */
import { useSyncExternalStore } from 'react';

let expanded = false;
const listeners = new Set<() => void>();

export function getDeepExpanded(): boolean {
  return expanded;
}

export function setDeepExpanded(next: boolean): void {
  if (next === expanded) return;
  expanded = next;
  for (const listener of [...listeners]) listener();
}

export function subscribeDeepExpanded(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useDeepExpanded(): boolean {
  return useSyncExternalStore(subscribeDeepExpanded, getDeepExpanded, getDeepExpanded);
}
