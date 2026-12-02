import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { NotFoundPage } from './NotFoundPage';

it('renders a not-found message and a link back to the catalog', () => {
  render(
    <MemoryRouter>
      <NotFoundPage />
    </MemoryRouter>,
  );

  expect(screen.getByRole('heading', { name: /404 — page not found/iu })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Back to Character Catalog' })).toHaveAttribute(
    'href',
    '/characters',
  );
});
