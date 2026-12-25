import { useEffect } from 'react';
import { ProductCard } from '../components/ProductCard';
import {
  selectProducts,
  selectProductsError,
  selectProductsStatus,
  useShopStore,
} from '../store/useShopStore';

export function ProductsPage() {
  const products = useShopStore(selectProducts);
  const status = useShopStore(selectProductsStatus);
  const error = useShopStore(selectProductsError);
  const fetchProducts = useShopStore((state) => state.fetchProducts);

  useEffect(() => {
    if (status === 'idle') {
      void fetchProducts();
    }
  }, [status, fetchProducts]);

  return (
    <section aria-labelledby="catalog-heading">
      <h1 id="catalog-heading">Products</h1>

      {status === 'loading' && <output className="status-box">Loading products...</output>}

      {status === 'error' && (
        <div className="status-box" role="alert">
          <p>Error: {error ?? 'Unable to load products'}</p>
          <button type="button" className="btn btn--primary" onClick={() => void fetchProducts()}>
            Retry
          </button>
        </div>
      )}

      {status === 'success' && products.length === 0 && (
        <div className="status-box">No products available.</div>
      )}

      {products.length > 0 && (
        <div className="products-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
