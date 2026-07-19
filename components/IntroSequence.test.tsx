import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { ReactNode, ComponentProps } from 'react';
import { IntroSequence } from './IntroSequence';

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => false,
}));

type MotionDivProps = ComponentProps<'div'> & {
  initial?: unknown;
  animate?: unknown;
  exit?: unknown;
  transition?: unknown;
};

vi.mock('motion/react', () => ({
  motion: {
    div: ({ initial: _initial, animate: _animate, exit: _exit, transition: _transition, children, ...rest }: MotionDivProps) => (
      <div {...rest}>{children}</div>
    ),
  },
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

describe('IntroSequence', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('renders the boot sequence overlay on first visit', () => {
    render(<IntroSequence />);
    expect(screen.getByTestId('intro-sequence')).toBeInTheDocument();
    expect(screen.getByText('[ SYSTEM_READY ]')).toBeInTheDocument();
  });

  it('does not render again once the intro has already played this session', () => {
    sessionStorage.setItem('introPlayed', '1');
    render(<IntroSequence />);
    expect(screen.queryByTestId('intro-sequence')).not.toBeInTheDocument();
  });

  it('dismisses immediately and records the session flag when the skip button is clicked', () => {
    render(<IntroSequence />);
    fireEvent.click(screen.getByLabelText('Skip intro'));
    expect(screen.queryByTestId('intro-sequence')).not.toBeInTheDocument();
    expect(sessionStorage.getItem('introPlayed')).toBe('1');
  });

  it('dismisses when the Escape key is pressed', () => {
    render(<IntroSequence />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('intro-sequence')).not.toBeInTheDocument();
  });
});
