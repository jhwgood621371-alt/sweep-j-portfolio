import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { useScrambleReveal } from './useScrambleReveal';

function TestComponent({ target, active }: { target: string; active: boolean }) {
  const display = useScrambleReveal(target, active);
  return <div data-testid="target">{display}</div>;
}

describe('useScrambleReveal', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the target string immediately when inactive', () => {
    render(<TestComponent target="SWEEP J" active={false} />);
    expect(screen.getByTestId('target')).toHaveTextContent('SWEEP J');
  });

  it('resolves to the target string once the reveal completes', () => {
    vi.useFakeTimers();
    render(<TestComponent target="SWEEP J" active={true} />);

    act(() => {
      vi.advanceTimersByTime(60 * 'SWEEP J'.length + 200);
    });

    expect(screen.getByTestId('target')).toHaveTextContent('SWEEP J');
  });

  it('preserves spaces in the target string while scrambling', () => {
    vi.useFakeTimers();
    render(<TestComponent target="AB CD" active={true} />);

    act(() => {
      vi.advanceTimersByTime(10);
    });

    expect(screen.getByTestId('target').textContent?.[2]).toBe(' ');
  });
});
