export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: { tempC: number; code: number; fetchedAt: number };
  status: Status;
  error?: string;
}

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
  error?: boolean;
  reason?: string;
}

export interface CurrentWeather {
  time: string;
  interval: number;
  temperature_2m: number;
  weather_code: number;
}

export interface WeatherResponse {
  latitude: number;
  longitude: number;
  current: CurrentWeather;
}

export interface LocationResult {
  name: string;
  latitude: number;
  longitude: number;
}

export interface WeatherData {
  tempC: number;
  code: number;
}
