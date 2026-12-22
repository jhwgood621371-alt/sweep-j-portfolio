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

export interface Release {
  title: string;
  coverSrc: string;
  url: string;
}

export interface SiteContent {
  hero: {
    name: string;
    tagline: string;
    photoSrc: string;
    bgVideoSrc: string;
    brandBlurb: string[];
    whatIDo: string;
    services: string[];
  };
  slogan: {
    lineOne: string;
    lineTwo: string;
  };
  about: {
    bio: string;
    stats: { label: string; value: string }[];
  };
  music: {
    spotifyEmbedUrl: string;
    soundcloudUrl: string;
    youtubeUrl: string;
  };
  /** Words cycling in the giant marquee band between Hero and About. */
  marquee: string[];
  gallery: GalleryImage[];
  tour: TourDate[];
  tourEmpty: {
    status: string;
    cta: string;
  };
  contact: {
    headline: string;
    email: string;
    instagramUrl: string;
    tiktokUrl: string;
  };
  footer: {
    bookingCta: string;
    statsLine: string;
  };
  /** Link-in-bio home page at / (Instagram bio target). */
  links: {
    avatarSrc: string;
    quote: string;
    siteCta: string;
    /** Card layout by position: 1st large, 2nd wide row, the rest a two-column grid. */
    releases: Release[];
  };
}

export const siteContent: SiteContent = {
  hero: {
    name: 'SWEEP J',
    tagline: 'Electronic / Selector',
    photoSrc: '/assets/profile.jpg',
    bgVideoSrc: '/assets/hero-bg.mp4',
    brandBlurb: [
      'Sweep J is the name I',
      'picked up in 2017 after',
      'falling for EDM at',
      'Ultra Music Festival',
    ],
    whatIDo: 'I produce and play tech house & trance sets built to move a room',
    services: [
      'DJ Sets (Tech House, Trance)',
      'Original Production',
      'Remixes & Edits',
      'Festival & Club Bookings',
      'Radio / Podcast Mixes',
    ],
  },
  slogan: {
    lineOne: 'EVERYONE WANTS.',
    lineTwo: "EVERYONE'S ONE.",
  },
  about: {
    bio: 'While in high school, Sweep J happened to watch the Ultra Music Festival on YouTube and fell in love with the charm of EDM. After studying music composition, he began producing EDM and started his DJ career in 2017. He has collaborated with numerous Korean artists in the Electro House genre and gained significant attention in the domestic market with his track "One Two."',
    stats: [
      { label: 'Years Active', value: '9 Years' },
      { label: 'Genre', value: 'Tech House, Trance, Melodic Techno' },
      { label: 'Based In', value: 'Seoul' },
    ],
  },
  music: {
    spotifyEmbedUrl: 'https://open.spotify.com/embed/playlist/1c0g4QMISTEuDpNlGJaxBN',
    soundcloudUrl: 'https://soundcloud.com/sweepj',
    youtubeUrl: 'https://www.youtube.com/@SweepJ',
  },
  marquee: ['Tech House', 'Trance', 'Melodic Techno', 'Seoul', 'Since 2017'],
  gallery: [
    { src: '/assets/gallery-1.jpg', alt: 'Sweep J performing live at a club show' },
    { src: '/assets/gallery-2.jpg', alt: 'Sweep J behind the decks during a set' },
    { src: '/assets/gallery-3.jpg', alt: 'Crowd shot from a Sweep J performance' },
    { src: '/assets/gallery-4.jpg', alt: 'Sweep J portrait in the booth' },
  ],
  tour: [],
  tourEmpty: {
    status: 'Bookings Open',
    cta: 'Book a set',
  },
  contact: {
    headline: "Let's move the room",
    email: 'sweepj.kr@gmail.com',
    instagramUrl: 'https://www.instagram.com/sweepj_/',
    tiktokUrl: 'https://www.tiktok.com/@sweepj_',
  },
  footer: {
    bookingCta: 'Open for bookings, collabs or headline sets.',
    statsLine: '9 years active • Tech House & Trance • Seoul-based',
  },
  links: {
    avatarSrc: '/assets/avatar.jpg',
    quote: "Everyone wants. Everyone's one.",
    siteCta: 'Full site',
    releases: [
      {
        title: 'Sweep J - Una Dos Tres (ROSA)',
        coverSrc: '/assets/releases/una-dos-tres.jpg',
        url: 'https://open.spotify.com/album/7LlTg412D2hhiu2Pi7uTgj',
      },
      {
        title: 'Sweep J, RAVEN(KOR) - Time',
        coverSrc: '/assets/releases/time.jpg',
        url: 'https://open.spotify.com/album/3dZm2Cx0qYk5YOoOajdpnm',
      },
      {
        title: 'Sweep J, CueE - One Two',
        coverSrc: '/assets/releases/one-two.jpg',
        url: 'https://open.spotify.com/album/1vmxZLGD1M7SC9rQ2BOlpz',
      },
      {
        title: 'Sweep J, SIRO - Synergy',
        coverSrc: '/assets/releases/synergy.jpg',
        url: 'https://open.spotify.com/track/6hMVojmgj3YbvEcTyaFtdU',
      },
    ],
  },
};
