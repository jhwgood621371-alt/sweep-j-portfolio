'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';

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
    <section id="tour" className="bg-obsidian px-8 py-32">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <h2 className="mb-10 text-sm uppercase tracking-[0.3em] text-platinum">Tour</h2>
        </Reveal>
        <Reveal delayMs={150}>
          {dates.length === 0 ? (
            <p className="text-ice/70">Coming Soon</p>
          ) : (
            <ul className="flex flex-col divide-y divide-platinum/20">
              {dates.map((date) => (
                <li
                  key={`${date.date}-${date.venue}`}
                  className="flex items-center justify-between gap-4 py-6"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-xs uppercase tracking-[0.2em] text-platinum">
                      {formatTourDate(date.date)}
                    </span>
                    <span className="text-lg text-ice">
                      {date.venue} — {date.city}
                    </span>
                  </div>
                  <a
                    href={date.ticketUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 border border-platinum/40 px-5 py-2 text-xs uppercase tracking-[0.2em] text-ice transition-colors duration-300 hover:border-ice"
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
