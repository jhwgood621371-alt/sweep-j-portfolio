# Design Polish Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an ember accent color, film-grain texture, section numbering, and Motion-powered micro-interactions (magnetic hover, mouse-tilt, gallery lightbox transitions/navigation, hover reveals) across the Sweep J one-page DJ portfolio, without changing the monotone palette or section layout structure.

**Architecture:** Each section component (`Hero`, `About`, `Music`, `Gallery`, `Tour`, `Contact`, `SideNav`) gets a self-contained visual/interaction upgrade layered on top of its existing markup. A new `ember` design token and two CSS-only grain classes are added once in `app/globals.css` and consumed by later tasks. The `motion` package is installed once and used only where physics-based interaction genuinely earns its cost: Gallery's lightbox transitions/navigation, Hero's mouse-tilt, and Contact's magnetic email link. Everywhere else (hover color/scale/underline changes, the SideNav label reveal, the Tour divider line-draw) is done with plain Tailwind CSS transitions — no library needed, no added test risk.

**Deviation from the design spec:** [`docs/superpowers/specs/2026-07-18-design-polish-design.md`](../specs/2026-07-18-design-polish-design.md) §2 proposed reimplementing `useReveal`/`useParallax` on top of Motion's `whileInView`/`useScroll`. This plan keeps `lib/useReveal.ts`, `lib/useParallax.ts`, `components/Reveal.tsx`, and `lib/useActiveSection.ts` **unchanged**. Every existing section test mocks `@/lib/useReveal` (and several mock `@/lib/useParallax`) expecting the current `{ ref, isVisible }` / `number` shapes — rewriting those hooks' internals would force every existing test file to change for a purely internal implementation swap with no visible difference (the fade/slide reveal already looks and behaves the same either way). All visible outcomes promised in spec §3 are still delivered; only the "how" for the reveal/scroll-parallax plumbing specifically is left as-is. Motion is still a real new dependency used for three concrete, high-value interactions (see Architecture above).

**Tech Stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Vitest + Testing Library, `motion` (npm package, imported from `motion/react`).

## Global Constraints

- Keep the existing monotone palette (`obsidian`/`charcoal`/`platinum`/`ice`); the new `ember` token is used only for interactive/hover accents, never as a base background or body text color.
- Do not change section layout structure (`max-w-3xl`/`max-w-5xl` centered columns, existing padding/section order) — detail-layer changes only.
- Do not modify `lib/useReveal.ts`, `lib/useParallax.ts`, `lib/parallax.ts`, `lib/useActiveSection.ts`, or `components/Reveal.tsx` — every section's existing tests depend on their current shape.
- `motion` is a real dependency (`npm install motion`, imported as `motion/react`) — do not substitute a different animation library.
- Grain texture is pure CSS (inline SVG data URI via a `--grain-texture` custom property) — no new image assets.
- No custom cursor, no page-load/route-transition animation, no mobile/responsive breakpoint redesign — out of scope per the spec.
- `npm test` and `npm run build` must both pass after every task.

---

## Task 1: Foundation — ember token, grain overlay, `motion` dependency

**Files:**
- Modify: `app/globals.css`
- Modify: `app/page.tsx`
- Modify: `app/page.test.tsx`
- Modify: `vitest.setup.ts`
- Modify: `package.json` (via `npm install`)

**Interfaces:**
- Produces: CSS custom property `--color-ember` (and the Tailwind utilities Tailwind v4 auto-generates from it: `bg-ember`, `text-ember`, `border-ember`, `ring-ember`, `decoration-ember`, `from-ember`, etc.), CSS custom property `--grain-texture`, CSS class `.grain-overlay`, the `motion` package, and a global `window.matchMedia` polyfill — all consumed by Tasks 2–8. The `matchMedia` polyfill exists because jsdom does not implement it, and the `motion` library's reduced-motion detection calls it internally; without the polyfill, any test that renders a real (unmocked) `motion` component (Tasks 6 and 7) can throw `TypeError: window.matchMedia is not a function`.

- [ ] **Step 1: Write the failing test**

Change the import line in `app/page.test.tsx` from:

```tsx
import { render } from '@testing-library/react';
```

