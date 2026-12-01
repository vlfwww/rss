import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { CharacterDetail } from './CharacterDetail';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('renders the character data for the route id', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() =>
      Promise.resolve(
        new Response(JSON.stringify({ id: 42, name: 'Rick', status: 'Alive' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    ),
  );
  render(
    <MemoryRouter initialEntries={['/characters/42']}>
      <Routes>
        <Route path="/characters/:id" element={<CharacterDetail />} />
      </Routes>
    </MemoryRouter>,
  );

  const detail = screen.getByRole('region', { name: 'Character detail' });
  expect(await screen.findByText('Rick', { selector: 'p' })).toBeInTheDocument();
  expect(detail).toHaveTextContent('Alive');
});

it('shows a request error', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve(new Response('{}', { status: 500 }))),
  );
  render(
    <MemoryRouter initialEntries={['/characters/42']}>
      <Routes>
        <Route path="/characters/:id" element={<CharacterDetail />} />
      </Routes>
    </MemoryRouter>,
  );

  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load character details');
});
