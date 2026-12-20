import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { RICK_AND_MORTY_API_BASE_URL } from '../api/rickAndMorty';
import { server } from '../mocks/server';
import { AppRoutes } from '../routing/AppRoutes';

function renderCatalog(initialEntry = '/characters?page=1') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('CharactersPage list, pagination & search', () => {
  it('loads characters and paginates between pages', async () => {
    const user = userEvent.setup();
    renderCatalog('/characters?page=abc');

    expect(screen.getByRole('status')).toHaveTextContent(/loading/iu);
    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /next/iu }));
    expect(await screen.findByText('Morty Smith')).toBeInTheDocument();
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
  });

  it('resets page to 1 on search and shows empty state when no matches', async () => {
    const user = userEvent.setup();
    renderCatalog('/characters?page=2');
    await screen.findByText('Morty Smith');

    const input = screen.getByRole('searchbox', {
      name: /search characters/iu,
    });
    await user.type(input, 'unknown-xyz');

    expect(await screen.findByText(/no characters found/iu)).toBeInTheDocument();
  });

  it('displays error alert when API fails', async () => {
    server.use(
      http.get(`${RICK_AND_MORTY_API_BASE_URL}/character`, () =>
        HttpResponse.json({ error: 'Server error' }, { status: 500 }),
      ),
    );

    renderCatalog('/characters?page=1');
    expect(await screen.findByRole('alert')).toHaveTextContent(/500/iu);
  });
});

describe('CharacterDetailPage master-detail panel', () => {
  it('opens character details beside list and closes preserving page', async () => {
    const user = userEvent.setup();
    renderCatalog('/characters?page=2');

    const cardLink = await screen.findByRole('link', { name: /morty smith/iu });
    await user.click(cardLink);

    const detailAside = await screen.findByRole('complementary', {
      name: /character details/iu,
    });
    expect(detailAside).toHaveTextContent('Morty Smith');

    await user.click(screen.getByRole('link', { name: /close/iu }));
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
  });

  it('shows error for invalid character ID', async () => {
    renderCatalog('/characters/abc?page=1');
    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid character id/iu);
  });

  it('shows error for unknown character ID', async () => {
    renderCatalog('/characters/999?page=1');
    expect(await screen.findByRole('alert')).toHaveTextContent(/404/iu);
  });
});
