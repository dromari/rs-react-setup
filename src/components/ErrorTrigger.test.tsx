import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';
import { ErrorTrigger } from './ErrorTrigger';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorTrigger', () => {
  it('renders description and throws simulated error on button click', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ErrorTrigger />
      </ErrorBoundary>,
    );

    expect(
      screen.getByText('Use this control to test how the application handles render errors.'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Simulate error' }));

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Simulated render crash')).toBeInTheDocument();
  });
});
