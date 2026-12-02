import { Link, useParams, useSearchParams } from 'react-router-dom';
import type { Character } from '../types/character';
import { useCharacterDetail } from './useCharacterDetail';

function CharacterDetailHeader({ catalogUrl }: { catalogUrl: string }) {
  return (
    <div className="detail-header">
      <p className="eyebrow">Character details</p>
      <Link className="close-button" to={catalogUrl} aria-label="Close character panel">
        <span aria-hidden="true">×</span>
      </Link>
    </div>
  );
}

function CharacterInformation({ character }: { character: Character }) {
  return (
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
  );
}

export function CharacterDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const catalogUrl = `/characters?${searchParams.toString()}`;
  const { character, error, isLoading } = useCharacterDetail(id);

  return (
    <section className="detail-panel" aria-label="Character detail">
      <CharacterDetailHeader catalogUrl={catalogUrl} />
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
      {!isLoading && character && <CharacterInformation character={character} />}
      <Link className="close-details-link" to={catalogUrl}>
        Close details
      </Link>
    </section>
  );
}