to:

```tsx
import { render, screen } from '@testing-library/react';
```

Then add to the end of the `describe('Home page', ...)` block:

```tsx
  it('renders a fixed grain overlay above the page content', () => {
    render(<Home />);
    expect(screen.getByTestId('grain-overlay')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- page.test.tsx`
Expected: FAIL — `Unable to find an element by: [data-testid="grain-overlay"]`

- [ ] **Step 3: Add the ember token and grain CSS**

Replace the full contents of `app/globals.css` with:

```css
@import "tailwindcss";

@theme {
  --color-obsidian: #0d0e10;
  --color-charcoal: #1e2124;
  --color-platinum: #9fb1bd;
  --color-ice: #e6edf0;
  --color-ember: #c9915a;
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
}

:root {
  --grain-texture: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

html {
  scroll-behavior: smooth;
}

.grain-overlay {
  position: fixed;
  inset: 0;
  z-index: 40;
  pointer-events: none;
  opacity: 0.05;
  mix-blend-mode: overlay;
  background-image: var(--grain-texture);
}
```

- [ ] **Step 4: Render the overlay in the page**

Replace the full contents of `app/page.tsx` with:

```tsx
import { Hero } from '@/components/Hero';
import { About } from '@/components/About';
import { Music } from '@/components/Music';
import { Gallery } from '@/components/Gallery';
import { Tour } from '@/components/Tour';
import { Contact } from '@/components/Contact';
import { SideNav } from '@/components/SideNav';

export default function Home() {
  return (
    <>
      <div className="grain-overlay" aria-hidden="true" data-testid="grain-overlay" />
      <SideNav />
      <main>
        <Hero />
        <About />
        <Music />
        <Gallery />
        <Tour />
        <Contact />
      </main>
    </>
  );
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm test -- page.test.tsx`
Expected: PASS (3 tests)

- [ ] **Step 6: Install the `motion` package**

Run: `npm install motion`
Expected: `package.json` gains a `"motion": "^12.x.x"` entry under `dependencies`; `package-lock.json` updates.

- [ ] **Step 7: Add the `matchMedia` polyfill**

Replace the full contents of `vitest.setup.ts` with:

```ts
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});

if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
```

- [ ] **Step 8: Run the full suite and build to confirm nothing else broke**

Run: `npm test`
Expected: all test files pass (baseline was 14 files / 40 tests; now 14 files / 41 tests)

Run: `npm run build`
Expected: build succeeds with no type errors

- [ ] **Step 9: Commit**

```bash
git add app/globals.css app/page.tsx app/page.test.tsx vitest.setup.ts package.json package-lock.json
git commit -m "Add ember accent token, grain overlay, matchMedia polyfill, and motion dependency"
```

---

## Task 2: SideNav — hover label reveal + active dot ring

**Files:**
- Modify: `components/SideNav.tsx`
- Modify: `components/SideNav.test.tsx`

**Interfaces:**
- Consumes: `--color-ember` Tailwind utilities from Task 1 (`bg-ember`, `ring-ember`).
- Produces: no new exports; `SideNav`'s public behavior (rendered buttons, `aria-label`, `aria-current`, click-to-scroll) is unchanged.

- [ ] **Step 1: Write the failing tests**

Add to the end of the `describe('SideNav', ...)` block in `components/SideNav.test.tsx`:

```tsx
  it('renders the section label hidden by default for inactive sections', () => {
    render(<SideNav />);
    expect(screen.getByText('About').className).toContain('opacity-0');
  });

  it('shows the label immediately for the active section', () => {
    render(<SideNav />);
    expect(screen.getByText('Music').className).toContain('opacity-100');
  });

  it('applies the active ring styling to the current section dot', () => {
    render(<SideNav />);
    expect(screen.getByLabelText('Go to Music').className).toContain('ring-ember');
  });
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- SideNav.test.tsx`
Expected: FAIL — `getByText('About')` and `getByText('Music')` find nothing (no label text currently rendered), so all three new tests fail.

- [ ] **Step 3: Implement the label reveal and active ring**

Replace the full contents of `components/SideNav.tsx` with:

