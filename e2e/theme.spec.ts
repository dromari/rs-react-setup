import { expect, test } from '@playwright/test';
import { stubProductsApi } from './fixtures/products';

test.beforeEach(async ({ page }) => {
  await stubProductsApi(page);
  await page.goto('/');
});

test('toggles light and dark theme and persists across page reload', async ({ page }) => {
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: /switch to dark theme/iu }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: /switch to light theme/iu })).toBeVisible();

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: /switch to light theme/iu })).toBeVisible();
});
