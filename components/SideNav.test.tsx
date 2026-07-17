import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SideNav } from './SideNav';

vi.mock('@/lib/useActiveSection', () => ({
  useActiveSection: () => 'music',
}));

beforeEach(() => {
  document.body.innerHTML = `
    <div id="hero"></div>
    <div id="about"></div>
    <div id="music"></div>
    <div id="gallery"></div>
    <div id="tour"></div>
    <div id="contact"></div>
  `;
  Element.prototype.scrollIntoView = vi.fn();
});

describe('SideNav', () => {
  it('renders one dot per section', () => {
    render(<SideNav />);
    expect(screen.getAllByRole('button')).toHaveLength(6);
  });

  it('marks the active section dot with aria-current', () => {
    render(<SideNav />);
    expect(screen.getByLabelText('Go to Music')).toHaveAttribute('aria-current', 'true');
    expect(screen.getByLabelText('Go to About')).not.toHaveAttribute('aria-current');
  });

  it('scrolls the target section into view when a dot is clicked', () => {
    render(<SideNav />);
    fireEvent.click(screen.getByLabelText('Go to Gallery'));
    expect(document.getElementById('gallery')!.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
    });
  });

  it('renders the section label hidden by default for inactive sections', () => {
    render(<SideNav />);
    expect(screen.getByText('About').className).toContain('opacity-0');
  });

  it('shows the label immediately for the active section', () => {
    render(<SideNav />);
    expect(screen.getByText('Music').className).toContain('opacity-100');
  });

  it('applies the active ring styling to the current section dot', () => {
    render(<SideNav />);
    expect(screen.getByLabelText('Go to Music').className).toContain('ring-ember');
  });
});
