import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

function ProblemChild({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Render crash');
  }
  return <p>Healthy content</p>;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorBoundary: normal and error rendering', () => {
  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <ProblemChild shouldThrow={false} />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Healthy content')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('catches render errors and displays fallback UI', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ProblemChild shouldThrow />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByText('Render crash')).toBeInTheDocument();
  });
});

describe('ErrorBoundary: recovery', () => {
  it('resets error state and calls onReset when Try again is clicked', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const handleReset = vi.fn();

    const { rerender } = render(
      <ErrorBoundary onReset={handleReset}>
        <ProblemChild shouldThrow />
      </ErrorBoundary>,
    );

    rerender(
      <ErrorBoundary onReset={handleReset}>
        <ProblemChild shouldThrow={false} />
      </ErrorBoundary>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(handleReset).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Healthy content')).toBeInTheDocument();
  });
});
