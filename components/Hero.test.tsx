import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Hero } from './Hero';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

vi.mock('@/lib/useParallax', () => ({
  useParallax: () => 0,
}));

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => true,
}));

describe('Hero', () => {
  it('renders the DJ name and tagline from site content', () => {
    render(<Hero />);
    expect(screen.getByRole('heading', { name: 'SWEEP J' })).toBeInTheDocument();
    expect(screen.getByText('Electronic / Selector')).toBeInTheDocument();
  });

  it('renders the hero section with id="hero" for anchor navigation', () => {
    render(<Hero />);
    expect(document.getElementById('hero')).toBeInTheDocument();
  });

  it('renders a scroll cue indicator', () => {
    render(<Hero />);
    expect(screen.getByTestId('scroll-cue')).toBeInTheDocument();
  });

  it('renders a particle field behind the hero content', () => {
    render(<Hero />);
    expect(screen.getByTestId('particle-field')).toBeInTheDocument();
  });

  it('renders a comet sweep transition on top of the hero', async () => {
    vi.resetModules();
    vi.doMock('@/lib/usePrefersReducedMotion', () => ({
      usePrefersReducedMotion: () => false,
    }));
    const { Hero: HeroWithMotion } = await import('./Hero');
    render(<HeroWithMotion />);
    expect(screen.getByTestId('comet-sweep')).toBeInTheDocument();
  });
});
