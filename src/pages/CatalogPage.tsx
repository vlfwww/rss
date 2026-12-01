import { useEffect, useState } from 'react';
import { Link, Outlet, useSearchParams } from 'react-router-dom';
import { fetchCharacters } from '../shared/characterApi';
import { getPageNumber } from '../shared/url';
import type { Character } from '../types/character';

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = getPageNumber(searchParams);
  const search = searchParams.get('search') ?? '';
  const [characters, setCharacters] = useState<Character[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loadedKey, setLoadedKey] = useState('');
  const [error, setError] = useState('');
  const requestKey = `${page}|${search}`;
  const isLoading = loadedKey !== requestKey;

  useEffect(() => {
    if (!searchParams.has('page') || searchParams.get('page') !== String(page)) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', String(page));
      setSearchParams(nextParams, { replace: true });
    }
  }, [page, searchParams, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();

    fetchCharacters(page, search, controller.signal)
      .then((data) => {
        setCharacters(data.results);
        setTotalPages(data.info.pages);
        setError('');
        setLoadedKey(requestKey);
      })
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') {
          return;
        }
        setCharacters([]);
        setTotalPages(1);
        setError(
          requestError instanceof Error ? requestError.message : 'Unable to load characters',
        );
        setLoadedKey(requestKey);
      });

    return () => controller.abort();
  }, [page, requestKey, search]);

  function updateSearch(value: string) {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set('search', value);
    } else {
      nextParams.delete('search');
    }
    nextParams.set('page', '1');
    setSearchParams(nextParams);
  }

  function updatePage(nextPage: number) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(nextPage));
    setSearchParams(nextParams);
  }

  return (
    <section className="catalog-page">
      <div className="catalog-heading">
        <div>
          <p className="eyebrow">Universe directory</p>
          <h1>Character Catalog</h1>
        </div>
        <label className="search-field">
          <span>Search characters</span>
          <input
            value={search}
            onChange={(event) => updateSearch(event.target.value)}
            placeholder="Try Rick or Morty"
          />
        </label>
      </div>
      <div className="catalog-content">
        {isLoading && (
          <output className="status-message" aria-live="polite">
            Loading characters...
          </output>
        )}
        {!isLoading && error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
        {!isLoading && !error && (
          <ul className="character-grid">
            {characters.map((character) => (
              <li className="character-card" key={character.id}>
                <Link
                  to={`/characters/${character.id}?${searchParams.toString()}`}
                  aria-label={`View ${character.name}`}
                  className="character-card-link"
                >
                  {character.image ? (
                    <img src={character.image} alt="" className="character-image" />
                  ) : (
                    <div className="character-placeholder" aria-hidden="true">
                      {character.name.slice(0, 1).toUpperCase()}
                    </div>
                  )}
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
        )}
        {!isLoading && !error && (
          <nav className="pagination" aria-label="Pagination">
            <button type="button" onClick={() => updatePage(page - 1)} disabled={page <= 1}>
              Previous
            </button>
            <span className="page-count">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => updatePage(page + 1)}
              disabled={page >= totalPages}
            >
              Next
            </button>
          </nav>
        )}
        <Outlet />
      </div>
    </section>
  );
}
