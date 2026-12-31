import { useEffect, useState } from 'react';
import type { DependencyList } from 'react';
import { DEFAULT_LOCALE } from '../services/data';
import { loadChapter, loadDeepChapter, loadVerseIndex } from '../services/loaders';
import type { ChapterData, DeepExplanationsFile, VerseIndex } from '../types';

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
}

/**
 * Run an async loader when dependencies change and expose { data, loading, error }.
 * Late resolutions after unmount or after a newer call are ignored.
 */
export function useAsyncData<T>(loader: () => Promise<T>, deps: DependencyList): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({ data: null, loading: true, error: null });

  useEffect(() => {
    let active = true;
    setState((previous) => ({ data: previous.data, loading: true, error: null }));
    loader().then(
      (data) => {
        if (active) setState({ data, loading: false, error: null });
      },
      (error: unknown) => {
        if (active) {
          setState({
            data: null,
            loading: false,
            error: error instanceof Error ? error : new Error(String(error)),
          });
        }
      },
    );
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}

/** The flat index of all 700 verses (loaded once, cached). */
export function useVerseIndex(): AsyncState<VerseIndex> {
  return useAsyncData<VerseIndex>(loadVerseIndex, []);
}

/** One chapter of verses (loaded once, cached). */
export function useChapter(chapter: number): AsyncState<ChapterData | null> {
  return useAsyncData<ChapterData | null>(() => loadChapter(chapter), [chapter]);
}

/** One chapter's deep explanations (lazy chunk, loaded once, cached). */
export function useDeepChapter(
  chapter: number,
  locale: string = DEFAULT_LOCALE,
): AsyncState<DeepExplanationsFile | null> {
  return useAsyncData<DeepExplanationsFile | null>(() => loadDeepChapter(chapter, locale), [chapter, locale]);
}
