import { render, screen } from '@testing-library/react';
import { AboutPage } from './AboutPage';

it('renders the about content', () => {
  render(<AboutPage />);

  expect(screen.getByRole('heading', { name: 'Character Catalog' })).toBeInTheDocument();
  expect(screen.getAllByText(/rs school react course/iu)).not.toHaveLength(0);
});
