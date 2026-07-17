'use client';

import Image from 'next/image';
import { useParallax } from '@/lib/useParallax';
import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';

export function Hero() {
  const bgOffset = useParallax(0.15);
  const textOffset = useParallax(0.4);
  const bgScale = 1 + Math.min(bgOffset, 220) / 1000;
  const textOpacity = Math.max(1 - textOffset / 260, 0);

  return (
    <section id="hero" className="relative h-screen w-full overflow-hidden bg-obsidian">
      <div
        className="absolute inset-0"
        style={{ transform: `translateY(${bgOffset}px) scale(${bgScale})` }}
      >
        <Image
          src={siteContent.hero.photoSrc}
          alt={`${siteContent.hero.name} portrait`}
          fill
          priority
          className="object-cover object-top opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent" />
      </div>
      <Reveal className="relative z-10 flex h-full flex-col items-start justify-end px-8 pb-24">
        <div
          className="flex flex-col gap-3"
          style={{ transform: `translateY(${-textOffset}px)`, opacity: textOpacity }}
        >
          <h1 className="text-5xl font-light tracking-[0.2em] text-ice md:text-7xl">
            {siteContent.hero.name}
          </h1>
          <p className="text-sm uppercase tracking-[0.3em] text-platinum">
            {siteContent.hero.tagline}
          </p>
        </div>
      </Reveal>
    </section>
  );
}
