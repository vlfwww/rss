import { NavLink, Outlet } from 'react-router-dom';

export function Layout() {
  return (
    <>
      <header className="app-header">
        <NavLink className="brand" to="/characters" aria-label="Character Catalog home">
          <span className="brand-mark" aria-hidden="true">
            RC
          </span>
          <span>Character Catalog</span>
        </NavLink>
        <nav aria-label="Main navigation">
          <NavLink
            to="/characters"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Characters
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            About
          </NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
