'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';
import { ParticleNetwork } from './ParticleNetwork';

export function Contact() {
  const { email, instagramUrl } = siteContent.contact;

  return (
    <section
      id="contact"
      className="relative flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <ParticleNetwork />
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-start gap-6">
        <Reveal>
          <h2 className="font-pixel flicker-text text-base uppercase tracking-widest text-white/50">Contact</h2>
        </Reveal>
        <Reveal delayMs={150} className="flex flex-col items-start gap-6">
          <a
            href={`mailto:${email}`}
            className="text-2xl font-light text-white underline decoration-white/40 underline-offset-8 transition-colors hover:decoration-violet-500 md:text-3xl"
          >
            {email}
          </a>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs uppercase tracking-widest text-white/60 transition-colors hover:text-violet-500"
          >
            Instagram
          </a>
        </Reveal>
      </div>
    </section>
  );
}
