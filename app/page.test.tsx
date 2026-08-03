import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import Home from './page';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('Home page', () => {
  beforeEach(() => {
    sessionStorage.setItem('introPlayed', '1');
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('renders the intro sequence overlay on a first-ever visit', () => {
    sessionStorage.removeItem('introPlayed');
    render(<Home />);
    expect(screen.getByTestId('intro-sequence')).toBeInTheDocument();
  });

  it('renders all six sections in the expected scroll order', () => {
    render(<Home />);
    const ids = Array.from(document.querySelectorAll('section')).map((el) => el.id);
    expect(ids).toEqual(['hero', 'about', 'music', 'gallery', 'tour', 'contact']);
  });

  it('renders the fixed top navigation with the wordmark and section links', () => {
    render(<Home />);
    expect(screen.getByRole('button', { name: 'SWEEP J' })).toBeInTheDocument();
    const desktopNav = screen.getByRole('navigation', { name: 'Primary' });
    expect(within(desktopNav).getByRole('button', { name: 'ABOUT' })).toBeInTheDocument();
  });
});
