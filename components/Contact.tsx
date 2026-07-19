'use client';

import { useRef, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { siteContent } from '@/data/site-content';
import { BracketFrame } from './BracketFrame';
import { Reveal } from './Reveal';

function useMagnetic(strength = 0.35) {
  const ref = useRef<HTMLAnchorElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 200, damping: 15, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 200, damping: 15, mass: 0.4 });

  function handleMouseMove(event: MouseEvent<HTMLAnchorElement>) {
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return;
    x.set((event.clientX - (bounds.left + bounds.width / 2)) * strength);
    y.set((event.clientY - (bounds.top + bounds.height / 2)) * strength);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return { ref, springX, springY, handleMouseMove, handleMouseLeave };
}

export function Contact() {
  const { email, instagramUrl } = siteContent.contact;
  const magnetic = useMagnetic();

  return (
    <section id="contact" className="relative overflow-hidden bg-obsidian px-8 py-32">
      <div
        aria-hidden="true"
        data-testid="contact-blob"
        className="pointer-events-none absolute -right-40 top-1/2 h-96 w-96 rounded-full bg-gradient-to-br from-ember/10 via-platinum/10 to-transparent blur-3xl animate-blob-drift"
      />
      <div className="relative mx-auto flex max-w-3xl flex-col items-start gap-6">
        <Reveal>
          <h2 className="text-sm uppercase tracking-[0.3em] text-platinum">
            <span className="font-mono">[ 05 ]</span> Contact
          </h2>
        </Reveal>
        <Reveal delayMs={150} className="flex flex-col items-start gap-6">
          <div className="group relative border border-platinum/20 px-6 py-8 transition-colors duration-300 hover:border-ember">
            <BracketFrame />
            <motion.a
              ref={magnetic.ref}
              href={`mailto:${email}`}
              onMouseMove={magnetic.handleMouseMove}
              onMouseLeave={magnetic.handleMouseLeave}
              style={{ x: magnetic.springX, y: magnetic.springY }}
              className="text-2xl font-light text-ice underline decoration-platinum/40 underline-offset-8 transition-colors duration-300 hover:decoration-ember md:text-3xl"
            >
              {email}
            </motion.a>
          </div>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs uppercase tracking-[0.2em] text-platinum transition-colors duration-300 hover:text-ember"
          >
            Instagram
          </a>
        </Reveal>
      </div>
    </section>
  );
}
