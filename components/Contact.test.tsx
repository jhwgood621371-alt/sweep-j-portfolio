import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Contact } from './Contact';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('Contact', () => {
  it('renders a mailto link with the configured email address', () => {
    render(<Contact />);
    expect(screen.getByRole('link', { name: siteContent.contact.email })).toHaveAttribute(
      'href',
      `mailto:${siteContent.contact.email}`
    );
  });

  it('renders an Instagram link pointing at the configured url', () => {
    render(<Contact />);
    expect(screen.getByRole('link', { name: 'Instagram' })).toHaveAttribute(
      'href',
      siteContent.contact.instagramUrl
    );
  });

  it('renders the Contact label as a heading', () => {
    render(<Contact />);
    expect(screen.getByRole('heading', { name: 'Contact' })).toBeInTheDocument();
  });

  it('renders the particle network background', () => {
    render(<Contact />);
    expect(screen.getByTestId('particle-network')).toBeInTheDocument();
  });
});
