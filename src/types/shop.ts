export interface Product {
  id: number;
  title: string;
  price: number;
  image: string;
  category: string;
  description: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type FetchStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ProductsSlice {
  products: Product[];
  status: FetchStatus;
  error: string | null;
  fetchProducts: () => Promise<void>;
}

export interface CartSlice {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
}

export type ShopStore = ProductsSlice & CartSlice;
