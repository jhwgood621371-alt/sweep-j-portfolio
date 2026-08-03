import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Hero } from './Hero';
import { siteContent } from '@/data/site-content';

describe('Hero', () => {
  it('renders the hero section with id="hero" for anchor navigation', () => {
    render(<Hero />);
    expect(document.getElementById('hero')).toBeInTheDocument();
  });

  it('renders the background video with the configured source', () => {
    render(<Hero />);
    const source = document.querySelector('video source');
    expect(source).toHaveAttribute('src', siteContent.hero.bgVideoSrc);
  });

  it('autoplays, loops, and mutes the background video when motion is not reduced', () => {
    render(<Hero />);
    const video = document.querySelector('video') as HTMLVideoElement;
    expect(video).toHaveAttribute('autoplay');
    expect(video).toHaveAttribute('loop');
    // React sets `muted` as a DOM property rather than an HTML attribute
    // (it special-cases it, similarly to `value`), so assert the property.
    expect(video.muted).toBe(true);
  });

  it('renders the name split across SWEEP and J', () => {
    render(<Hero />);
    expect(screen.getByText('SWEEP')).toBeInTheDocument();
    expect(screen.getByText('J')).toBeInTheDocument();
  });

  it('renders the brand blurb', () => {
    render(<Hero />);
    expect(screen.getByText(/Sweep J is the name I/)).toBeInTheDocument();
  });

  it('renders the What I Do and Services content', () => {
    render(<Hero />);
    expect(screen.getByText('What I Do')).toBeInTheDocument();
    expect(screen.getByText(siteContent.hero.whatIDo)).toBeInTheDocument();
    expect(screen.getByText('Services')).toBeInTheDocument();
    for (const service of siteContent.hero.services) {
      expect(screen.getByText(service)).toBeInTheDocument();
    }
  });

  it('renders the hero headline with its emphasized words', () => {
    render(<Hero />);
    expect(screen.getByText('WANTS')).toBeInTheDocument();
    expect(screen.getByText('MOVES')).toBeInTheDocument();
  });

  it('renders a PLAY SET button linking to the YouTube channel', () => {
    render(<Hero />);
    expect(screen.getByRole('link', { name: /PLAY SET/ })).toHaveAttribute(
      'href',
      siteContent.music.youtubeUrl
    );
  });

  it('renders a stat chip for every About stat', () => {
    render(<Hero />);
    for (const stat of siteContent.about.stats) {
      expect(screen.getByText(stat.value)).toBeInTheDocument();
    }
  });

  it('renders the Get in touch link pointing at Instagram', () => {
    render(<Hero />);
    expect(screen.getByRole('link', { name: 'Get in touch' })).toHaveAttribute(
      'href',
      siteContent.contact.instagramUrl
    );
  });

  it('renders the footer stats line', () => {
    render(<Hero />);
    expect(screen.getByText(siteContent.footer.statsLine)).toBeInTheDocument();
  });
});
