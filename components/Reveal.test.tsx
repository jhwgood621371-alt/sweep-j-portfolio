import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { Reveal } from './Reveal';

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

beforeEach(() => {
  MockIntersectionObserver.instances = [];
  // @ts-expect-error test override of global
  global.IntersectionObserver = MockIntersectionObserver;
});

describe('Reveal', () => {
  it('renders its children and starts hidden', () => {
    render(
      <Reveal>
        <p data-testid="content">Hello</p>
      </Reveal>
    );
    expect(screen.getByTestId('content')).toBeInTheDocument();
    expect(screen.getByTestId('content').parentElement?.className).toContain('opacity-0');
  });

  it('becomes visible once scrolled into view', () => {
    render(
      <Reveal>
        <p data-testid="content">Hello</p>
      </Reveal>
    );
    const observer = MockIntersectionObserver.instances[0];

    act(() => {
      observer.callback(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        observer as unknown as IntersectionObserver
      );
    });

    expect(screen.getByTestId('content').parentElement?.className).toContain('opacity-100');
  });

  it('applies the given transition delay as an inline style', () => {
    render(
      <Reveal delayMs={200}>
        <p data-testid="content">Delayed</p>
      </Reveal>
    );
    expect(screen.getByTestId('content').parentElement).toHaveStyle({ transitionDelay: '200ms' });
  });

  it('applies scale-in classes when scale is enabled', () => {
    render(
      <Reveal scale>
        <p data-testid="content">Scaled</p>
      </Reveal>
    );
    expect(screen.getByTestId('content').parentElement?.className).toContain('scale-95');
  });
});
