'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';

export function Contact() {
  const { email, instagramUrl } = siteContent.contact;

  return (
    <section id="contact" className="bg-obsidian px-8 py-32">
      <div className="mx-auto flex max-w-3xl flex-col items-start gap-6">
        <Reveal>
          <h2 className="text-sm uppercase tracking-[0.3em] text-platinum">Contact</h2>
        </Reveal>
        <Reveal delayMs={150} className="flex flex-col items-start gap-6">
          <a
            href={`mailto:${email}`}
            className="text-2xl font-light text-ice underline decoration-platinum/40 underline-offset-8 transition-colors duration-300 hover:decoration-ice md:text-3xl"
          >
            {email}
          </a>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs uppercase tracking-[0.2em] text-platinum transition-colors duration-300 hover:text-ice"
          >
            Instagram
          </a>
        </Reveal>
      </div>
    </section>
  );
}
