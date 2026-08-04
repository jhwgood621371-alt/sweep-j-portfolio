'use client';

import { Play } from 'lucide-react';
import { siteContent } from '@/data/site-content';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';

export function Hero() {
  const { hero, about, footer, contact, music } = siteContent;
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <section id="hero" className="relative h-screen w-full overflow-hidden bg-black text-white">
      <video
        {...(prefersReducedMotion ? {} : { autoPlay: true, loop: true })}
        muted
        playsInline
        poster={hero.photoSrc}
        className="absolute inset-0 h-full w-full object-cover lg:scale-[1.2]"
      >
        <source src={hero.bgVideoSrc} type="video/mp4" />
      </video>

      <div className="relative z-10 flex h-full flex-col px-5 pt-24 sm:px-6 md:px-10 lg:px-14">
        <div className="flex-1" />

        <div className="pb-4">
          <div className="grid grid-cols-1 items-end gap-4 sm:gap-6 lg:grid-cols-2">
            <h1
              className="text-3xl font-normal uppercase tracking-wide sm:text-4xl md:text-5xl lg:text-[3.75rem] xl:text-[4.25rem]"
              style={{ lineHeight: 0.72 }}
            >
              EVERYONE{' '}
              <span className="font-pixel flicker-text inline-block text-[1.25em] font-normal leading-none align-baseline">
                WANTS
              </span>
              <br />
              EVERYONE&apos;S ONE
              <br />
              A SOUND THAT
              <br />
              <span className="font-pixel flicker-text inline-block text-[1.25em] font-normal leading-none align-baseline">
                MOVES
              </span>{' '}
              THE ROOM
            </h1>

            <div className="flex flex-col justify-end gap-4 sm:gap-6">
              <a
                href={music.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="pixel-notch pixel-btn [--pixel-notch-color:rgba(255,255,255,0.3)] gap-3 self-start bg-white/5 px-6 py-3 backdrop-blur-sm transition-colors hover:bg-white/10"
              >
                <Play size={14} fill="white" />
                <span className="font-pixel text-sm tracking-wider">PLAY SET</span>
              </a>

              <div className="flex flex-wrap items-stretch gap-2 self-start text-sm text-white/80 sm:gap-3 lg:self-end">
                {about.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="pixel-notch [--pixel-notch-color:rgba(255,255,255,0.15)] flex items-center gap-2 bg-[#0B0B0B] px-3 py-2 sm:px-4"
                  >
                    <span className="text-sm font-bold sm:text-base">{stat.value}</span>
                    <span className="text-xs text-white/50">{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 pt-4 sm:mt-5 sm:grid-cols-2 sm:gap-4">
            <p className="text-xs text-white/60">
              {footer.bookingCta}{' '}
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="text-violet-500 transition-colors hover:text-indigo-400"
              >
                Get in touch
              </a>
            </p>
            <p className="text-xs text-white/60 sm:text-right">{footer.statsLine}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
