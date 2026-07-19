import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ParticleField } from './ParticleField';

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => false,
}));

describe('ParticleField', () => {
  it('renders a decorative canvas element', () => {
    render(<ParticleField />);
    const canvas = screen.getByTestId('particle-field');
    expect(canvas.tagName).toBe('CANVAS');
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
  });
});
