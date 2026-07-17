import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useActiveSection } from './useActiveSection';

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
  document.body.innerHTML = `
    <div id="hero"></div>
    <div id="about"></div>
  `;
});

describe('useActiveSection', () => {
  it('defaults to the first section id before any intersection fires', () => {
    const { result } = renderHook(() => useActiveSection(['hero', 'about']));
    expect(result.current).toBe('hero');
  });

  it('updates to the section reported as most visible by the observer', () => {
    const { result } = renderHook(() => useActiveSection(['hero', 'about']));
    const observer = MockIntersectionObserver.instances[0];

    act(() => {
      observer.callback(
        [
          {
            target: document.getElementById('about'),
            isIntersecting: true,
            intersectionRatio: 0.8,
          } as unknown as IntersectionObserverEntry,
        ],
        observer as unknown as IntersectionObserver
      );
    });

    expect(result.current).toBe('about');
  });
});
