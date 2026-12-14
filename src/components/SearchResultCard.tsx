import type { SearchResult } from '../hooks/useWeatherSearch';
import { describeWmoCode } from '../utils/weatherCode';

interface SearchResultCardProps {
  data: SearchResult | null;
  loading: boolean;
  error: string | null;
  isSaved?: boolean;
  onSave: (result: SearchResult) => void;
}

export function SearchResultCard({
  data,
  loading,
  error,
  isSaved = false,
  onSave,
}: SearchResultCardProps) {
  if (loading) {
    return <output>Searching weather...</output>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  if (!data) {
    return null;
  }

  const unitSymbol = data.units === 'imperial' ? '°F' : '°C';

  return (
    <section aria-label={`Search result for ${data.name}`}>
      <h3>{data.name}</h3>
      <p>
        {Math.round(data.weather.tempC)}
        {unitSymbol} — {describeWmoCode(data.weather.code)}
      </p>
      <button type="button" onClick={() => onSave(data)} disabled={isSaved}>
        {isSaved ? 'Saved' : 'Save'}
      </button>
    </section>
  );
}
