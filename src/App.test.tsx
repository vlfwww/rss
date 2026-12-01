import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { App } from './App';

function LocationProbe() {
  const location = useLocation();
  return (
    <p data-testid="location">
      {location.pathname}
      {location.search}
    </p>
  );
}

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL | Request) => {
        const url = String(input);
        if (url.includes('/character/42')) {
          return Promise.resolve(
            new Response(
              JSON.stringify({
                id: 42,
                name: 'Rick',
                status: 'Alive',
                species: 'Human',
                image: '',
                location: { name: 'Earth' },
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } },
            ),
          );
        }

        return Promise.resolve(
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
        );
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the catalog route', async () => {
    render(
      <MemoryRouter initialEntries={['/characters?page=1']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /view rick/iu })).toBeInTheDocument();
  });

  it('renders a character detail route', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/characters/42?page=2&search=rick']}>
        <App />
        <LocationProbe />
      </MemoryRouter>,
    );

    expect(screen.getByRole('region', { name: /character detail/iu })).toBeInTheDocument();
    expect(
      await within(screen.getByRole('region', { name: /character detail/iu })).findByText('Rick'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Close details' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=2&search=rick');
  });

  it('changes search and resets pagination', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/characters?page=3&search=morty']}>
        <App />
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
        <App />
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
        <App />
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
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('No characters found');
  });

  it('renders the 404 route for unknown URLs', () => {
    render(
      <MemoryRouter initialEntries={['/unknown']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /404 — page not found/iu })).toBeInTheDocument();
  });
});
