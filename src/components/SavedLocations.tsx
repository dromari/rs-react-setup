import type { SavedLocation } from '../types';
import { WeatherCard } from './WeatherCard';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRefresh: (id: string) => void;
  onRemove: (id: string) => void;
}

export function SavedLocations({ locations, onRefresh, onRemove }: SavedLocationsProps) {
  if (locations.length === 0) {
    return <p>No saved locations yet. Search for a city to add it.</p>;
  }

  return (
    <section aria-label="Saved locations">
      <h2>Saved Locations</h2>
      <div>
        {locations.map((location) => (
          <WeatherCard
            key={location.id}
            location={location}
            onRefresh={onRefresh}
            onRemove={onRemove}
          />
        ))}
      </div>
    </section>
  );
}
