import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentWeather, searchCity } from './weather';

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe('searchCity', () => {
  it('returns the coordinates and name of the found city', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          results: [{ id: 1, name: 'Minsk', latitude: 53.9, longitude: 27.56 }],
        }),
    });

    const result = await searchCity('Minsk');
    expect(result).toEqual({ name: 'Minsk', latitude: 53.9, longitude: 27.56 });
  });

  it('throws an error if the city is not found', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ results: [] }),
    });

    await expect(searchCity('UnknownCity')).rejects.toThrow('City "UnknownCity" not found');
  });

  it('throws an error when the server fails', async () => {
    fetchMock.mockResolvedValue({ ok: false });

    await expect(searchCity('Minsk')).rejects.toThrow('Failed to search city');
  });
});

describe('fetchCurrentWeather', () => {
  it("returns the weather and passes 'fahrenheit' for imperial units", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          current: {
            time: '2026-12-08T12:00',
            interval: 900,
            temperature_2m: 68,
            weather_code: 1,
          },
        }),
    });

    const result = await fetchCurrentWeather(53.9, 27.56, 'imperial');

    expect(result).toEqual({ tempC: 68, code: 1 });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('temperature_unit=fahrenheit'),
      expect.any(Object),
    );
  });

  it('throws an error when the server fails', async () => {
    fetchMock.mockResolvedValue({ ok: false });

    await expect(fetchCurrentWeather(53.9, 27.56, 'metric')).rejects.toThrow(
      'Failed to fetch weather data',
    );
  });
});
