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

  it('renders the section eyebrow numbering', () => {
    render(<Contact />);
    expect(screen.getByRole('heading', { name: '[ 05 ] Contact' })).toBeInTheDocument();
  });

  it('renders a decorative gradient blob without affecting the email link', () => {
    render(<Contact />);
    expect(screen.getByTestId('contact-blob')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: siteContent.contact.email })).toHaveAttribute(
      'href',
      `mailto:${siteContent.contact.email}`
    );
  });

  it('wraps the email link in a bracket-frame panel', () => {
    render(<Contact />);
    expect(screen.getByTestId('bracket-frame')).toBeInTheDocument();
  });
});
