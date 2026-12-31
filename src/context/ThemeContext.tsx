import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { setFocusTheme as persistFocusTheme, setThemePreference, usePreferences } from '../services/preferencesService';
import type { ThemePreference } from '../types';

type ResolvedTheme = 'light' | 'dark';

interface ThemeContextValue {
  /** The saved preference: light, dark or system. */
  theme: ThemePreference;
  /** What is actually showing right now. */
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: ThemePreference) => void;
  /** Cycle light → dark → system (for the header shortcut). */
  toggleTheme: () => void;
  focusTheme: string | null;
  setFocusTheme: (themeId: string | null) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function systemPrefersDark(): boolean {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

function resolve(theme: ThemePreference, systemDark: boolean): ResolvedTheme {
  if (theme === 'system') return systemDark ? 'dark' : 'light';
  return theme;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const preferences = usePreferences();
  const [systemDark, setSystemDark] = useState<boolean>(() => systemPrefersDark());

  // Follow the operating system's colour scheme while the preference is "system".
  useEffect(() => {
    let media: MediaQueryList;
    try {
      media = window.matchMedia('(prefers-color-scheme: dark)');
    } catch {
      return;
    }
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme = resolve(preferences.theme, systemDark);

  // Apply the resolved theme to <html> and keep the browser UI colour in sync.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.style.colorScheme = resolvedTheme;
    const themeColor = resolvedTheme === 'dark' ? '#12100d' : '#f7f1e6';
    let meta = document.head.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.content = themeColor;
  }, [resolvedTheme]);

  const setTheme = useCallback((theme: ThemePreference) => setThemePreference(theme), []);

  const toggleTheme = useCallback(() => {
    // Light → Dark → System → Light. A predictable three-step cycle.
    const order: ThemePreference[] = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(preferences.theme) + 1) % order.length];
    setThemePreference(next);
  }, [preferences.theme]);

  const setFocusTheme = useCallback((themeId: string | null) => persistFocusTheme(themeId), []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: preferences.theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
      focusTheme: preferences.focusTheme,
      setFocusTheme,
    }),
    [preferences.theme, preferences.focusTheme, resolvedTheme, setTheme, toggleTheme, setFocusTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside ThemeProvider');
  return context;
}
