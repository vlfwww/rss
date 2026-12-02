import { useEffect, useState } from 'react';
import { fetchCharacter } from '../shared/characterApi';
import type { Character } from '../types/character';

export function useCharacterDetail(id: string | undefined) {
  const [character, setCharacter] = useState<Character>();
  const [loadedId, setLoadedId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) {
      return;
    }

    const controller = new AbortController();
    fetchCharacter(id, controller.signal)
      .then((data) => {
        setCharacter(data);
        setError('');
        setLoadedId(id);
      })
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') {
          return;
        }
        setCharacter(undefined);
        setError(requestError instanceof Error ? requestError.message : 'Unable to load character');
        setLoadedId(id);
      });

    return () => controller.abort();
  }, [id]);

  return { character, error, isLoading: loadedId !== id };
}
