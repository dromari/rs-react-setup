import { expect, test } from '@playwright/test';
import { stubProductsApi } from './fixtures/products';

test.beforeEach(async ({ page }) => {
  await stubProductsApi(page);
  await page.goto('/');
});

test('adds items to cart and persists summary across route navigation', async ({ page }) => {
  await page.getByRole('button', { name: /add classic leather bag to cart/iu }).click();
  await expect(page.getByRole('link', { name: /cart \(1\).*\$80\.00/iu })).toBeVisible();

  await page.getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(page.getByRole('heading', { name: /your cart/iu })).toBeVisible();
  await expect(page.getByText('Classic Leather Bag')).toBeVisible();
  await expect(page.getByRole('link', { name: /cart \(1\).*\$80\.00/iu })).toBeVisible();
});

test('changes item quantity, updates totals, and removes item', async ({ page }) => {
  await page.getByRole('button', { name: /add minimalist watch to cart/iu }).click();
  await page.getByRole('link', { name: 'Cart', exact: true }).click();

  await page.getByRole('button', { name: /increase quantity of minimalist watch/iu }).click();
  await expect(page.getByText(/total items: 2/iu)).toBeVisible();
  await expect(page.getByText(/total price: \$241\.00/iu)).toBeVisible();

  await page.getByRole('button', { name: /decrease quantity of minimalist watch/iu }).click();
  await expect(page.getByText(/total items: 1/iu)).toBeVisible();

  await page.getByRole('button', { name: /remove minimalist watch/iu }).click();
  await expect(page.getByText(/your cart is empty/iu)).toBeVisible();
});

test('persists cart items and totals across full page reload', async ({ page }) => {
  await page.getByRole('button', { name: /add classic leather bag to cart/iu }).click();
  await page.getByRole('button', { name: /add minimalist watch to cart/iu }).click();
  await expect(page.getByRole('link', { name: /cart \(2\).*\$200\.50/iu })).toBeVisible();

  await page.reload();

  await expect(page.getByRole('link', { name: /cart \(2\).*\$200\.50/iu })).toBeVisible();
  await page.getByRole('link', { name: 'Cart', exact: true }).click();
  await expect(page.getByText('Classic Leather Bag')).toBeVisible();
  await expect(page.getByText('Minimalist Watch')).toBeVisible();
});
