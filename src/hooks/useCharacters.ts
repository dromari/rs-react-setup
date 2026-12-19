import { useEffect, useState } from 'react';
import { ApiError, fetchCharacters } from '../api/rickAndMorty';
import type { CharacterListResponse } from '../api/types';

interface CharactersState {
  key: string;
  data: CharacterListResponse | null;
  error: string | null;
}

export function useCharacters(page: number, search: string) {
  const requestKey = `${page}:${search}`;
  const [state, setState] = useState<CharactersState>({
    key: '',
    data: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchCharacters({ page, search, signal: controller.signal })
      .then((response) => {
        setState({ key: requestKey, data: response, error: null });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        if (err instanceof ApiError && err.status === 404 && search.trim() !== '') {
          setState({
            key: requestKey,
            data: {
              info: { count: 0, pages: 0, next: null, prev: null },
              results: [],
            },
            error: null,
          });
          return;
        }
        setState({
          key: requestKey,
          data: null,
          error: err instanceof Error ? err.message : 'Failed to load characters',
        });
      });

    return () => controller.abort();
  }, [page, search, requestKey]);

  const isLoading = state.key !== requestKey;
  const data = isLoading ? null : state.data;
  const error = isLoading ? null : state.error;
  const isEmpty = !isLoading && !error && data !== null && data.results.length === 0;

  return { data, isLoading, isEmpty, error };
}
