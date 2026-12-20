import { NavLink, Outlet } from 'react-router';

export default function AppLayout() {
  return (
    <div>
      <header>
        <nav>
          <NavLink to="/characters?page=1">Characters</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
