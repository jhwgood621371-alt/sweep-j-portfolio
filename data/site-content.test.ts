import { describe, it, expect } from 'vitest';
import { siteContent } from './site-content';

describe('siteContent', () => {
  it('has a non-empty hero name and tagline', () => {
    expect(siteContent.hero.name.length).toBeGreaterThan(0);
    expect(siteContent.hero.tagline.length).toBeGreaterThan(0);
  });

  it('has a two-line slogan', () => {
    expect(siteContent.slogan.lineOne.length).toBeGreaterThan(0);
    expect(siteContent.slogan.lineTwo.length).toBeGreaterThan(0);
  });

  it('has a non-empty bio and at least one stat', () => {
    expect(siteContent.about.bio.length).toBeGreaterThan(0);
    expect(siteContent.about.stats.length).toBeGreaterThan(0);
  });

  it('has a spotify embed url and a soundcloud url', () => {
    expect(siteContent.music.spotifyEmbedUrl).toMatch(/^https:\/\//);
    expect(siteContent.music.soundcloudUrl).toMatch(/^https:\/\//);
  });

  it('has at least one gallery image with alt text', () => {
    expect(siteContent.gallery.length).toBeGreaterThan(0);
    for (const image of siteContent.gallery) {
      expect(image.alt.length).toBeGreaterThan(0);
    }
  });

  it('has tour dates sorted chronologically ascending', () => {
    const dates = siteContent.tour.map((t) => new Date(t.date).getTime());
    const sorted = [...dates].sort((a, b) => a - b);
    expect(dates).toEqual(sorted);
  });

  it('has a valid contact email and instagram url', () => {
    expect(siteContent.contact.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    expect(siteContent.contact.instagramUrl).toMatch(/^https:\/\//);
  });
});
