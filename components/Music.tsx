'use client';

import type { MouseEvent } from 'react';
import Image from 'next/image';
import { siteContent } from '@/data/site-content';
import { useSupportsHover } from '@/lib/useSupportsHover';
import { BracketFrame } from './BracketFrame';
import { Reveal } from './Reveal';

const platforms = [
  {
    key: 'spotify',
    cta: 'Open on Spotify',
    icon: '/assets/icons/crystal-spotify.png',
    iconAlt: 'Crystal play-arrow icon representing Spotify',
  },
  {
    key: 'soundcloud',
    cta: 'Listen on SoundCloud',
    icon: '/assets/icons/crystal-soundcloud.png',
    iconAlt: 'Crystal waveform icon representing SoundCloud',
  },
  {
    key: 'youtube',
    cta: 'Watch on YouTube',
    icon: '/assets/icons/crystal-youtube.png',
    iconAlt: 'Crystal sound-spark icon representing YouTube',
  },
] as const;

const PILL_BASE =
  'pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-ice px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-obsidian transition-opacity duration-200';

export function Music() {
  const { spotifyEmbedUrl, soundcloudUrl, youtubeUrl } = siteContent.music;
  const spotifyOpenUrl = spotifyEmbedUrl.replace('/embed/', '/');
  const hrefByKey: Record<(typeof platforms)[number]['key'], string> = {
    spotify: spotifyOpenUrl,
    soundcloud: soundcloudUrl,
    youtube: youtubeUrl,
  };
  const supportsHover = useSupportsHover();

  function handlePillMove(event: MouseEvent<HTMLAnchorElement>) {
    if (!supportsHover) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const pill = event.currentTarget.querySelector<HTMLElement>('[data-pill]');
    if (!pill) return;
    pill.style.left = `${event.clientX - bounds.left}px`;
    pill.style.top = `${event.clientY - bounds.top}px`;
  }

  return (
    <section id="music" className="relative overflow-hidden bg-obsidian px-8 py-32">
      <div
        aria-hidden="true"
        data-testid="music-blob"
        className="pointer-events-none absolute -right-40 -top-20 h-96 w-96 rounded-full bg-gradient-to-br from-ember/10 via-platinum/10 to-transparent blur-3xl animate-blob-drift"
      />
      <div className="relative mx-auto flex max-w-3xl flex-col gap-8">
        <Reveal className="flex flex-col gap-8">
          <h2 className="text-sm uppercase tracking-[0.3em] text-platinum">
            <span className="font-mono">[ 02 ]</span> Music
          </h2>
          <div className="rounded-xl shadow-[0_0_40px_-10px_rgba(201,145,90,0.25)]">
            <iframe
              title="Spotify player"
              src={spotifyEmbedUrl}
              width="100%"
              height="352"
              style={{ borderRadius: 12, border: 0 }}
              loading="lazy"
            />
          </div>
        </Reveal>
        <Reveal delayMs={150}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {platforms.map((platform, index) => (
              <a
                key={platform.key}
                href={hrefByKey[platform.key]}
                target="_blank"
                rel="noreferrer"
                aria-label={platform.cta}
                onMouseMove={handlePillMove}
                className="group relative flex flex-col items-center gap-4 border border-platinum/20 px-6 py-8 text-center transition-all duration-300 hover:scale-[1.02] hover:border-ember"
              >
                <BracketFrame />
                <span
                  aria-hidden="true"
                  className="absolute left-3 top-3 font-mono text-[10px] text-platinum/60 transition-colors duration-300 group-hover:text-ember"
                >
                  {`[${index + 1}]`}
                </span>
                <span
                  aria-hidden="true"
                  data-pill
                  className={`${PILL_BASE} ${
                    supportsHover
                      ? 'left-1/2 top-1/2 opacity-0 group-hover:opacity-100'
                      : 'bottom-3 left-1/2 top-auto opacity-100'
                  }`}
                >
                  OPEN ↗
                </span>
                <Image
                  src={platform.icon}
                  alt={platform.iconAlt}
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
                <span className="text-xs uppercase tracking-[0.2em] text-ice">{platform.cta}</span>
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
