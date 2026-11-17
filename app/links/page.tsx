'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { siteContent } from '@/data/site-content';
import { platforms } from '@/components/Music';
import { ParticleNetwork } from '@/components/ParticleNetwork';

const cardClass =
  'group pixel-notch [--pixel-notch-color:rgba(255,255,255,0.15)] flex items-center gap-4 bg-[#0B0B0B] px-5 py-4 transition-colors hover:bg-violet-500/10 hover:[--pixel-notch-color:rgba(139,92,246,0.7)]';

function Arrow() {
  return (
    <ArrowUpRight
      aria-hidden="true"
      size={18}
      className="ml-auto text-white/40 transition-colors group-hover:text-violet-400"
    />
  );
}

export default function LinksPage() {
  const { hero, music, contact, tourEmpty, links } = siteContent;
  const hrefByKey: Record<(typeof platforms)[number]['key'], string> = {
    spotify: music.spotifyEmbedUrl.replace('/embed/', '/'),
    soundcloud: music.soundcloudUrl,
    youtube: music.youtubeUrl,
  };

  return (
    <main className="relative flex min-h-screen w-full justify-center bg-black px-4 py-16 text-white">
      <ParticleNetwork />
      <div className="relative z-10 flex w-full max-w-md flex-col items-center">
        <Image
          src={hero.photoSrc}
          alt={hero.name}
          width={112}
          height={112}
          priority
          className="pixel-notch h-28 w-28 object-cover"
        />
        <h1 className="mt-6 text-4xl font-bold tracking-tight">{hero.name}</h1>
        <p className="font-pixel mt-2 text-sm uppercase tracking-widest text-violet-400">{hero.tagline}</p>
        <p className="mt-4 text-center text-sm leading-relaxed text-white/60">{hero.whatIDo}</p>

        <ul className="mt-10 flex w-full flex-col gap-3">
          {platforms.map((p) => (
            <li key={p.key}>
              <a href={hrefByKey[p.key]} target="_blank" rel="noreferrer" aria-label={p.cta} className={cardClass}>
                <Image src={p.icon} alt="" width={32} height={32} className="pixel-asset h-8 w-8 object-contain" />
                <span className="font-pixel text-sm uppercase tracking-widest">{p.cta}</span>
                <Arrow />
              </a>
            </li>
          ))}
          <li>
            <a href={contact.instagramUrl} target="_blank" rel="noreferrer" className={cardClass}>
              <span className="font-pixel text-sm uppercase tracking-widest">{links.instagramCta}</span>
              <Arrow />
            </a>
          </li>
          <li>
            <a href={`mailto:${contact.email}`} className={`${cardClass} bg-violet-500/15`}>
              <span className="font-pixel text-sm uppercase tracking-widest">{tourEmpty.cta}</span>
              <Arrow />
            </a>
          </li>
        </ul>

        <Link href="/" className="font-pixel mt-10 text-xs uppercase tracking-widest text-white/50 hover:text-white">
          {links.siteCta} →
        </Link>
      </div>
    </main>
  );
}
