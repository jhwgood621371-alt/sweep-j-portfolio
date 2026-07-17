import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Tour } from './Tour';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('Tour', () => {
  const originalTZ = process.env.TZ;

  beforeAll(() => {
    process.env.TZ = 'America/Los_Angeles';
  });

  afterAll(() => {
    if (originalTZ === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = originalTZ;
    }
  });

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
    // This test is pinned to America/Los_Angeles (UTC-7/UTC-8) to ensure the fix catches the day-rollback bug:
    // without timeZone: 'UTC', new Date('2026-08-15') would display as 'Aug 14, 2026'
    expect(screen.getByText('Aug 15, 2026')).toBeInTheDocument();
    expect(screen.getByText('Sep 5, 2026')).toBeInTheDocument();
  });
});
