import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Tour } from './Tour';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('Tour', () => {
  it('renders one ticket link per tour date with venue, city and correct href', () => {
    render(<Tour />);
    const rows = screen.getAllByRole('link', { name: 'Tickets' });
    expect(rows).toHaveLength(siteContent.tour.length);

    const first = siteContent.tour[0];
    expect(screen.getByText(`${first.venue} — ${first.city}`)).toBeInTheDocument();
    expect(rows[0]).toHaveAttribute('href', first.ticketUrl);
  });

  it('formats tour dates correctly in UTC to avoid timezone-shift day rollback', () => {
    render(<Tour />);
    // The first tour date is '2026-08-15', should always display as 'Aug 15, 2026' regardless of timezone
    expect(screen.getByText('Aug 15, 2026')).toBeInTheDocument();
    expect(screen.getByText('Sep 5, 2026')).toBeInTheDocument();
  });
});
