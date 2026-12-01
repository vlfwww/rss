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
    <section className="detail-panel" aria-label="Character detail">
      <div className="detail-header">
        <p className="eyebrow">Character details</p>
        <Link className="close-button" to={catalogUrl} aria-label="Close character panel">
          <span aria-hidden="true">×</span>
        </Link>
      </div>
      {isLoading && (
        <output className="status-message" aria-live="polite">
          Loading character details...
        </output>
      )}
      {!isLoading && error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
      {!isLoading && character && (
        <>
          {character.image ? (
            <img className="detail-image" src={character.image} alt={character.name} />
          ) : (
            <div className="detail-placeholder" aria-hidden="true">
              {character.name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <p className="detail-name">{character.name}</p>
          <dl className="detail-list">
            <div>
              <dt>Status</dt>
              <dd>{character.status}</dd>
            </div>
            <div>
              <dt>Species</dt>
              <dd>{character.species || 'Unknown'}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{character.location?.name || 'Unknown'}</dd>
            </div>
          </dl>
        </>
      )}
      <Link className="close-details-link" to={catalogUrl}>
        Close details
      </Link>
    </section>
  );
}
