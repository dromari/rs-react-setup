export interface CharacterQueryState {
  page: number;
  search: string;
}

export const DEFAULT_PAGE = 1;

export function parsePageParam(rawPage: string | null): number {
  if (rawPage === null || rawPage.trim() === '') {
    return DEFAULT_PAGE;
  }
  const parsed = Number(rawPage);
  if (Number.isInteger(parsed) && parsed >= 1) {
    return parsed;
  }
  return DEFAULT_PAGE;
}

export function createCharacterSearchParams({
  page,
  search = '',
}: {
  page: number;
  search?: string;
}): URLSearchParams {
  const params = new URLSearchParams();

  params.set('page', String(page));

  if (search.trim() !== '') {
    params.set('search', search);
  }

  return params;
}

export function buildCharactersUrl(params: { page: number; search?: string }): string {
  const query = createCharacterSearchParams(params).toString();
  return `/characters?${query}`;
}

export function buildCharacterDetailUrl(
  id: number | string,
  params: { page: number; search?: string },
): string {
  const query = createCharacterSearchParams(params).toString();
  return `/characters/${id}?${query}`;
}
