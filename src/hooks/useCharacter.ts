import { useEffect, useState } from 'react';
import { fetchCharacter } from '../api/rickAndMorty';
import type { Character } from '../api/types';

interface CharacterState {
  id: string;
  data: Character | null;
  error: string | null;
}

export function useCharacter(id: string | undefined) {
  const isValidId = typeof id === 'string' && /^\d+$/u.test(id);
  const [state, setState] = useState<CharacterState>({
    id: '',
    data: null,
    error: null,
  });

  useEffect(() => {
    if (!isValidId) {
      return;
    }

    const controller = new AbortController();

    fetchCharacter(id, controller.signal)
      .then((character) => {
        setState({ id, data: character, error: null });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setState({
          id,
          data: null,
          error: err instanceof Error ? err.message : 'Failed to load character',
        });
      });

    return () => controller.abort();
  }, [id, isValidId]);

  if (!isValidId) {
    return { data: null, isLoading: false, error: 'Invalid character ID' };
  }

  const isLoading = state.id !== id;
  return {
    data: isLoading ? null : state.data,
    isLoading,
    error: isLoading ? null : state.error,
  };
}
