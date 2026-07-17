'use client';

import { useReveal } from '@/lib/useReveal';
import { siteContent } from '@/data/site-content';

export function About() {
  const { ref, isVisible } = useReveal<HTMLDivElement>();

  return (
    <section id="about" className="bg-obsidian px-8 py-32">
      <div
        ref={ref}
        className={`mx-auto flex max-w-3xl flex-col gap-10 transition-all duration-700 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
        }`}
      >
        <p className="text-lg leading-relaxed text-ice/90 md:text-xl">{siteContent.about.bio}</p>
        <dl className="grid grid-cols-3 gap-6 border-t border-platinum/20 pt-8">
          {siteContent.about.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1">
              <dt className="text-xs uppercase tracking-[0.2em] text-platinum">{stat.label}</dt>
              <dd className="text-2xl font-light text-ice">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
