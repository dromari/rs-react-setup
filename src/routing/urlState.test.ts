import { describe, expect, it } from 'vitest';
import {
  buildCharacterDetailUrl,
  buildCharactersUrl,
  createCharacterSearchParams,
  DEFAULT_PAGE,
  parsePageParam,
} from './urlState';

describe('parsePageParam', () => {
  it('returns default page for missing or invalid values', () => {
    expect(parsePageParam(null)).toBe(DEFAULT_PAGE);
    expect(parsePageParam('')).toBe(DEFAULT_PAGE);
    expect(parsePageParam('abc')).toBe(DEFAULT_PAGE);
    expect(parsePageParam('0')).toBe(DEFAULT_PAGE);
    expect(parsePageParam('-3')).toBe(DEFAULT_PAGE);
    expect(parsePageParam('1.5')).toBe(DEFAULT_PAGE);
  });

  it('parses valid positive integer page numbers', () => {
    expect(parsePageParam('1')).toBe(1);
    expect(parsePageParam('4')).toBe(4);
  });
});

describe('URL builders', () => {
  it('omits empty search param while keeping page', () => {
    const params = createCharacterSearchParams({ page: 2, search: '   ' });
    expect(params.toString()).toBe('page=2');
  });

  it('builds list and detail URLs preserving page and search', () => {
    expect(buildCharactersUrl({ page: 2, search: 'rick' })).toBe('/characters?page=2&search=rick');
    expect(buildCharacterDetailUrl(5, { page: 3, search: 'morty' })).toBe(
      '/characters/5?page=3&search=morty',
    );
  });
});