```tsx
'use client';

import { useActiveSection } from '@/lib/useActiveSection';

const SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'music', label: 'Music' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'tour', label: 'Tour' },
  { id: 'contact', label: 'Contact' },
];

export function SideNav() {
  const activeId = useActiveSection(SECTIONS.map((s) => s.id));

  function handleClick(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <nav
      aria-label="Section navigation"
      className="fixed right-6 top-1/2 z-50 hidden -translate-y-1/2 flex-col gap-4 md:flex"
    >
      {SECTIONS.map((section) => {
        const isActive = activeId === section.id;
        return (
          <div key={section.id} className="group flex items-center justify-end gap-3">
            <span
              className={`text-xs uppercase tracking-[0.2em] text-ice transition-all duration-300 ${
                isActive
                  ? 'translate-x-0 opacity-100'
                  : 'translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
              }`}
            >
              {section.label}
            </span>
            <button
              type="button"
              aria-label={`Go to ${section.label}`}
              aria-current={isActive ? 'true' : undefined}
              onClick={() => handleClick(section.id)}
              className={`h-2 w-2 shrink-0 rounded-full transition-all duration-300 ${
                isActive
                  ? 'scale-125 bg-ember ring-2 ring-ember/40 ring-offset-2 ring-offset-obsidian'
                  : 'bg-platinum/40 group-hover:bg-ice'
              }`}
            />
          </div>
        );
      })}
    </nav>
  );
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- SideNav.test.tsx`
Expected: PASS (6 tests)

- [ ] **Step 5: Commit**

```bash
git add components/SideNav.tsx components/SideNav.test.tsx
git commit -m "Add hover label reveal and active ring to SideNav"
```

---

## Task 3: About — numbering, stat hover underline, bio accent line

**Files:**
- Modify: `components/About.tsx`
- Modify: `components/About.test.tsx`

**Interfaces:**
- Consumes: `--color-ember` Tailwind utilities from Task 1.
- Produces: no new exports; `About`'s existing content (bio text, stat labels/values, `id="about"`) is unchanged.

- [ ] **Step 1: Write the failing tests**

Add to the end of the `describe('About', ...)` block in `components/About.test.tsx`:

```tsx
  it('renders the section eyebrow numbering as a heading', () => {
    render(<About />);
    expect(screen.getByRole('heading', { name: '01 — About' })).toBeInTheDocument();
  });

  it('applies a hover-triggered underline class to each stat label', () => {
    render(<About />);
    const label = screen.getByText(siteContent.about.stats[0].label);
    expect(label.className).toContain('group-hover:border-ember');
  });
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- About.test.tsx`
Expected: FAIL — no heading named `01 — About` exists yet, and the stat label has no `group-hover:border-ember` class.

- [ ] **Step 3: Implement the numbering, hover underline, and accent line**

Replace the full contents of `components/About.tsx` with:

```tsx
'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';

export function About() {
  return (
    <section id="about" className="bg-obsidian px-8 py-32">
      <div className="mx-auto flex max-w-3xl flex-col gap-10">
        <Reveal>
          <h2 className="mb-4 text-xs uppercase tracking-[0.3em] text-platinum">01 — About</h2>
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
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- About.test.tsx`
Expected: PASS (5 tests)

- [ ] **Step 5: Commit**

```bash
git add components/About.tsx components/About.test.tsx
git commit -m "Add eyebrow numbering, stat hover underline, and bio accent line to About"
```

---

## Task 4: Music — numbering, button hover, iframe glow frame

**Files:**
- Modify: `components/Music.tsx`
- Modify: `components/Music.test.tsx`

**Interfaces:**
- Consumes: `--color-ember` Tailwind utilities from Task 1.
- Produces: no new exports; `Music`'s existing iframe/link hrefs and accessible names are unchanged.

- [ ] **Step 1: Write the failing test**

Add to the end of the `describe('Music', ...)` block in `components/Music.test.tsx`:

```tsx
  it('renders the section eyebrow numbering in the heading', () => {
    render(<Music />);
    expect(screen.getByRole('heading', { name: '02 — Music' })).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- Music.test.tsx`
Expected: FAIL — no heading named `02 — Music` exists yet (current heading text is `Music`).

