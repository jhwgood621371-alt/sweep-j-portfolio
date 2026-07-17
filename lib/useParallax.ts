'use client';

import { useEffect, useState } from 'react';
import { computeParallaxOffset } from './parallax';

export function useParallax(factor: number = 0.3): number {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    function handleScroll() {
      setOffset(computeParallaxOffset(window.scrollY, factor));
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [factor]);

  return offset;
}
