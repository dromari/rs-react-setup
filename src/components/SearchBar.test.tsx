import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('submits trimmed city name and selected units, then clears input', () => {
    const handleSearch = vi.fn();
    render(<SearchBar onSearch={handleSearch} />);

    const input = screen.getByLabelText('City name');
    const select = screen.getByLabelText('Measurement units');
    const button = screen.getByRole('button', { name: 'Search' });

    fireEvent.change(input, { target: { value: '  London  ' } });
    fireEvent.change(select, { target: { value: 'imperial' } });
    fireEvent.click(button);

    expect(handleSearch).toHaveBeenCalledTimes(1);
    expect(handleSearch).toHaveBeenCalledWith({
      cityName: 'London',
      units: 'imperial',
    });
    expect(input).toHaveValue('');
  });

  it('does not submit when input is empty or whitespace', () => {
    const handleSearch = vi.fn();
    render(<SearchBar onSearch={handleSearch} />);

    const input = screen.getByLabelText('City name');
    const button = screen.getByRole('button', { name: 'Search' });

    expect(button).toBeDisabled();

    fireEvent.change(input, { target: { value: '   ' } });
    expect(button).toBeDisabled();

    fireEvent.submit(input.closest('form')!);
    expect(handleSearch).not.toHaveBeenCalled();
  });

  it('disables all controls when disabled prop is true', () => {
    render(<SearchBar onSearch={vi.fn()} disabled />);

    expect(screen.getByLabelText('City name')).toBeDisabled();
    expect(screen.getByLabelText('Measurement units')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Search' })).toBeDisabled();
  });
});
