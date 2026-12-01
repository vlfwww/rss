import { render, screen } from '@testing-library/react';
import { AboutPage } from './AboutPage';

it('renders the about content', () => {
  render(<AboutPage />);

  expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
  expect(screen.getByText(/rs school react course/iu)).toBeInTheDocument();
});
