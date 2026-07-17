'use client';

import Image from 'next/image';
import { useReveal } from '@/lib/useReveal';
import { useParallax } from '@/lib/useParallax';
import { siteContent } from '@/data/site-content';

export function Hero() {
  const { ref, isVisible } = useReveal<HTMLDivElement>();
  const offset = useParallax(0.15);

  return (
    <section id="hero" className="relative h-screen w-full overflow-hidden bg-obsidian">
      <div className="absolute inset-0" style={{ transform: `translateY(${offset}px)` }}>
        <Image
          src={siteContent.hero.photoSrc}
          alt={`${siteContent.hero.name} portrait`}
          fill
          priority
          className="object-cover object-top opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/40 to-transparent" />
      </div>
      <div
        ref={ref}
        className={`relative z-10 flex h-full flex-col items-start justify-end gap-3 px-8 pb-24 transition-all duration-700 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <h1 className="text-5xl font-light tracking-[0.2em] text-ice md:text-7xl">
          {siteContent.hero.name}
        </h1>
        <p className="text-sm uppercase tracking-[0.3em] text-platinum">
          {siteContent.hero.tagline}
        </p>
      </div>
    </section>
  );
}
