import type { StateCreator } from 'zustand';
import type { CartSlice, Product, ShopStore } from '../types/shop';

export const createCartSlice: StateCreator<ShopStore, [], [], CartSlice> = (set) => ({
  items: [],

  addItem: (product: Product) =>
    set((state) => {
      const existingIndex = state.items.findIndex((item) => item.product.id === product.id);

      if (existingIndex === -1) {
        return { items: [...state.items, { product, quantity: 1 }] };
      }

      return {
        items: state.items.map((item, index) =>
          index === existingIndex ? { ...item, quantity: item.quantity + 1 } : item,
        ),
      };
    }),

  removeItem: (productId: number) =>
    set((state) => ({
      items: state.items.filter((item) => item.product.id !== productId),
    })),

  updateQuantity: (productId: number, quantity: number) =>
    set((state) => {
      if (quantity <= 0) {
        return {
          items: state.items.filter((item) => item.product.id !== productId),
        };
      }

      return {
        items: state.items.map((item) =>
          item.product.id === productId ? { ...item, quantity } : item,
        ),
      };
    }),

  clearCart: () => set({ items: [] }),
});
