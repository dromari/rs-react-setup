import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from './routing/AppRoutes';

function renderAt(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('AppRoutes navigation', () => {
  it('redirects root path to characters page', async () => {
    renderAt('/');
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
  });

  it('renders About page with author and RS School links', () => {
    renderAt('/about');
    expect(screen.getByRole('heading', { name: /about/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /react course/iu })).toBeInTheDocument();
  });

  it('renders 404 page on unknown route with link back', () => {
    renderAt('/does-not-exist');
    expect(screen.getByRole('heading', { name: /404/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to characters/iu })).toHaveAttribute(
      'href',
      '/characters?page=1',
    );
  });
});
