import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentWeather, searchCity } from './api/weather';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';

vi.mock('./api/weather', () => ({
  searchCity: vi.fn(),
  fetchCurrentWeather: vi.fn(),
}));

const searchCityMock = vi.mocked(searchCity);
const fetchWeatherMock = vi.mocked(fetchCurrentWeather);

beforeEach(() => {
  window.localStorage.clear();
  vi.clearAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App: search, save, and remove flow', () => {
  it('searches city, saves to list, disables Save button, and removes card', async () => {
    searchCityMock.mockResolvedValueOnce({
      name: 'Minsk',
      latitude: 53.9,
      longitude: 27.56,
    });
    fetchWeatherMock.mockResolvedValueOnce({ tempC: 14, code: 0 });

    render(<App />);

    fireEvent.change(screen.getByLabelText('City name'), {
      target: { value: 'Minsk' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    const saveBtn = await screen.findByRole('button', { name: 'Save' });
    expect(screen.getByText('14°C — Clear')).toBeInTheDocument();

    fireEvent.click(saveBtn);
    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();
    expect(screen.getByRole('heading', { name: 'Saved Locations' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(
      screen.getByText('No saved locations yet. Search for a city to add it.'),
    ).toBeInTheDocument();
  });

  it('displays error alert when city search fails', async () => {
    searchCityMock.mockRejectedValueOnce(new Error('City "Atlantis" not found'));
    render(<App />);

    fireEvent.change(screen.getByLabelText('City name'), {
      target: { value: 'Atlantis' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('City "Atlantis" not found');
  });
});

describe('App: refresh', () => {
  it('refreshes saved card weather with updated temperature', async () => {
    searchCityMock.mockResolvedValueOnce({
      name: 'Minsk',
      latitude: 53.9,
      longitude: 27.56,
    });
    fetchWeatherMock
      .mockResolvedValueOnce({ tempC: 14, code: 0 })
      .mockResolvedValueOnce({ tempC: 21, code: 1 });

    render(<App />);

    fireEvent.change(screen.getByLabelText('City name'), {
      target: { value: 'Minsk' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Save' }));

    fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(await screen.findByText('21°C — Cloudy')).toBeInTheDocument();
  });
});

describe('App: error boundary persistence', () => {
  it('recovers after crash and preserves saved locations from localStorage', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    searchCityMock.mockResolvedValueOnce({
      name: 'Minsk',
      latitude: 53.9,
      longitude: 27.56,
    });
    fetchWeatherMock.mockResolvedValueOnce({ tempC: 14, code: 0 });

    render(
      <ErrorBoundary>
        <App />
      </ErrorBoundary>,
    );

    fireEvent.change(screen.getByLabelText('City name'), {
      target: { value: 'Minsk' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Save' }));

    fireEvent.click(screen.getByRole('button', { name: 'Simulate error' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Simulated render crash');

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByRole('heading', { name: 'Minsk' })).toBeInTheDocument();
  });
});
