'use client';

import Image from 'next/image';
import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';
import { ParticleNetwork } from './ParticleNetwork';

const platforms = [
  {
    key: 'spotify',
    cta: 'Open on Spotify',
    icon: '/assets/icons/pixel-spotify.png',
    iconAlt: 'Pixel play-arrow icon representing Spotify',
  },
  {
    key: 'soundcloud',
    cta: 'Listen on SoundCloud',
    icon: '/assets/icons/pixel-soundcloud.png',
    iconAlt: 'Pixel waveform icon representing SoundCloud',
  },
  {
    key: 'youtube',
    cta: 'Watch on YouTube',
    icon: '/assets/icons/pixel-youtube.png',
    iconAlt: 'Pixel sound-spark icon representing YouTube',
  },
] as const;

export function Music() {
  const { spotifyEmbedUrl, soundcloudUrl, youtubeUrl } = siteContent.music;
  const spotifyOpenUrl = spotifyEmbedUrl.replace('/embed/', '/');
  const hrefByKey: Record<(typeof platforms)[number]['key'], string> = {
    spotify: spotifyOpenUrl,
    soundcloud: soundcloudUrl,
    youtube: youtubeUrl,
  };

  return (
    <section
      id="music"
      className="relative flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <ParticleNetwork />
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col gap-8">
        <Reveal className="flex flex-col gap-8">
          <h2 className="font-pixel flicker-text text-base uppercase tracking-widest text-white/50">Listen</h2>
          <div className="pixel-notch [--pixel-notch-color:rgba(255,255,255,0.1)] bg-black p-3 sm:p-4">
            <iframe
              title="Spotify player"
              src={spotifyEmbedUrl}
              width="100%"
              height="352"
              style={{ border: 0 }}
              loading="lazy"
            />
          </div>
        </Reveal>
        <Reveal delayMs={150}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {platforms.map((platform) => (
              <a
                key={platform.key}
                href={hrefByKey[platform.key]}
                target="_blank"
                rel="noreferrer"
                aria-label={platform.cta}
                className="pixel-notch [--pixel-notch-color:rgba(255,255,255,0.2)] flex flex-col items-center gap-4 bg-black px-6 py-8 text-center transition-colors hover:[--pixel-notch-color:rgba(255,255,255,0.5)]"
              >
                <Image
                  src={platform.icon}
                  alt={platform.iconAlt}
                  width={64}
                  height={64}
                  className="pixel-asset h-16 w-16 object-contain"
                />
                <span className="font-pixel text-xs uppercase tracking-widest text-white">
                  {platform.cta}
                </span>
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
