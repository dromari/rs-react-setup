import { Link } from 'react-router';
import { selectTotalCount, selectTotalPrice, useShopStore } from '../store/useShopStore';

export function CartSummary() {
  const totalCount = useShopStore(selectTotalCount);
  const totalPrice = useShopStore(selectTotalPrice);

  return (
    <Link to="/cart" className="cart-summary" aria-label="Cart summary">
      <span>Cart ({totalCount})</span>
      <span>•</span>
      <span>${totalPrice.toFixed(2)}</span>
    </Link>
  );
}
