import { http, HttpResponse } from 'msw';
import { RICK_AND_MORTY_API_BASE_URL } from '../api/rickAndMorty';
import type { Character } from '../api/types';

export const mockCharacters: Character[] = [
  {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth (C-137)', url: 'https://rickandmortyapi.com' },
    location: { name: 'Citadel of Ricks', url: 'https://rickandmortyapi.com' },
    image: 'https://rickandmortyapi.com',
    episode: ['https://rickandmortyapi.com'],
    url: 'https://rickandmortyapi.com',
    created: '2017-11-04T18:48:46.250Z',
  },
  {
    id: 2,
    name: 'Morty Smith',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'unknown', url: '' },
    location: { name: 'Citadel of Ricks', url: 'https://rickandmortyapi.com' },
    image: 'https://rickandmortyapi.com',
    episode: ['https://rickandmortyapi.com'],
    url: 'https://rickandmortyapi.com',
    created: '2017-11-04T18:50:21.651Z',
  },
];

function handleListRequest({ request }: { request: Request }) {
  const url = new URL(request.url);
  const page = Number(url.searchParams.get('page') ?? '1');
  const name = (url.searchParams.get('name') ?? '').toLowerCase();

  const filtered = name
    ? mockCharacters.filter((char) => char.name.toLowerCase().includes(name))
    : mockCharacters;

  if (filtered.length === 0 || page > 2) {
    return HttpResponse.json({ error: 'There is nothing here' }, { status: 404 });
  }

  const results = page === 2 ? [filtered[1] ?? filtered[0]] : [filtered[0]];
  return HttpResponse.json({
    info: {
      count: filtered.length,
      pages: name ? 1 : 2,
      next: null,
      prev: null,
    },
    results,
  });
}

function handleDetailRequest({ params }: { params: Record<string, string | readonly string[]> }) {
  const id = Number(params.id);
  const character = mockCharacters.find((item) => item.id === id);

  if (!character) {
    return HttpResponse.json({ error: 'Character not found' }, { status: 404 });
  }

  return HttpResponse.json(character);
}

export const handlers = [
  http.get(`${RICK_AND_MORTY_API_BASE_URL}/character`, handleListRequest),
  http.get(`${RICK_AND_MORTY_API_BASE_URL}/character/:id`, handleDetailRequest),
];
