import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { CatalogPage } from './CatalogPage';

function catalogResponse(name = 'Rick', image = '') {
  return new Response(
    JSON.stringify({
      info: { pages: 3 },
      results: [
        {
          id: name === 'Rick' ? 42 : 43,
          name,
          status: 'Alive',
          species: 'Human',
          image,
          location: { name: 'Earth' },
        },
      ],
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } },
  );
}

function LocationProbe() {
  const location = useLocation();
  return (
    <p data-testid="location">
      {location.pathname}
      {location.search}
    </p>
  );
}

function expectFirstPageVisible() {
  expect(screen.getByRole('link', { name: /view rick/iu })).toBeInTheDocument();
  expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
  expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1');
}

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(catalogResponse())),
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

it('shows a loading indicator until a catalog image loads', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(catalogResponse('Rick', '/rick.png'))),
  );
  const { getByAltText } = render(
    <MemoryRouter initialEntries={['/characters?page=1']}>
      <CatalogPage />
    </MemoryRouter>,
  );

  const image = await screen.findByAltText('');
  expect(screen.getByRole('status', { name: 'Loading image for Rick' })).toBeInTheDocument();

  fireEvent.load(image);

  expect(screen.queryByRole('status', { name: 'Loading image for Rick' })).not.toBeInTheDocument();
  expect(getByAltText('')).toBeInTheDocument();
});

it('replaces a failed catalog image with a character placeholder', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(catalogResponse('Rick', '/rick.png'))),
  );
  render(
    <MemoryRouter initialEntries={['/characters?page=1']}>
      <CatalogPage />
    </MemoryRouter>,
  );

  const image = await screen.findByAltText('');
  fireEvent.error(image);

  expect(screen.queryByRole('status', { name: 'Loading image for Rick' })).not.toBeInTheDocument();
  expect(screen.queryByAltText('')).not.toBeInTheDocument();
  expect(screen.getByText('R', { selector: '.character-placeholder' })).toBeInTheDocument();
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

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'No characters found. Try a different search.',
  );
});

it('shows a friendly message and retries a failed initial request', async () => {
  const fetchMock = vi
    .fn()
    .mockRejectedValueOnce(new TypeError('NetworkError when attempting to fetch resource.'))
    .mockResolvedValueOnce(catalogResponse());
  vi.stubGlobal('fetch', fetchMock);
  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={['/characters?page=1']}>
      <CatalogPage />
    </MemoryRouter>,
  );

  const alert = await screen.findByRole('alert');
  expect(alert).toHaveTextContent('Check your connection and try again.');
  expect(alert).not.toHaveTextContent('NetworkError');

  await user.click(screen.getByRole('button', { name: 'Try again' }));

  expect(await screen.findByRole('link', { name: /view rick/iu })).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it('keeps the previous page and retries a failed page change', async () => {
  let rejectRetry: ((reason?: unknown) => void) | undefined;
  const retryResponse = new Promise<Response>((_, reject) => {
    rejectRetry = reject;
  });
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(catalogResponse())
    .mockRejectedValueOnce(new TypeError('NetworkError when attempting to fetch resource.'))
    .mockImplementationOnce(() => retryResponse)
    .mockResolvedValueOnce(catalogResponse('Morty'));
  vi.stubGlobal('fetch', fetchMock);
  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={['/characters?page=1']}>
      <CatalogPage />
      <LocationProbe />
    </MemoryRouter>,
  );

  await screen.findByRole('link', { name: /view rick/iu });
  await user.click(screen.getByRole('button', { name: 'Next' }));

  const alert = await screen.findByRole('alert');
  expect(alert).toHaveTextContent('Check your connection and try again.');
  expect(alert).not.toHaveTextContent('NetworkError');
  await waitFor(expectFirstPageVisible);

  await user.click(screen.getByRole('button', { name: 'Try again' }));

  expect(screen.getByText('Retrying page 2...')).toBeInTheDocument();
  expectFirstPageVisible();

  rejectRetry?.(new TypeError('NetworkError when attempting to fetch resource.'));
  const retryAlert = await screen.findByRole('alert');
  expect(retryAlert).toHaveTextContent('Check your connection and try again.');
  expectFirstPageVisible();
  expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('link', { name: /view morty/iu })).toBeInTheDocument();
  await waitFor(() => {
    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=2');
  });
  expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledTimes(4);
});
