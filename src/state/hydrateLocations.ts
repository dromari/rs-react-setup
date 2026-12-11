import type { SavedLocation, Status, Units } from '../types';

type SavedWeather = NonNullable<SavedLocation['weather']>;

const VALID_UNITS: ReadonlyArray<Units> = ['metric', 'imperial'];
const VALID_STATUSES: ReadonlyArray<Status> = ['idle', 'loading', 'success', 'error'];

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isValidWeather(value: unknown): value is SavedWeather {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const w = value as Record<string, unknown>;
  return isFiniteNumber(w.tempC) && isFiniteNumber(w.code) && isFiniteNumber(w.fetchedAt);
}

function isValidSavedLocation(item: unknown): item is SavedLocation {
  if (typeof item !== 'object' || item === null) {
    return false;
  }

  const rec = item as Record<string, unknown>;
  const hasValidWeather = rec.weather === undefined || isValidWeather(rec.weather);

  return (
    typeof rec.id === 'string' &&
    rec.id.length > 0 &&
    typeof rec.name === 'string' &&
    rec.name.length > 0 &&
    isFiniteNumber(rec.latitude) &&
    isFiniteNumber(rec.longitude) &&
    VALID_UNITS.includes(rec.units as Units) &&
    VALID_STATUSES.includes(rec.status as Status) &&
    hasValidWeather
  );
}

function normalizeLocation(item: SavedLocation): SavedLocation {
  const needsReset =
    item.status === 'loading' ||
    item.status === 'error' ||
    (item.status === 'success' && !item.weather);

  return {
    id: item.id,
    name: item.name,
    latitude: item.latitude,
    longitude: item.longitude,
    units: item.units,
    weather: item.weather,
    status: needsReset ? 'idle' : item.status,
  };
}

export function hydrateLocations(raw: unknown): SavedLocation[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw.filter((item) => isValidSavedLocation(item)).map((item) => normalizeLocation(item));
}
