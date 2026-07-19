import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Music } from './Music';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('Music', () => {
  it('renders a Spotify iframe pointing at the configured embed url', () => {
    render(<Music />);
    const iframe = screen.getByTitle('Spotify player') as HTMLIFrameElement;
    expect(iframe.src).toContain(siteContent.music.spotifyEmbedUrl);
  });

  it('renders an Open on Spotify fallback link derived from the embed url', () => {
    render(<Music />);
    expect(screen.getByRole('link', { name: 'Open on Spotify' })).toHaveAttribute(
      'href',
      siteContent.music.spotifyEmbedUrl.replace('/embed/', '/')
    );
  });

  it('renders a SoundCloud link pointing at the configured url', () => {
    render(<Music />);
    expect(screen.getByRole('link', { name: 'Listen on SoundCloud' })).toHaveAttribute(
      'href',
      siteContent.music.soundcloudUrl
    );
  });

  it('renders a YouTube link pointing at the configured url', () => {
    render(<Music />);
    expect(screen.getByRole('link', { name: 'Watch on YouTube' })).toHaveAttribute(
      'href',
      siteContent.music.youtubeUrl
    );
  });

  it('renders the section eyebrow numbering in the heading', () => {
    render(<Music />);
    expect(screen.getByRole('heading', { name: '[ 02 ] Music' })).toBeInTheDocument();
  });

  it('renders a bracket-frame corner overlay on each platform card', () => {
    render(<Music />);
    expect(screen.getAllByTestId('bracket-frame')).toHaveLength(3);
  });

  it('renders a numbered HUD tag on each platform card', () => {
    render(<Music />);
    expect(screen.getByText('[1]')).toBeInTheDocument();
    expect(screen.getByText('[2]')).toBeInTheDocument();
    expect(screen.getByText('[3]')).toBeInTheDocument();
  });

  it('renders a crystal icon image for each platform', () => {
    render(<Music />);
    expect(screen.getByAltText('Crystal play-arrow icon representing Spotify')).toBeInTheDocument();
    expect(
      screen.getByAltText('Crystal waveform icon representing SoundCloud')
    ).toBeInTheDocument();
    expect(screen.getByAltText('Crystal sound-spark icon representing YouTube')).toBeInTheDocument();
  });

  it('renders a decorative glow blob behind the content', () => {
    render(<Music />);
    expect(screen.getByTestId('music-blob')).toBeInTheDocument();
  });

  it('renders a floating CTA pill on each platform card', () => {
    render(<Music />);
    expect(screen.getAllByText('OPEN ↗')).toHaveLength(3);
  });
});
