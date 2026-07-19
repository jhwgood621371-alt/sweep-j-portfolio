'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';

export function About() {
  return (
    <section id="about" className="bg-obsidian px-8 py-32">
      <div className="mx-auto flex max-w-3xl flex-col gap-10">
        <Reveal>
          <h2 className="mb-4 text-sm uppercase tracking-[0.3em] text-platinum">
            <span className="font-mono">[ 01 ]</span> About
          </h2>
          <p className="border-l border-platinum/20 pl-6 text-lg leading-relaxed text-ice/90 md:text-xl">
            {siteContent.about.bio}
          </p>
        </Reveal>
        <Reveal delayMs={150}>
          <dl className="grid grid-cols-3 gap-6 border-t border-platinum/20 pt-8">
            {siteContent.about.stats.map((stat) => (
              <div key={stat.label} className="group flex flex-col gap-1">
                <dt className="w-fit border-b border-transparent text-xs uppercase tracking-[0.2em] text-platinum transition-colors duration-300 group-hover:border-ember">
                  {stat.label}
                </dt>
                <dd className="text-2xl font-light text-ice">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
