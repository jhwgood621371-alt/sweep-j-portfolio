'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';

export function SloganSlab() {
  return (
    <div className="bg-obsidian px-8 py-32">
      <Reveal className="mx-auto flex max-w-5xl flex-col gap-2">
        <h2 className="text-6xl font-light leading-[1.05] tracking-tight text-ice md:text-8xl">
          {siteContent.slogan.lineOne}
          <span aria-hidden="true" className="ml-4 text-ember">
            ✦
          </span>
        </h2>
        <p className="text-6xl font-light leading-[1.05] tracking-tight text-platinum/40 md:text-8xl">
          {siteContent.slogan.lineTwo}
        </p>
      </Reveal>
    </div>
  );
}
