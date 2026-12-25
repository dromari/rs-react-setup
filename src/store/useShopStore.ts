import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ShopStore } from '../types/shop';
import { createCartSlice } from './cartSlice';
import { createProductsSlice } from './productsSlice';

export const CART_STORAGE_KEY = 'mini-shop-cart';

type PersistedCartState = Pick<ShopStore, 'items'>;

export const useShopStore = create<ShopStore>()(
  persist<ShopStore, [], [], PersistedCartState>(
    (...args) => ({
      ...createProductsSlice(...args),
      ...createCartSlice(...args),
    }),
    {
      name: CART_STORAGE_KEY,
      partialize: (state): PersistedCartState => ({ items: state.items }),
    },
  ),
);

export const selectProducts = (state: ShopStore) => state.products;
export const selectProductsStatus = (state: ShopStore) => state.status;
export const selectProductsError = (state: ShopStore) => state.error;

export const selectCartItems = (state: ShopStore) => state.items;

export const selectTotalCount = (state: ShopStore): number =>
  state.items.reduce((sum, item) => sum + item.quantity, 0);

export const selectTotalPrice = (state: ShopStore): number =>
  state.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

export const selectItemQuantity =
  (productId: number) =>
  (state: ShopStore): number =>
    state.items.find((item) => item.product.id === productId)?.quantity ?? 0;
