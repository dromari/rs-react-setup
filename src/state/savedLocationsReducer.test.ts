import { describe, expect, it } from 'vitest';
import { savedLocationsReducer } from './savedLocationsReducer';
import type { SavedLocation } from '../types';

const mockLocation: SavedLocation = {
  id: '1',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.56,
  units: 'metric',
  status: 'idle',
};

describe('savedLocationsReducer collection changes', () => {
  it('adds a new location when id does not exist yet', () => {
    const result = savedLocationsReducer([], {
      type: 'ADD',
      payload: mockLocation,
    });

    expect(result).toEqual([mockLocation]);
  });

  it('does not add a duplicate location with the same id', () => {
    const result = savedLocationsReducer([mockLocation], {
      type: 'ADD',
      payload: mockLocation,
    });

    expect(result).toHaveLength(1);
  });

  it('removes a location by id', () => {
    const result = savedLocationsReducer([mockLocation], {
      type: 'REMOVE',
      payload: { id: mockLocation.id },
    });

    expect(result).toHaveLength(0);
  });
});

describe('savedLocationsReducer fetch lifecycle', () => {
  it('sets status to loading and clears error on REFETCH_START', () => {
    const loadingLocation: SavedLocation = {
      ...mockLocation,
      status: 'error',
      error: 'Failed',
    };
    const result = savedLocationsReducer([loadingLocation], {
      type: 'REFETCH_START',
      payload: { id: mockLocation.id },
    });
    expect(result[0].status).toBe('loading');
    expect(result[0].error).toBeUndefined();
  });

  it('updates weather data and sets status to success on REFETCH_SUCCESS', () => {
    const loadingLocation: SavedLocation = {
      ...mockLocation,
      status: 'loading',
    };
    const freshWeather = { tempC: 18, code: 0, fetchedAt: 1700000000 };
    const result = savedLocationsReducer([loadingLocation], {
      type: 'REFETCH_SUCCESS',
      payload: { id: mockLocation.id, weather: freshWeather },
    });
    expect(result[0].status).toBe('success');
    expect(result[0].weather).toEqual(freshWeather);
    expect(result[0].error).toBeUndefined();
  });

  it('sets status to error and stores error message on REFETCH_ERROR', () => {
    const loadingLocation: SavedLocation = {
      ...mockLocation,
      status: 'loading',
    };
    const result = savedLocationsReducer([loadingLocation], {
      type: 'REFETCH_ERROR',
      payload: { id: mockLocation.id, error: 'Network error' },
    });
    expect(result[0].status).toBe('error');
    expect(result[0].error).toBe('Network error');
  });
});
