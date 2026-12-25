import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Product } from '../types/shop';
import {
  CART_STORAGE_KEY,
  selectCartItems,
  selectItemQuantity,
  selectProducts,
  selectProductsError,
  selectProductsStatus,
  selectTotalCount,
  selectTotalPrice,
  useShopStore,
} from './useShopStore';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Backpack',
    price: 50,
    image: 'https://example.com',
    category: 'bags',
    description: 'Sturdy backpack',
  },
  {
    id: 2,
    title: 'T-Shirt',
    price: 25.5,
    image: 'https://example.com',
    category: 'clothing',
    description: 'Cotton shirt',
  },
];

function resetStoreState() {
  localStorage.clear();
  useShopStore.setState({
    products: [],
    status: 'idle',
    error: null,
    items: [],
  });
}

describe('useShopStore — cart actions and selectors', () => {
  beforeEach(resetStoreState);

  it('adds new items and increments quantity for existing items', () => {
    const { addItem } = useShopStore.getState();

    addItem(mockProducts[0]);
    expect(selectCartItems(useShopStore.getState())).toEqual([
      { product: mockProducts[0], quantity: 1 },
    ]);

    addItem(mockProducts[0]);
    addItem(mockProducts[1]);

    const state = useShopStore.getState();
    expect(selectTotalCount(state)).toBe(3);
    expect(selectTotalPrice(state)).toBe(125.5);
    expect(selectItemQuantity(1)(state)).toBe(2);
    expect(selectItemQuantity(999)(state)).toBe(0);
  });

  it('updates quantity and removes item when quantity <= 0', () => {
    const { addItem, updateQuantity } = useShopStore.getState();

    addItem(mockProducts[0]);
    updateQuantity(1, 4);
    expect(selectItemQuantity(1)(useShopStore.getState())).toBe(4);

    updateQuantity(1, 0);
    expect(selectCartItems(useShopStore.getState())).toEqual([]);
  });
});

describe('useShopStore — removal, clear, and persistence', () => {
  beforeEach(resetStoreState);
  afterEach(() => vi.restoreAllMocks());

  it('removes item by id and clears cart', () => {
    const { addItem, removeItem, clearCart } = useShopStore.getState();

    addItem(mockProducts[0]);
    addItem(mockProducts[1]);
    removeItem(1);
    expect(selectCartItems(useShopStore.getState())).toHaveLength(1);

    clearCart();
    expect(selectCartItems(useShopStore.getState())).toEqual([]);
    expect(selectTotalCount(useShopStore.getState())).toBe(0);
    expect(selectTotalPrice(useShopStore.getState())).toBe(0);
  });

  it('persists cart items to localStorage and rehydrates on store creation', async () => {
    useShopStore.getState().addItem(mockProducts[1]);

    const rawSaved = localStorage.getItem(CART_STORAGE_KEY);
    expect(rawSaved).not.toBeNull();
    expect(rawSaved).toContain('T-Shirt');
    expect(rawSaved).not.toContain('status');

    vi.resetModules();
    const { useShopStore: rehydratedStore } = await import('./useShopStore');
    expect(rehydratedStore.getState().items).toEqual([{ product: mockProducts[1], quantity: 1 }]);
  });
});

describe('useShopStore — fetchProducts', () => {
  beforeEach(resetStoreState);
  afterEach(() => vi.restoreAllMocks());

  it('fetches products successfully and updates status to success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(mockProducts), { status: 200 }),
    );

    await useShopStore.getState().fetchProducts();

    const state = useShopStore.getState();
    expect(selectProductsStatus(state)).toBe('success');
    expect(selectProducts(state)).toEqual(mockProducts);
    expect(selectProductsError(state)).toBeNull();
  });

  it('handles HTTP error, invalid payload, and network failures', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 500 }));
    await useShopStore.getState().fetchProducts();
    expect(selectProductsStatus(useShopStore.getState())).toBe('error');
    expect(selectProductsError(useShopStore.getState())).toContain('500');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ invalid: true }), { status: 200 }),
    );
    await useShopStore.getState().fetchProducts();
    expect(useShopStore.getState().error).toBe('Invalid products response format');

    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network offline'));
    await useShopStore.getState().fetchProducts();
    expect(useShopStore.getState().error).toBe('Network offline');
  });
});
