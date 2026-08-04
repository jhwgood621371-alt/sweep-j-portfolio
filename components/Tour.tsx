'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';
import { ParticleNetwork } from './ParticleNetwork';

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

  return (
    <section
      id="tour"
      className="relative flex h-screen w-full flex-col justify-center bg-black px-5 pt-24 text-white sm:px-6 md:px-10 lg:px-14"
    >
      <ParticleNetwork />
      <div className="relative z-10 mx-auto w-full max-w-3xl">
        <Reveal>
          <h2 className="font-pixel flicker-text mb-10 text-base uppercase tracking-widest text-white/50">
            Tour
          </h2>
        </Reveal>
        <Reveal delayMs={150}>
          {dates.length === 0 ? (
            <p className="text-white/70">No dates announced — check back soon.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-white/10">
              {dates.map((date) => (
                <li
                  key={`${date.date}-${date.venue}`}
                  className="flex items-center justify-between gap-4 py-6"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-xs uppercase tracking-widest text-white/50">
                      {formatTourDate(date.date)}
                    </span>
                    <span className="text-lg text-white">
                      {date.venue} — {date.city}
                    </span>
                  </div>
                  <a
                    href={date.ticketUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 border border-white/30 px-5 py-2 text-xs uppercase tracking-widest text-white transition-colors hover:border-violet-500 hover:text-violet-500"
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
