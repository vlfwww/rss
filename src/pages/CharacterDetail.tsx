import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { fetchCharacter } from '../shared/characterApi';
import type { Character } from '../types/character';

export function CharacterDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const catalogUrl = `/characters?${searchParams.toString()}`;
  const [character, setCharacter] = useState<Character>();
  const [loadedId, setLoadedId] = useState('');
  const [error, setError] = useState('');
  const isLoading = loadedId !== id;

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

  return (
    <section aria-label="Character detail">
      <h2>Character details</h2>
      {isLoading && <output aria-live="polite">Loading character details...</output>}
      {!isLoading && error && <p role="alert">{error}</p>}
      {!isLoading && character && (
        <>
          <p>{character.name}</p>
          <p>{character.status}</p>
        </>
      )}
      <Link to={catalogUrl}>Close details</Link>
    </section>
  );
}
