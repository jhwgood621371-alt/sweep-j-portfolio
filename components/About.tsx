'use client';

import Image from 'next/image';
import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';
import { ParticleNetwork } from './ParticleNetwork';
import { SectionHeader } from './SectionHeader';

export function About() {
  const { about, hero } = siteContent;

  return (
    <section
      id="about"
      className="relative flex min-h-screen w-full flex-col justify-center bg-black px-5 py-28 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <ParticleNetwork />
      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <Reveal scale>
          <div className="pixel-notch [--pixel-notch-color:rgba(139,92,246,0.45)] relative aspect-[4/5] w-full overflow-hidden bg-white/5 shadow-[0_0_80px_-20px_rgba(139,92,246,0.6)]">
            <Image
              src={hero.photoSrc}
              alt={`${hero.name} portrait`}
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/40 to-transparent p-5 pt-24">
              <span className="font-pixel text-sm uppercase tracking-widest text-white">
                {hero.name} <span className="text-violet-400">/ {hero.tagline}</span>
              </span>
            </div>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <SectionHeader index="01" title="About" />
            <p className="text-lg leading-relaxed text-white/90 md:text-2xl md:leading-relaxed">{about.bio}</p>
          </Reveal>
          <Reveal delayMs={150}>
            <dl className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {about.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="pixel-notch [--pixel-notch-color:rgba(255,255,255,0.15)] flex flex-col gap-3 bg-[#0B0B0B] px-5 py-5"
                >
                  <dt className="font-pixel text-xs uppercase tracking-widest text-violet-400">{stat.label}</dt>
                  <dd className="text-xl font-bold leading-tight text-white md:text-2xl">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
