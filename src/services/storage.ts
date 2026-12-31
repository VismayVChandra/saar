/**
 * A tiny observable wrapper around Web Storage, used for bookmarks, reading
 * progress, preferences and session-only draws. It powers `useSyncExternalStore`
 * and syncs across tabs via the `storage` event. All reads are defensive: a
 * corrupt value never crashes the app, it simply falls back to a safe default.
 */

export interface PersistentStore<T> {
  /** Current snapshot. The reference only changes when the value changes. */
  get(): T;
  subscribe(listener: () => void): () => void;
  set(next: T | ((previous: T) => T)): void;
  reset(): void;
}

type StorageArea = 'local' | 'session';

function getStorage(area: StorageArea): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return area === 'session' ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

export function createPersistentStore<T>(
  key: string,
  fallback: T,
  sanitize: (raw: unknown) => T,
  options: { area?: StorageArea } = {},
): PersistentStore<T> {
  const area: StorageArea = options.area ?? 'local';
  const listeners = new Set<() => void>();

  const read = (): T => {
    const storage = getStorage(area);
    if (!storage) return fallback;
    try {
      const raw = storage.getItem(key);
      if (raw === null) return fallback;
      return sanitize(JSON.parse(raw));
    } catch {
      return fallback;
    }
  };

  const initial = read();
  let current: T = initial;

  const emit = () => {
    for (const listener of [...listeners]) listener();
  };

  const onStorage = (event: StorageEvent) => {
    // key === null happens when another tab calls localStorage.clear().
    if (event.key !== null && event.key !== key) return;
    const next = read();
    if (JSON.stringify(next) === JSON.stringify(current)) return;
    current = next;
    emit();
  };

  const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener);
    if (listeners.size === 1 && area === 'local' && typeof window !== 'undefined') {
      window.addEventListener('storage', onStorage);
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && area === 'local' && typeof window !== 'undefined') {
        window.removeEventListener('storage', onStorage);
      }
    };
  };

  const persist = (next: T) => {
    const storage = getStorage(area);
    if (!storage) return;
    try {
      storage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage can be full or disabled (private mode). The in-memory value still works.
    }
  };

  const set = (next: T | ((previous: T) => T)) => {
    const value = typeof next === 'function' ? (next as (previous: T) => T)(current) : next;
    if (JSON.stringify(value) === JSON.stringify(current)) return;
    current = value;
    persist(value);
    emit();
  };

  const reset = () => {
    const storage = getStorage(area);
    if (storage) {
      try {
        storage.removeItem(key);
      } catch {
        // ignore
      }
    }
    if (JSON.stringify(current) === JSON.stringify(fallback)) return;
    current = fallback;
    emit();
  };

  return {
    get: () => current,
    subscribe,
    set,
    reset,
  };
}
