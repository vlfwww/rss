import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="not-found-page">
      <p className="error-code">404</p>
      <h1>404 — Page not found</h1>
      <p>The route you opened does not exist in this catalog.</p>
      <Link className="primary-button" to="/characters">
        Back to Character Catalog
      </Link>
    </section>
  );
}
