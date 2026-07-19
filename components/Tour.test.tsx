import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

const mockTour = [
  { date: '2026-08-15', city: 'Seoul, KR', venue: 'Club Vent', ticketUrl: 'https://example.com/tickets/seoul' },
  { date: '2026-09-05', city: 'Busan, KR', venue: 'Neon Room', ticketUrl: 'https://example.com/tickets/busan' },
];

vi.mock('@/data/site-content', () => ({
  siteContent: { tour: mockTour },
}));

describe('Tour with upcoming dates', () => {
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

  it('renders one ticket link per tour date with venue, city and correct href', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    const rows = screen.getAllByRole('link', { name: 'Tickets' });
    expect(rows).toHaveLength(mockTour.length);

    const first = mockTour[0];
    expect(screen.getByText(`${first.venue} — ${first.city}`)).toBeInTheDocument();
    expect(rows[0]).toHaveAttribute('href', first.ticketUrl);
  });

  it('formats tour dates correctly in UTC to avoid timezone-shift day rollback', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    // Pinned to America/Los_Angeles (UTC-7/UTC-8) so the timeZone: 'UTC' fix is
    // actually exercised: without it, '2026-08-15' would display as 'Aug 14, 2026'.
    expect(screen.getByText('Aug 15, 2026')).toBeInTheDocument();
    expect(screen.getByText('Sep 5, 2026')).toBeInTheDocument();
  });

  it('renders a line-drawing divider between the heading and the date list', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getByTestId('tour-divider')).toBeInTheDocument();
  });

  it('renders the section eyebrow numbering as a heading', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getByRole('heading', { name: '[ 04 ] Tour' })).toBeInTheDocument();
  });

  it('renders a decorative glow blob behind the content', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getByTestId('tour-blob')).toBeInTheDocument();
  });

  it('renders a bracket-frame overlay on each tour date row', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getAllByTestId('bracket-frame')).toHaveLength(mockTour.length);
  });
});
