import { describe, it, expect } from 'vitest';
import { computeParallaxOffset } from './parallax';

describe('computeParallaxOffset', () => {
  it('scales scroll position by the given factor', () => {
    expect(computeParallaxOffset(100, 0.3)).toBeCloseTo(30);
    expect(computeParallaxOffset(0, 0.3)).toBe(0);
  });

  it('returns 0 when factor is 0 regardless of scroll position', () => {
    expect(computeParallaxOffset(500, 0)).toBe(0);
  });
});
