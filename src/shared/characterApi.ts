import type { Character, CharactersResponse } from '../types/character';

const API_URL = 'https://rickandmortyapi.com/api/character';

export async function fetchCharacters(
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

export async function fetchCharacter(id: string, signal: AbortSignal): Promise<Character> {
  const response = await fetch(`${API_URL}/${id}`, { signal });
  if (!response.ok) {
    throw new Error('Unable to load character details');
  }

  return response.json() as Promise<Character>;
}
