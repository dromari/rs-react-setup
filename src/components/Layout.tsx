import { Link, NavLink, Outlet } from 'react-router';
import { CartSummary } from './CartSummary';
import { ThemeToggle } from './ThemeToggle';

export function Layout() {
  return (
    <>
      <header className="header">
        <div className="container header__inner">
          <Link to="/" className="brand">
            Mini-Shop
          </Link>

          <nav className="nav" aria-label="Main navigation">
            <NavLink to="/" end className="nav__link">
              Catalog
            </NavLink>
            <NavLink to="/cart" className="nav__link">
              Cart
            </NavLink>
          </nav>

          <div className="header__controls">
            <CartSummary />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container main">
        <Outlet />
      </main>
    </>
  );
}
