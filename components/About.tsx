'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';
import { ParticleNetwork } from './ParticleNetwork';

export function About() {
  return (
    <section
      id="about"
      className="relative flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <ParticleNetwork />
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col gap-10">
        <Reveal>
          <h2 className="font-pixel flicker-text mb-3 text-base uppercase tracking-widest text-white/50">
            About
          </h2>
          <p className="text-lg leading-relaxed text-white/90 md:text-xl">
            {siteContent.about.bio}
          </p>
        </Reveal>
        <Reveal delayMs={150}>
          <dl className="flex flex-wrap gap-2 sm:gap-3">
            {siteContent.about.stats.map((stat) => (
              <div
                key={stat.label}
                className="pixel-notch [--pixel-notch-color:rgba(255,255,255,0.15)] flex items-center gap-2 bg-[#0B0B0B] px-3 py-2 sm:px-4"
              >
                <dt className="text-xs uppercase tracking-widest text-white/50">{stat.label}</dt>
                <dd className="text-sm font-bold text-white sm:text-base">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
