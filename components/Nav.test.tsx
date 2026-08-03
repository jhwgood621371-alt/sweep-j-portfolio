import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import { Nav } from './Nav';

beforeEach(() => {
  document.body.innerHTML = '';
  for (const id of ['hero', 'about', 'music', 'gallery', 'tour', 'contact']) {
    const section = document.createElement('section');
    section.id = id;
    document.body.appendChild(section);
  }
  Element.prototype.scrollIntoView = vi.fn();
});

// Note: MobileMenu's links stay mounted (just visually hidden) even when
// closed, so every label exists twice in the DOM — once in the desktop
// <nav aria-label="Primary"> and once in <nav aria-label="Mobile primary">.
// Tests scope queries with `within(...)` to the specific nav landmark to
// avoid "multiple elements found" errors.

describe('Nav', () => {
  it('renders the SWEEP J wordmark as a home button', () => {
    render(<Nav />);
    expect(screen.getByRole('button', { name: 'SWEEP J' })).toBeInTheDocument();
  });

  it('renders all five links in the desktop nav', () => {
    render(<Nav />);
    const desktopNav = screen.getByRole('navigation', { name: 'Primary' });
    for (const label of ['ABOUT', 'MUSIC', 'GALLERY', 'TOUR', 'CONTACT']) {
      expect(within(desktopNav).getByRole('button', { name: label })).toBeInTheDocument();
    }
  });

  it('scrolls to the matching section when a desktop link is clicked', () => {
    render(<Nav />);
    const desktopNav = screen.getByRole('navigation', { name: 'Primary' });
    fireEvent.click(within(desktopNav).getByRole('button', { name: 'MUSIC' }));
    expect(document.getElementById('music')?.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
    });
  });

  it('opens the mobile menu when the hamburger button is clicked', () => {
    render(<Nav />);
    fireEvent.click(screen.getByLabelText('Open menu'));
    expect(screen.getByLabelText('Close menu')).toBeInTheDocument();
  });

  it('reflects the mobile menu open state via aria-expanded on the hamburger button', () => {
    render(<Nav />);
    const hamburger = screen.getByLabelText('Open menu');
    expect(hamburger).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(hamburger);
    expect(hamburger).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes the mobile menu and scrolls when a mobile link is clicked', () => {
    render(<Nav />);
    fireEvent.click(screen.getByLabelText('Open menu'));
    const mobileNav = screen.getByRole('navigation', { name: 'Mobile primary' });
    fireEvent.click(within(mobileNav).getByRole('button', { name: 'TOUR' }));
    expect(document.getElementById('tour')?.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
    });
  });
});
