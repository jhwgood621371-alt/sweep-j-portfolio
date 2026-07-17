import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { useReveal } from './useReveal';

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  callback: IntersectionObserverCallback;
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.instances.push(this);
  }
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

function TestComponent() {
  const { ref, isVisible } = useReveal<HTMLDivElement>();
  return <div ref={ref} data-testid="target" data-visible={isVisible} />;
}

beforeEach(() => {
  MockIntersectionObserver.instances = [];
  // @ts-expect-error test override of global
  global.IntersectionObserver = MockIntersectionObserver;
});

describe('useReveal', () => {
  it('starts not visible', () => {
    render(<TestComponent />);
    expect(screen.getByTestId('target')).toHaveAttribute('data-visible', 'false');
  });

  it('becomes visible once the observed element intersects', () => {
    render(<TestComponent />);
    const observer = MockIntersectionObserver.instances[0];

    act(() => {
      observer.callback(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        observer as unknown as IntersectionObserver
      );
    });

    expect(screen.getByTestId('target')).toHaveAttribute('data-visible', 'true');
  });
});
