import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../types';
import { SavedLocations } from './SavedLocations';

const mockLocations: SavedLocation[] = [
  {
    id: 'minsk-1',
    name: 'Minsk',
    latitude: 53.9,
    longitude: 27.56,
    units: 'metric',
    status: 'success',
    weather: { tempC: 10, code: 1, fetchedAt: 1700000000000 },
  },
  {
    id: 'london-2',
    name: 'London',
    latitude: 51.5,
    longitude: -0.12,
    units: 'imperial',
    status: 'success',
    weather: { tempC: 59, code: 0, fetchedAt: 1700000000000 },
  },
];

describe('SavedLocations: rendering', () => {
  it('renders empty message when locations list is empty', () => {
    render(<SavedLocations locations={[]} onRefresh={vi.fn()} onRemove={vi.fn()} />);

    expect(
      screen.getByText('No saved locations yet. Search for a city to add it.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Saved Locations' })).not.toBeInTheDocument();
  });

  it('renders a card for each saved location', () => {
    render(<SavedLocations locations={mockLocations} onRefresh={vi.fn()} onRemove={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Saved Locations' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Minsk' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
  });
});

describe('SavedLocations: callbacks', () => {
  it('forwards onRefresh and onRemove for the clicked card', () => {
    const handleRefresh = vi.fn();
    const handleRemove = vi.fn();

    render(
      <SavedLocations
        locations={mockLocations}
        onRefresh={handleRefresh}
        onRemove={handleRemove}
      />,
    );

    const refreshButtons = screen.getAllByRole('button', { name: 'Refresh' });
    const removeButtons = screen.getAllByRole('button', { name: 'Remove' });

    fireEvent.click(refreshButtons[0]);
    fireEvent.click(removeButtons[1]);

    expect(handleRefresh).toHaveBeenCalledWith('minsk-1');
    expect(handleRemove).toHaveBeenCalledWith('london-2');
  });
});
