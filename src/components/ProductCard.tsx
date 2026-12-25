import { selectItemQuantity, useShopStore } from '../store/useShopStore';
import type { Product } from '../types/shop';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const quantity = useShopStore(selectItemQuantity(product.id));
  const addItem = useShopStore((state) => state.addItem);

  return (
    <article className="product-card">
      <div className="product-card__image-wrap">
        <img src={product.image} alt={product.title} className="product-card__image" />
      </div>
      <p className="product-card__category">{product.category}</p>
      <h2 className="product-card__title">{product.title}</h2>
      <div className="product-card__footer">
        <span className="product-card__price">${product.price.toFixed(2)}</span>
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => addItem(product)}
          aria-label={`Add ${product.title} to cart`}
        >
          {quantity > 0 ? `Add to cart (${quantity})` : 'Add to cart'}
        </button>
      </div>
    </article>
  );
}
