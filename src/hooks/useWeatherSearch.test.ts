import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentWeather, searchCity } from '../api/weather';
import { useWeatherSearch } from './useWeatherSearch';

vi.mock('../api/weather', () => ({
  searchCity: vi.fn(),
  fetchCurrentWeather: vi.fn(),
}));

const searchCityMock = vi.mocked(searchCity);
const fetchCurrentWeatherMock = vi.mocked(fetchCurrentWeather);

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useWeatherSearch: initial and error states', () => {
  it('has correct initial state', () => {
    const { result } = renderHook(() => useWeatherSearch());

    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('sets error state when searchCity fails', async () => {
    searchCityMock.mockRejectedValueOnce(new Error('City "Atlantis" not found'));
    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('Atlantis', 'imperial');
    });

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.data).toBeNull();
    expect(result.current.error).toBe('City "Atlantis" not found');
    expect(fetchCurrentWeatherMock).not.toHaveBeenCalled();
  });
});

describe('useWeatherSearch: success flow', () => {
  it('fetches location and weather successfully', async () => {
    searchCityMock.mockResolvedValueOnce({
      name: 'Minsk',
      latitude: 53.9,
      longitude: 27.56,
    });
    fetchCurrentWeatherMock.mockResolvedValueOnce({ tempC: 12.5, code: 2 });

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.search('Minsk', 'metric');
    });

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBeNull();
    expect(result.current.data).toEqual({
      name: 'Minsk',
      latitude: 53.9,
      longitude: 27.56,
      weather: { tempC: 12.5, code: 2 },
      units: 'metric',
    });
  });
});

describe('useWeatherSearch: race conditions', () => {
  it('aborts previous request and ignores stale responses', async () => {
    let resolveFirst!: (val: { name: string; latitude: number; longitude: number }) => void;
    let firstSignal!: AbortSignal;

    searchCityMock
      .mockImplementationOnce((_, signal) => {
        firstSignal = signal!;
        return new Promise((resolve) => {
          resolveFirst = resolve;
        });
      })
      .mockResolvedValueOnce({
        name: 'London',
        latitude: 51.5,
        longitude: -0.12,
      });

    fetchCurrentWeatherMock.mockResolvedValue({ tempC: 18, code: 1 });

    const { result } = renderHook(() => useWeatherSearch());

    act(() => result.current.search('Paris', 'metric'));
    act(() => result.current.search('London', 'imperial'));

    expect(firstSignal.aborted).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      resolveFirst({ name: 'Paris', latitude: 48.85, longitude: 2.35 });
    });

    expect(result.current.data?.name).toBe('London');
    expect(result.current.data?.units).toBe('imperial');
  });
});
