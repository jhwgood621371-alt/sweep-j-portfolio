# Cinematic Landing Experience Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring the full VEXON-reference landing experience — bracket/glow motif expansion, hover CTA pills, Hero scramble/comet transition, a large slogan slab, and a one-time intro boot sequence — into the Sweep J DJ portfolio site, per `docs/superpowers/specs/2026-07-20-cinematic-landing-upgrade-design.md`.

**Architecture:** Next.js 15 App Router site, React 19, TypeScript, Tailwind CSS v4 (`@theme` tokens in `app/globals.css`), Motion (`motion/react`) for animation, Vitest + Testing Library (jsdom) for tests. All new visual work is additive: existing components gain new decorative layers (`BracketFrame`, glow blobs, hover pills) and three new standalone components (`CrystalDivider`, `SloganSlab`, `CometSweep`, `IntroSequence`) are composed into `app/page.tsx`.

**Tech Stack:** Next.js 15, React 19, TypeScript 5.6, Tailwind CSS v4, `motion` (Framer Motion successor) 12.x, Vitest 2.x, `@testing-library/react` 16.x, `next/image` for local static assets, Canvas 2D API for particle effects (no new dependencies).

## Global Constraints

- Color palette is fixed: `obsidian` `#0d0e10`, `charcoal` `#1e2124`, `platinum` `#9fb1bd`, `ice` `#e6edf0`, `ember` `#c9915a` (`app/globals.css`). No new color tokens.
- All new animation must respect `prefers-reduced-motion: reduce` via the existing `usePrefersReducedMotion` hook pattern — reduced-motion users see the final state immediately, never the animation.
- No new npm dependencies. Canvas work uses the raw Canvas 2D API, matching `components/ParticleField.tsx`.
- New marketing copy is limited to exactly: `"EVERYONE WANTS."` / `"EVERYONE'S ONE."` (user-provided). No other new copy is introduced anywhere in this plan.
- Every task ends with `npm test` passing and, where noted, `npm run build` passing.
- Test stack is Vitest + Testing Library; follow existing mocking conventions (`vi.mock('@/lib/useReveal', ...)`, `vi.mock('motion/react', ...)` for `AnimatePresence`-driven components — see `components/Gallery.test.tsx`).

---

## Phase 1 — Bracket/Glow/Divider Expansion

### Task 1: About — bracket-frame stats panel + glow blob

**Files:**
- Modify: `components/About.tsx`
- Test: `components/About.test.tsx`

**Interfaces:**
- Consumes: `BracketFrame` (`components/BracketFrame.tsx`, already exists, no props) — renders 4 `aria-hidden` corner `span`s inside a `data-testid="bracket-frame"` wrapper, must be placed inside a `position: relative` ancestor.
- Produces: nothing new consumed elsewhere.

- [ ] **Step 1: Write the failing tests**

Add to `components/About.test.tsx` (inside the existing `describe('About', ...)` block, after the last `it`):

```tsx
  it('renders a decorative glow blob behind the content', () => {
    render(<About />);
    expect(screen.getByTestId('about-blob')).toBeInTheDocument();
  });

  it('wraps the stats block in a bracket-frame panel', () => {
    render(<About />);
    expect(screen.getByTestId('bracket-frame')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- About.test.tsx`
Expected: FAIL — `Unable to find an element by: [data-testid="about-blob"]` (and the bracket-frame test also fails).

- [ ] **Step 3: Implement**

Replace the full contents of `components/About.tsx` with:

```tsx
'use client';

import { siteContent } from '@/data/site-content';
import { BracketFrame } from './BracketFrame';
import { Reveal } from './Reveal';

export function About() {
  return (
    <section id="about" className="relative overflow-hidden bg-obsidian px-8 py-32">
      <div
        aria-hidden="true"
        data-testid="about-blob"
        className="pointer-events-none absolute -left-40 -top-20 h-96 w-96 rounded-full bg-gradient-to-br from-ember/10 via-platinum/10 to-transparent blur-3xl animate-blob-drift"
      />
      <div className="relative mx-auto flex max-w-3xl flex-col gap-10">
        <Reveal>
          <h2 className="mb-4 text-sm uppercase tracking-[0.3em] text-platinum">
            <span className="font-mono">[ 01 ]</span> About
          </h2>
          <p className="border-l border-platinum/20 pl-6 text-lg leading-relaxed text-ice/90 md:text-xl">
            {siteContent.about.bio}
          </p>
        </Reveal>
        <Reveal delayMs={150}>
          <div className="relative border border-platinum/20 p-6">
            <BracketFrame />
            <dl className="grid grid-cols-3 gap-6">
              {siteContent.about.stats.map((stat) => (
                <div key={stat.label} className="group flex flex-col gap-1">
                  <dt className="w-fit border-b border-transparent text-xs uppercase tracking-[0.2em] text-platinum transition-colors duration-300 group-hover:border-ember">
                    {stat.label}
                  </dt>
                  <dd className="text-2xl font-light text-ice">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- About.test.tsx`
Expected: PASS (all tests, including the two new ones and the pre-existing `group-hover:border-ember` assertion).

- [ ] **Step 5: Commit**

```bash
git add components/About.tsx components/About.test.tsx
git commit -m "Add bracket-frame panel and glow blob to About section"
```

---

### Task 2: Music — glow blob

**Files:**
- Modify: `components/Music.tsx`
- Test: `components/Music.test.tsx`

**Interfaces:**
- Consumes: nothing new.
- Produces: `data-testid="music-blob"` element, referenced by no other task.

- [ ] **Step 1: Write the failing test**

Add to `components/Music.test.tsx` inside `describe('Music', ...)`:

```tsx
  it('renders a decorative glow blob behind the content', () => {
    render(<Music />);
    expect(screen.getByTestId('music-blob')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- Music.test.tsx`
Expected: FAIL — `Unable to find an element by: [data-testid="music-blob"]`.

- [ ] **Step 3: Implement**

In `components/Music.tsx`, change the opening of the returned JSX from:

```tsx
    <section id="music" className="bg-obsidian px-8 py-32">
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
```

to:

```tsx
    <section id="music" className="relative overflow-hidden bg-obsidian px-8 py-32">
      <div
        aria-hidden="true"
        data-testid="music-blob"
        className="pointer-events-none absolute -right-40 -top-20 h-96 w-96 rounded-full bg-gradient-to-br from-ember/10 via-platinum/10 to-transparent blur-3xl animate-blob-drift"
      />
      <div className="relative mx-auto flex max-w-3xl flex-col gap-8">
```

