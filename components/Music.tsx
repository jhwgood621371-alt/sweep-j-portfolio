'use client';

import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';
import { ParticleNetwork } from './ParticleNetwork';
import { SectionHeader } from './SectionHeader';

export const platforms = [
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
      className="relative flex min-h-screen w-full flex-col justify-center bg-black px-5 py-28 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <ParticleNetwork />
      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <Reveal>
            <SectionHeader index="02" title="Listen" />
            <p className="max-w-md text-lg leading-relaxed text-white/80 md:text-xl">{siteContent.hero.whatIDo}</p>
          </Reveal>
          <Reveal delayMs={150}>
            <ul className="mt-10 flex flex-col gap-3">
              {platforms.map((platform) => (
                <li key={platform.key}>
                  <a
                    href={hrefByKey[platform.key]}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={platform.cta}
                    className="group pixel-notch [--pixel-notch-color:rgba(255,255,255,0.15)] flex items-center gap-5 bg-[#0B0B0B] px-5 py-4 transition-colors hover:bg-violet-500/10 hover:[--pixel-notch-color:rgba(139,92,246,0.7)]"
                  >
                    <Image
                      src={platform.icon}
                      alt={platform.iconAlt}
                      width={40}
                      height={40}
                      className="pixel-asset h-10 w-10 object-contain"
                    />
                    <span className="font-pixel text-sm uppercase tracking-widest text-white">{platform.cta}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      size={20}
                      className="ml-auto text-white/40 transition-[color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-400"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delayMs={100}>
          <div className="pixel-notch [--pixel-notch-color:rgba(139,92,246,0.4)] bg-black p-3 shadow-[0_0_80px_-24px_rgba(139,92,246,0.7)] sm:p-4">
            <iframe
              title="Spotify player"
              src={spotifyEmbedUrl}
              width="100%"
              height="452"
              style={{ border: 0 }}
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
