import { type SavedLocation } from '../types';

type SavedWeather = NonNullable<SavedLocation['weather']>;

export type SavedLocationAction =
  | { type: 'ADD'; payload: SavedLocation }
  | { type: 'REMOVE'; payload: { id: string } }
  | { type: 'REFETCH_START'; payload: { id: string } }
  | { type: 'REFETCH_SUCCESS'; payload: { id: string; weather: SavedWeather } }
  | { type: 'REFETCH_ERROR'; payload: { id: string; error: string } };

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationAction,
): SavedLocation[] {
  switch (action.type) {
    case 'ADD': {
      const exists = state.some((item) => item.id === action.payload.id);
      if (exists) {
        return state;
      }
      return [...state, action.payload];
    }

    case 'REMOVE': {
      return state.filter((item) => item.id !== action.payload.id);
    }

    case 'REFETCH_START': {
      return state.map((item) =>
        item.id === action.payload.id ? { ...item, status: 'loading', error: undefined } : item,
      );
    }

    case 'REFETCH_SUCCESS': {
      return state.map((item) =>
        item.id === action.payload.id
          ? {
              ...item,
              status: 'success',
              weather: action.payload.weather,
              error: undefined,
            }
          : item,
      );
    }

    case 'REFETCH_ERROR': {
      return state.map((item) =>
        item.id === action.payload.id
          ? { ...item, status: 'error', error: action.payload.error }
          : item,
      );
    }

    default:
      return state;
  }
}