(The closing `</div></section>` at the bottom of the file is unchanged — the existing content `div` just gains one extra wrapping level from the new blob sibling, not extra nesting.)

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- Music.test.tsx`
Expected: PASS (all tests).

- [ ] **Step 5: Commit**

```bash
git add components/Music.tsx components/Music.test.tsx
git commit -m "Add glow blob to Music section"
```

---

### Task 3: Tour — bracket-frame rows + glow blob

**Files:**
- Modify: `components/Tour.tsx`
- Test: `components/Tour.test.tsx`

**Interfaces:**
- Consumes: `BracketFrame` (same as Task 1).
- Produces: `data-testid="tour-blob"`.

- [ ] **Step 1: Write the failing tests**

Add to `components/Tour.test.tsx` inside `describe('Tour with upcoming dates', ...)`, after the last `it`:

```tsx
  it('renders a decorative glow blob behind the content', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getByTestId('tour-blob')).toBeInTheDocument();
  });

  it('renders a bracket-frame overlay on each tour date row', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getAllByTestId('bracket-frame')).toHaveLength(mockTour.length);
  });
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- Tour.test.tsx`
Expected: FAIL — `Unable to find an element by: [data-testid="tour-blob"]`.

- [ ] **Step 3: Implement**

Replace the full contents of `components/Tour.tsx` with:

```tsx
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- Tour.test.tsx`
Expected: PASS (all tests, including `Tour.empty.test.tsx` — run `npm test -- Tour` to check both Tour test files).

- [ ] **Step 5: Commit**

```bash
git add components/Tour.tsx components/Tour.test.tsx
git commit -m "Add bracket-frame rows and glow blob to Tour section"
```

---

### Task 4: Contact — bracket-frame email panel

**Files:**
- Modify: `components/Contact.tsx`
- Test: `components/Contact.test.tsx`

**Interfaces:**
- Consumes: `BracketFrame` (same as Task 1).
- Produces: nothing new consumed elsewhere.

- [ ] **Step 1: Write the failing test**

Add to `components/Contact.test.tsx` inside `describe('Contact', ...)`:

```tsx
  it('wraps the email link in a bracket-frame panel', () => {
    render(<Contact />);
    expect(screen.getByTestId('bracket-frame')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- Contact.test.tsx`
Expected: FAIL — `Unable to find an element by: [data-testid="bracket-frame"]`.

- [ ] **Step 3: Implement**

Replace the full contents of `components/Contact.tsx` with:

```tsx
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- Contact.test.tsx`
Expected: PASS (all tests, including the pre-existing `contact-blob` and email-href assertions).

- [ ] **Step 5: Commit**

```bash
git add components/Contact.tsx components/Contact.test.tsx
git commit -m "Wrap Contact email link in a bracket-frame panel"
```

---

### Task 5: Generate the crystal divider image asset

**Files:**
- Create: `public/assets/icons/crystal-divider.png`

**Interfaces:**
- Consumes: the `generate_image` tool (available to the executing agent).
- Produces: a static PNG asset consumed by Task 6's `CrystalDivider` component.

This task has no code and no test cycle — it produces a binary asset, matching how `crystal-spotify.png`, `crystal-soundcloud.png`, and `crystal-youtube.png` were produced (see commit `ab62c94`).

- [ ] **Step 1: Generate the image**

Call the `generate_image` tool with a prompt describing: a thin, wide, horizontal decorative divider ornament — a faceted ice-blue/platinum crystal shard or line of small crystal facets, with a warm amber (ember) rim light catching one edge, rendered on a solid near-black (obsidian, `#0d0e10`) background, in the same photoreal glass/crystal material style as the existing three platform icons in `public/assets/icons/`. Wide aspect ratio (roughly 5:1, e.g. 1000x200px), centered composition, no text, no logos.

- [ ] **Step 2: Save the asset**

Save (or download, if the tool returns a hosted URL) the generated image to `public/assets/icons/crystal-divider.png`.

- [ ] **Step 3: Verify**

Run: `ls -la public/assets/icons/crystal-divider.png` (or `Get-ChildItem` on Windows)
Expected: file exists, non-zero size, same directory as the other three crystal icons.

- [ ] **Step 4: Commit**

```bash
git add public/assets/icons/crystal-divider.png
git commit -m "Add generated crystal divider image asset"
```

---

### Task 6: `CrystalDivider` component

**Files:**
- Create: `components/CrystalDivider.tsx`
- Test: `components/CrystalDivider.test.tsx`

**Interfaces:**
- Consumes: `public/assets/icons/crystal-divider.png` (Task 5).
- Produces: `CrystalDivider` component (no props), `data-testid="crystal-divider"` — consumed by Task 7.

- [ ] **Step 1: Write the failing test**

Create `components/CrystalDivider.test.tsx`:

```tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CrystalDivider } from './CrystalDivider';

describe('CrystalDivider', () => {
  it('renders a decorative divider image', () => {
    render(<CrystalDivider />);
    const divider = screen.getByTestId('crystal-divider');
    expect(divider).toBeInTheDocument();
    expect(divider.querySelector('img')).toHaveAttribute(
      'src',
      expect.stringContaining('crystal-divider')
    );
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- CrystalDivider.test.tsx`
Expected: FAIL — cannot find module `./CrystalDivider`.

- [ ] **Step 3: Implement**

Create `components/CrystalDivider.tsx`:

```tsx
import Image from 'next/image';

export function CrystalDivider() {
  return (
    <div
      aria-hidden="true"
      data-testid="crystal-divider"
      className="flex justify-center bg-obsidian py-6"
    >
      <Image
        src="/assets/icons/crystal-divider.png"
        alt=""
        width={1000}
        height={200}
        className="h-8 w-auto max-w-[70vw] object-contain opacity-70"
      />
    </div>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- CrystalDivider.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/CrystalDivider.tsx components/CrystalDivider.test.tsx
git commit -m "Add CrystalDivider component"
```

---

### Task 7: Insert `CrystalDivider` between sections

**Files:**
- Modify: `app/page.tsx`
- Test: `app/page.test.tsx`

**Interfaces:**
- Consumes: `CrystalDivider` (Task 6).

- [ ] **Step 1: Write the failing test**

Add to `app/page.test.tsx` inside `describe('Home page', ...)`:

```tsx
  it('renders three crystal dividers between About, Music, Gallery and Tour', () => {
    render(<Home />);
    expect(screen.getAllByTestId('crystal-divider')).toHaveLength(3);
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- page.test.tsx`
Expected: FAIL — 0 elements found, expected 3.

- [ ] **Step 3: Implement**

In `app/page.tsx`, add the import and insert `<CrystalDivider />` between `About`/`Music`, `Music`/`Gallery`, and `Gallery`/`Tour`:

```tsx
import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { Music } from '@/components/Music';
import { Gallery } from '@/components/Gallery';
import { Tour } from '@/components/Tour';
import { Contact } from '@/components/Contact';
import { SideNav } from '@/components/SideNav';
import { CrystalDivider } from '@/components/CrystalDivider';

export default function Home() {
  return (
    <>
      <div className="grain-overlay" aria-hidden="true" data-testid="grain-overlay" />
      <SideNav />
      <main>
        <Hero />
        <About />
        <CrystalDivider />
        <Music />
        <CrystalDivider />
        <Gallery />
        <CrystalDivider />
        <Tour />
        <Contact />
      </main>
    </>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- page.test.tsx`
Expected: PASS. Also run `npm test` (full suite) to confirm the section-order test (`['hero', 'about', 'music', 'gallery', 'tour', 'contact']`) still passes — `CrystalDivider` renders a `div`, not a `section`, so it does not appear in that list.

- [ ] **Step 5: Commit**

```bash
git add app/page.tsx app/page.test.tsx
git commit -m "Insert CrystalDivider between middle sections"
```

---

## Phase 2 — Crystal Card Hover CTA Pills

### Task 8: `useSupportsHover` hook + Music hover CTA pill

**Files:**
- Create: `lib/useSupportsHover.ts`
- Test: `lib/useSupportsHover.test.tsx`
- Modify: `components/Music.tsx`
- Test: `components/Music.test.tsx`

**Interfaces:**
- Produces: `useSupportsHover(): boolean` — consumed by Task 9 (Gallery).

This codebase has an established convention for testing thin `matchMedia`-based hooks directly: see `lib/usePrefersReducedMotion.test.tsx` — a small `TestComponent` renders the hook's return value into a `data-*` attribute, and the test swaps `window.matchMedia` before rendering. Follow that exact pattern for `useSupportsHover`.

- [ ] **Step 1: Write the failing tests**

Create `lib/useSupportsHover.test.tsx`:

```tsx
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useSupportsHover } from './useSupportsHover';

function TestComponent() {
  const supportsHover = useSupportsHover();
  return <div data-testid="target" data-supports-hover={supportsHover} />;
}

function mockMatchMedia(matches: boolean) {
  return ((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

describe('useSupportsHover', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it('returns true when the device supports hover', () => {
    window.matchMedia = mockMatchMedia(true);
    render(<TestComponent />);
    expect(screen.getByTestId('target')).toHaveAttribute('data-supports-hover', 'true');
  });

  it('returns false when the device does not support hover', () => {
    window.matchMedia = mockMatchMedia(false);
    render(<TestComponent />);
    expect(screen.getByTestId('target')).toHaveAttribute('data-supports-hover', 'false');
  });
});
```

Add to `components/Music.test.tsx` inside `describe('Music', ...)`:

```tsx
  it('renders a floating CTA pill on each platform card', () => {
    render(<Music />);
    expect(screen.getAllByText('OPEN ↗')).toHaveLength(3);
  });
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- useSupportsHover.test.tsx`
Expected: FAIL — cannot find module `./useSupportsHover`.

Run: `npm test -- Music.test.tsx`
Expected: FAIL — `Unable to find an element with the text: OPEN ↗`.

- [ ] **Step 3: Implement**

Create `lib/useSupportsHover.ts`:

```ts
'use client';

import { useEffect, useState } from 'react';

export function useSupportsHover(): boolean {
  const [supportsHover, setSupportsHover] = useState(true);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(hover: hover)');
    setSupportsHover(mediaQuery.matches);

    function handleChange(event: MediaQueryListEvent) {
      setSupportsHover(event.matches);
    }

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return supportsHover;
}
```

Replace the full contents of `components/Music.tsx` with:

```tsx
'use client';

import type { MouseEvent } from 'react';
import Image from 'next/image';
import { siteContent } from '@/data/site-content';
import { useSupportsHover } from '@/lib/useSupportsHover';
import { BracketFrame } from './BracketFrame';
import { Reveal } from './Reveal';

const platforms = [
  {
    key: 'spotify',
    cta: 'Open on Spotify',
    icon: '/assets/icons/crystal-spotify.png',
    iconAlt: 'Crystal play-arrow icon representing Spotify',
  },
  {
    key: 'soundcloud',
    cta: 'Listen on SoundCloud',
    icon: '/assets/icons/crystal-soundcloud.png',
    iconAlt: 'Crystal waveform icon representing SoundCloud',
  },
  {
    key: 'youtube',
    cta: 'Watch on YouTube',
    icon: '/assets/icons/crystal-youtube.png',
    iconAlt: 'Crystal sound-spark icon representing YouTube',
  },
] as const;

const PILL_BASE =
  'pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-ice px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-obsidian transition-opacity duration-200';

export function Music() {
  const { spotifyEmbedUrl, soundcloudUrl, youtubeUrl } = siteContent.music;
  const spotifyOpenUrl = spotifyEmbedUrl.replace('/embed/', '/');
  const hrefByKey: Record<(typeof platforms)[number]['key'], string> = {
    spotify: spotifyOpenUrl,
    soundcloud: soundcloudUrl,
    youtube: youtubeUrl,
  };
  const supportsHover = useSupportsHover();

  function handlePillMove(event: MouseEvent<HTMLAnchorElement>) {
    if (!supportsHover) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const pill = event.currentTarget.querySelector<HTMLElement>('[data-pill]');
    if (!pill) return;
    pill.style.left = `${event.clientX - bounds.left}px`;
    pill.style.top = `${event.clientY - bounds.top}px`;
  }

  return (
    <section id="music" className="relative overflow-hidden bg-obsidian px-8 py-32">
      <div
        aria-hidden="true"
        data-testid="music-blob"
        className="pointer-events-none absolute -right-40 -top-20 h-96 w-96 rounded-full bg-gradient-to-br from-ember/10 via-platinum/10 to-transparent blur-3xl animate-blob-drift"
      />
      <div className="relative mx-auto flex max-w-3xl flex-col gap-8">
        <Reveal className="flex flex-col gap-8">
          <h2 className="text-sm uppercase tracking-[0.3em] text-platinum">
            <span className="font-mono">[ 02 ]</span> Music
          </h2>
          <div className="rounded-xl shadow-[0_0_40px_-10px_rgba(201,145,90,0.25)]">
            <iframe
              title="Spotify player"
              src={spotifyEmbedUrl}
              width="100%"
              height="352"
              style={{ borderRadius: 12, border: 0 }}
              loading="lazy"
            />
          </div>
        </Reveal>
        <Reveal delayMs={150}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {platforms.map((platform, index) => (
              <a
                key={platform.key}
                href={hrefByKey[platform.key]}
                target="_blank"
                rel="noreferrer"
                aria-label={platform.cta}
                onMouseMove={handlePillMove}
                className="group relative flex flex-col items-center gap-4 border border-platinum/20 px-6 py-8 text-center transition-all duration-300 hover:scale-[1.02] hover:border-ember"
              >
                <BracketFrame />
                <span
                  aria-hidden="true"
                  className="absolute left-3 top-3 font-mono text-[10px] text-platinum/60 transition-colors duration-300 group-hover:text-ember"
                >
                  {`[${index + 1}]`}
                </span>
                <span
                  aria-hidden="true"
                  data-pill
                  className={`${PILL_BASE} ${
                    supportsHover
                      ? 'left-1/2 top-1/2 opacity-0 group-hover:opacity-100'
                      : 'bottom-3 left-1/2 top-auto opacity-100'
                  }`}
                >
                  OPEN ↗
                </span>
                <Image
                  src={platform.icon}
                  alt={platform.iconAlt}
                  width={64}
                  height={64}
                  className="h-16 w-16 object-contain"
                />
                <span className="text-xs uppercase tracking-[0.2em] text-ice">{platform.cta}</span>
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- useSupportsHover.test.tsx`
Expected: PASS (both tests).

Run: `npm test -- Music.test.tsx`
Expected: PASS (all tests).

- [ ] **Step 5: Commit**

```bash
git add lib/useSupportsHover.ts lib/useSupportsHover.test.tsx components/Music.tsx components/Music.test.tsx
git commit -m "Add cursor-tracked hover CTA pill to Music cards"
```

---

### Task 9: Gallery hover CTA pill

**Files:**
- Modify: `components/Gallery.tsx`
- Test: `components/Gallery.test.tsx`

**Interfaces:**
- Consumes: `useSupportsHover` (Task 8).

- [ ] **Step 1: Write the failing test**

Add to `components/Gallery.test.tsx` inside `describe('Gallery', ...)`:

```tsx
  it('renders a floating CTA pill on each thumbnail', () => {
    render(<Gallery />);
    expect(screen.getAllByText('VIEW ↗')).toHaveLength(siteContent.gallery.length);
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- Gallery.test.tsx`
Expected: FAIL — `Unable to find an element with the text: VIEW ↗`.

- [ ] **Step 3: Implement**

In `components/Gallery.tsx`:

1. Update the imports at the top of the file:

```tsx
'use client';

import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { siteContent } from '@/data/site-content';
import { useSupportsHover } from '@/lib/useSupportsHover';
import { BracketFrame } from './BracketFrame';
import { Reveal } from './Reveal';

const PILL_BASE =
  'pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-ice px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-obsidian transition-opacity duration-200';
```

2. Inside `export function Gallery()`, after `const selectedImage = ...` line, add:

```tsx
  const supportsHover = useSupportsHover();

  function handlePillMove(event: MouseEvent<HTMLButtonElement>) {
    if (!supportsHover) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const pill = event.currentTarget.querySelector<HTMLElement>('[data-pill]');
    if (!pill) return;
    pill.style.left = `${event.clientX - bounds.left}px`;
    pill.style.top = `${event.clientY - bounds.top}px`;
  }
```

3. Update the thumbnail `<button>` block (inside the `{images.map(...)}` loop) from:

```tsx
              <button
                type="button"
                aria-label={`View image: ${image.alt}`}
                onClick={() => setSelectedIndex(index)}
                className="group relative aspect-square w-full overflow-hidden bg-charcoal"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <BracketFrame />
                <span
                  aria-hidden="true"
                  className="absolute left-2 top-2 font-mono text-[10px] text-platinum/70 transition-colors duration-300 group-hover:text-ember"
                >
                  {`[${index + 1}]`}
                </span>
                <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-obsidian/90 to-transparent px-3 py-2 text-left text-xs text-ice transition-transform duration-300 group-hover:translate-y-0">
                  {image.alt}
                </span>
              </button>
```

to:

```tsx
              <button
                type="button"
                aria-label={`View image: ${image.alt}`}
                onClick={() => setSelectedIndex(index)}
                onMouseMove={handlePillMove}
                className="group relative aspect-square w-full overflow-hidden bg-charcoal"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <BracketFrame />
                <span
                  aria-hidden="true"
                  className="absolute left-2 top-2 font-mono text-[10px] text-platinum/70 transition-colors duration-300 group-hover:text-ember"
                >
                  {`[${index + 1}]`}
                </span>
                <span
                  aria-hidden="true"
                  data-pill
                  className={`${PILL_BASE} ${
                    supportsHover
                      ? 'left-1/2 top-1/2 opacity-0 group-hover:opacity-100'
                      : 'bottom-10 left-1/2 top-auto opacity-100'
                  }`}
                >
                  VIEW ↗
                </span>
                <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-obsidian/90 to-transparent px-3 py-2 text-left text-xs text-ice transition-transform duration-300 group-hover:translate-y-0">
                  {image.alt}
                </span>
              </button>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- Gallery.test.tsx`
Expected: PASS (all tests, including lightbox navigation tests — unaffected).

- [ ] **Step 5: Commit**

```bash
git add components/Gallery.tsx components/Gallery.test.tsx
git commit -m "Add cursor-tracked hover CTA pill to Gallery thumbnails"
```

---

## Phase 3 — Hero Scramble Reveal + Comet Sweep

### Task 10: `useScrambleReveal` hook

**Files:**
- Create: `lib/useScrambleReveal.ts`
- Test: `lib/useScrambleReveal.test.tsx`

**Interfaces:**
- Produces: `useScrambleReveal(target: string, active: boolean): string` — consumed by Task 11 (Hero).

This codebase tests hooks with a small `TestComponent` rendered via `render`/`screen`/`act` from `@testing-library/react` (see `lib/useReveal.test.tsx`, `lib/usePrefersReducedMotion.test.tsx`) rather than `renderHook`. Follow that convention — hence the `.tsx` extension (the test file contains JSX).

- [ ] **Step 1: Write the failing tests**

Create `lib/useScrambleReveal.test.tsx`:

```tsx
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { useScrambleReveal } from './useScrambleReveal';

function TestComponent({ target, active }: { target: string; active: boolean }) {
  const display = useScrambleReveal(target, active);
  return <div data-testid="target">{display}</div>;
}

describe('useScrambleReveal', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the target string immediately when inactive', () => {
    render(<TestComponent target="SWEEP J" active={false} />);
    expect(screen.getByTestId('target')).toHaveTextContent('SWEEP J');
  });

  it('resolves to the target string once the reveal completes', () => {
    vi.useFakeTimers();
    render(<TestComponent target="SWEEP J" active={true} />);

    act(() => {
      vi.advanceTimersByTime(60 * 'SWEEP J'.length + 200);
    });

    expect(screen.getByTestId('target')).toHaveTextContent('SWEEP J');
  });

  it('preserves spaces in the target string while scrambling', () => {
    vi.useFakeTimers();
    render(<TestComponent target="AB CD" active={true} />);

    act(() => {
      vi.advanceTimersByTime(10);
    });

    expect(screen.getByTestId('target').textContent?.[2]).toBe(' ');
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- useScrambleReveal.test.tsx`
Expected: FAIL — cannot find module `./useScrambleReveal`.

- [ ] **Step 3: Implement**

Create `lib/useScrambleReveal.ts`:

```ts
'use client';

import { useEffect, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const SCRAMBLE_INTERVAL_MS = 40;
const REVEAL_INTERVAL_MS = 60;

function randomGlyph(): string {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
}

function scramble(target: string, revealedCount: number): string {
  return target
    .split('')
    .map((char, index) => {
      if (char === ' ') return ' ';
      if (index < revealedCount) return target[index];
      return randomGlyph();
    })
    .join('');
}

export function useScrambleReveal(target: string, active: boolean): string {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (!active) {
      setDisplay(target);
      return;
    }

    let revealedCount = 0;
    setDisplay(scramble(target, 0));

    const scrambleId = setInterval(() => {
      setDisplay(scramble(target, revealedCount));
    }, SCRAMBLE_INTERVAL_MS);

    const revealId = setInterval(() => {
      revealedCount += 1;
      if (revealedCount >= target.length) {
        clearInterval(revealId);
        clearInterval(scrambleId);
        setDisplay(target);
      }
    }, REVEAL_INTERVAL_MS);

    return () => {
      clearInterval(scrambleId);
      clearInterval(revealId);
    };
  }, [target, active]);

  return display;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- useScrambleReveal.test.tsx`
Expected: PASS (all 3 tests).

- [ ] **Step 5: Commit**

```bash
git add lib/useScrambleReveal.ts lib/useScrambleReveal.test.tsx
git commit -m "Add useScrambleReveal hook"
```

---

### Task 11: Hero — scramble reveal + sparkle accent

**Files:**
- Modify: `components/Hero.tsx`
- Test: `components/Hero.test.tsx`

**Interfaces:**
- Consumes: `useScrambleReveal` (Task 10).

- [ ] **Step 1: Update the test mocks and verify the existing assertion still targets final text**

In `components/Hero.test.tsx`, add a mock for `usePrefersReducedMotion` so the name renders in its final (non-scrambling) state deterministically, matching how `useReveal` and `useParallax` are already mocked:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Hero } from './Hero';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

vi.mock('@/lib/useParallax', () => ({
  useParallax: () => 0,
}));

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => true,
}));

