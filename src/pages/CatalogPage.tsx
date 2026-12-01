import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useCatalogData } from './useCatalogData';
import type { CatalogQuery } from './useCatalogQuery';
import { useCatalogQuery } from './useCatalogQuery';
import type { Character } from '../types/character';

function CharacterCardImage({ character }: { character: Character }) {
  const [hasLoaded, setHasLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  if (!character.image || hasError) {
    return (
      <div className="character-placeholder" aria-hidden="true">
        {character.name.slice(0, 1).toUpperCase()}
      </div>
    );
  }

  return (
    <span className="character-image-frame">
      {!hasLoaded && (
        <output
          className="image-loading-indicator"
          aria-label={`Loading image for ${character.name}`}
          aria-live="polite"
        >
          <span className="image-spinner" aria-hidden="true" />
        </output>
      )}
      <img
        src={character.image}
        alt=""
        className="character-image"
        onLoad={() => setHasLoaded(true)}
        onError={() => setHasError(true)}
      />
    </span>
  );
}

type CatalogHeadingProps = {
  search: string;
  onSearchChange: (value: string) => void;
};

function CatalogHeading({ search, onSearchChange }: CatalogHeadingProps) {
  return (
    <div className="catalog-heading">
      <div>
        <p className="eyebrow">Universe directory</p>
        <h1>Character Catalog</h1>
      </div>
      <label className="search-field">
        <span>Search characters</span>
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Try Rick or Morty"
        />
      </label>
    </div>
  );
}

type CatalogStatusProps = {
  isLoading: boolean;
  hasCurrentData: boolean;
  hasVisibleError: boolean;
  error: string;
  failedRequest: CatalogQuery | null;
  retryTarget: CatalogQuery | null;
  onRetry: () => void;
};

function CatalogStatus({
  isLoading,
  hasCurrentData,
  hasVisibleError,
  error,
  failedRequest,
  retryTarget,
  onRetry,
}: CatalogStatusProps) {
  return (
    <>
      {isLoading && (
        <output className="status-message" aria-live="polite">
          {retryTarget ? 'Retrying characters...' : 'Loading characters...'}
        </output>
      )}
      {retryTarget && hasCurrentData && (
        <output className="status-message retry-status" aria-live="polite">
          Retrying page {retryTarget.page}...
        </output>
      )}
      {!isLoading && hasVisibleError && (
        <div className="error-message">
          <p role="alert">{error}</p>
          {failedRequest && (
            <button className="retry-button" type="button" onClick={onRetry}>
              Try again
            </button>
          )}
        </div>
      )}
    </>
  );
}

type CharacterGridProps = {
  characters: Character[];
  searchParams: URLSearchParams;
};

function CharacterGrid({ characters, searchParams }: CharacterGridProps) {
  return (
    <ul className="character-grid">
      {characters.map((character) => (
        <li className="character-card" key={character.id}>
          <Link
            to={`/characters/${character.id}?${searchParams.toString()}`}
            aria-label={`View ${character.name}`}
            className="character-card-link"
          >
            <CharacterCardImage character={character} />
            <div className="character-card-content">
              <span className="character-name">{character.name}</span>
              <span className="character-meta">{character.species}</span>
              <span className={`status-badge ${character.status.toLowerCase()}`}>
                {character.status}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

type CatalogPaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

function CatalogPagination({ page, totalPages, onPageChange }: CatalogPaginationProps) {
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
        Previous
      </button>
      <span className="page-count">
        Page {page} of {totalPages}
      </span>
      <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
        Next
      </button>
    </nav>
  );
}

export function CatalogPage() {
  const query = useCatalogQuery();
  const catalog = useCatalogData({
    page: query.page,
    search: query.search,
    requestKey: query.requestKey,
    setCatalogQuery: query.setCatalogQuery,
  });

  return (
    <section className="catalog-page">
      <CatalogHeading search={query.search} onSearchChange={query.updateSearch} />
      <div className="catalog-content">
        <CatalogStatus
          isLoading={catalog.isLoading}
          hasCurrentData={catalog.hasCurrentData}
          hasVisibleError={catalog.hasVisibleError}
          error={catalog.error}
          failedRequest={catalog.failedRequest}
          retryTarget={catalog.retryTarget}
          onRetry={catalog.retryRequest}
        />
        {!catalog.isLoading && catalog.hasCurrentData && (
          <CharacterGrid characters={catalog.characters} searchParams={query.searchParams} />
        )}
        {!catalog.isLoading && catalog.hasCurrentData && (
          <CatalogPagination
            page={query.page}
            totalPages={catalog.totalPages}
            onPageChange={query.updatePage}
          />
        )}
        <Outlet />
      </div>
    </section>
  );
}
