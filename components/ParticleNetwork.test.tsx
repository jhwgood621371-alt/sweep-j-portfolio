import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ParticleNetwork } from './ParticleNetwork';

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => false,
}));

describe('ParticleNetwork', () => {
  it('renders a decorative canvas element', () => {
    render(<ParticleNetwork />);
    const canvas = screen.getByTestId('particle-network');
    expect(canvas.tagName).toBe('CANVAS');
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
    expect(canvas.className).toContain('h-full');
    expect(canvas.className).toContain('w-full');
  });
});
