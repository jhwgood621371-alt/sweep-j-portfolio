import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { About } from './About';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('About', () => {
  it('renders the bio text', () => {
    render(<About />);
    expect(screen.getByText(siteContent.about.bio)).toBeInTheDocument();
  });

  it('renders every stat label and value', () => {
    render(<About />);
    for (const stat of siteContent.about.stats) {
      expect(screen.getByText(stat.label)).toBeInTheDocument();
      expect(screen.getByText(stat.value)).toBeInTheDocument();
    }
  });

  it('renders the section with id="about" for anchor navigation', () => {
    render(<About />);
    expect(document.getElementById('about')).toBeInTheDocument();
  });

  it('renders the About label as a heading', () => {
    render(<About />);
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });

  it('renders the particle network background', () => {
    render(<About />);
    expect(screen.getByTestId('particle-network')).toBeInTheDocument();
  });
});
