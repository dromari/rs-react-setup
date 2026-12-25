import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { useShopStore } from './store/useShopStore';
import type { Product } from './types/shop';

const sampleProducts: Product[] = [
  {
    id: 1,
    title: 'Mechanical Keyboard',
    price: 120,
    image: 'https://example.com',
    category: 'electronics',
    description: 'Tactile switches',
  },
  {
    id: 2,
    title: 'Wireless Mouse',
    price: 45,
    image: 'https://example.com',
    category: 'electronics',
    description: 'Ergonomic mouse',
  },
];

function setupAppTest() {
  localStorage.clear();
  window.history.pushState({}, '', '/');
  useShopStore.setState({
    products: [],
    status: 'idle',
    error: null,
    items: [],
  });
}

describe('App catalog and cart navigation flow', () => {
  beforeEach(setupAppTest);
  afterEach(() => vi.restoreAllMocks());

  it('loads products, adds to cart, and persists summary across navigation', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(sampleProducts), { status: 200 }),
    );

    render(<App />);
    expect(screen.getByRole('status')).toHaveTextContent(/loading products/iu);

    const addBtn = await screen.findByRole('button', {
      name: /add mechanical keyboard to cart/iu,
    });
    fireEvent.click(addBtn);
    expect(screen.getByRole('link', { name: /cart \(1\).*\$120\.00/iu })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /^cart$/iu }));
    expect(await screen.findByRole('heading', { name: /your cart/iu })).toBeInTheDocument();
    expect(screen.getByText('Mechanical Keyboard')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /cart \(1\).*\$120\.00/iu })).toBeInTheDocument();
  });
});

describe('App cart quantity controls and error retry', () => {
  beforeEach(setupAppTest);
  afterEach(() => vi.restoreAllMocks());

  it('updates quantities and removes items on CartPage', () => {
    useShopStore.setState({
      items: [{ product: sampleProducts[0], quantity: 1 }],
    });
    window.history.pushState({}, '', '/cart');

    render(<App />);

    fireEvent.click(
      screen.getByRole('button', {
        name: /increase quantity of mechanical keyboard/iu,
      }),
    );
    expect(screen.getByText(/total items: 2/iu)).toBeInTheDocument();
    expect(screen.getByText(/total price: \$240\.00/iu)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: /decrease quantity of mechanical keyboard/iu,
      }),
    );
    expect(screen.getByText(/total items: 1/iu)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /remove mechanical keyboard/iu }));
    expect(screen.getByText(/your cart is empty/iu)).toBeInTheDocument();
  });

  it('renders error alert and retries fetching products on Retry click', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(sampleProducts), { status: 200 }));

    render(<App />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/503/u);

    fireEvent.click(screen.getByRole('button', { name: /retry/iu }));
    await waitFor(() => expect(screen.getByText('Wireless Mouse')).toBeInTheDocument());
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
