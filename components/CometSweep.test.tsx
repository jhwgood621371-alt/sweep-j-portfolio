import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CometSweep } from './CometSweep';

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => false,
}));

describe('CometSweep', () => {
  it('renders a decorative canvas element', () => {
    render(<CometSweep />);
    const canvas = screen.getByTestId('comet-sweep');
    expect(canvas.tagName).toBe('CANVAS');
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
  });
});
