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

  it('renders the section eyebrow numbering as a heading', () => {
    render(<About />);
    expect(screen.getByRole('heading', { name: '[ 01 ] About' })).toBeInTheDocument();
  });

  it('applies a hover-triggered underline class to each stat label', () => {
    render(<About />);
    const label = screen.getByText(siteContent.about.stats[0].label);
    expect(label.className).toContain('group-hover:border-ember');
  });

  it('renders a decorative glow blob behind the content', () => {
    render(<About />);
    expect(screen.getByTestId('about-blob')).toBeInTheDocument();
  });

  it('wraps the stats block in a bracket-frame panel', () => {
    render(<About />);
    expect(screen.getByTestId('bracket-frame')).toBeInTheDocument();
  });
});
