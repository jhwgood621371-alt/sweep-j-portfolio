import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Gallery } from './Gallery';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('Gallery', () => {
  it('renders one thumbnail button per gallery image', () => {
    render(<Gallery />);
    expect(screen.getAllByRole('button', { name: /View image:/ })).toHaveLength(
      siteContent.gallery.length
    );
  });

  it('does not show the lightbox dialog until a thumbnail is clicked', () => {
    render(<Gallery />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the lightbox with the clicked image when a thumbnail is clicked', () => {
    render(<Gallery />);
    const firstImage = siteContent.gallery[0];
    fireEvent.click(screen.getByLabelText(`View image: ${firstImage.alt}`));
    expect(screen.getByRole('dialog', { name: firstImage.alt })).toBeInTheDocument();
  });

  it('closes the lightbox when the close button is clicked', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[0].alt}`));
    fireEvent.click(screen.getByLabelText('Close image'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the lightbox when the Escape key is pressed', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[0].alt}`));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
