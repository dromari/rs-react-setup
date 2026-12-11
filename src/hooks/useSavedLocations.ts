import { type Dispatch, useCallback, useEffect, useReducer, useRef } from 'react';
import { fetchCurrentWeather } from '../api/weather';
import { hydrateLocations } from '../state/hydrateLocations';
import { type SavedLocationAction, savedLocationsReducer } from '../state/savedLocationsReducer';
import type { SavedLocation, Units } from '../types';
import { useLocalStorage } from './useLocalStorage';
import type { SearchResult } from './useWeatherSearch';

const STORAGE_KEY = 'weather-dashboard-locations';
type ControllerMap = Map<string, AbortController>;

export interface UseSavedLocationsResult {
  locations: SavedLocation[];
  addLocation: (result: SearchResult) => void;
  removeLocation: (id: string) => void;
  refreshLocation: (id: string) => void;
}

export function buildLocationId(latitude: number, longitude: number, units: Units): string {
  return `${latitude.toFixed(4)}_${longitude.toFixed(4)}_${units}`;
}

function startLocationRefetch(
  item: SavedLocation,
  controllers: ControllerMap,
  dispatch: Dispatch<SavedLocationAction>,
): void {
  const controller = new AbortController();
  controllers.set(item.id, controller);

  fetchCurrentWeather(item.latitude, item.longitude, item.units, controller.signal)
    .then((weather) => {
      if (!controller.signal.aborted) {
        dispatch({
          type: 'REFETCH_SUCCESS',
          payload: {
            id: item.id,
            weather: { ...weather, fetchedAt: Date.now() },
          },
        });
      }
    })
    .catch((err: unknown) => {
      if (controller.signal.aborted) return;
      const error = err instanceof Error ? err.message : 'Failed to fetch weather';
      dispatch({ type: 'REFETCH_ERROR', payload: { id: item.id, error } });
    })
    .finally(() => {
      if (controllers.get(item.id) === controller) {
        controllers.delete(item.id);
      }
    });
}

function useRefetchController(
  locations: SavedLocation[],
  dispatch: Dispatch<SavedLocationAction>,
): void {
  const controllersRef = useRef<ControllerMap>(new Map());

  useEffect(() => {
    const controllers = controllersRef.current;
    const loadingIds = new Set(
      locations.filter((item) => item.status === 'loading').map((item) => item.id),
    );

    for (const [id, controller] of controllers.entries()) {
      if (!loadingIds.has(id)) {
        controller.abort();
        controllers.delete(id);
      }
    }

    for (const item of locations) {
      if (item.status === 'loading' && !controllers.has(item.id)) {
        startLocationRefetch(item, controllers, dispatch);
      }
    }
  }, [locations, dispatch]);

  useEffect(() => {
    const controllers = controllersRef.current;
    return () => {
      for (const controller of controllers.values()) {
        controller.abort();
      }
      controllers.clear();
    };
  }, []);
}

export function useSavedLocations(): UseSavedLocationsResult {
  const [stored, setStored] = useLocalStorage<unknown>(STORAGE_KEY, []);
  const [locations, dispatch] = useReducer(savedLocationsReducer, stored, hydrateLocations);

  useRefetchController(locations, dispatch);

  useEffect(() => {
    setStored(locations);
  }, [locations, setStored]);

  const addLocation = useCallback((result: SearchResult) => {
    dispatch({
      type: 'ADD',
      payload: {
        id: buildLocationId(result.latitude, result.longitude, result.units),
        name: result.name,
        latitude: result.latitude,
        longitude: result.longitude,
        units: result.units,
        status: 'success',
        weather: { ...result.weather, fetchedAt: Date.now() },
      },
    });
  }, []);

  const removeLocation = useCallback((id: string) => {
    dispatch({ type: 'REMOVE', payload: { id } });
  }, []);

  const refreshLocation = useCallback(
    (id: string) => {
      const target = locations.find((item) => item.id === id);
      if (!target || target.status === 'loading') return;
      dispatch({ type: 'REFETCH_START', payload: { id } });
    },
    [locations],
  );

  return { locations, addLocation, removeLocation, refreshLocation };
}
