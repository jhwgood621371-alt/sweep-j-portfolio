'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';

export function Music() {
  const { spotifyEmbedUrl, soundcloudUrl, youtubeUrl } = siteContent.music;
  const spotifyOpenUrl = spotifyEmbedUrl.replace('/embed/', '/');

  return (
    <section id="music" className="bg-obsidian px-8 py-32">
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        <Reveal className="flex flex-col gap-8">
          <h2 className="text-sm uppercase tracking-[0.3em] text-platinum">Music</h2>
          <iframe
            title="Spotify player"
            src={spotifyEmbedUrl}
            width="100%"
            height="352"
            style={{ borderRadius: 12, border: 0 }}
            loading="lazy"
          />
        </Reveal>
        <Reveal delayMs={150} className="flex flex-wrap gap-4">
          <a
            href={spotifyOpenUrl}
            target="_blank"
            rel="noreferrer"
            className="w-fit border border-platinum/40 px-6 py-3 text-xs uppercase tracking-[0.2em] text-ice transition-colors duration-300 hover:border-ice"
          >
            Open on Spotify
          </a>
          <a
            href={soundcloudUrl}
            target="_blank"
            rel="noreferrer"
            className="w-fit border border-platinum/40 px-6 py-3 text-xs uppercase tracking-[0.2em] text-ice transition-colors duration-300 hover:border-ice"
          >
            Listen on SoundCloud
          </a>
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noreferrer"
            className="w-fit border border-platinum/40 px-6 py-3 text-xs uppercase tracking-[0.2em] text-ice transition-colors duration-300 hover:border-ice"
          >
            Watch on YouTube
          </a>
        </Reveal>
      </div>
    </section>
  );
}
