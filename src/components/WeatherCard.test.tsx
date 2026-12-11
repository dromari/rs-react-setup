import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SavedLocation } from '../types';
import { WeatherCard } from './WeatherCard';

const baseLocation: SavedLocation = {
  id: 'minsk-1',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.56,
  units: 'metric',
  status: 'success',
  weather: {
    tempC: 14.6,
    code: 0,
    fetchedAt: new Date(2026, 11, 10, 15, 30).getTime(),
  },
};

describe('WeatherCard: success state', () => {
  it('renders weather data with rounded temperature and WMO description', () => {
    render(<WeatherCard location={baseLocation} onRefresh={vi.fn()} onRemove={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Minsk' })).toBeInTheDocument();
    expect(screen.getByText('15°C — Clear')).toBeInTheDocument();
    expect(screen.getByText(/Updated at/u)).toBeInTheDocument();
  });
});

describe('WeatherCard: loading and error states', () => {
  it('renders loading status and disables refresh button', () => {
    render(
      <WeatherCard
        location={{ ...baseLocation, status: 'loading' }}
        onRefresh={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getByText('Loading weather...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Remove' })).toBeEnabled();
  });

  it('renders error alert and fallback when weather is missing', () => {
    const { rerender } = render(
      <WeatherCard
        location={{ ...baseLocation, status: 'error', error: 'Network error' }}
        onRefresh={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Network error');

    rerender(
      <WeatherCard
        location={{ ...baseLocation, weather: undefined }}
        onRefresh={vi.fn()}
        onRemove={vi.fn()}
      />,
    );

    expect(screen.getByText('No weather data')).toBeInTheDocument();
  });
});

describe('WeatherCard: user interactions', () => {
  it('calls onRefresh and onRemove with location id', () => {
    const handleRefresh = vi.fn();
    const handleRemove = vi.fn();

    render(
      <WeatherCard location={baseLocation} onRefresh={handleRefresh} onRemove={handleRemove} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(handleRefresh).toHaveBeenCalledWith('minsk-1');
    expect(handleRemove).toHaveBeenCalledWith('minsk-1');
  });
});
