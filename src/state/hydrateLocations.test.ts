import { describe, expect, it } from 'vitest';
import type { SavedLocation } from '../types';
import { hydrateLocations } from './hydrateLocations';

const validLocation: SavedLocation = {
  id: '53.9000_27.5600_metric',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.56,
  units: 'metric',
  status: 'success',
  weather: { tempC: 10, code: 1, fetchedAt: 1700000000000 },
};

describe('hydrateLocations: filtering', () => {
  it('returns empty array for non-array inputs', () => {
    expect(hydrateLocations(null)).toEqual([]);
    expect(hydrateLocations('corrupted')).toEqual([]);
    expect(hydrateLocations({ id: '1' })).toEqual([]);
  });

  it('filters out invalid primitives and corrupted weather objects', () => {
    const raw = [
      validLocation,
      null,
      {
        id: 123,
        name: 'BadId',
        latitude: 10,
        longitude: 20,
        units: 'metric',
        status: 'idle',
      },
      {
        id: '1',
        name: 'BadCoords',
        latitude: Number.NaN,
        longitude: 20,
        units: 'metric',
        status: 'idle',
      },
      {
        id: '2',
        name: 'BadWeatherStr',
        latitude: 10,
        longitude: 20,
        units: 'metric',
        status: 'success',
        weather: 'oops',
      },
      {
        id: '3',
        name: 'BadWeatherTemp',
        latitude: 10,
        longitude: 20,
        units: 'metric',
        status: 'success',
        weather: { tempC: '10', code: 1, fetchedAt: 1 },
      },
    ];

    expect(hydrateLocations(raw)).toEqual([validLocation]);
  });
});

describe('hydrateLocations: normalization', () => {
  it('keeps idle status unchanged', () => {
    const idleItem: SavedLocation = {
      ...validLocation,
      status: 'idle',
      weather: undefined,
    };
    expect(hydrateLocations([idleItem])).toEqual([idleItem]);
  });

  it('resets loading, error (removing error field), and weatherless success to idle', () => {
    const loadingItem: SavedLocation = { ...validLocation, status: 'loading' };
    const errorItem: SavedLocation = {
      ...validLocation,
      status: 'error',
      error: 'Network fail',
    };
    const emptySuccess: SavedLocation = {
      ...validLocation,
      status: 'success',
      weather: undefined,
    };

    const result = hydrateLocations([loadingItem, errorItem, emptySuccess]);

    expect(result).toEqual([
      { ...validLocation, status: 'idle' },
      { ...validLocation, status: 'idle' },
      { ...validLocation, status: 'idle', weather: undefined },
    ]);
    expect('error' in result[1]).toBe(false);
  });
});
