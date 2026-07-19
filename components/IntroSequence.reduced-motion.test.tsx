import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { IntroSequence } from './IntroSequence';

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => true,
}));

vi.mock('motion/react', () => ({
  motion: {
    div: (props: Record<string, unknown> & { children?: ReactNode }) => {
      const { initial: _initial, animate: _animate, exit: _exit, transition: _transition, children, ...rest } = props;
      return <div {...rest}>{children}</div>;
    },
  },
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

describe('IntroSequence with reduced motion', () => {
  it('skips the boot sequence entirely', () => {
    render(<IntroSequence />);
    expect(screen.queryByTestId('intro-sequence')).not.toBeInTheDocument();
  });
});
