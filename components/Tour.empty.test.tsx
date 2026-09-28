import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

vi.mock('@/data/site-content', () => ({
  siteContent: {
    tour: [],
    tourEmpty: { status: 'Bookings Open', cta: 'Book a set' },
    footer: { bookingCta: 'Open for bookings.' },
    contact: { email: 'test@example.com' },
  },
}));

describe('Tour with no upcoming dates', () => {
  it('renders an empty-state message instead of a list', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getByText('No dates announced — check back soon.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Tickets' })).not.toBeInTheDocument();
  });

  it('offers a booking CTA that mails the contact address', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getByRole('link', { name: 'Book a set' })).toHaveAttribute('href', 'mailto:test@example.com');
  });

  it('renders the particle network background', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getByTestId('particle-network')).toBeInTheDocument();
  });
});
