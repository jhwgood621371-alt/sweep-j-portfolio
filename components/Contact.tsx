'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';
import { ParticleNetwork } from './ParticleNetwork';
import { SectionHeader } from './SectionHeader';

export function Contact() {
  const { contact, footer, hero } = siteContent;
  const year = new Date().getFullYear();

  return (
    <section
      id="contact"
      className="relative flex min-h-screen w-full flex-col bg-black px-5 pt-28 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <ParticleNetwork />
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center">
        <Reveal>
          <SectionHeader index="05" title="Contact" />
        </Reveal>
        <Reveal delayMs={150} className="flex flex-col items-start gap-8">
          <p className="font-pixel text-sm uppercase tracking-widest text-violet-400">{contact.headline}</p>
          <a
            href={`mailto:${contact.email}`}
            className="break-all text-[clamp(2rem,7vw,6.5rem)] font-bold leading-none tracking-tight text-white underline decoration-white/20 decoration-2 underline-offset-[0.18em] transition-colors hover:text-violet-300 hover:decoration-violet-500"
          >
            {contact.email}
          </a>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href={contact.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="pixel-notch pixel-btn [--pixel-notch-color:rgba(255,255,255,0.3)] px-6 py-3 font-pixel text-xs uppercase tracking-widest text-white transition-colors hover:[--pixel-notch-color:#8b5cf6] hover:text-violet-400"
            >
              Instagram
            </a>
            <p className="text-sm text-white/60">{footer.bookingCta}</p>
          </div>
        </Reveal>
      </div>
      <footer className="relative z-10 mx-auto mt-20 flex w-full max-w-6xl flex-col gap-2 border-t border-white/10 py-6 text-xs text-white/50 sm:flex-row sm:justify-between">
        <span className="font-pixel uppercase tracking-widest">
          © {year} {hero.name}
        </span>
        <span>{footer.statsLine}</span>
      </footer>
    </section>
  );
}