describe('Hero', () => {
  it('renders the DJ name and tagline from site content', () => {
    render(<Hero />);
    expect(screen.getByRole('heading', { name: 'SWEEP J' })).toBeInTheDocument();
    expect(screen.getByText('Electronic / Selector')).toBeInTheDocument();
  });

  it('renders the hero section with id="hero" for anchor navigation', () => {
    render(<Hero />);
    expect(document.getElementById('hero')).toBeInTheDocument();
  });

  it('renders a scroll cue indicator', () => {
    render(<Hero />);
    expect(screen.getByTestId('scroll-cue')).toBeInTheDocument();
  });

  it('renders a particle field behind the hero content', () => {
    render(<Hero />);
    expect(screen.getByTestId('particle-field')).toBeInTheDocument();
  });
});
```

(`usePrefersReducedMotion` mocked to `true` here makes `useScrambleReveal`'s `active` flag `false`, so the heading's accessible name is immediately `'SWEEP J'` — no timer-dependent scrambling to account for in this file. Scrambling behavior itself is already covered by `lib/useScrambleReveal.test.ts`.)

- [ ] **Step 2: Run tests to verify current behavior (should still pass — this step confirms the mock doesn't break anything before Step 3's implementation change)**

Run: `npm test -- Hero.test.tsx`
Expected: PASS (no implementation change yet, just an added mock).

- [ ] **Step 3: Implement**

In `components/Hero.tsx`, add the import and use the hook. Change:

```tsx
import { useParallax } from '@/lib/useParallax';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';
import { siteContent } from '@/data/site-content';
import { ParticleField } from './ParticleField';
import { Reveal } from './Reveal';
```

to:

```tsx
import { useParallax } from '@/lib/useParallax';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';
import { useScrambleReveal } from '@/lib/useScrambleReveal';
import { siteContent } from '@/data/site-content';
import { ParticleField } from './ParticleField';
import { Reveal } from './Reveal';
```

Inside `export function Hero()`, after the `const prefersReducedMotion = usePrefersReducedMotion();` line, add:

```tsx
  const displayName = useScrambleReveal(siteContent.hero.name, !prefersReducedMotion);
