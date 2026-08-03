import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ParticleNetwork } from './ParticleNetwork';

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => true,
}));

describe('ParticleNetwork with reduced motion', () => {
  it('renders the canvas without throwing when motion is reduced', () => {
    render(<ParticleNetwork />);
    expect(screen.getByTestId('particle-network')).toBeInTheDocument();
  });
});
