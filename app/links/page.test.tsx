import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import LinksPage from './page';
import { siteContent } from '@/data/site-content';

describe('Links page', () => {
  it('renders name and all outbound links from site content', () => {
    render(<LinksPage />);
    expect(screen.getByRole('heading', { name: siteContent.hero.name })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open on Spotify' })).toHaveAttribute(
      'href',
      siteContent.music.spotifyEmbedUrl.replace('/embed/', '/')
    );
    expect(screen.getByRole('link', { name: 'Listen on SoundCloud' })).toHaveAttribute('href', siteContent.music.soundcloudUrl);
    expect(screen.getByRole('link', { name: 'Watch on YouTube' })).toHaveAttribute('href', siteContent.music.youtubeUrl);
    expect(screen.getByRole('link', { name: siteContent.links.instagramCta })).toHaveAttribute('href', siteContent.contact.instagramUrl);
    expect(screen.getByRole('link', { name: siteContent.tourEmpty.cta })).toHaveAttribute('href', `mailto:${siteContent.contact.email}`);
  });
});
