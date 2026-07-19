import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SloganSlab } from './SloganSlab';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('SloganSlab', () => {
  it('renders both slogan lines from site content', () => {
    render(<SloganSlab />);
    expect(screen.getByText(siteContent.slogan.lineOne)).toBeInTheDocument();
    expect(screen.getByText(siteContent.slogan.lineTwo)).toBeInTheDocument();
  });
});