- [ ] **Step 3: Implement the numbering, button hover, and glow frame**

Replace the full contents of `components/Music.tsx` with:

```tsx
'use client';

import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';

export function Music() {
  const { spotifyEmbedUrl, soundcloudUrl, youtubeUrl } = siteContent.music;
  const spotifyOpenUrl = spotifyEmbedUrl.replace('/embed/', '/');

  return (
    <section id="music" className="bg-obsidian px-8 py-32">
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        <Reveal className="flex flex-col gap-8">
          <h2 className="text-sm uppercase tracking-[0.3em] text-platinum">02 — Music</h2>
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
        <Reveal delayMs={150} className="flex flex-wrap gap-4">
          <a
            href={spotifyOpenUrl}
            target="_blank"
            rel="noreferrer"
            className="w-fit border border-platinum/40 px-6 py-3 text-xs uppercase tracking-[0.2em] text-ice transition-all duration-300 hover:scale-[1.02] hover:border-ember"
          >
            Open on Spotify
          </a>
          <a
            href={soundcloudUrl}
            target="_blank"
            rel="noreferrer"
            className="w-fit border border-platinum/40 px-6 py-3 text-xs uppercase tracking-[0.2em] text-ice transition-all duration-300 hover:scale-[1.02] hover:border-ember"
          >
            Listen on SoundCloud
          </a>
          <a
            href={youtubeUrl}
            target="_blank"
            rel="noreferrer"
            className="w-fit border border-platinum/40 px-6 py-3 text-xs uppercase tracking-[0.2em] text-ice transition-all duration-300 hover:scale-[1.02] hover:border-ember"
          >
            Watch on YouTube
          </a>
        </Reveal>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- Music.test.tsx`
Expected: PASS (5 tests)

- [ ] **Step 5: Commit**

```bash
git add components/Music.tsx components/Music.test.tsx
git commit -m "Add eyebrow numbering, ember button hover, and glow frame to Music"
```

---

## Task 5: Tour — numbering, row hover, ticket arrow, line-draw divider

**Files:**
- Modify: `components/Tour.tsx`
- Modify: `components/Tour.test.tsx`

**Interfaces:**
- Consumes: `--color-ember` Tailwind utilities from Task 1; `useReveal` from `lib/useReveal.ts` (existing, unchanged — used directly here in addition to via `<Reveal>`).
- Produces: no new exports; `Tour`'s existing date formatting, ticket link hrefs/accessible name (`"Tickets"`), and empty state (`"Coming Soon"`, tested separately in `Tour.empty.test.tsx`) are unchanged.

- [ ] **Step 1: Write the failing test**

Add to the end of the `describe('Tour with upcoming dates', ...)` block in `components/Tour.test.tsx`:

```tsx
  it('renders a line-drawing divider between the heading and the date list', async () => {
    const { Tour } = await import('./Tour');
    render(<Tour />);
    expect(screen.getByTestId('tour-divider')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- Tour.test.tsx`
Expected: FAIL — `Unable to find an element by: [data-testid="tour-divider"]`

- [ ] **Step 3: Implement the numbering, row hover, ticket arrow, and divider**

Replace the full contents of `components/Tour.tsx` with:

```tsx
'use client';

import { useReveal } from '@/lib/useReveal';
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
  const { ref: dividerRef, isVisible: dividerVisible } = useReveal<HTMLDivElement>();

  return (
    <section id="tour" className="bg-obsidian px-8 py-32">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <h2 className="mb-10 text-sm uppercase tracking-[0.3em] text-platinum">04 — Tour</h2>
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
                  className="flex items-center justify-between gap-4 px-2 py-6 transition-colors duration-300 hover:bg-ice/[0.03]"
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

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- Tour.test.tsx Tour.empty.test.tsx`
Expected: PASS (both `Tour with upcoming dates` and `Tour with no upcoming dates` suites, 4 tests total). The pre-existing `Tickets` accessible-name assertions confirm the `aria-hidden` arrow does not change the link's accessible name.

- [ ] **Step 5: Commit**

```bash
git add components/Tour.tsx components/Tour.test.tsx
git commit -m "Add eyebrow numbering, row hover, ticket arrow, and line-draw divider to Tour"
```

