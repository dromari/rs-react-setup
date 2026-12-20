import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../mocks/server';
import {
  ApiError,
  fetchCharacter,
  fetchCharacters,
  RICK_AND_MORTY_API_BASE_URL,
} from './rickAndMorty';

describe('rickAndMorty API client', () => {
  it('fetches paginated characters and single character', async () => {
    const list = await fetchCharacters({ page: 1, search: 'rick' });
    expect(list.results[0]?.name).toBe('Rick Sanchez');

    const single = await fetchCharacter('2');
    expect(single.name).toBe('Morty Smith');
  });

  it('throws ApiError on malformed JSON or invalid payload shape', async () => {
    server.use(
      http.get(`${RICK_AND_MORTY_API_BASE_URL}/character`, () =>
        HttpResponse.json({ invalid: true }),
      ),
      http.get(`${RICK_AND_MORTY_API_BASE_URL}/character/:id`, () => new HttpResponse('not-json')),
    );

    await expect(fetchCharacters({ page: 1 })).rejects.toThrow(ApiError);
    await expect(fetchCharacter('1')).rejects.toThrow(ApiError);
  });
});