```

Change the `<motion.h1>` block from:

```tsx
          <motion.h1
            initial={prefersReducedMotion ? false : { filter: 'blur(12px)', opacity: 0 }}
            animate={{ filter: 'blur(0px)', opacity: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="text-5xl font-light tracking-[0.2em] text-ice md:text-7xl"
          >
            {siteContent.hero.name}
          </motion.h1>
```

to:

```tsx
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- Hero.test.tsx`
Expected: PASS (all tests). The sparkle span is `aria-hidden="true"`, so the heading's accessible name remains exactly `displayName` (`'SWEEP J'` when reduced motion is mocked true).

- [ ] **Step 5: Commit**

```bash
git add components/Hero.tsx components/Hero.test.tsx
git commit -m "Add scramble-reveal name animation and sparkle accent to Hero"
```

---

### Task 12: `CometSweep` component

**Files:**
- Create: `components/CometSweep.tsx`
- Test: `components/CometSweep.test.tsx`

**Interfaces:**
- Consumes: `usePrefersReducedMotion` (existing).
- Produces: `CometSweep` component (no props), `data-testid="comet-sweep"` — consumed by Task 13.

- [ ] **Step 1: Write the failing test**

Create `components/CometSweep.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CometSweep } from './CometSweep';

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => false,
}));

