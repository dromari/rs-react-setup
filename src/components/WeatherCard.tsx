import type { SavedLocation } from '../types';
import { describeWmoCode } from '../utils/weatherCode';

interface WeatherCardProps {
  location: SavedLocation;
  onRefresh: (id: string) => void;
  onRemove: (id: string) => void;
}

function WeatherCardBody({ location }: { location: SavedLocation }) {
  const { status, error, weather, units } = location;

  if (status === 'loading') {
    return <output>Loading weather...</output>;
  }

  if (status === 'error') {
    return <p role="alert">{error ?? 'Failed to load weather'}</p>;
  }

  if (!weather) {
    return <p>No weather data</p>;
  }

  const unitSymbol = units === 'imperial' ? '°F' : '°C';
  const updatedTime = new Date(weather.fetchedAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div>
      <p>
        {Math.round(weather.tempC)}
        {unitSymbol} — {describeWmoCode(weather.code)}
      </p>
      <small>Updated at {updatedTime}</small>
    </div>
  );
}

export function WeatherCard({ location, onRefresh, onRemove }: WeatherCardProps) {
  const isLoading = location.status === 'loading';

  return (
    <article aria-label={`Weather in ${location.name}`}>
      <header>
        <h3>{location.name}</h3>
        <div>
          <button type="button" onClick={() => onRefresh(location.id)} disabled={isLoading}>
            Refresh
          </button>
          <button type="button" onClick={() => onRemove(location.id)}>
            Remove
          </button>
        </div>
      </header>

      <WeatherCardBody location={location} />
    </article>
  );
}
