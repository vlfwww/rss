import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Outlet, useSearchParams } from 'react-router-dom';
import { fetchCharacters } from '../shared/characterApi';
import { getPageNumber } from '../shared/url';
import type { Character } from '../types/character';

type CatalogQuery = {
  page: number;
  search: string;
  key: string;
};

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

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = getPageNumber(searchParams);
  const search = searchParams.get('search') ?? '';
  const [characters, setCharacters] = useState<Character[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loadedKey, setLoadedKey] = useState('');
  const [dataKey, setDataKey] = useState('');
  const [error, setError] = useState('');
  const [errorKey, setErrorKey] = useState('');
  const [failedRequest, setFailedRequest] = useState<CatalogQuery | null>(null);
  const [retryTarget, setRetryTarget] = useState<CatalogQuery | null>(null);
  const completedRetryKey = useRef('');
  const lastSuccessfulQuery = useRef<CatalogQuery | null>(null);
  const requestKey = `${page}|${search}`;
  const activePage = retryTarget?.page ?? page;
  const activeSearch = retryTarget?.search ?? search;
  const activeKey = retryTarget?.key ?? requestKey;
  const isLoading = loadedKey !== requestKey && dataKey !== requestKey;
  const hasCurrentData = dataKey === requestKey;
  const hasVisibleError = Boolean(error) && (Boolean(failedRequest) || errorKey === requestKey);

  const setCatalogQuery = useCallback(
    (query: CatalogQuery, replace = false) => {
      setSearchParams(
        (currentParams) => {
          const nextParams = new URLSearchParams(currentParams);
          nextParams.set('page', String(query.page));
          if (query.search) {
            nextParams.set('search', query.search);
          } else {
            nextParams.delete('search');
          }
          return nextParams;
        },
        { replace },
      );
    },
    [setSearchParams],
  );

  useEffect(() => {
    if (!searchParams.has('page') || searchParams.get('page') !== String(page)) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', String(page));
      setSearchParams(nextParams, { replace: true });
    }
  }, [page, searchParams, setSearchParams]);

  useEffect(() => {
    if (dataKey === activeKey) {
      if (completedRetryKey.current === activeKey) {
        completedRetryKey.current = '';
      }
      return;
    }
    if (completedRetryKey.current && completedRetryKey.current === dataKey) {
      return;
    }
    if (!retryTarget && loadedKey === activeKey) {
      return;
    }

    const controller = new AbortController();

    fetchCharacters(activePage, activeSearch, controller.signal)
      .then((data) => {
        setCharacters(data.results);
        setTotalPages(data.info.pages);
        setError('');
        setErrorKey('');
        setFailedRequest(null);
        setDataKey(activeKey);
        lastSuccessfulQuery.current = { page: activePage, search: activeSearch, key: activeKey };
        setLoadedKey(activeKey);
        if (retryTarget) {
          completedRetryKey.current = activeKey;
          setCatalogQuery(retryTarget, true);
          setRetryTarget(null);
        }
      })
      .catch((requestError: unknown) => {
        if (requestError instanceof DOMException && requestError.name === 'AbortError') {
          return;
        }

        if (requestError instanceof Error && requestError.message === 'No characters found') {
          setError('No characters found. Try a different search.');
          setErrorKey(activeKey);
          setFailedRequest(null);
          setLoadedKey(activeKey);
          if (retryTarget) {
            setCatalogQuery(retryTarget, true);
            setRetryTarget(null);
          }
          return;
        }

        const failedQuery = { page: activePage, search: activeSearch, key: activeKey };
        const previousQuery = lastSuccessfulQuery.current;
        setError('Unable to load characters. Check your connection and try again.');
        setErrorKey(activeKey);
        setFailedRequest(failedQuery);
        setRetryTarget(null);
        if (previousQuery) {
          setLoadedKey(previousQuery.key);
          setCatalogQuery(previousQuery, true);
        } else {
          setLoadedKey(activeKey);
        }
      });

    return () => controller.abort();
  }, [activeKey, activePage, activeSearch, dataKey, loadedKey, retryTarget, setCatalogQuery]);

  function updateSearch(value: string) {
    setRetryTarget(null);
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
    setRetryTarget(null);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('page', String(nextPage));
    setSearchParams(nextParams);
  }

  function retryRequest() {
    if (!failedRequest) {
      return;
    }

    setError('');
    setErrorKey('');
    if (dataKey !== requestKey) {
      setLoadedKey('');
    }
    setRetryTarget(failedRequest);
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
              <button className="retry-button" type="button" onClick={retryRequest}>
                Try again
              </button>
            )}
          </div>
        )}
        {!isLoading && hasCurrentData && (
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
        )}
        {!isLoading && hasCurrentData && (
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