describe('CometSweep', () => {
  it('renders a decorative canvas element', () => {
    render(<CometSweep />);
    const canvas = screen.getByTestId('comet-sweep');
    expect(canvas.tagName).toBe('CANVAS');
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- CometSweep.test.tsx`
Expected: FAIL — cannot find module `./CometSweep`.

- [ ] **Step 3: Implement**

Create `components/CometSweep.tsx`:

```tsx
'use client';

import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';

const COMET_COUNT = 3;
const DURATION_MS = 1400;
const STAGGER_MS = 120;

interface Comet {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  delayMs: number;
  radius: number;
}

function createComets(width: number, height: number): Comet[] {
  return Array.from({ length: COMET_COUNT }, (_, index) => ({
    startX: width * (0.75 + Math.random() * 0.2),
    startY: height * (Math.random() * 0.15),
    endX: width * (Math.random() * 0.2),
    endY: height * (0.65 + Math.random() * 0.2),
    delayMs: index * STAGGER_MS,
    radius: Math.random() * 1 + 1.2,
  }));
}

export function CometSweep() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width;
    canvas.height = height;

    const comets = createComets(width, height);
    const startTime = performance.now();
    const totalDuration = DURATION_MS + COMET_COUNT * STAGGER_MS;
    let frameId: number;

    function tick(now: number) {
      const elapsed = now - startTime;
      ctx!.clearRect(0, 0, width, height);

      for (const comet of comets) {
        const localElapsed = elapsed - comet.delayMs;
        if (localElapsed < 0 || localElapsed > DURATION_MS) continue;
        const progress = localElapsed / DURATION_MS;
        const x = comet.startX + (comet.endX - comet.startX) * progress;
        const y = comet.startY + (comet.endY - comet.startY) * progress;
        const opacity = Math.sin(progress * Math.PI);

        ctx!.beginPath();
        ctx!.arc(x, y, comet.radius, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(230, 237, 240, ${opacity})`;
        ctx!.fill();
      }

      if (elapsed < totalDuration) {
        frameId = requestAnimationFrame(tick);
      }
    }
    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="comet-sweep"
      className="pointer-events-none absolute inset-0"
    />
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- CometSweep.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/CometSweep.tsx components/CometSweep.test.tsx
git commit -m "Add CometSweep component"
```

---

### Task 13: Hero — integrate `CometSweep`

**Files:**
- Modify: `components/Hero.tsx`
- Test: `components/Hero.test.tsx`

**Interfaces:**
- Consumes: `CometSweep` (Task 12).

- [ ] **Step 1: Write the failing test**

Add to `components/Hero.test.tsx` inside `describe('Hero', ...)`. This requires overriding the `usePrefersReducedMotion` mock to `false` for this one test only, since `CometSweep` renders nothing when reduced motion is preferred (and the file-level mock from Task 11 sets it to `true`). Use `vi.doMock` with `vi.resetModules` for an isolated import:

```tsx
  it('renders a comet sweep transition on top of the hero', async () => {
    vi.resetModules();
    vi.doMock('@/lib/usePrefersReducedMotion', () => ({
      usePrefersReducedMotion: () => false,
    }));
    const { Hero: HeroWithMotion } = await import('./Hero');
    render(<HeroWithMotion />);
    expect(screen.getByTestId('comet-sweep')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- Hero.test.tsx`
Expected: FAIL — `Unable to find an element by: [data-testid="comet-sweep"]`.

- [ ] **Step 3: Implement**

In `components/Hero.tsx`, add the import:

```tsx
import { ParticleField } from './ParticleField';
import { CometSweep } from './CometSweep';
import { Reveal } from './Reveal';
```

Add `<CometSweep />` next to the existing `<ParticleField />` call:

```tsx
      <ParticleField />
      <CometSweep />
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- Hero.test.tsx`
Expected: PASS (all tests, including the pre-existing ones — the file-level mock still applies to those, and the one test using `vi.doMock` gets its own isolated module graph).

- [ ] **Step 5: Commit**

```bash
git add components/Hero.tsx components/Hero.test.tsx
git commit -m "Add CometSweep transition to Hero"
```

---

## Phase 4 — Slogan Slab

### Task 14: `site-content` — add `slogan` field

**Files:**
- Modify: `data/site-content.ts`
- Test: `data/site-content.test.ts`

**Interfaces:**
- Produces: `siteContent.slogan.lineOne` / `siteContent.slogan.lineTwo` — consumed by Task 15.

- [ ] **Step 1: Write the failing test**

Add to `data/site-content.test.ts` inside `describe('siteContent', ...)`:

```ts
  it('has a two-line slogan', () => {
    expect(siteContent.slogan.lineOne.length).toBeGreaterThan(0);
    expect(siteContent.slogan.lineTwo.length).toBeGreaterThan(0);
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- site-content.test.ts`
Expected: FAIL — `TypeError: Cannot read properties of undefined (reading 'lineOne')`.

- [ ] **Step 3: Implement**

In `data/site-content.ts`, add `slogan` to the `SiteContent` interface:

```ts
export interface SiteContent {
  hero: {
    name: string;
    tagline: string;
    photoSrc: string;
  };
  slogan: {
    lineOne: string;
    lineTwo: string;
  };
  about: {
```

and to the `siteContent` object, right after the `hero` block:

```ts
  hero: {
    name: 'SWEEP J',
    tagline: 'Electronic / Selector',
    photoSrc: '/assets/profile.jpg',
  },
  slogan: {
    lineOne: 'EVERYONE WANTS.',
    lineTwo: "EVERYONE'S ONE.",
  },
  about: {
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- site-content.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add data/site-content.ts data/site-content.test.ts
git commit -m "Add slogan field to site content"
```

---

### Task 15: `SloganSlab` component

**Files:**
- Create: `components/SloganSlab.tsx`
- Test: `components/SloganSlab.test.tsx`

**Interfaces:**
- Consumes: `siteContent.slogan` (Task 14), `Reveal` (existing).
- Produces: `SloganSlab` component (no props) — consumed by Task 16.

- [ ] **Step 1: Write the failing test**

Create `components/SloganSlab.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SloganSlab } from './SloganSlab';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
}));

describe('SloganSlab', () => {
  it('renders both slogan lines from site content', () => {
    render(<SloganSlab />);
    expect(screen.getByText(siteContent.slogan.lineOne)).toBeInTheDocument();
    expect(screen.getByText(siteContent.slogan.lineTwo)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- SloganSlab.test.tsx`
Expected: FAIL — cannot find module `./SloganSlab`.

- [ ] **Step 3: Implement**

Create `components/SloganSlab.tsx`:

```tsx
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
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- SloganSlab.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/SloganSlab.tsx components/SloganSlab.test.tsx
git commit -m "Add SloganSlab component"
```

---

### Task 16: Insert `SloganSlab` between Hero and About

**Files:**
- Modify: `app/page.tsx`
- Test: `app/page.test.tsx`

**Interfaces:**
- Consumes: `SloganSlab` (Task 15).

- [ ] **Step 1: Write the failing test**

Add to `app/page.test.tsx` inside `describe('Home page', ...)`. Import `siteContent` at the top of the file first:

```tsx
import { siteContent } from '@/data/site-content';
```

Then add the test:

```tsx
  it('renders the slogan slab between Hero and About', () => {
    render(<Home />);
    expect(screen.getByText(siteContent.slogan.lineOne)).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- page.test.tsx`
Expected: FAIL — `Unable to find an element with the text: EVERYONE WANTS.`.

- [ ] **Step 3: Implement**

In `app/page.tsx`, add the import and insert `<SloganSlab />` between `<Hero />` and `<About />`:

```tsx
import { Hero } from '@/components/Hero';
import { SloganSlab } from '@/components/SloganSlab';
import { About } from '@/components/About';
import { Music } from '@/components/Music';
import { Gallery } from '@/components/Gallery';
import { Tour } from '@/components/Tour';
import { Contact } from '@/components/Contact';
import { SideNav } from '@/components/SideNav';
import { CrystalDivider } from '@/components/CrystalDivider';

export default function Home() {
  return (
    <>
      <div className="grain-overlay" aria-hidden="true" data-testid="grain-overlay" />
      <SideNav />
      <main>
        <Hero />
        <SloganSlab />
        <About />
        <CrystalDivider />
        <Music />
        <CrystalDivider />
        <Gallery />
        <CrystalDivider />
        <Tour />
        <Contact />
      </main>
    </>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- page.test.tsx`
Expected: PASS. `SloganSlab` renders a `div`, not a `section`, so the existing `['hero', 'about', 'music', 'gallery', 'tour', 'contact']` section-order assertion is unaffected.

- [ ] **Step 5: Commit**

```bash
git add app/page.tsx app/page.test.tsx
git commit -m "Insert SloganSlab between Hero and About"
```

---

## Phase 5 — Intro Boot Sequence

### Task 17: `IntroSequence` component

**Files:**
- Create: `components/IntroSequence.tsx`
- Test: `components/IntroSequence.test.tsx`
- Test: `components/IntroSequence.reduced-motion.test.tsx`

**Interfaces:**
- Consumes: `usePrefersReducedMotion` (existing).
- Produces: `IntroSequence` component (no props), `data-testid="intro-sequence"` — consumed by Task 18.

- [ ] **Step 1: Write the failing tests**

Create `components/IntroSequence.test.tsx`:

```tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { ReactNode, ComponentProps } from 'react';
import { IntroSequence } from './IntroSequence';

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => false,
}));

type MotionDivProps = ComponentProps<'div'> & {
  initial?: unknown;
  animate?: unknown;
  exit?: unknown;
  transition?: unknown;
};

vi.mock('motion/react', () => ({
  motion: {
    div: ({ initial: _initial, animate: _animate, exit: _exit, transition: _transition, children, ...rest }: MotionDivProps) => (
      <div {...rest}>{children}</div>
    ),
  },
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

describe('IntroSequence', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('renders the boot sequence overlay on first visit', () => {
    render(<IntroSequence />);
    expect(screen.getByTestId('intro-sequence')).toBeInTheDocument();
    expect(screen.getByText('[ SYSTEM_READY ]')).toBeInTheDocument();
  });

  it('does not render again once the intro has already played this session', () => {
    sessionStorage.setItem('introPlayed', '1');
    render(<IntroSequence />);
    expect(screen.queryByTestId('intro-sequence')).not.toBeInTheDocument();
  });

  it('dismisses immediately and records the session flag when the skip button is clicked', () => {
    render(<IntroSequence />);
    fireEvent.click(screen.getByLabelText('Skip intro'));
    expect(screen.queryByTestId('intro-sequence')).not.toBeInTheDocument();
    expect(sessionStorage.getItem('introPlayed')).toBe('1');
  });

  it('dismisses when the Escape key is pressed', () => {
    render(<IntroSequence />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('intro-sequence')).not.toBeInTheDocument();
  });
});
```

Create `components/IntroSequence.reduced-motion.test.tsx`:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { IntroSequence } from './IntroSequence';

vi.mock('@/lib/usePrefersReducedMotion', () => ({
  usePrefersReducedMotion: () => true,
}));

vi.mock('motion/react', () => ({
  motion: {
    div: (props: Record<string, unknown> & { children?: ReactNode }) => {
      const { initial: _initial, animate: _animate, exit: _exit, transition: _transition, children, ...rest } = props;
      return <div {...rest}>{children}</div>;
    },
  },
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

describe('IntroSequence with reduced motion', () => {
  it('skips the boot sequence entirely', () => {
    render(<IntroSequence />);
    expect(screen.queryByTestId('intro-sequence')).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- IntroSequence`
Expected: FAIL — cannot find module `./IntroSequence`.

- [ ] **Step 3: Implement**

Create `components/IntroSequence.tsx`:

```tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';

const SPHERE_PARTICLE_COUNT = 140;
const SPHERE_RADIUS_RATIO = 0.28;
const ASSEMBLE_MS = 1200;
const WORDMARK_DELAY_MS = 1400;
const HOLD_MS = 800;
const TOTAL_MS = WORDMARK_DELAY_MS + HOLD_MS;

interface SphereParticle {
  startX: number;
  startY: number;
  angle: number;
  radius: number;
}

function createSphereParticles(width: number, height: number): SphereParticle[] {
  const sphereRadius = Math.min(width, height) * SPHERE_RADIUS_RATIO;
  return Array.from({ length: SPHERE_PARTICLE_COUNT }, () => ({
    startX: Math.random() * width,
    startY: Math.random() * height,
    angle: Math.random() * Math.PI * 2,
    radius: sphereRadius * Math.sqrt(Math.random()),
  }));
}

export function IntroSequence() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion) {
      setPhase('done');
      return;
    }
    if (typeof window === 'undefined' || sessionStorage.getItem('introPlayed')) {
      setPhase('done');
      return;
    }
    setPhase('playing');
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (phase !== 'playing') return;

    function finish() {
      sessionStorage.setItem('introPlayed', '1');
      setPhase('done');
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') finish();
    }

    document.body.style.overflow = 'hidden';
    const timeoutId = setTimeout(finish, TOTAL_MS);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      clearTimeout(timeoutId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width;
    canvas.height = height;
    const particles = createSphereParticles(width, height);
    const centerX = width / 2;
    const centerY = height / 2;
    const startTime = performance.now();
    let frameId: number;

    function tick(now: number) {
      const progress = Math.min((now - startTime) / ASSEMBLE_MS, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      ctx!.clearRect(0, 0, width, height);

      for (const particle of particles) {
        const targetX = centerX + Math.cos(particle.angle) * particle.radius;
        const targetY = centerY + Math.sin(particle.angle) * particle.radius;
        const x = particle.startX + (targetX - particle.startX) * eased;
        const y = particle.startY + (targetY - particle.startY) * eased;

        ctx!.beginPath();
        ctx!.arc(x, y, 1, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(230, 237, 240, ${0.3 + eased * 0.5})`;
        ctx!.fill();
      }

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    }
    frameId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frameId);
  }, [phase]);

  function handleSkip() {
    sessionStorage.setItem('introPlayed', '1');
    setPhase('done');
  }

  return (
    <AnimatePresence>
      {phase === 'playing' && (
        <motion.div
          role="dialog"
          aria-label="Site intro"
          data-testid="intro-sequence"
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-obsidian"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          onClick={handleSkip}
        >
          <span className="absolute left-6 top-6 font-mono text-[10px] text-platinum/60">
            [ SYSTEM_READY ]
          </span>
          <button
            type="button"
            aria-label="Skip intro"
            onClick={(event) => {
              event.stopPropagation();
              handleSkip();
            }}
            className="absolute bottom-6 right-6 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum/60 transition-colors duration-300 hover:text-ember"
          >
            Skip
          </button>
          <canvas ref={canvasRef} aria-hidden="true" className="h-64 w-64" />
          <div className="mt-4 flex flex-col items-center gap-1 font-mono text-xs uppercase tracking-[0.3em] text-ice">
            <span>/ SWEEP J</span>
            <span className="text-platinum/60">Initializing —</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test -- IntroSequence`
Expected: PASS (both test files, 5 tests total).

- [ ] **Step 5: Commit**

```bash
git add components/IntroSequence.tsx components/IntroSequence.test.tsx components/IntroSequence.reduced-motion.test.tsx
git commit -m "Add IntroSequence boot animation component"
```

---

### Task 18: Insert `IntroSequence` into the page

**Files:**
- Modify: `app/page.tsx`
- Test: `app/page.test.tsx`

**Interfaces:**
- Consumes: `IntroSequence` (Task 17).

- [ ] **Step 1: Write the failing test**

Add to `app/page.test.tsx`, inside `describe('Home page', ...)`. Add a `beforeEach` at the top of the `describe` block so every *other* test in the file runs with the intro already "played" (keeping them focused on section layout, not the intro overlay), then add one dedicated test that explicitly clears the flag to verify the intro wires up on a first-ever visit:

```tsx
  beforeEach(() => {
    sessionStorage.setItem('introPlayed', '1');
  });

  it('renders the intro sequence overlay on a first-ever visit', () => {
    sessionStorage.removeItem('introPlayed');
    render(<Home />);
    expect(screen.getByTestId('intro-sequence')).toBeInTheDocument();
  });
```

Add the `beforeEach` import if not already present:

```tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- page.test.tsx`
Expected: FAIL — `Unable to find an element by: [data-testid="intro-sequence"]` (the component isn't rendered in `page.tsx` yet).

- [ ] **Step 3: Implement**

In `app/page.tsx`, add the import and render `<IntroSequence />` as the first child, before the grain overlay:

```tsx
import { Hero } from '@/components/Hero';
import { SloganSlab } from '@/components/SloganSlab';
import { About } from '@/components/About';
import { Music } from '@/components/Music';
import { Gallery } from '@/components/Gallery';
import { Tour } from '@/components/Tour';
import { Contact } from '@/components/Contact';
import { SideNav } from '@/components/SideNav';
import { CrystalDivider } from '@/components/CrystalDivider';
import { IntroSequence } from '@/components/IntroSequence';

export default function Home() {
  return (
    <>
      <IntroSequence />
      <div className="grain-overlay" aria-hidden="true" data-testid="grain-overlay" />
      <SideNav />
      <main>
        <Hero />
        <SloganSlab />
        <About />
        <CrystalDivider />
        <Music />
        <CrystalDivider />
        <Gallery />
        <CrystalDivider />
        <Tour />
        <Contact />
      </main>
    </>
  );
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test` (full suite)
Expected: PASS — every test file in the project, including `page.test.tsx`'s pre-existing section-order/side-nav/grain-overlay tests (all still pass with `introPlayed` pre-set via `beforeEach`, so `IntroSequence` renders `null`/no overlay and doesn't interfere).

- [ ] **Step 5: Verify the production build**

Run: `npm run build`
Expected: build succeeds with no TypeScript or lint errors.

- [ ] **Step 6: Commit**

```bash
git add app/page.tsx app/page.test.tsx
git commit -m "Wire IntroSequence into the page as the first-visit boot sequence"
```

---

## Final Verification

After Task 18, run the full check once more from the repo root:

```bash
npm test
npm run build
```

Both must pass. Then manually verify in a browser (`npm run dev`, visit `http://localhost:3000`):
1. First load in a fresh/incognito session shows the intro boot sequence, which auto-dismisses into the Hero.
2. Reloading the page does *not* replay the intro (same session).
3. Hero name does a brief scramble-in with a diagonal comet streak, then settles.
4. Scrolling reveals the slogan slab, then About/Music/Gallery/Tour with bracket frames, glow blobs, and crystal dividers between them, then Contact.
5. Hovering a Music card or Gallery thumbnail shows a cursor-tracked "OPEN ↗" / "VIEW ↗" pill.
6. With OS-level "reduce motion" enabled, the intro is skipped entirely and the Hero name/comet appear in their final state with no animation.
