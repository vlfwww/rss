import { fetchCharacter, fetchCharacters } from './characterApi';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchCharacters', () => {
  it('requests a filtered catalog page', async () => {
    const data = { info: { pages: 2 }, results: [] };
    const fetchMock = vi.fn(() =>
      Promise.resolve(
        new Response(JSON.stringify(data), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    const controller = new AbortController();

    await expect(fetchCharacters(2, 'rick', controller.signal)).resolves.toEqual(data);

    expect(fetchMock).toHaveBeenCalledWith(
      'https://rickandmortyapi.com/api/character/?page=2&name=rick',
      { signal: controller.signal },
    );
  });

  it('reports an empty catalog result', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response('{}', { status: 404 }))),
    );

    await expect(fetchCharacters(1, 'missing', new AbortController().signal)).rejects.toThrow(
      'No characters found',
    );
  });
});

describe('fetchCharacter', () => {
  it('requests a character by id', async () => {
    const character = { id: 42, name: 'Rick' };
    const fetchMock = vi.fn(() =>
      Promise.resolve(
        new Response(JSON.stringify(character), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    const controller = new AbortController();

    await expect(fetchCharacter('42', controller.signal)).resolves.toEqual(character);

    expect(fetchMock).toHaveBeenCalledWith('https://rickandmortyapi.com/api/character/42', {
      signal: controller.signal,
    });
  });

  it('reports a character request failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(new Response('{}', { status: 500 }))),
    );

    await expect(fetchCharacter('42', new AbortController().signal)).rejects.toThrow(
      'Unable to load character details',
    );
  });
});
