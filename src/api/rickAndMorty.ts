import {
  isCharacter,
  isCharacterListResponse,
  type Character,
  type CharacterListResponse,
} from './types';

export const RICK_AND_MORTY_API_BASE_URL = 'https://rickandmortyapi.com/api';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function parseJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new ApiError('Invalid JSON response', response.status);
  }
}

export interface FetchCharactersParams {
  page: number;
  search?: string;
  signal?: AbortSignal;
}

export async function fetchCharacters({
  page,
  search = '',
  signal,
}: FetchCharactersParams): Promise<CharacterListResponse> {
  const url = new URL(`${RICK_AND_MORTY_API_BASE_URL}/character`);
  url.searchParams.set('page', String(page));

  const trimmedSearch = search.trim();
  if (trimmedSearch !== '') {
    url.searchParams.set('name', trimmedSearch);
  }

  const response = await fetch(url.toString(), { signal });

  if (!response.ok) {
    throw new ApiError(`Failed to fetch characters: ${response.status}`, response.status);
  }

  const data = await parseJson(response);
  if (!isCharacterListResponse(data)) {
    throw new ApiError('Invalid character list response shape', response.status);
  }

  return data;
}

export async function fetchCharacter(id: string, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(
    `${RICK_AND_MORTY_API_BASE_URL}/character/${encodeURIComponent(id)}`,
    { signal },
  );

  if (!response.ok) {
    throw new ApiError(`Failed to fetch character: ${response.status}`, response.status);
  }

  const data = await parseJson(response);
  if (!isCharacter(data)) {
    throw new ApiError('Invalid character response shape', response.status);
  }

  return data;
}
