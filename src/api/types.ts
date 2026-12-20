export interface CharacterLocationRef {
  name: string;
  url: string;
}

export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  type: string;
  gender: string;
  origin: CharacterLocationRef;
  location: CharacterLocationRef;
  image: string;
  episode: string[];
  url: string;
  created: string;
}

export interface ApiInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface CharacterListResponse {
  info: ApiInfo;
  results: Character[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isLocationRef(value: unknown): value is CharacterLocationRef {
  return isRecord(value) && typeof value.name === 'string' && typeof value.url === 'string';
}

export function isCharacter(value: unknown): value is Character {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.status === 'string' &&
    typeof value.species === 'string' &&
    typeof value.type === 'string' &&
    typeof value.gender === 'string' &&
    isLocationRef(value.origin) &&
    isLocationRef(value.location) &&
    typeof value.image === 'string' &&
    Array.isArray(value.episode) &&
    value.episode.every((item) => typeof item === 'string') &&
    typeof value.url === 'string' &&
    typeof value.created === 'string'
  );
}

function isApiInfo(value: unknown): value is ApiInfo {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.count === 'number' &&
    typeof value.pages === 'number' &&
    (typeof value.next === 'string' || value.next === null) &&
    (typeof value.prev === 'string' || value.prev === null)
  );
}

export function isCharacterListResponse(value: unknown): value is CharacterListResponse {
  if (!isRecord(value)) {
    return false;
  }

  return isApiInfo(value.info) && Array.isArray(value.results) && value.results.every(isCharacter);
}
