import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { ThemeToggle } from '../components/ThemeToggle';
import { THEME_STORAGE_KEY, ThemeProvider, useTheme } from './ThemeContext';

function OutsideConsumer() {
  useTheme();
  return null;
}

describe('ThemeContext & ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('defaults to light theme, toggles to dark, syncs dataset.theme, and persists', () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );

    const button = screen.getByRole('button', {
      name: /switch to dark theme/iu,
    });
    expect(document.documentElement.dataset.theme).toBe('light');

    fireEvent.click(button);

    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(screen.getByRole('button', { name: /switch to light theme/iu })).toBeInTheDocument();
  });

  it('reads initial dark theme from localStorage', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );

    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('throws when useTheme is called outside ThemeProvider', () => {
    expect(() => render(<OutsideConsumer />)).toThrow(
      'useTheme must be used within a ThemeProvider',
    );
  });
});
