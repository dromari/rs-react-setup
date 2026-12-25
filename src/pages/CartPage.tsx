import { Link } from 'react-router';
import {
  selectCartItems,
  selectTotalCount,
  selectTotalPrice,
  useShopStore,
} from '../store/useShopStore';
import type { CartItem } from '../types/shop';

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemove: (productId: number) => void;
}

function CartItemRow({
  item: { product, quantity },
  onUpdateQuantity,
  onRemove,
}: CartItemRowProps) {
  return (
    <li className="cart-item">
      <div className="cart-item__info">
        <img src={product.image} alt={product.title} className="cart-item__image" />
        <div>
          <h2 className="cart-item__title">{product.title}</h2>
          <p className="cart-item__price">
            ${product.price.toFixed(2)} each • Subtotal: ${(product.price * quantity).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="cart-item__actions">
        <div className="qty-controls">
          <button
            type="button"
            className="btn btn--secondary btn--icon"
            onClick={() => onUpdateQuantity(product.id, quantity - 1)}
            aria-label={`Decrease quantity of ${product.title}`}
          >
            -
          </button>
          <span aria-label={`Quantity of ${product.title}`}>{quantity}</span>
          <button
            type="button"
            className="btn btn--secondary btn--icon"
            onClick={() => onUpdateQuantity(product.id, quantity + 1)}
            aria-label={`Increase quantity of ${product.title}`}
          >
            +
          </button>
        </div>

        <button
          type="button"
          className="btn btn--danger"
          onClick={() => onRemove(product.id)}
          aria-label={`Remove ${product.title}`}
        >
          Remove
        </button>
      </div>
    </li>
  );
}

export function CartPage() {
  const items = useShopStore(selectCartItems);
  const totalCount = useShopStore(selectTotalCount);
  const totalPrice = useShopStore(selectTotalPrice);
  const updateQuantity = useShopStore((state) => state.updateQuantity);
  const removeItem = useShopStore((state) => state.removeItem);
  const clearCart = useShopStore((state) => state.clearCart);

  if (items.length === 0) {
    return (
      <section className="status-box" aria-labelledby="cart-heading">
        <h1 id="cart-heading">Your Cart</h1>
        <p>Your cart is empty.</p>
        <Link to="/" className="btn btn--primary">
          Back to catalog
        </Link>
      </section>
    );
  }

  return (
    <section aria-labelledby="cart-heading">
      <h1 id="cart-heading">Your Cart</h1>
      <ul className="cart-list">
        {items.map((item) => (
          <CartItemRow
            key={item.product.id}
            item={item}
            onUpdateQuantity={updateQuantity}
            onRemove={removeItem}
          />
        ))}
      </ul>
      <div className="cart-footer">
        <div>
          <strong>Total items: {totalCount}</strong>
          <div>Total price: ${totalPrice.toFixed(2)}</div>
        </div>
        <button type="button" className="btn btn--secondary" onClick={clearCart}>
          Clear cart
        </button>
      </div>
    </section>
  );
}