---

## Task 6: Contact — numbering, magnetic email hover, gradient blob

**Files:**
- Modify: `components/Contact.tsx`
- Modify: `components/Contact.test.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `--color-ember` Tailwind utilities from Task 1; `motion` package (`motion/react`) and the `window.matchMedia` polyfill in `vitest.setup.ts`, both from Task 1.
- Produces: no new exports; `Contact`'s existing mailto/Instagram links and hrefs are unchanged.

- [ ] **Step 1: Write the failing tests**

Add to the end of the `describe('Contact', ...)` block in `components/Contact.test.tsx`:

```tsx
  it('renders the section eyebrow numbering', () => {
    render(<Contact />);
    expect(screen.getByRole('heading', { name: '05 — Contact' })).toBeInTheDocument();
  });

  it('renders a decorative gradient blob without affecting the email link', () => {
    render(<Contact />);
    expect(screen.getByTestId('contact-blob')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: siteContent.contact.email })).toHaveAttribute(
      'href',
      `mailto:${siteContent.contact.email}`
    );
  });
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- Contact.test.tsx`
Expected: FAIL — no heading named `05 — Contact` and no `[data-testid="contact-blob"]` element exist yet.

- [ ] **Step 3: Add the blob-drift keyframes**

Append to the end of `app/globals.css`:

```css

@keyframes blob-drift {
  0%,
  100% {
    transform: translate(0, -50%) scale(1);
  }
  50% {
    transform: translate(-30px, -60%) scale(1.08);
  }
}

.animate-blob-drift {
  animation: blob-drift 12s ease-in-out infinite;
}
```

- [ ] **Step 4: Implement the numbering, magnetic hover, and gradient blob**

Replace the full contents of `components/Contact.tsx` with:

```tsx
'use client';

import { useRef, type MouseEvent } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { siteContent } from '@/data/site-content';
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
          <h2 className="text-sm uppercase tracking-[0.3em] text-platinum">05 — Contact</h2>
        </Reveal>
        <Reveal delayMs={150} className="flex flex-col items-start gap-6">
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

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test -- Contact.test.tsx`
Expected: PASS (4 tests)

- [ ] **Step 6: Commit**

```bash
git add components/Contact.tsx components/Contact.test.tsx app/globals.css
git commit -m "Add eyebrow numbering, magnetic email hover, and gradient blob to Contact"
```

---

## Task 7: Hero — mouse-tilt name, scroll cue, image grain

**Files:**
- Modify: `components/Hero.tsx`
- Modify: `components/Hero.test.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `useParallax` from `lib/useParallax.ts` (existing, unchanged); `--grain-texture` custom property from Task 1; `motion` package (`motion/react`) and the `window.matchMedia` polyfill in `vitest.setup.ts`, both from Task 1.
- Produces: no new exports; `Hero`'s existing name/tagline text and `id="hero"` are unchanged.

- [ ] **Step 1: Write the failing test**

Add to the end of the `describe('Hero', ...)` block in `components/Hero.test.tsx`:

```tsx
  it('renders a scroll cue indicator', () => {
    render(<Hero />);
    expect(screen.getByTestId('scroll-cue')).toBeInTheDocument();
  });
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- Hero.test.tsx`
Expected: FAIL — `Unable to find an element by: [data-testid="scroll-cue"]`

- [ ] **Step 3: Add the hero-grain class and scroll-cue keyframes**

Append to the end of `app/globals.css`:

```css

.hero-grain {
  background-image: var(--grain-texture);
  opacity: 0.08;
  mix-blend-mode: overlay;
  pointer-events: none;
}

@keyframes scroll-cue {
  0%,
  100% {
    opacity: 0.4;
    transform: translate(-50%, 0);
  }
  50% {
    opacity: 1;
    transform: translate(-50%, 6px);
  }
}

.animate-scroll-cue {
  animation: scroll-cue 2.4s ease-in-out infinite;
}
```

- [ ] **Step 4: Implement the mouse-tilt, scroll cue, and image grain**

Replace the full contents of `components/Hero.tsx` with:

