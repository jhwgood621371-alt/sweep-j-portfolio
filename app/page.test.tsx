import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import Home from './page';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

vi.mock('@/lib/useParallax', () => ({
  useParallax: () => 0,
}));

vi.mock('@/lib/useActiveSection', () => ({
  useActiveSection: () => 'hero',
}));

describe('Home page', () => {
  beforeEach(() => {
    sessionStorage.setItem('introPlayed', '1');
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

  it('renders the side navigation alongside the sections', () => {
    render(<Home />);
    expect(document.querySelector('nav[aria-label="Section navigation"]')).toBeInTheDocument();
  });

  it('renders a fixed grain overlay above the page content', () => {
    render(<Home />);
    expect(screen.getByTestId('grain-overlay')).toBeInTheDocument();
  });

  it('renders three crystal dividers between About, Music, Gallery and Tour', () => {
    render(<Home />);
    expect(screen.getAllByTestId('crystal-divider')).toHaveLength(3);
  });

  it('renders the slogan slab between Hero and About', () => {
    render(<Home />);
    expect(screen.getByText(siteContent.slogan.lineOne)).toBeInTheDocument();
  });
});
