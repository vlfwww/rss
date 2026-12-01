import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './Layout';

it('renders navigation and the matched child route', () => {
  render(
    <MemoryRouter initialEntries={['/characters']}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/characters" element={<h1>Catalog route</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

  expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Characters' })).toHaveAttribute('href', '/characters');
  expect(screen.getByRole('heading', { name: 'Catalog route' })).toBeInTheDocument();
});
