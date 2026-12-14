import './App.css';
import { ErrorTrigger } from './components/ErrorTrigger';
import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { SearchResultCard } from './components/SearchResultCard';
import { buildLocationId, useSavedLocations } from './hooks/useSavedLocations';
import { useWeatherSearch } from './hooks/useWeatherSearch';

export function App() {
  const { data, loading, error, search } = useWeatherSearch();
  const { locations, addLocation, removeLocation, refreshLocation } = useSavedLocations();

  const isSaved = data
    ? locations.some(
        (item) => item.id === buildLocationId(data.latitude, data.longitude, data.units),
      )
    : false;

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <SearchBar onSearch={({ cityName, units }) => search(cityName, units)} disabled={loading} />

      <SearchResultCard
        data={data}
        loading={loading}
        error={error}
        isSaved={isSaved}
        onSave={addLocation}
      />

      <SavedLocations locations={locations} onRefresh={refreshLocation} onRemove={removeLocation} />

      <ErrorTrigger />
    </main>
  );
}
