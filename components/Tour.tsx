'use client';

import { useReveal } from '@/lib/useReveal';
import { siteContent } from '@/data/site-content';
import { BracketFrame } from './BracketFrame';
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
  const { ref: dividerRef, isVisible: dividerVisible } = useReveal<HTMLDivElement>();

  return (
    <section id="tour" className="relative overflow-hidden bg-obsidian px-8 py-32">
      <div
        aria-hidden="true"
        data-testid="tour-blob"
        className="pointer-events-none absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-gradient-to-br from-ember/10 via-platinum/10 to-transparent blur-3xl animate-blob-drift"
      />
      <div className="relative mx-auto max-w-3xl">
        <Reveal>
          <h2 className="mb-10 text-sm uppercase tracking-[0.3em] text-platinum">
            <span className="font-mono">[ 04 ]</span> Tour
          </h2>
        </Reveal>
        <div
          ref={dividerRef}
          data-testid="tour-divider"
          className={`h-px origin-left bg-platinum/20 transition-transform duration-700 ${
            dividerVisible ? 'scale-x-100' : 'scale-x-0'
          }`}
        />
        <Reveal delayMs={150}>
          {dates.length === 0 ? (
            <p className="mt-8 text-ice/70">Coming Soon</p>
          ) : (
            <ul className="mt-2 flex flex-col divide-y divide-platinum/20">
              {dates.map((date) => (
                <li
                  key={`${date.date}-${date.venue}`}
                  className="group relative flex items-center justify-between gap-4 px-2 py-6 transition-colors duration-300 hover:bg-ice/[0.03]"
                >
                  <BracketFrame />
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
                    className="group inline-flex shrink-0 items-center gap-2 border border-platinum/40 px-5 py-2 text-xs uppercase tracking-[0.2em] text-ice transition-colors duration-300 hover:border-ember"
                  >
                    Tickets
                    <span
                      aria-hidden="true"
                      className="inline-block -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                    >
                      →
                    </span>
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
