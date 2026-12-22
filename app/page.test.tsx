import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import LinksPage from './page';
import { siteContent } from '@/data/site-content';

vi.mock('next/font/google', () => ({ Poppins: () => ({ className: 'poppins' }) }));

describe('Link-in-bio home page', () => {
  it('renders name and all outbound links from site content', () => {
    render(<LinksPage />);
    const { hero, music, contact, tourEmpty, links } = siteContent;
    expect(screen.getByRole('heading', { name: hero.name })).toBeInTheDocument();
    const expected: [string, string][] = [
      ['Instagram', contact.instagramUrl],
      ['TikTok', contact.tiktokUrl],
      ['Spotify', music.spotifyEmbedUrl.replace('/embed/', '/')],
      ['YouTube', music.youtubeUrl],
      ['SoundCloud', music.soundcloudUrl],
      ...links.releases.map((r): [string, string] => [r.title, r.url]),
      [tourEmpty.cta, `mailto:${contact.email}`],
      [links.siteCta, '/full'],
    ];
    for (const [name, href] of expected) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
    }
  });
});
