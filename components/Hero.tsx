'use client';

import { useRef, type MouseEvent } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useParallax } from '@/lib/useParallax';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';
import { useScrambleReveal } from '@/lib/useScrambleReveal';
import { siteContent } from '@/data/site-content';
import { ParticleField } from './ParticleField';
import { CometSweep } from './CometSweep';
import { Reveal } from './Reveal';

export function Hero() {
  const bgOffset = useParallax(0.15);
  const textOffset = useParallax(0.4);
  const bgScale = 1 + Math.min(bgOffset, 220) / 1000;
  const textOpacity = Math.max(1 - textOffset / 260, 0);
  const prefersReducedMotion = usePrefersReducedMotion();
  const displayName = useScrambleReveal(siteContent.hero.name, !prefersReducedMotion);

  const sectionRef = useRef<HTMLElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const tiltX = useSpring(useTransform(mouseY, [-0.5, 0.5], [6, -6]), {
    stiffness: 150,
    damping: 20,
  });
  const tiltY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-6, 6]), {
    stiffness: 150,
    damping: 20,
  });

  function handleMouseMove(event: MouseEvent<HTMLElement>) {
    const bounds = sectionRef.current?.getBoundingClientRect();
    if (!bounds) return;
    mouseX.set((event.clientX - bounds.left) / bounds.width - 0.5);
    mouseY.set((event.clientY - bounds.top) / bounds.height - 0.5);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  return (
    <section
      id="hero"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative h-screen w-full overflow-hidden bg-obsidian"
    >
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
        <div className="hero-grain absolute inset-0" aria-hidden="true" />
      </div>
      <ParticleField />
      <CometSweep />
      <Reveal className="relative z-10 flex h-full flex-col items-start justify-end px-8 pb-24">
        <motion.div
          className="flex flex-col gap-3"
          style={{
            y: -textOffset,
            opacity: textOpacity,
            rotateX: tiltX,
            rotateY: tiltY,
            transformPerspective: 800,
          }}
        >
          <motion.h1
            initial={prefersReducedMotion ? false : { filter: 'blur(12px)', opacity: 0 }}
            animate={{ filter: 'blur(0px)', opacity: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="text-5xl font-light tracking-[0.2em] text-ice md:text-7xl"
          >
            <span aria-hidden="true" className="mr-3 text-ember">
              ✦
            </span>
            {displayName}
          </motion.h1>
          <p className="text-sm uppercase tracking-[0.3em] text-platinum">
            {siteContent.hero.tagline}
          </p>
        </motion.div>
      </Reveal>
      <div
        aria-hidden="true"
        data-testid="scroll-cue"
        className="absolute bottom-8 left-1/2 flex flex-col items-center gap-2 animate-scroll-cue"
      >
        <span className="h-10 w-px bg-platinum/40" />
        <span className="text-[10px] uppercase tracking-[0.3em] text-platinum/70">Scroll</span>
      </div>
    </section>
  );
}
