import { expect, test, type Page, type Route } from '@playwright/test';

const mockCharacters = [
  {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'Earth (C-137)', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    image: 'https://rickandmortyapi.com',
    episode: ['https://rickandmortyapi.com'],
    url: '',
    created: '2017-11-04T18:48:46.250Z',
  },
  {
    id: 2,
    name: 'Morty Smith',
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'Male',
    origin: { name: 'unknown', url: '' },
    location: { name: 'Citadel of Ricks', url: '' },
    image: 'https://rickandmortyapi.com',
    episode: ['https://rickandmortyapi.com'],
    url: '',
    created: '2017-11-04T18:50:21.651Z',
  },
];

async function handleApiRoute(route: Route) {
  const url = new URL(route.request().url());
  const maybeId = url.pathname.split('/').filter(Boolean).at(-1);

  if (maybeId && maybeId !== 'character') {
    const found = mockCharacters.find((item) => item.id === Number(maybeId));
    await route.fulfill({
      status: found ? 200 : 404,
      contentType: 'application/json',
      body: JSON.stringify(found ?? { error: 'Character not found' }),
    });
    return;
  }

  const pageNum = Number(url.searchParams.get('page') ?? '1');
  const name = (url.searchParams.get('name') ?? '').toLowerCase();
  const filtered = name
    ? mockCharacters.filter((c) => c.name.toLowerCase().includes(name))
    : mockCharacters;

  if (filtered.length === 0) {
    await route.fulfill({
      status: 404,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'There is nothing here' }),
    });
    return;
  }

  const results = pageNum === 2 ? [filtered[1] ?? filtered[0]] : [filtered[0]];
  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      info: {
        count: filtered.length,
        pages: name ? 1 : 2,
        next: null,
        prev: null,
      },
      results,
    }),
  });
}

async function mockCharacterApi(page: Page) {
  await page.route('**/api/character**', handleApiRoute);
}

test.beforeEach(async ({ page }) => {
  await mockCharacterApi(page);
});

test('redirects root to /characters?page=1 and paginates pages', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByRole('link', { name: /rick sanchez/iu })).toBeVisible();

  const prevButton = page.getByRole('button', { name: /prev/iu });
  const nextButton = page.getByRole('button', { name: /next/iu });
  await expect(prevButton).toBeDisabled();

  await nextButton.click();
  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(page.getByRole('link', { name: /morty smith/iu })).toBeVisible();
});

test('updates search query in URL, resets page to 1, and handles empty state', async ({ page }) => {
  await page.goto('/characters?page=2');
  await expect(page.getByRole('link', { name: /morty smith/iu })).toBeVisible();

  const searchInput = page.getByRole('searchbox', {
    name: /search characters/iu,
  });
  await searchInput.fill('rick');
  await expect(page).toHaveURL(/\/characters\?page=1&search=rick$/u);
  await expect(page.getByRole('link', { name: /rick sanchez/iu })).toBeVisible();

  await searchInput.fill('unknown-character');
  await expect(page.getByText(/no characters found/iu)).toBeVisible();
});

test('opens detail panel beside list, survives reload, and preserves params on close', async ({
  page,
}) => {
  await page.goto('/characters?page=2');
  await page.getByRole('link', { name: /morty smith/iu }).click();

  await expect(page).toHaveURL(/\/characters\/2\?page=2$/u);
  const detailPanel = page.getByRole('complementary', {
    name: /character details/iu,
  });
  await expect(detailPanel.getByRole('heading', { name: 'Morty Smith' })).toBeVisible();

  await page.reload();
  await expect(detailPanel.getByRole('heading', { name: 'Morty Smith' })).toBeVisible();

  await detailPanel.getByRole('link', { name: /close/iu }).click();
  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(detailPanel).toBeHidden();
});

test('navigates to About and handles 404 routes', async ({ page }) => {
  await page.goto('/characters?page=1');
  await page.getByRole('link', { name: /^about$/iu }).click();
  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.getByRole('heading', { name: /about/iu })).toBeVisible();

  await page.goto('/non-existent-route');
  await expect(page.getByRole('heading', { name: /404/iu })).toBeVisible();
  await page.getByRole('link', { name: /back to characters/iu }).click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
});
