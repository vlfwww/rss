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
    <section>
      <h1>Character Catalog</h1>
      <label>
        Search characters
        <input value={search} onChange={(event) => updateSearch(event.target.value)} />
      </label>
      {isLoading && <output aria-live="polite">Loading characters...</output>}
      {!isLoading && error && <p role="alert">{error}</p>}
      {!isLoading && !error && (
        <ul>
          {characters.map((character) => (
            <li key={character.id}>
              <Link
                to={`/characters/${character.id}?${searchParams.toString()}`}
                aria-label={`View ${character.name}`}
              >
                {character.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {!isLoading && !error && (
        <nav aria-label="Pagination">
          <button type="button" onClick={() => updatePage(page - 1)} disabled={page <= 1}>
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button type="button" onClick={() => updatePage(page + 1)} disabled={page >= totalPages}>
            Next
          </button>
        </nav>
      )}
      <Outlet />
    </section>
  );
}
