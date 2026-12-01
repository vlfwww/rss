import { NavLink, Outlet } from 'react-router-dom';

export function Layout() {
  return (
    <>
      <header>
        <nav aria-label="Main navigation">
          <NavLink to="/characters">Characters</NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
