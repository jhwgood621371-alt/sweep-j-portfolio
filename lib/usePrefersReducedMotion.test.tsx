import { describe, it, expect, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

function TestComponent() {
  const prefersReducedMotion = usePrefersReducedMotion();
  return <div data-testid="target" data-reduced={prefersReducedMotion} />;
}

function mockMatchMedia(matches: boolean) {
  return ((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

describe('usePrefersReducedMotion', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('returns false when the user has no reduced-motion preference', () => {
    window.matchMedia = mockMatchMedia(false);
    render(<TestComponent />);
    expect(screen.getByTestId('target')).toHaveAttribute('data-reduced', 'false');
  });

  it('returns true when the user prefers reduced motion', () => {
    window.matchMedia = mockMatchMedia(true);
    render(<TestComponent />);
    expect(screen.getByTestId('target')).toHaveAttribute('data-reduced', 'true');
  });
});
