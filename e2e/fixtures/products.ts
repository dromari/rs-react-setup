import type { Page } from '@playwright/test';
import type { Product } from '../../src/types/shop';

export const e2eProducts: Product[] = [
  {
    id: 1,
    title: 'Classic Leather Bag',
    price: 80,
    image: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    category: 'bags',
    description: 'Handcrafted everyday leather bag',
  },
  {
    id: 2,
    title: 'Minimalist Watch',
    price: 120.5,
    image: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    category: 'accessories',
    description: 'Slim stainless steel watch',
  },
];

export async function stubProductsApi(page: Page, products: Product[] = e2eProducts) {
  await page.route('**/products*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(products),
    });
  });
}
