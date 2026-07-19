import { describe, it, expect, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useSupportsHover } from './useSupportsHover';

function TestComponent() {
  const supportsHover = useSupportsHover();
  return <div data-testid="target" data-supports-hover={supportsHover} />;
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

describe('useSupportsHover', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('returns true when the device supports hover', () => {
    window.matchMedia = mockMatchMedia(true);
    render(<TestComponent />);
    expect(screen.getByTestId('target')).toHaveAttribute('data-supports-hover', 'true');
  });

  it('returns false when the device does not support hover', () => {
    window.matchMedia = mockMatchMedia(false);
    render(<TestComponent />);
    expect(screen.getByTestId('target')).toHaveAttribute('data-supports-hover', 'false');
  });
});
