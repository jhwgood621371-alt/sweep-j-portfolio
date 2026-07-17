'use client';

import type { ReactNode } from 'react';
import { useReveal } from '@/lib/useReveal';

export function Reveal({
  children,
  delayMs = 0,
  scale = false,
  className = '',
}: {
  children: ReactNode;
  delayMs?: number;
  scale?: boolean;
  className?: string;
}) {
  const { ref, isVisible } = useReveal<HTMLDivElement>();
  const scaleClasses = scale ? (isVisible ? 'scale-100' : 'scale-95') : '';

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      } ${scaleClasses} ${className}`}
    >
      {children}
    </div>
  );
}
