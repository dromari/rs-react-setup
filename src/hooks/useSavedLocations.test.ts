import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentWeather } from '../api/weather';
import type { SavedLocation } from '../types';
import { useSavedLocations } from './useSavedLocations';
import type { SearchResult } from './useWeatherSearch';

vi.mock('../api/weather', () => ({
  fetchCurrentWeather: vi.fn(),
}));

const fetchWeatherMock = vi.mocked(fetchCurrentWeather);
const STORAGE_KEY = 'weather-dashboard-locations';

const minskSearch: SearchResult = {
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.56,
  units: 'metric',
  weather: { tempC: 10, code: 1 },
};

const londonSearch: SearchResult = {
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  units: 'imperial',
  weather: { tempC: 59, code: 2 },
};

beforeEach(() => {
  window.localStorage.clear();
  vi.clearAllMocks();
});

describe('useSavedLocations: hydration and adding', () => {
  it('hydrates from localStorage, resets loading to idle without API calls', () => {
    const initial: SavedLocation[] = [
      {
        id: '1',
        name: 'Minsk',
        latitude: 53.9,
        longitude: 27.56,
        units: 'metric',
        status: 'loading',
      },
      {
        id: '2',
        name: 'London',
        latitude: 51.5,
        longitude: -0.12,
        units: 'imperial',
        status: 'success',
        weather: { tempC: 60, code: 0, fetchedAt: 1000 },
      },
    ];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));

    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.locations[0].status).toBe('idle');
    expect(result.current.locations[1].status).toBe('success');
    expect(fetchWeatherMock).not.toHaveBeenCalled();
  });

  it('adds location with formatted id and persists to localStorage', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => result.current.addLocation(minskSearch));

    const saved = result.current.locations[0];
    expect(saved.id).toBe('53.9000_27.5600_metric');
    expect(saved.status).toBe('success');
    expect(typeof saved.weather?.fetchedAt).toBe('number');
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')).toEqual(
      result.current.locations,
    );
  });
});

describe('useSavedLocations: refetch success and error', () => {
  it('refetches weather and updates status from loading to success', async () => {
    fetchWeatherMock.mockResolvedValueOnce({ tempC: 18, code: 0 });
    const { result } = renderHook(() => useSavedLocations());

    act(() => result.current.addLocation(minskSearch));
    const id = result.current.locations[0].id;

    act(() => result.current.refreshLocation(id));
    expect(result.current.locations[0].status).toBe('loading');

    await waitFor(() => expect(result.current.locations[0].status).toBe('success'));
    expect(fetchWeatherMock).toHaveBeenCalledWith(53.9, 27.56, 'metric', expect.any(AbortSignal));
    expect(result.current.locations[0].weather?.tempC).toBe(18);
  });

  it('sets status to error when refetch fails', async () => {
    fetchWeatherMock.mockRejectedValueOnce(new Error('boom'));
    const { result } = renderHook(() => useSavedLocations());

    act(() => result.current.addLocation(minskSearch));
    const id = result.current.locations[0].id;

    act(() => result.current.refreshLocation(id));
    await waitFor(() => expect(result.current.locations[0].status).toBe('error'));
    expect(result.current.locations[0].error).toBe('boom');
  });
});

describe('useSavedLocations: concurrency and duplicate guards', () => {
  it('ignores duplicate refreshLocation calls while already loading', () => {
    fetchWeatherMock.mockImplementation(() => new Promise(() => {}));
    const { result } = renderHook(() => useSavedLocations());

    act(() => result.current.addLocation(minskSearch));
    const id = result.current.locations[0].id;

    act(() => {
      result.current.refreshLocation(id);
      result.current.refreshLocation(id);
    });

    expect(fetchWeatherMock).toHaveBeenCalledTimes(1);
  });

  it('refetches two locations concurrently without duplicate API calls', async () => {
    let resolveFirst!: (val: { tempC: number; code: number }) => void;
    fetchWeatherMock
      .mockImplementationOnce(
        () =>
          new Promise((res) => {
            resolveFirst = res;
          }),
      )
      .mockImplementationOnce(() => new Promise(() => {}));

    const { result } = renderHook(() => useSavedLocations());
    act(() => {
      result.current.addLocation(minskSearch);
      result.current.addLocation(londonSearch);
    });

    const [first, second] = result.current.locations;
    act(() => {
      result.current.refreshLocation(first.id);
      result.current.refreshLocation(second.id);
    });

    expect(fetchWeatherMock).toHaveBeenCalledTimes(2);
    await act(() => {
      resolveFirst({ tempC: 20, code: 1 });
    });
    expect(fetchWeatherMock).toHaveBeenCalledTimes(2);
  });
});

describe('useSavedLocations: abort on remove and unmount', () => {
  it('aborts request and ignores late resolve when location is removed', async () => {
    let signal!: AbortSignal;
    let resolveReq!: (val: { tempC: number; code: number }) => void;

    fetchWeatherMock.mockImplementationOnce((_, __, ___, sig) => {
      signal = sig!;
      return new Promise((res) => {
        resolveReq = res;
      });
    });

    const { result } = renderHook(() => useSavedLocations());
    act(() => result.current.addLocation(minskSearch));
    const id = result.current.locations[0].id;

    act(() => result.current.refreshLocation(id));
    act(() => result.current.removeLocation(id));

    expect(signal.aborted).toBe(true);
    await act(() => {
      resolveReq({ tempC: 99, code: 0 });
    });

    expect(result.current.locations).toHaveLength(0);
  });

  it('aborts all active requests when hook unmounts', () => {
    let signal!: AbortSignal;
    fetchWeatherMock.mockImplementationOnce((_, __, ___, sig) => {
      signal = sig!;
      return new Promise(() => {});
    });

    const { result, unmount } = renderHook(() => useSavedLocations());
    act(() => result.current.addLocation(minskSearch));
    act(() => result.current.refreshLocation(result.current.locations[0].id));

    unmount();
    expect(signal.aborted).toBe(true);
  });
});
