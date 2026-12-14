import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchCurrentWeather, searchCity } from '../api/weather';
import type { Units, WeatherData } from '../types';

interface SearchParams {
  cityName: string;
  units: Units;
}

export interface SearchResult {
  name: string;
  latitude: number;
  longitude: number;
  weather: WeatherData;
  units: Units;
}

interface UseWeatherSearchState {
  data: SearchResult | null;
  loading: boolean;
  error: string | null;
}

export interface UseWeatherSearchResult extends UseWeatherSearchState {
  search: (cityName: string, units: Units) => void;
}

async function fetchLocationWeather(
  cityName: string,
  units: Units,
  signal: AbortSignal,
): Promise<SearchResult> {
  const location = await searchCity(cityName, signal);
  const weather = await fetchCurrentWeather(location.latitude, location.longitude, units, signal);

  return {
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    weather,
    units,
  };
}

export function useWeatherSearch(): UseWeatherSearchResult {
  const [params, setParams] = useState<SearchParams | null>(null);
  const [state, setState] = useState<UseWeatherSearchState>({
    data: null,
    loading: false,
    error: null,
  });

  const staleGuardRef = useRef(0);

  const search = useCallback((cityName: string, units: Units) => {
    setState({ data: null, loading: true, error: null });
    setParams({ cityName, units });
  }, []);

  useEffect(() => {
    if (!params) {
      return;
    }

    const { cityName, units } = params;
    const controller = new AbortController();
    const runId = ++staleGuardRef.current;

    fetchLocationWeather(cityName, units, controller.signal)
      .then((result) => {
        if (runId === staleGuardRef.current) {
          setState({ data: result, loading: false, error: null });
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || runId !== staleGuardRef.current) {
          return;
        }
        const message = err instanceof Error ? err.message : 'Something went wrong';
        setState({ data: null, loading: false, error: message });
      });

    return () => {
      controller.abort();
    };
  }, [params]);

  return { ...state, search };
}
