import type {
  GeocodingResponse,
  LocationResult,
  Units,
  WeatherData,
  WeatherResponse,
} from '../types';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

export async function searchCity(cityName: string, signal?: AbortSignal): Promise<LocationResult> {
  const params = new URLSearchParams({
    name: cityName.trim(),
    count: '1',
  });

  const response = await fetch(`${GEOCODING_URL}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error('Failed to search city');
  }

  const data = (await response.json()) as GeocodingResponse;

  if (!data.results || data.results.length === 0) {
    throw new Error(`City "${cityName}" not found`);
  }

  const first = data.results[0];
  return {
    name: first.name,
    latitude: first.latitude,
    longitude: first.longitude,
  };
}

export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal?: AbortSignal,
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: units === 'imperial' ? 'fahrenheit' : 'celsius',
  });

  const response = await fetch(`${WEATHER_URL}?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error('Failed to fetch weather data');
  }

  const data = (await response.json()) as WeatherResponse;

  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
  };
}
