'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';
import { ParticleNetwork } from './ParticleNetwork';
import { SectionHeader } from './SectionHeader';

function formatTourDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function Tour() {
  const dates = siteContent.tour;
  const { tourEmpty, contact } = siteContent;

  return (
    <section
      id="tour"
      className="relative flex min-h-screen w-full flex-col justify-center bg-black px-5 py-28 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <ParticleNetwork />
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <Reveal>
          <SectionHeader index="04" title="Tour" />
        </Reveal>
        <Reveal delayMs={150}>
          {dates.length === 0 ? (
            <div className="pixel-notch [--pixel-notch-color:rgba(139,92,246,0.18)] flex flex-col gap-8 bg-[#0B0B0B] px-6 py-10 md:flex-row md:items-center md:justify-between md:px-12 md:py-14">
              <div className="flex flex-col gap-4">
                <span className="flex items-center gap-3 font-pixel text-xs uppercase tracking-widest text-violet-400">
                  <span aria-hidden="true" className="h-2 w-2 animate-pulse bg-violet-500" />
                  {tourEmpty.status}
                </span>
                <p className="text-3xl font-bold uppercase leading-none tracking-tight md:text-5xl">
                  {siteContent.footer.bookingCta}
                </p>
                <p className="text-white/60">No dates announced — check back soon.</p>
              </div>
              <a
                href={`mailto:${contact.email}`}
                className="pixel-notch pixel-btn [--pixel-notch-color:#8b5cf6] shrink-0 self-start bg-violet-500/15 px-8 py-4 font-pixel text-sm uppercase tracking-widest text-white transition-colors hover:bg-violet-500/30 md:self-auto"
              >
                {tourEmpty.cta}
              </a>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {dates.map((date) => (
                <li
                  key={`${date.date}-${date.venue}`}
                  className="pixel-notch [--pixel-notch-color:rgba(255,255,255,0.15)] flex items-center justify-between gap-4 bg-[#0B0B0B] px-4 py-6 sm:px-8"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-10">
                    <span className="font-pixel text-sm uppercase tracking-widest text-violet-400 sm:w-36">
                      {formatTourDate(date.date)}
                    </span>
                    <span className="text-xl font-bold uppercase tracking-tight text-white md:text-3xl">
                      {date.venue} — {date.city}
                    </span>
                  </div>
                  <a
                    href={date.ticketUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pixel-notch pixel-btn [--pixel-notch-color:rgba(255,255,255,0.3)] shrink-0 px-5 py-2 font-pixel text-xs uppercase tracking-widest text-white transition-colors hover:[--pixel-notch-color:#8b5cf6] hover:text-violet-500"
                  >
                    Tickets
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </div>
    </section>
  );
}