```tsx
'use client';

import { useRef, type MouseEvent } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { useParallax } from '@/lib/useParallax';
import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';

export function Hero() {
  const bgOffset = useParallax(0.15);
  const textOffset = useParallax(0.4);
  const bgScale = 1 + Math.min(bgOffset, 220) / 1000;
  const textOpacity = Math.max(1 - textOffset / 260, 0);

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
      <Reveal className="relative z-10 flex h-full flex-col items-start justify-end px-8 pb-24">
        <motion.div
          className="flex flex-col gap-3"
          style={{
            y: -textOffset,
            opacity: textOpacity,
            rotateX: tiltX,
            rotateY: tiltY,
          }}
        >
          <h1 className="text-5xl font-light tracking-[0.2em] text-ice md:text-7xl">
            {siteContent.hero.name}
          </h1>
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
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test -- Hero.test.tsx`
Expected: PASS (3 tests)

- [ ] **Step 6: Commit**

```bash
git add components/Hero.tsx components/Hero.test.tsx app/globals.css
git commit -m "Add mouse-tilt name, scroll cue, and image grain to Hero"
```

---

## Task 8: Gallery — numbering, hover caption, lightbox transitions + arrow navigation

**Files:**
- Modify: `components/Gallery.tsx`
- Modify: `components/Gallery.test.tsx`

**Interfaces:**
- Consumes: `motion` package (`motion/react`) installed in Task 1.
- Produces: no new exports; `Gallery`'s existing thumbnail buttons, lightbox open/close (click backdrop, close button, Escape key) behavior is unchanged. New behavior: `ArrowLeft`/`ArrowRight` keys and new "Previous image"/"Next image" buttons cycle the open lightbox image, wrapping at the ends.

- [ ] **Step 1: Mock `motion/react` and write the failing tests**

Replace the full contents of `components/Gallery.test.tsx` with:

```tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { ComponentProps, ReactNode } from 'react';
import { Gallery } from './Gallery';
import { siteContent } from '@/data/site-content';

vi.mock('@/lib/useReveal', () => ({
  useReveal: () => ({ ref: { current: null }, isVisible: true }),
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

describe('Gallery', () => {
  it('renders one thumbnail button per gallery image', () => {
    render(<Gallery />);
    expect(screen.getAllByRole('button', { name: /View image:/ })).toHaveLength(
      siteContent.gallery.length
    );
  });

  it('does not show the lightbox dialog until a thumbnail is clicked', () => {
    render(<Gallery />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the lightbox with the clicked image when a thumbnail is clicked', () => {
    render(<Gallery />);
    const firstImage = siteContent.gallery[0];
    fireEvent.click(screen.getByLabelText(`View image: ${firstImage.alt}`));
    expect(screen.getByRole('dialog', { name: firstImage.alt })).toBeInTheDocument();
  });

  it('closes the lightbox when the close button is clicked', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[0].alt}`));
    fireEvent.click(screen.getByLabelText('Close image'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the lightbox when the Escape key is pressed', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[0].alt}`));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders the section eyebrow numbering', () => {
    render(<Gallery />);
    expect(screen.getByRole('heading', { name: '03 — Gallery' })).toBeInTheDocument();
  });

  it('shows the next image when the Next button is clicked', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[0].alt}`));
    fireEvent.click(screen.getByLabelText('Next image'));
    expect(screen.getByRole('dialog', { name: siteContent.gallery[1].alt })).toBeInTheDocument();
  });

  it('wraps to the first image when Next is clicked on the last image', () => {
    render(<Gallery />);
    const lastIndex = siteContent.gallery.length - 1;
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[lastIndex].alt}`));
    fireEvent.click(screen.getByLabelText('Next image'));
    expect(screen.getByRole('dialog', { name: siteContent.gallery[0].alt })).toBeInTheDocument();
  });

  it('shows the previous image when the Previous button is clicked', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[1].alt}`));
    fireEvent.click(screen.getByLabelText('Previous image'));
    expect(screen.getByRole('dialog', { name: siteContent.gallery[0].alt })).toBeInTheDocument();
  });

  it('navigates to the next image with the ArrowRight key', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[0].alt}`));
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(screen.getByRole('dialog', { name: siteContent.gallery[1].alt })).toBeInTheDocument();
  });

  it('navigates to the previous image with the ArrowLeft key', () => {
    render(<Gallery />);
    fireEvent.click(screen.getByLabelText(`View image: ${siteContent.gallery[1].alt}`));
    fireEvent.keyDown(document, { key: 'ArrowLeft' });
    expect(screen.getByRole('dialog', { name: siteContent.gallery[0].alt })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the tests to verify the new ones fail**

Run: `npm test -- Gallery.test.tsx`
Expected: the 5 pre-existing tests still PASS (the `motion/react` mock is a transparent passthrough); the 5 new tests FAIL — no `03 — Gallery` heading, no `Next image`/`Previous image` buttons exist yet.

- [ ] **Step 3: Implement numbering, hover caption, and lightbox transitions/navigation**

Replace the full contents of `components/Gallery.tsx` with:

```tsx
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { siteContent } from '@/data/site-content';
import { Reveal } from './Reveal';

export function Gallery() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const images = siteContent.gallery;
  const selectedImage = selectedIndex !== null ? images[selectedIndex] : null;

  const showPrevious = useCallback(() => {
    setSelectedIndex((current) =>
      current === null ? current : (current - 1 + images.length) % images.length
    );
  }, [images.length]);

  const showNext = useCallback(() => {
    setSelectedIndex((current) => (current === null ? current : (current + 1) % images.length));
  }, [images.length]);

  useEffect(() => {
    if (selectedIndex === null) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedIndex(null);
      } else if (event.key === 'ArrowLeft') {
        showPrevious();
      } else if (event.key === 'ArrowRight') {
        showNext();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, showPrevious, showNext]);

  return (
    <section id="gallery" className="bg-obsidian px-8 py-32">
      <div className="mx-auto max-w-5xl">
        <Reveal>
          <h2 className="mb-10 text-sm uppercase tracking-[0.3em] text-platinum">03 — Gallery</h2>
        </Reveal>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {images.map((image, index) => (
            <Reveal key={image.src} scale delayMs={index * 80}>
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
                <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-obsidian/90 to-transparent px-3 py-2 text-left text-xs text-ice transition-transform duration-300 group-hover:translate-y-0">
                  {image.alt}
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedImage && (
          <motion.div
            key="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={selectedImage.alt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/95 p-8"
            onClick={() => setSelectedIndex(null)}
          >
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close image"
              onClick={(event) => {
                event.stopPropagation();
                setSelectedIndex(null);
              }}
              className="absolute right-8 top-8 text-ice"
            >
              Close
            </button>
            <button
              type="button"
              aria-label="Previous image"
              onClick={(event) => {
                event.stopPropagation();
                showPrevious();
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 px-3 py-6 text-2xl text-ice/70 transition-colors duration-300 hover:text-ember md:left-8"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={(event) => {
                event.stopPropagation();
                showNext();
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 px-3 py-6 text-2xl text-ice/70 transition-colors duration-300 hover:text-ember md:right-8"
            >
              ›
            </button>
            <motion.div
              key={selectedImage.src}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="relative h-[80vh] w-full max-w-3xl"
            >
              <Image src={selectedImage.src} alt={selectedImage.alt} fill className="object-contain" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- Gallery.test.tsx`
Expected: PASS (10 tests)

- [ ] **Step 5: Run the full suite and build**

Run: `npm test`
Expected: all 14 test files pass, 56 tests total (the original 40 from the pre-plan baseline, plus 1 grain-overlay test (Task 1), 3 SideNav tests (Task 2), 2 About tests (Task 3), 1 Music test (Task 4), 1 Tour test (Task 5), 2 Contact tests (Task 6), 1 Hero test (Task 7), and 5 new Gallery tests (Task 8) = 16 new tests). Treat the test runner's summary line as authoritative if it disagrees with this count.

Run: `npm run build`
Expected: build succeeds with no type errors

- [ ] **Step 6: Commit**

```bash
git add components/Gallery.tsx components/Gallery.test.tsx
git commit -m "Add eyebrow numbering, hover caption, and lightbox transitions/navigation to Gallery"
```
