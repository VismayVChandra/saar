/**
 * Reader preferences — stored only in this browser's localStorage.
 * Key: `sara:prefs:v1` → { theme: 'light' | 'dark' | 'system', focusTheme: string | null }.
 *
 * The same key is read by the inline script in index.html so the correct colour
 * scheme is applied before first paint.
 */
import { useSyncExternalStore } from 'react';
import { themeById } from './data';
import { createPersistentStore } from './storage';
import type { Preferences, ThemePreference } from '../types';

export const PREFERENCES_KEY = 'sara:prefs:v1';

const DEFAULT_PREFERENCES: Preferences = { theme: 'system', focusTheme: null };

function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system';
}

function sanitizePreferences(raw: unknown): Preferences {
  if (!raw || typeof raw !== 'object') return DEFAULT_PREFERENCES;
  const data = raw as { theme?: unknown; focusTheme?: unknown };
  const theme: ThemePreference = isThemePreference(data.theme) ? data.theme : 'system';
  const focusTheme =
    typeof data.focusTheme === 'string' && themeById.has(data.focusTheme) ? data.focusTheme : null;
  return { theme, focusTheme };
}

export const preferencesStore = createPersistentStore<Preferences>(
  PREFERENCES_KEY,
  DEFAULT_PREFERENCES,
  sanitizePreferences,
);

export function setThemePreference(theme: ThemePreference): void {
  preferencesStore.set((previous) => (previous.theme === theme ? previous : { ...previous, theme }));
}

export function setFocusTheme(themeId: string | null): void {
  const next = themeId && themeById.has(themeId) ? themeId : null;
  preferencesStore.set((previous) =>
    previous.focusTheme === next ? previous : { ...previous, focusTheme: next },
  );
}

export function resetPreferences(): void {
  preferencesStore.reset();
}

export function usePreferences(): Preferences {
  return useSyncExternalStore(preferencesStore.subscribe, preferencesStore.get, preferencesStore.get);
}
