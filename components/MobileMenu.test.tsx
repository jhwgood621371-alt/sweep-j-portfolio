import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MobileMenu } from './MobileMenu';

const LINKS = [
  { id: 'about', label: 'ABOUT' },
  { id: 'music', label: 'MUSIC' },
];

describe('MobileMenu', () => {
  it('removes link buttons from the tab order and hides the landmark from assistive tech when closed', () => {
    render(<MobileMenu open={false} links={LINKS} onClose={vi.fn()} onNavigate={vi.fn()} />);
    const nav = screen.getByRole('navigation', { name: 'Mobile primary', hidden: true });
    expect(nav.closest('div')).toHaveAttribute('aria-hidden', 'true');
    for (const link of LINKS) {
      expect(within(nav).getByRole('button', { name: link.label, hidden: true })).toHaveAttribute(
        'tabIndex',
        '-1'
      );
    }
  });

  it('makes link buttons tabbable and the landmark visible to assistive tech when open', () => {
    render(<MobileMenu open={true} links={LINKS} onClose={vi.fn()} onNavigate={vi.fn()} />);
    const nav = screen.getByRole('navigation', { name: 'Mobile primary' });
    expect(nav.closest('div')).toHaveAttribute('aria-hidden', 'false');
    for (const link of LINKS) {
      expect(within(nav).getByRole('button', { name: link.label })).toHaveAttribute('tabIndex', '0');
    }
  });

  it('removes the Close button from the tab order when closed', () => {
    render(<MobileMenu open={false} links={LINKS} onClose={vi.fn()} onNavigate={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Close menu', hidden: true })).toHaveAttribute(
      'tabIndex',
      '-1'
    );
  });

  it('makes the Close button tabbable when open', () => {
    render(<MobileMenu open={true} links={LINKS} onClose={vi.fn()} onNavigate={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('tabIndex', '0');
  });
});
