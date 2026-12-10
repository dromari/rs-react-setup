import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { SearchResult } from '../hooks/useWeatherSearch';
import { SearchResultCard } from './SearchResultCard';

const mockResult: SearchResult = {
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  units: 'imperial',
  weather: {
    tempC: 64.4,
    code: 61,
  },
};

describe('SearchResultCard: states', () => {
  it('renders nothing when idle without data', () => {
    const { container } = render(
      <SearchResultCard data={null} loading={false} error={null} onSave={vi.fn()} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('renders loading and error messages', () => {
    const { rerender } = render(
      <SearchResultCard data={null} loading error={null} onSave={vi.fn()} />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Searching weather...');

    rerender(
      <SearchResultCard
        data={null}
        loading={false}
        error='City "Atlantis" not found'
        onSave={vi.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('City "Atlantis" not found');
  });
});

describe('SearchResultCard: result and save action', () => {
  it('renders search result and calls onSave when clicked', () => {
    const handleSave = vi.fn();
    render(<SearchResultCard data={mockResult} loading={false} error={null} onSave={handleSave} />);

    expect(screen.getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByText('64°F — Rain')).toBeInTheDocument();

    const saveButton = screen.getByRole('button', { name: 'Save' });
    fireEvent.click(saveButton);

    expect(handleSave).toHaveBeenCalledWith(mockResult);
  });

  it('disables button and shows Saved when isSaved is true', () => {
    render(
      <SearchResultCard data={mockResult} loading={false} error={null} isSaved onSave={vi.fn()} />,
    );

    const button = screen.getByRole('button', { name: 'Saved' });
    expect(button).toBeDisabled();
  });
});
