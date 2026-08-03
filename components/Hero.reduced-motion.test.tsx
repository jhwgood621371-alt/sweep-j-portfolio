import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { Hero } from './Hero';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => true,
}));

describe('Hero with reduced motion', () => {
  it('does not autoplay or loop the background video, but keeps it muted and identically sized', () => {
    render(<Hero />);
    const video = document.querySelector('video') as HTMLVideoElement;
    expect(video).not.toBeNull();
    expect(video).not.toHaveAttribute('autoplay');
    expect(video).not.toHaveAttribute('loop');
    // React sets `muted` as a DOM property rather than an HTML attribute
    // (it special-cases it, similarly to `value`), so assert the property.
    expect(video.muted).toBe(true);
    expect(video).toHaveAttribute('poster', siteContent.hero.photoSrc);
    expect(video).toHaveClass('absolute', 'inset-0', 'h-full', 'w-full', 'object-cover', 'lg:scale-[1.2]');

    const source = video?.querySelector('source');
    expect(source).toHaveAttribute('src', siteContent.hero.bgVideoSrc);
  });
});
