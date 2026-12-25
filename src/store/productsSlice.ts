import type { StateCreator } from 'zustand';
import type { Product, ProductsSlice, ShopStore } from '../types/shop';

const PRODUCTS_API_URL = 'https://fakestoreapi.com/products';

function isProduct(value: unknown): value is Product {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'price' in value &&
    typeof value.price === 'number' &&
    'image' in value &&
    typeof value.image === 'string' &&
    'category' in value &&
    typeof value.category === 'string' &&
    'description' in value &&
    typeof value.description === 'string'
  );
}

function isProductArray(value: unknown): value is Product[] {
  return Array.isArray(value) && value.every((item) => isProduct(item));
}

export const createProductsSlice: StateCreator<ShopStore, [], [], ProductsSlice> = (set) => ({
  products: [],
  status: 'idle',
  error: null,

  fetchProducts: async () => {
    set({ status: 'loading', error: null });

    try {
      const response = await fetch(PRODUCTS_API_URL);

      if (!response.ok) {
        throw new Error(`Failed to fetch products: ${response.status}`);
      }

      const data: unknown = await response.json();

      if (!isProductArray(data)) {
        throw new Error('Invalid products response format');
      }

      set({ products: data, status: 'success', error: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error while fetching products';
      set({ status: 'error', error: message });
    }
  },
});
