import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { ComponentProps, ReactNode } from 'react';
import { Gallery } from './Gallery';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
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

  it('renders the section eyebrow numbering', () => {
    render(<Gallery />);
    expect(screen.getByRole('heading', { name: '[ 03 ] Gallery' })).toBeInTheDocument();
  });

  it('renders a bracket-frame corner overlay on each thumbnail', () => {
    render(<Gallery />);
    expect(screen.getAllByTestId('bracket-frame')).toHaveLength(siteContent.gallery.length);
  });

  it('renders a numbered HUD tag on each thumbnail', () => {
    render(<Gallery />);
    expect(screen.getByText('[1]')).toBeInTheDocument();
    expect(screen.getByText(`[${siteContent.gallery.length}]`)).toBeInTheDocument();
  });

  it('shows the next image when the Next button is clicked', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[0].alt}`));
    fireEvent.click(screen.getByLabelText('Next image'));
    expect(screen.getByRole('dialog', { name: siteContent.gallery[1].alt })).toBeInTheDocument();
  });

  it('wraps to the first image when Next is clicked on the last image', () => {
    render(<Gallery />);
    const lastIndex = siteContent.gallery.length - 1;
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[lastIndex].alt}`));
    fireEvent.click(screen.getByLabelText('Next image'));
    expect(screen.getByRole('dialog', { name: siteContent.gallery[0].alt })).toBeInTheDocument();
  });

  it('shows the previous image when the Previous button is clicked', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[1].alt}`));
    fireEvent.click(screen.getByLabelText('Previous image'));
    expect(screen.getByRole('dialog', { name: siteContent.gallery[0].alt })).toBeInTheDocument();
  });

  it('navigates to the next image with the ArrowRight key', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[0].alt}`));
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(screen.getByRole('dialog', { name: siteContent.gallery[1].alt })).toBeInTheDocument();
  });

  it('navigates to the previous image with the ArrowLeft key', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[1].alt}`));
    fireEvent.keyDown(document, { key: 'ArrowLeft' });
    expect(screen.getByRole('dialog', { name: siteContent.gallery[0].alt })).toBeInTheDocument();
  });

  it('does not steal focus back to the close button when navigating images', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[0].alt}`));
    const nextButton = screen.getByLabelText('Next image');
    nextButton.focus();
    fireEvent.click(nextButton);
    expect(document.activeElement).toBe(nextButton);
  });

  it('renders a floating CTA pill on each thumbnail', () => {
    render(<Gallery />);
    expect(screen.getAllByText('VIEW ↗')).toHaveLength(siteContent.gallery.length);
  });
});
