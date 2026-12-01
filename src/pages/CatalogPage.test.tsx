import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { CatalogPage } from './CatalogPage';

function LocationProbe() {
  const location = useLocation();
  return (
    <p data-testid="location">
      {location.pathname}
      {location.search}
    </p>
  );
}

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            info: { pages: 3 },
            results: [
              {
                id: 42,
                name: 'Rick',
                status: 'Alive',
                species: 'Human',
                image: '',
                location: { name: 'Earth' },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    ),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('renders the catalog items', async () => {
  render(
    <MemoryRouter initialEntries={['/characters?page=1']}>
      <CatalogPage />
    </MemoryRouter>,
  );

  expect(await screen.findByRole('link', { name: /view rick/iu })).toBeInTheDocument();
});

it('opens character details when the image is clicked', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            info: { pages: 3 },
            results: [
              {
                id: 42,
                name: 'Rick',
                status: 'Alive',
                species: 'Human',
                image: '/rick.png',
                location: { name: 'Earth' },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    ),
  );
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={['/characters?page=2&search=rick']}>
      <CatalogPage />
      <LocationProbe />
    </MemoryRouter>,
  );

  await user.click(await screen.findByAltText(''));

  expect(screen.getByTestId('location')).toHaveTextContent('/characters/42?page=2&search=rick');
});

it('changes search and resets pagination', async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={['/characters?page=3&search=morty']}>
      <CatalogPage />
      <LocationProbe />
    </MemoryRouter>,
  );

  const search = await screen.findByRole('textbox', { name: /search characters/iu });
  await user.clear(search);
  await user.type(search, 'rick');

  expect(search).toHaveValue('rick');
  expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1&search=rick');
});

it('changes pagination through the URL', async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={['/characters?page=1']}>
      <CatalogPage />
      <LocationProbe />
    </MemoryRouter>,
  );

  await screen.findByRole('link', { name: /view rick/iu });
  await user.click(screen.getByRole('button', { name: 'Next' }));

  expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=2');
});

it('normalizes an invalid page parameter', async () => {
  render(
    <MemoryRouter initialEntries={['/characters?page=invalid']}>
      <CatalogPage />
      <LocationProbe />
    </MemoryRouter>,
  );

  await screen.findByRole('link', { name: /view rick/iu });
  expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1');
});

it('shows an API error alert', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response('{}', { status: 404, statusText: 'Not Found' }))),
  );
  render(
    <MemoryRouter initialEntries={['/characters?page=1']}>
      <CatalogPage />
    </MemoryRouter>,
  );

  expect(await screen.findByRole('alert')).toHaveTextContent('No characters found');
});
