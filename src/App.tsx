import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { useEffect, useState } from 'react';
import type { Character, CharactersResponse } from './types/character';

const API_URL = 'https://rickandmortyapi.com/api/character';

function getPageNumber(searchParams: URLSearchParams): number {
  const page = Number(searchParams.get('page'));
  return Number.isInteger(page) && page > 0 ? page : 1;
}

async function fetchCharacters(
  page: number,
  search: string,
  signal: AbortSignal,
): Promise<CharactersResponse> {
  const params = new URLSearchParams({ page: String(page) });
  if (search) {
    params.set('name', search);
  }

  const response = await fetch(`${API_URL}/?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(response.status === 404 ? 'No characters found' : 'Unable to load characters');
  }

  return response.json() as Promise<CharactersResponse>;
}

async function fetchCharacter(id: string, signal: AbortSignal): Promise<Character> {
  const response = await fetch(`${API_URL}/${id}`, { signal });
  if (!response.ok) {
    throw new Error('Unable to load character details');
  }

  return response.json() as Promise<Character>;
}

function Layout() {
  return (
    <>
      <header>
        <nav aria-label="Main navigation">
          <NavLink to="/characters">Characters</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}

function CatalogPage() {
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

function CharacterDetail() {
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

function AboutPage() {
  return (
    <section>
      <h1>About</h1>
      <p>Character Catalog app for the RS School React course.</p>
    </section>
  );
}

function NotFoundPage() {
  return (
    <section>
      <h1>404 — Page not found</h1>
      <Link to="/characters">Back to Character Catalog</Link>
    </section>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate replace to="/characters?page=1" />} />
        <Route path="/characters" element={<CatalogPage />}>
          <Route path=":id" element={<CharacterDetail />} />
        </Route>
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
