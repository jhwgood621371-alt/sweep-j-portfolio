export interface TourDate {
  date: string;
  city: string;
  venue: string;
  ticketUrl: string;
}

export interface GalleryImage {
  src: string;
  alt: string;
}

export interface SiteContent {
  hero: {
    name: string;
    tagline: string;
    photoSrc: string;
  };
  about: {
    bio: string;
    stats: { label: string; value: string }[];
  };
  music: {
    spotifyEmbedUrl: string;
    soundcloudUrl: string;
  };
  gallery: GalleryImage[];
  tour: TourDate[];
  contact: {
    email: string;
    instagramUrl: string;
  };
}

export const siteContent: SiteContent = {
  hero: {
    name: 'SWEEP J',
    tagline: 'Electronic / Selector',
    photoSrc: '/assets/profile.jpg',
  },
  about: {
    bio: 'Sweep J is an electronic music selector known for weaving deep, driving grooves into sets built for late nights and dark rooms. Rooted in the underground, refined for the main stage.',
    stats: [
      { label: 'Years Active', value: '5+' },
      { label: 'Genre', value: 'Electronic' },
      { label: 'Based In', value: 'Seoul' },
    ],
  },
  music: {
    spotifyEmbedUrl: 'https://open.spotify.com/embed/artist/placeholder',
    soundcloudUrl: 'https://soundcloud.com/sweepj',
  },
  gallery: [
    { src: '/assets/gallery-1.jpg', alt: 'Sweep J performing live at a club show' },
    { src: '/assets/gallery-2.jpg', alt: 'Sweep J behind the decks during a set' },
    { src: '/assets/gallery-3.jpg', alt: 'Crowd shot from a Sweep J performance' },
    { src: '/assets/gallery-4.jpg', alt: 'Sweep J portrait in the booth' },
  ],
  tour: [
    { date: '2026-08-15', city: 'Seoul, KR', venue: 'Club Vent', ticketUrl: 'https://example.com/tickets/seoul' },
    { date: '2026-09-05', city: 'Busan, KR', venue: 'Neon Room', ticketUrl: 'https://example.com/tickets/busan' },
  ],
  contact: {
    email: 'sweepj.kr@gmail.com',
    instagramUrl: 'https://instagram.com/sweepj',
  },
};
